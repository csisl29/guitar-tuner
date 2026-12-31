import {
  CHORDS_BY_INSTRUMENT,
  type ChordVoicing,
  type StringNoteSpec,
} from "./catalog";

export type StringVerdict = "ringing" | "unsure" | "missing" | "muted";
export type OverallVerdict = "clean" | "almost" | "unsure" | "wrong-chord" | "unclear";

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

/**
 * Per-chord strum history used to confirm missing strings across consecutive
 * strums so a single weak strum never turns a string orange.
 */
export interface StrumHistory {
  chordId: string | null;
  /** 1-indexed string numbers that were clearly ringing on the previous strum. */
  prevHeard: Set<number>;
  /** Consecutive confident-absence counts per 1-indexed string number. */
  consecutiveAbsent: Map<number, number>;
}

export function createStrumHistory(): StrumHistory {
  return {
    chordId: null,
    prevHeard: new Set<number>(),
    consecutiveAbsent: new Map<number, number>(),
  };
}

export function resetStrumHistory(history: StrumHistory, chordId: string | null = null): void {
  history.chordId = chordId;
  history.prevHeard.clear();
  history.consecutiveAbsent.clear();
}

/** Tunable thresholds for chord spectrum analysis. */
export const CHORD_THRESHOLDS = {
  fftSize: 16384,
  /** Peak search half-width in cents around each expected frequency. */
  peakSearchCents: 70,
  /** Default minimum SNR above local noise floor (mid register). */
  minNoteSnr: 4.6,
  /** Register-specific SNR and relative-level thresholds. */
  lowCutoffHz: 165,
  highCutoffHz: 420,
  lowMinSnr: 4.0,
  lowUnsureSnr: 2.1,
  lowMinRel: 0.016,
  midMinSnr: 4.6,
  midUnsureSnr: 2.4,
  midMinRel: 0.022,
  highMinSnr: 4.0,
  highUnsureSnr: 2.1,
  highMinRel: 0.018,
  /** Minimum fundamental SNR on low strings before harmonic assist applies. */
  lowFundMinSnr: 2.1,
  /** Minimum fundamental SNR on low strings when an octave-up string is also in the chord. */
  lowSharedOctaveFundMinSnr: 2.5,
  /** Conservative harmonic amplitude bleed fractions from a lower sounding string. */
  harmonicBleed: { 2: 0.20, 3: 0.12, 4: 0.07 } as Record<number, number>,
  /** Cents tolerance for considering an upper note to overlap a lower harmonic. */
  harmonicMatchCents: 45,
  /** Cents deviation threshold above which a detected note is flagged out of tune. */
  outOfTuneCents: 25,
  /** Minimum detected notes needed to call the instrument out of tune. */
  outOfTuneMinNotes: 2,
  /** Minimum chroma cosine similarity to suggest a wrong chord. */
  wrongChordMinScore: 0.80,
  /** Minimum cosine margin over the target chord to suggest a wrong chord. */
  wrongChordMinMargin: 0.16,
  /** Minimum overall peak magnitude to accept a spectrum as a real strum. */
  minSpectrumPeak: 1e-4,
} as const;

interface RegisterLimits {
  minSnr: number;
  unsureSnr: number;
  minRel: number;
}

function registerLimits(freqHz: number): RegisterLimits {
  if (freqHz < CHORD_THRESHOLDS.lowCutoffHz) {
    return {
      minSnr: CHORD_THRESHOLDS.lowMinSnr,
      unsureSnr: CHORD_THRESHOLDS.lowUnsureSnr,
      minRel: CHORD_THRESHOLDS.lowMinRel,
    };
  }
  if (freqHz > CHORD_THRESHOLDS.highCutoffHz) {
    return {
      minSnr: CHORD_THRESHOLDS.highMinSnr,
      unsureSnr: CHORD_THRESHOLDS.highUnsureSnr,
      minRel: CHORD_THRESHOLDS.highMinRel,
    };
  }
  return {
    minSnr: CHORD_THRESHOLDS.midMinSnr,
    unsureSnr: CHORD_THRESHOLDS.midUnsureSnr,
    minRel: CHORD_THRESHOLDS.midMinRel,
  };
}

