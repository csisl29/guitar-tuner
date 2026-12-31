import { type ChordVoicing } from "../src/chords/catalog";

/** Deterministic PRNG (mulberry32) for reproducible synthetic audio tests. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Synthesises a plucked string using Karplus-Strong with fractional-delay
 * allpass/linear tuning so the fundamental matches freqHz within ~1 cent.
 */
export function synthPluckedString(
  freqHz: number,
  durationSec: number,
  sampleRate: number,
  seed = 1,
  damping = 0.996,
  gain = 0.25,
): Float32Array {
  const len = Math.floor(durationSec * sampleRate);
  const out = new Float32Array(len);
  const rand = mulberry32(seed);
  const exactDelay = sampleRate / freqHz - 0.5;
  const nInt = Math.max(2, Math.floor(exactDelay));
  const frac = exactDelay - nInt;
  const buf = new Float32Array(nInt + 1);

  // Band-limited noise burst to excite realistic harmonics without harsh DC
  let mean = 0;
  for (let i = 0; i <= nInt; i++) {
    buf[i] = rand() * 2 - 1;
    mean += buf[i]!;
  }
  mean /= nInt + 1;
  for (let i = 0; i <= nInt; i++) {
    buf[i] = buf[i]! - mean;
  }
  // Blend a realistic pluck shape (fundamental + natural harmonic rolloff)
  for (let pass = 0; pass < 3; pass++) {
    const prev = Float32Array.from(buf);
    for (let i = 0; i <= nInt; i++) {
      const a = prev[(i - 1 + buf.length) % buf.length]!;
      const b = prev[i]!;
      const c = prev[(i + 1) % buf.length]!;
      buf[i] = 0.25 * a + 0.5 * b + 0.25 * c;
    }
  }
  for (let i = 0; i <= nInt; i++) {
    buf[i] = buf[i]! * 0.55 + 0.45 * Math.sin((2 * Math.PI * i) / buf.length);
  }

  let ptr = 0;
  const bufLen = buf.length;
  for (let i = 0; i < len; i++) {
    const i0 = ptr;
    const i1 = (ptr + 1) % bufLen;
    const i2 = (ptr + 2) % bufLen;
    const s0 = buf[i0]!;
    const s1 = buf[i1]!;
    const s2 = buf[i2]!;
    // Linear fractional delay + Karplus-Strong 2-point averaging filter
    const delayed0 = s0 * (1 - frac) + s1 * frac;
    const delayed1 = s1 * (1 - frac) + s2 * frac;
    const filtered = 0.5 * (delayed0 + delayed1) * damping;
    out[i] = delayed0 * gain;
    buf[ptr] = filtered;
    ptr = i1;
  }
  return out;
}

export interface SynthChordOptions {
  sampleRate?: number;
  durationSec?: number;
  /** 1-indexed string numbers to omit (simulate muted/missing strings). */
  omitStrings?: number[];
  /** Detune all strings by this many cents. */
  detuneCents?: number;
  /** Room noise RMS level. */
  noiseLevel?: number;
  /** Strum stagger between strings in seconds. */
  strumStaggerSec?: number;
}

export function synthChordWaveform(
  chord: ChordVoicing,
  opts: SynthChordOptions = {},
): Float32Array {
  const sampleRate = opts.sampleRate ?? 48000;
  const durationSec = opts.durationSec ?? 0.9;
  const omit = new Set(opts.omitStrings ?? []);
  const detuneRatio = 2 ** ((opts.detuneCents ?? 0) / 1200);
  const noiseLevel = opts.noiseLevel ?? 0.0015;
  const stagger = opts.strumStaggerSec ?? 0.015;

  const totalSamples = Math.floor(durationSec * sampleRate);
  const mix = new Float32Array(totalSamples);
  const rand = mulberry32(4242);

  for (let i = 0; i < totalSamples; i++) {
    mix[i] = (rand() * 2 - 1) * noiseLevel;
  }

  let playedIdx = 0;
  for (const s of chord.strings) {
    if (s.frequencyHz === null || omit.has(s.stringNumber)) continue;
    const freq = s.frequencyHz * detuneRatio;
    const startSample = Math.floor(playedIdx * stagger * sampleRate);
    const remSec = Math.max(0.1, durationSec - playedIdx * stagger);
    // Slightly gentler damping on higher strings to match acoustic physics
    const damping = freq < 160 ? 0.9975 : 0.9955;
    const pluck = synthPluckedString(
      freq,
      remSec,
      sampleRate,
      100 + s.stringNumber * 31 + Math.round(freq),
      damping,
      0.24,
    );
    for (let i = 0; i < pluck.length && startSample + i < totalSamples; i++) {
      mix[startSample + i] = mix[startSample + i]! + pluck[i]!;
    }
    playedIdx++;
  }

  return mix;
}

/** In-place radix-2 Cooley-Tukey FFT. */
function fftRadix2(re: Float32Array, im: Float32Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tr = re[i]!; re[i] = re[j]!; re[j] = tr;
      const ti = im[i]!; im[i] = im[j]!; im[j] = ti;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const angle = (-2 * Math.PI) / len;
    const wRe = Math.cos(angle);
    const wIm = Math.sin(angle);
    for (let i = 0; i < n; i += len) {
      let uRe = 1;
      let uIm = 0;
      for (let j = 0; j < half; j++) {
        const a = i + j;
        const b = a + half;
        const vRe = re[b]! * uRe - im[b]! * uIm;
        const vIm = re[b]! * uIm + im[b]! * uRe;
        re[b] = re[a]! - vRe;
        im[b] = im[a]! - vIm;
        re[a] = re[a]! + vRe;
        im[a] = im[a]! + vIm;
        const nextRe = uRe * wRe - uIm * wIm;
        uIm = uRe * wIm + uIm * wRe;
        uRe = nextRe;
      }
    }
  }
}

/**
 * Computes an averaged Hann-windowed magnitude spectrum over a post-attack
 * slice of a waveform, mirroring ChordListener's capture window.
 */
export function waveformToSpectrum(
  samples: Float32Array,
  sampleRate = 48000,
  fftSize = 16384,
  startSec = 0.16,
  frames = 4,
  hopSamples = 2048,
): Float32Array {
  const bins = fftSize >> 1;
  const avg = new Float32Array(bins);
  const re = new Float32Array(fftSize);
  const im = new Float32Array(fftSize);
  const start = Math.floor(startSec * sampleRate);

  let used = 0;
  for (let f = 0; f < frames; f++) {
    const offset = start + f * hopSamples;
    if (offset + fftSize > samples.length) break;
    im.fill(0);
    for (let i = 0; i < fftSize; i++) {
      const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));
      re[i] = samples[offset + i]! * w;
    }
    fftRadix2(re, im);
    for (let k = 0; k < bins; k++) {
      avg[k] = avg[k]! + Math.hypot(re[k]!, im[k]!) / fftSize;
    }
    used++;
  }
  if (used > 0) {
    for (let k = 0; k < bins; k++) avg[k] = avg[k]! / used;
  }
  return avg;
}
