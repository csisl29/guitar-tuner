import { PitchDetector } from "pitchy";

export const ANALYSIS_BUFFER_SIZE = 4096;
export const MIN_CLARITY = 0.72;
export const MIN_VOLUME_DB = -58;
/** Guitar and guitalele keep an open frequency window, matching the previous detector. */
export const DEFAULT_MIN_FREQUENCY = 0;
export const DEFAULT_MAX_FREQUENCY = Number.POSITIVE_INFINITY;
/** Chromatic covers C1 (~32.7 Hz) through B6 (~1975.5 Hz). */
export const CHROMATIC_MIN_FREQUENCY = 32;
export const CHROMATIC_MAX_FREQUENCY = 2000;
export const CHROMATIC_BUFFER_SIZE = 8192;
export const CHROMATIC_HIGHPASS_HZ = 22;
export const CHROMATIC_LOWPASS_HZ = 2500;
/** Standard 17-key C major kalimba spans C4 (261.63 Hz) through E6 (1318.51 Hz). */
export const KALIMBA_MIN_FREQUENCY = 180;
export const KALIMBA_MAX_FREQUENCY = 1800;
export const KALIMBA_HIGHPASS_HZ = 120;
export const KALIMBA_LOWPASS_HZ = 2500;
/** 16-string lyre harp G3 (~196 Hz) to A5 (~880 Hz); also covers 19-string F3 (~175 Hz) to C6 (~1047 Hz). */
export const LYRE_HARP_MIN_FREQUENCY = 130;
export const LYRE_HARP_MAX_FREQUENCY = 1400;
export const LYRE_HARP_HIGHPASS_HZ = 100;
export const LYRE_HARP_LOWPASS_HZ = 2500;
/** 21-string guzheng D2 (~73 Hz) to D6 (~1175 Hz). Longer window for the low D2/E2 strings. */
export const GUZHENG_MIN_FREQUENCY = 55;
export const GUZHENG_MAX_FREQUENCY = 1600;
export const GUZHENG_BUFFER_SIZE = 8192;
export const GUZHENG_HIGHPASS_HZ = 40;
export const GUZHENG_LOWPASS_HZ = 3000;
/** Boost only when the raw frame is above this, so silence is not amplified into false pitches. */
/** Lowered from 0.0012 so quiet, enhancement-gated desktop plucks are still boosted. */
export const NORMALIZE_MIN_RMS = 0.0008;
export const NORMALIZE_TARGET_RMS = 0.08;
/** MPM relative peak threshold k. Keep high so harmonic-rich guitar locks to the fundamental. */
export const MPM_PEAK_THRESHOLD = 0.92;

export interface PitchReading {
  frequency: number;
  clarity: number;
}

export function createPitchDetector(
  bufferSize = ANALYSIS_BUFFER_SIZE,
): PitchDetector<Float32Array> {
  const detector = PitchDetector.forFloat32Array(bufferSize);
  detector.clarityThreshold = MPM_PEAK_THRESHOLD;
  detector.minVolumeDecibels = MIN_VOLUME_DB;
  return detector;
}

export function detectPitch(
  detector: PitchDetector<Float32Array>,
  buffer: Float32Array,
  sampleRate: number,
  minFrequency = DEFAULT_MIN_FREQUENCY,
  maxFrequency = DEFAULT_MAX_FREQUENCY,
): PitchReading | null {
  if (buffer.length !== detector.inputLength || sampleRate <= 0) {
    return null;
  }

  const [frequency, clarity] = detector.findPitch(buffer, sampleRate);
  if (!Number.isFinite(frequency) || frequency <= 0 || clarity < MIN_CLARITY) {
    return null;
  }
  if (frequency < minFrequency || frequency > maxFrequency) {
    return null;
  }

  return { frequency, clarity };
}

export function computeRms(buffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) {
    const sample = buffer[i]!;
    sum += sample * sample;
  }
  return Math.sqrt(sum / buffer.length);
}

/**
 * Copy and gently boost a quiet frame for pitch detection.
 * Loud phone frames are left unchanged so existing tuning behavior stays intact.
 */
export function normalizeForDetection(buffer: Float32Array): Float32Array {
  const copy = new Float32Array(buffer.length);
  const rms = computeRms(buffer);
  let peak = 0;
  for (let i = 0; i < buffer.length; i++) {
    peak = Math.max(peak, Math.abs(buffer[i]!));
  }

  if (rms < NORMALIZE_MIN_RMS || peak <= 0) {
    copy.set(buffer);
    return copy;
  }

  const gain = Math.min(NORMALIZE_TARGET_RMS / rms, 0.95 / peak);
  if (gain <= 1) {
    copy.set(buffer);
    return copy;
  }

  for (let i = 0; i < buffer.length; i++) {
    copy[i] = buffer[i]! * gain;
  }
  return copy;
}
