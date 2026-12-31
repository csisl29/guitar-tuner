import {
  CHORDS_BY_INSTRUMENT,
  type ChordVoicing,
  type StringNoteSpec,
} from "./catalog";

export type StringVerdict = "ringing" | "missing" | "muted";
export type OverallVerdict = "clean" | "almost" | "wrong-chord" | "unclear";

export interface StringResult {
  spec: StringNoteSpec;
  status: StringVerdict;
  /** Signal-to-noise ratio of the expected pitch after harmonic subtraction. */
  snr: number;
  /** Linear magnitude relative to the strongest chord note (0..1). */
  relativeLevel: number;
  /** Peak cents offset from equal temperament, or null if not detected. */
  cents: number | null;
}

export interface WrongChordMatch {
  chord: ChordVoicing;
  score: number;
  targetScore: number;
}

export interface ChordAnalysis {
  target: ChordVoicing;
  verdict: OverallVerdict;
  headline: string;
  tip: string;
  ringingCount: number;
  expectedCount: number;
  strings: readonly StringResult[];
  outOfTune: boolean;
  medianAbsCents: number | null;
  wrongChord: WrongChordMatch | null;
  chroma: readonly number[];
}

/** Tunable thresholds for chord spectrum analysis. */
export const CHORD_THRESHOLDS = {
  fftSize: 16384,
  /** Peak search half-width in cents around each expected frequency. */
  peakSearchCents: 70,
  /** Minimum SNR above local noise floor for a note to count as ringing. */
  minNoteSnr: 6.0,
  /** Minimum level relative to the strongest detected note in the chord. */
  minRelativeLevel: 0.04,
  /** Low-frequency cutoff (Hz) below which phone mics weaken fundamentals. */
  lowNoteCutoffHz: 155,
  /** Minimum fundamental SNR on low strings before 2nd-harmonic assist applies. */
  lowFundMinSnr: 2.6,
  /** Conservative harmonic amplitude bleed fractions from a lower sounding string. */
  harmonicBleed: { 2: 0.26, 3: 0.15, 4: 0.10 } as Record<number, number>,
  /** Cents tolerance for considering an upper note to overlap a lower harmonic. */
  harmonicMatchCents: 45,
  /** Cents deviation threshold above which a detected note is flagged out of tune. */
  outOfTuneCents: 25,
  /** Minimum detected notes needed to call the instrument out of tune. */
  outOfTuneMinNotes: 2,
  /** Minimum chroma cosine similarity to suggest a wrong chord. */
  wrongChordMinScore: 0.78,
  /** Minimum cosine margin over the target chord to suggest a wrong chord. */
  wrongChordMinMargin: 0.14,
  /** Minimum overall peak magnitude to accept a spectrum as a real strum. */
  minSpectrumPeak: 1e-4,
} as const;

export function dbToLinearMagnitudes(db: Float32Array): Float32Array {
  const out = new Float32Array(db.length);
  for (let i = 0; i < db.length; i++) {
    const v = db[i] ?? -Infinity;
    out[i] = Number.isFinite(v) && v > -135 ? 10 ** (v / 20) : 0;
  }
  return out;
}

interface PeakMeasurement {
  mag: number;
  freqHz: number;
  cents: number;
  bin: number;
}

/**
 * Finds the strongest spectral peak within +/- windowCents of targetHz,
 * using parabolic interpolation on log-magnitude for sub-bin accuracy.
 */
export function findPeakAround(
  mags: Float32Array,
  targetHz: number,
  sampleRate: number,
  fftSize: number,
  windowCents: number = CHORD_THRESHOLDS.peakSearchCents,
): PeakMeasurement {
  const binHz = sampleRate / fftSize;
  const loHz = targetHz * 2 ** (-windowCents / 1200);
  const hiHz = targetHz * 2 ** (windowCents / 1200);
  const loBin = Math.max(1, Math.floor(loHz / binHz));
  const hiBin = Math.min(mags.length - 2, Math.ceil(hiHz / binHz));

  let bestBin = loBin;
  let bestMag = 0;
  for (let b = loBin; b <= hiBin; b++) {
    const m = mags[b] ?? 0;
    const prev = mags[b - 1] ?? 0;
    const next = mags[b + 1] ?? 0;
    if (m >= prev && m >= next && m > bestMag) {
      bestMag = m;
      bestBin = b;
    }
  }

  let interpBin = bestBin;
  if (bestMag > 0 && bestBin > 0 && bestBin < mags.length - 1) {
    const y0 = Math.log((mags[bestBin - 1] ?? 0) + 1e-12);
    const y1 = Math.log((mags[bestBin] ?? 0) + 1e-12);
    const y2 = Math.log((mags[bestBin + 1] ?? 0) + 1e-12);
    const denom = y0 - 2 * y1 + y2;
    if (Math.abs(denom) > 1e-9) {
      const delta = Math.max(-0.5, Math.min(0.5, (0.5 * (y0 - y2)) / denom));
      interpBin = bestBin + delta;
    }
  }

  const freqHz = interpBin * binHz;
  const cents = freqHz > 0 ? 1200 * Math.log2(freqHz / targetHz) : 0;
  return { mag: bestMag, freqHz, cents, bin: bestBin };
}

