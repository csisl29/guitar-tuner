export interface YinOptions {
  threshold?: number;
  minFreq?: number;
  maxFreq?: number;
}

export interface YinResult {
  frequency: number;
  clarity: number;
  tau: number;
}

const DEFAULT_THRESHOLD = 0.12;
const DEFAULT_MIN_FREQ = 70;
const DEFAULT_MAX_FREQ = 800;

/**
 * YIN fundamental frequency estimator (de Cheveigné & Kawahara, 2002).
 * Uses the cumulative mean normalized difference so guitar harmonics
 * do not pull the estimate up an octave.
 */
export function detectPitchYin(
  buffer: Float32Array,
  sampleRate: number,
  options: YinOptions = {},
): YinResult | null {
  const threshold = options.threshold ?? DEFAULT_THRESHOLD;
  const minFreq = options.minFreq ?? DEFAULT_MIN_FREQ;
  const maxFreq = options.maxFreq ?? DEFAULT_MAX_FREQ;

  if (buffer.length < 64 || sampleRate <= 0) {
    return null;
  }

  const tauMin = Math.max(2, Math.floor(sampleRate / maxFreq));
  const tauMax = Math.min(
    Math.floor(buffer.length / 2),
    Math.ceil(sampleRate / minFreq),
  );

  if (tauMax <= tauMin + 2) {
    return null;
  }

  const yinBuffer = new Float32Array(tauMax + 1);
  differenceFunction(buffer, yinBuffer, tauMax);
  cumulativeMeanNormalize(yinBuffer, tauMax);

  const tau = absoluteThreshold(yinBuffer, tauMin, tauMax, threshold);
  if (tau < 0) {
    return null;
  }

  const betterTau = parabolicInterpolation(yinBuffer, tau, tauMax);
  if (betterTau <= 0) {
    return null;
  }

  const frequency = sampleRate / betterTau;
  if (frequency < minFreq * 0.95 || frequency > maxFreq * 1.05) {
    return null;
  }

  const clarity = Math.max(0, Math.min(1, 1 - yinBuffer[tau]!));
  return { frequency, clarity, tau: betterTau };
}

export function computeRms(buffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) {
    const sample = buffer[i]!;
    sum += sample * sample;
  }
  return Math.sqrt(sum / buffer.length);
}

function differenceFunction(
  buffer: Float32Array,
  yinBuffer: Float32Array,
  tauMax: number,
): void {
  const window = buffer.length - tauMax;
  yinBuffer[0] = 0;

  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let i = 0; i < window; i++) {
      const delta = buffer[i]! - buffer[i + tau]!;
      sum += delta * delta;
    }
    yinBuffer[tau] = sum;
  }
}

function cumulativeMeanNormalize(yinBuffer: Float32Array, tauMax: number): void {
  yinBuffer[0] = 1;
  let runningSum = 0;

  for (let tau = 1; tau <= tauMax; tau++) {
    runningSum += yinBuffer[tau]!;
    yinBuffer[tau] = runningSum === 0 ? 1 : (yinBuffer[tau]! * tau) / runningSum;
  }
}

function absoluteThreshold(
  yinBuffer: Float32Array,
  tauMin: number,
  tauMax: number,
  threshold: number,
): number {
  for (let tau = tauMin; tau <= tauMax; tau++) {
    if (yinBuffer[tau]! < threshold) {
      while (tau + 1 <= tauMax && yinBuffer[tau + 1]! < yinBuffer[tau]!) {
        tau++;
      }
      return tau;
    }
  }

  let bestTau = tauMin;
  let bestValue = yinBuffer[tauMin]!;
  for (let tau = tauMin + 1; tau <= tauMax; tau++) {
    if (yinBuffer[tau]! < bestValue) {
      bestValue = yinBuffer[tau]!;
      bestTau = tau;
    }
  }

  return bestValue < 0.45 ? bestTau : -1;
}

function parabolicInterpolation(
  yinBuffer: Float32Array,
  tau: number,
  tauMax: number,
): number {
  if (tau <= 1 || tau >= tauMax) {
    return tau;
  }

  const s0 = yinBuffer[tau - 1]!;
  const s1 = yinBuffer[tau]!;
  const s2 = yinBuffer[tau + 1]!;
  const denom = 2 * (2 * s1 - s2 - s0);
  if (Math.abs(denom) < 1e-12) {
    return tau;
  }

  const shift = (s2 - s0) / denom;
  if (Math.abs(shift) >= 1) {
    return tau;
  }
  return tau + shift;
}