export function dbToLinearMagnitudes(db: Float32Array): Float32Array {
  const out = new Float32Array(db.length);
  for (let i = 0; i < db.length; i++) {
    const v = db[i] ?? -Infinity;
    out[i] = Number.isFinite(v) && v > -135 ? 10 ** (v / 20) : 0;
  }
  return out;
}

/**
 * Combines multiple FFT magnitude frames captured across a strum window
 * (e.g. 80–700 ms) using top-2 peak-hold per bin. This preserves both
 * fast-decaying high strings (early frames) and slow-blooming low strings
 * (late frames) while rejecting isolated single-frame pick clicks.
 */
export function combinePeakHoldFrames(frames: readonly Float32Array[]): Float32Array {
  if (frames.length === 0) return new Float32Array(0);
  if (frames.length === 1) return frames[0]!;
  const len = frames[0]!.length;
  const top1 = new Float32Array(len);
  const top2 = new Float32Array(len);

  for (const frame of frames) {
    for (let i = 0; i < len; i++) {
      const v = frame[i] ?? 0;
      const t1 = top1[i]!;
      if (v >= t1) {
        top2[i] = t1;
        top1[i] = v;
      } else if (v > top2[i]!) {
        top2[i] = v;
      }
    }
  }

  if (frames.length === 2) {
    return top1;
  }
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = 0.5 * (top1[i]! + top2[i]!);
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
    if (snr >= 5.0) {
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

/**
 * Returns true if two chords are near-identical, where wrong-chord suggestions
 * would be unreliable and confusing:
 * - same root and at least 2 shared pitch classes (C vs C7 vs Cmaj7 vs
 *   Csus2/Csus4, A vs Am, Cadd9 vs Csus2, C5 vs C or Cm), or
 * - exactly the same pitch classes with different roots (C6 vs Am7, the
 *   symmetric dim7 chords Cdim7 = E♭dim7 = G♭dim7 = Adim7, and the symmetric
 *   augmented chords Caug = Eaug = A♭aug).
 */
export function areNearIdenticalChords(a: ChordVoicing, b: ChordVoicing): boolean {
  const setA = new Set(a.pitchClasses);
  const setB = new Set(b.pitchClasses);
  if (setA.size === setB.size && [...setA].every((pc) => setB.has(pc))) {
    return true;
  }
  if (a.rootPc !== b.rootPc) return false;
  let shared = 0;
  for (const pc of setB) {
    if (setA.has(pc)) shared++;
  }
  return shared >= 2;
}

/**
 * Pitch classes clearly present in a normalised chroma vector. computeChroma
 * zeroes bins under 18% of the strongest, so anything left is a heard note.
 */
export function heardPitchClasses(chroma: readonly number[]): Set<number> {
  const heard = new Set<number>();
  chroma.forEach((v, pc) => {
    if (v > 0.2) heard.add(pc);
  });
  return heard;
}

/**
 * True when the heard notes fit the target chord: at least two different chord
 * tones are heard and nothing outside the chord is heard. In that case the
 * checker never suggests a wrong chord, even if one string was missed.
 */
export function heardNotesFitChord(chroma: readonly number[], target: ChordVoicing): boolean {
  const heard = heardPitchClasses(chroma);
  if (heard.size < 2) return false;
  const tones = new Set(target.pitchClasses);
  for (const pc of heard) {
    if (!tones.has(pc)) return false;
  }
  return true;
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
  if (verdict === "unsure") {
    const unsure = results.filter((r) => r.status === "unsure");
    if (unsure.length === 1 && unsure[0]!.spec.noteName) {
      const s = unsure[0]!.spec;
      return "Didn't quite catch the " + ordinal(s.stringNumber) + " string (" + s.noteName + "). Strum again.";
    }
    return "Some strings were quiet. Strum again firmly and let them ring.";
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
 * When a StrumHistory is supplied, missing strings are only marked orange
 * ("missing") after two consecutive strums agree they are confidently absent,
 * and a string heard on the previous strum stays neutral ("unsure") on a
 * single weak strum.
 */
export function analyzeChordSpectrum(
  mags: Float32Array,
  sampleRate: number,
  fftSize: number,
  target: ChordVoicing,
  catalog: readonly ChordVoicing[] = CHORDS_BY_INSTRUMENT[target.instrument],
  history?: StrumHistory,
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
  const prelim = new Map<
    number,
    { effectiveMag: number; snr: number; cents: number; rawSnr: number; lowAssisted: boolean; limits: RegisterLimits }
  >();
  let maxEffectiveMag = 0;

  for (const item of sortedUnique) {
    const raw = rawByMidi.get(item.midi)!;
    const limits = registerLimits(item.freqHz);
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

    if (item.freqHz < CHORD_THRESHOLDS.lowCutoffHz && snr < limits.minSnr) {
      const sharesOctave = expectedMidiSet.has(item.midi + 12);
      const minFund = sharesOctave
        ? CHORD_THRESHOLDS.lowSharedOctaveFundMinSnr
        : CHORD_THRESHOLDS.lowFundMinSnr;

      if (raw.rawSnr >= minFund) {
        const h2 = findPeakAround(mags, item.freqHz * 2, sampleRate, fftSize);
        const h2Noise = localNoiseFloor(mags, item.freqHz * 2, sampleRate, fftSize);
        const h2Snr = h2.mag / h2Noise;

        const h3 = findPeakAround(mags, item.freqHz * 3, sampleRate, fftSize);
        const h3Noise = localNoiseFloor(mags, item.freqHz * 3, sampleRate, fftSize);
        const h3Snr = h3.mag / h3Noise;

        const bestHarmSnr = Math.max(h2Snr, h3Snr);
        const bestHarmMag = h2Snr >= h3Snr ? h2.mag : h3.mag;

        if (!sharesOctave && bestHarmSnr >= limits.minSnr) {
          snr = Math.max(snr, bestHarmSnr * 0.85);
          effectiveMag = Math.max(effectiveMag, bestHarmMag * 0.55);
          lowAssisted = true;
        } else if (sharesOctave && bestHarmSnr >= 5.5) {
          // Fundamental is clearly above noise and upper harmonics confirm the string.
          snr = Math.max(snr, Math.min(raw.rawSnr * 1.9, 6.0));
          effectiveMag = Math.max(effectiveMag, bestHarmMag * 0.35);
          lowAssisted = true;
        }
      }
    }

    prelim.set(item.midi, {
      effectiveMag,
      snr,
      cents: raw.peak.cents,
      rawSnr: raw.rawSnr,
      lowAssisted,
      limits,
    });

    if (effectiveMag > maxEffectiveMag) {
      maxEffectiveMag = effectiveMag;
    }

    if (
      strongestRawMag >= CHORD_THRESHOLDS.minSpectrumPeak &&
      snr >= limits.minSnr
    ) {
      detectedLower.push({ freqHz: raw.peak.freqHz, mag: raw.peak.mag });
    }
  }

  const evalByMidi = new Map<
    number,
    {
      rawStatus: "ringing" | "unsure" | "missing";
      confidentAbsent: boolean;
      snr: number;
      effectiveMag: number;
      cents: number | null;
    }
  >();

  for (const item of sortedUnique) {
    const p = prelim.get(item.midi)!;
    const rel = maxEffectiveMag > 0 ? p.effectiveMag / maxEffectiveMag : 0;
    const hasSignal = strongestRawMag >= CHORD_THRESHOLDS.minSpectrumPeak;
    const ringing =
      hasSignal &&
      p.snr >= p.limits.minSnr &&
      (rel >= p.limits.minRel || p.lowAssisted);
    const borderline =
      !ringing &&
      hasSignal &&
      (p.snr >= p.limits.unsureSnr || (p.snr >= p.limits.minSnr && rel >= p.limits.minRel * 0.4));
    const rawStatus: "ringing" | "unsure" | "missing" = ringing
      ? "ringing"
      : borderline
        ? "unsure"
        : "missing";

    evalByMidi.set(item.midi, {
      rawStatus,
      confidentAbsent: !ringing && !borderline,
      snr: p.snr,
      effectiveMag: p.effectiveMag,
      cents: ringing ? p.cents : null,
    });
  }

  const rawRingingCount = activeSpecs.filter(
    (s) => evalByMidi.get(s.midi)!.rawStatus === "ringing",
  ).length;
  const expectedCount = activeSpecs.length;
  const isUnclearStrum =
    rawRingingCount === 0 || (rawRingingCount === 1 && expectedCount >= 4);

  if (history && history.chordId !== target.id) {
    resetStrumHistory(history, target.id);
  }

  const nextHeard = new Set<number>();
  const strings: StringResult[] = target.strings.map((spec) => {
    if (spec.midi === null) {
      return { spec, status: "muted", snr: 0, relativeLevel: 0, cents: null };
    }
    const ev = evalByMidi.get(spec.midi)!;
    const rel = maxEffectiveMag > 0 ? ev.effectiveMag / maxEffectiveMag : 0;
    let status: StringVerdict = ev.rawStatus;

    if (history && !isUnclearStrum) {
      const num = spec.stringNumber;
      if (ev.rawStatus === "ringing") {
        status = "ringing";
        history.consecutiveAbsent.set(num, 0);
        nextHeard.add(num);
      } else if (history.prevHeard.has(num)) {
        // Never flip a previously heard string straight to orange on one weak strum.
        status = "unsure";
        history.consecutiveAbsent.set(num, ev.confidentAbsent ? 1 : 0);
      } else if (ev.confidentAbsent) {
        const count = (history.consecutiveAbsent.get(num) ?? 0) + 1;
        history.consecutiveAbsent.set(num, count);
        status = count >= 2 ? "missing" : "unsure";
      } else {
        status = "unsure";
        history.consecutiveAbsent.set(
          num,
          Math.min(1, history.consecutiveAbsent.get(num) ?? 0),
        );
      }
    }

    return {
      spec,
      status,
      snr: ev.snr,
      relativeLevel: rel,
      cents: ev.cents,
    };
  });

  if (history && !isUnclearStrum) {
    history.prevHeard = nextHeard;
  }

  const ringingCount = strings.filter((s) => s.status === "ringing").length;
  const missingCount = strings.filter((s) => s.status === "missing").length;
  const unsureStrings = strings.filter((s) => s.status === "unsure");

  const detectedAbsCents: number[] = [];
  for (const ev of evalByMidi.values()) {
    if (ev.rawStatus === "ringing" && ev.cents !== null) {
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
    if (areNearIdenticalChords(target, candidate)) continue;
    const score = cosineSimilarity(chroma, chordTemplate(candidate));
    if (!bestOther || score > bestOther.score) {
      bestOther = { chord: candidate, score };
    }
  }

  let wrongChord: WrongChordMatch | null = null;
  if (
    bestOther &&
    ringingCount < expectedCount &&
    !heardNotesFitChord(chroma, target) &&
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
  } else if (isUnclearStrum) {
    verdict = "unclear";
    headline = "Try again – " + ringingCount + " of " + expectedCount + " notes heard";
  } else if (missingCount > 0) {
    verdict = "almost";
    headline = "Almost – " + ringingCount + " of " + expectedCount + " notes ringing";
  } else {
    verdict = "unsure";
    if (unsureStrings.length === 1) {
      headline = "Didn't quite catch the " + ordinal(unsureStrings[0]!.spec.stringNumber) + " string";
    } else {
      headline = "Strum again – " + ringingCount + " of " + expectedCount + " notes heard";
    }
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

/**
 * Convenience wrapper for analysing a sequence of post-onset FFT frames
 * (e.g. 80–700 ms) using top-2 peak-hold accumulation.
 */
export function analyzeChordFrames(
  frames: readonly Float32Array[],
  sampleRate: number,
  fftSize: number,
  target: ChordVoicing,
  catalog: readonly ChordVoicing[] = CHORDS_BY_INSTRUMENT[target.instrument],
  history?: StrumHistory,
): ChordAnalysis {
  const combined = combinePeakHoldFrames(frames);
  return analyzeChordSpectrum(combined, sampleRate, fftSize, target, catalog, history);
}