/**
 * Estimates the local noise floor around targetHz using the median magnitude
 * in surrounding sidebands (excluding the +/-75 cent peak band).
 */
export function localNoiseFloor(
  mags: Float32Array,
  targetHz: number,
  sampleRate: number,
  fftSize: number,
): number {
  const binHz = sampleRate / fftSize;
  const outerLo = Math.max(1, Math.floor((targetHz * 0.78) / binHz));
  const innerLo = Math.max(1, Math.floor((targetHz * 0.955) / binHz));
  const innerHi = Math.min(mags.length - 1, Math.ceil((targetHz * 1.045) / binHz));
  const outerHi = Math.min(mags.length - 1, Math.ceil((targetHz * 1.28) / binHz));

  const samples: number[] = [];
  for (let b = outerLo; b < innerLo; b++) {
    samples.push(mags[b] ?? 0);
  }
  for (let b = innerHi + 1; b <= outerHi; b++) {
    samples.push(mags[b] ?? 0);
  }
  if (samples.length === 0) {
    return 1e-7;
  }
  samples.sort((a, b) => a - b);
  const median = samples[Math.floor(samples.length * 0.5)] ?? 0;
  return Math.max(median, 1e-7);
}

/**
 * Computes a normalised 12-bin pitch-class chroma vector (0 = C .. 11 = B)
 * over the musical chord band (70 Hz to 1250 Hz).
 */
export function computeChroma(
  mags: Float32Array,
  sampleRate: number,
  fftSize: number,
  a4 = 440,
): number[] {
  const chroma = new Array<number>(12).fill(0);
  for (let midi = 38; midi <= 84; midi++) {
    const hz = a4 * 2 ** ((midi - 69) / 12);
    const peak = findPeakAround(mags, hz, sampleRate, fftSize, 45);
    const b = peak.bin;
    const isLocalMax =
      b > 0 &&
      b < mags.length - 1 &&
      (mags[b] ?? 0) >= (mags[b - 1] ?? 0) &&
      (mags[b] ?? 0) >= (mags[b + 1] ?? 0);
    if (!isLocalMax) continue;
    const noise = localNoiseFloor(mags, hz, sampleRate, fftSize);
    const snr = peak.mag / noise;
    if (snr >= 6.0) {
      const pc = ((midi % 12) + 12) % 12;
      const weight = midi <= 74 ? 1.0 : 0.45;
      const contrib = Math.max(0, peak.mag - noise) * weight;
      if (contrib > (chroma[pc] ?? 0)) {
        chroma[pc] = contrib;
      }
    }
  }
  let peakChroma = 0;
  for (const v of chroma) if (v > peakChroma) peakChroma = v;
  const gate = peakChroma * 0.18;
  for (let i = 0; i < 12; i++) {
    if ((chroma[i] ?? 0) < gate) chroma[i] = 0;
  }
  let norm = 0;
  for (const v of chroma) norm += v * v;
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < 12; i++) chroma[i] = (chroma[i] ?? 0) / norm;
  }
  return chroma;
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    const ai = a[i] ?? 0;
    const bi = b[i] ?? 0;
    dot += ai * bi;
    na += ai * ai;
    nb += bi * bi;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function chordTemplate(chord: ChordVoicing): number[] {
  const vec = new Array<number>(12).fill(0);
  for (const pc of chord.pitchClasses) {
    vec[pc] = 1;
  }
  return vec;
}

function ordinal(n: number): string {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return String(n) + "th";
}

function buildTip(
  verdict: OverallVerdict,
  target: ChordVoicing,
  results: readonly StringResult[],
  outOfTune: boolean,
  wrongChord: WrongChordMatch | null,
): string {
  if (verdict === "wrong-chord" && wrongChord) {
    return "Sounds more like " + wrongChord.chord.name + ". Check your finger positions for " + target.name + ".";
  }
  if (verdict === "unclear") {
    return "Couldn't hear a clear strum. Strum firmly in a quiet room, closer to the mic.";
  }
  if (verdict === "clean") {
    if (outOfTune) {
      return "All notes are ringing, though your strings sound out of tune.";
    }
    return "Every note in " + target.name + " is ringing cleanly.";
  }

  const missing = results.filter((r) => r.status === "missing");
  const focus = missing.find((r) => (r.spec.fret ?? 0) > 0) ?? missing[0];
  if (!focus || !focus.spec.noteName) {
    return "Strum again and let all strings ring out.";
  }
  const strOrd = ordinal(focus.spec.stringNumber);
  const note = focus.spec.noteName;
  if (focus.spec.fret === 0) {
    return "The " + strOrd + " string (" + note + ") isn't ringing. Check your finger isn't touching it.";
  }
  const fretOrd = ordinal(focus.spec.fret ?? 1);
  return "The " + strOrd + " string (" + note + ") isn't ringing. Press the " + fretOrd + " fret a bit harder, close to the fret wire.";
}

/**
 * Analyses a linear magnitude spectrum against a target chord voicing.
 */
export function analyzeChordSpectrum(
  mags: Float32Array,
  sampleRate: number,
  fftSize: number,
  target: ChordVoicing,
  catalog: readonly ChordVoicing[] = CHORDS_BY_INSTRUMENT[target.instrument],
): ChordAnalysis {
  const activeSpecs = target.strings.filter(
    (s): s is StringNoteSpec & { midi: number; frequencyHz: number; noteName: string } =>
      s.midi !== null && s.frequencyHz !== null && s.noteName !== null,
  );

  const uniqueByMidi = new Map<number, { midi: number; freqHz: number }>();
  for (const s of activeSpecs) {
    if (!uniqueByMidi.has(s.midi)) {
      uniqueByMidi.set(s.midi, { midi: s.midi, freqHz: s.frequencyHz });
    }
  }
  const sortedUnique = [...uniqueByMidi.values()].sort((a, b) => a.freqHz - b.freqHz);
  const expectedMidiSet = new Set(sortedUnique.map((u) => u.midi));

  const rawByMidi = new Map<
    number,
    { peak: PeakMeasurement; noise: number; rawSnr: number }
  >();
  let strongestRawMag = 0;
  for (const item of sortedUnique) {
    const peak = findPeakAround(mags, item.freqHz, sampleRate, fftSize);
    const noise = localNoiseFloor(mags, item.freqHz, sampleRate, fftSize);
    const rawSnr = peak.mag / noise;
    rawByMidi.set(item.midi, { peak, noise, rawSnr });
    if (peak.mag > strongestRawMag) {
      strongestRawMag = peak.mag;
    }
  }

  const detectedLower: Array<{ freqHz: number; mag: number }> = [];
  const evalByMidi = new Map<
    number,
    { ringing: boolean; snr: number; effectiveMag: number; cents: number | null }
  >();

  let maxEffectiveMag = 0;
  const prelim = new Map<
    number,
    { effectiveMag: number; snr: number; cents: number; rawSnr: number; lowAssisted: boolean }
  >();

  for (const item of sortedUnique) {
    const raw = rawByMidi.get(item.midi)!;
    let bleed = 0;
    for (const lower of detectedLower) {
      for (const h of [2, 3, 4]) {
        const harmHz = lower.freqHz * h;
        const diffCents = Math.abs(1200 * Math.log2(item.freqHz / harmHz));
        if (diffCents <= CHORD_THRESHOLDS.harmonicMatchCents) {
          bleed += lower.mag * (CHORD_THRESHOLDS.harmonicBleed[h] ?? 0);
        }
      }
    }

    const residualMag = Math.max(0, raw.peak.mag - bleed);
    let effectiveMag = residualMag;
    let snr = residualMag / raw.noise;
    let lowAssisted = false;

    if (
      item.freqHz < CHORD_THRESHOLDS.lowNoteCutoffHz &&
      snr < CHORD_THRESHOLDS.minNoteSnr &&
      raw.rawSnr >= CHORD_THRESHOLDS.lowFundMinSnr &&
      !expectedMidiSet.has(item.midi + 12)
    ) {
      const h2 = findPeakAround(mags, item.freqHz * 2, sampleRate, fftSize);
      const h2Noise = localNoiseFloor(mags, item.freqHz * 2, sampleRate, fftSize);
      const h2Snr = h2.mag / h2Noise;
      if (h2Snr >= CHORD_THRESHOLDS.minNoteSnr) {
        snr = Math.max(snr, h2Snr * 0.85);
        effectiveMag = Math.max(effectiveMag, h2.mag * 0.6);
        lowAssisted = true;
      }
    }

    prelim.set(item.midi, {
      effectiveMag,
      snr,
      cents: raw.peak.cents,
      rawSnr: raw.rawSnr,
      lowAssisted,
    });

    if (effectiveMag > maxEffectiveMag) {
      maxEffectiveMag = effectiveMag;
    }

    if (
      strongestRawMag >= CHORD_THRESHOLDS.minSpectrumPeak &&
      snr >= CHORD_THRESHOLDS.minNoteSnr
    ) {
      detectedLower.push({ freqHz: raw.peak.freqHz, mag: raw.peak.mag });
    }
  }

  for (const item of sortedUnique) {
    const p = prelim.get(item.midi)!;
    const rel = maxEffectiveMag > 0 ? p.effectiveMag / maxEffectiveMag : 0;
    const ringing =
      strongestRawMag >= CHORD_THRESHOLDS.minSpectrumPeak &&
      p.snr >= CHORD_THRESHOLDS.minNoteSnr &&
      (rel >= CHORD_THRESHOLDS.minRelativeLevel || p.lowAssisted);
    evalByMidi.set(item.midi, {
      ringing,
      snr: p.snr,
      effectiveMag: p.effectiveMag,
      cents: ringing ? p.cents : null,
    });
  }

  const strings: StringResult[] = target.strings.map((spec) => {
    if (spec.midi === null) {
      return { spec, status: "muted", snr: 0, relativeLevel: 0, cents: null };
    }
    const ev = evalByMidi.get(spec.midi)!;
    const rel = maxEffectiveMag > 0 ? ev.effectiveMag / maxEffectiveMag : 0;
    return {
      spec,
      status: ev.ringing ? "ringing" : "missing",
      snr: ev.snr,
      relativeLevel: rel,
      cents: ev.cents,
    };
  });

  const expectedCount = activeSpecs.length;
  const ringingCount = strings.filter((s) => s.status === "ringing").length;

  const detectedAbsCents: number[] = [];
  for (const ev of evalByMidi.values()) {
    if (ev.ringing && ev.cents !== null) {
      detectedAbsCents.push(Math.abs(ev.cents));
    }
  }
  detectedAbsCents.sort((a, b) => a - b);
  const medianAbsCents: number | null =
    detectedAbsCents.length > 0
      ? (detectedAbsCents[Math.floor(detectedAbsCents.length / 2)] ?? null)
      : null;
  const outOfTune =
    detectedAbsCents.length >= CHORD_THRESHOLDS.outOfTuneMinNotes &&
    medianAbsCents !== null &&
    medianAbsCents > CHORD_THRESHOLDS.outOfTuneCents;

  const chroma = computeChroma(mags, sampleRate, fftSize);
  const targetScore = cosineSimilarity(chroma, chordTemplate(target));
  let bestOther: { chord: ChordVoicing; score: number } | null = null;
  for (const candidate of catalog) {
    if (candidate.id === target.id) continue;
    const score = cosineSimilarity(chroma, chordTemplate(candidate));
    if (!bestOther || score > bestOther.score) {
      bestOther = { chord: candidate, score };
    }
  }

  let wrongChord: WrongChordMatch | null = null;
  if (
    bestOther &&
    ringingCount < expectedCount &&
    bestOther.score >= CHORD_THRESHOLDS.wrongChordMinScore &&
    bestOther.score - targetScore >= CHORD_THRESHOLDS.wrongChordMinMargin
  ) {
    wrongChord = {
      chord: bestOther.chord,
      score: bestOther.score,
      targetScore,
    };
  }

  let verdict: OverallVerdict;
  let headline: string;
  if (wrongChord) {
    verdict = "wrong-chord";
    headline = "Wrong chord? Sounds like " + wrongChord.chord.name;
  } else if (ringingCount === expectedCount) {
    verdict = "clean";
    headline = "Clean " + target.name + " ✓";
  } else if (ringingCount === 0 || (ringingCount === 1 && expectedCount >= 4)) {
    verdict = "unclear";
    headline = "Try again – " + ringingCount + " of " + expectedCount + " notes heard";
  } else {
    verdict = "almost";
    headline = "Almost – " + ringingCount + " of " + expectedCount + " notes ringing";
  }

  const tip = buildTip(verdict, target, strings, outOfTune, wrongChord);

  return {
    target,
    verdict,
    headline,
    tip,
    ringingCount,
    expectedCount,
    strings,
    outOfTune,
    medianAbsCents,
    wrongChord,
    chroma,
  };
}
