import { PitchDetector } from "pitchy";

export const ANALYSIS_BUFFER_SIZE = 4096;
/** Longer window so bass E1, including a flat note near 32 Hz, still has enough cycles. */
export const BASS_BUFFER_SIZE = 8192;
export const MIN_CLARITY = 0.72;
export const MIN_VOLUME_DB = -58;
/** Guitar and ukulele keep an open frequency window, matching the previous detector. */
export const DEFAULT_MIN_FREQUENCY = 0;
export const DEFAULT_MAX_FREQUENCY = Number.POSITIVE_INFINITY;
/** Bass E1 can sit near 32 Hz when flat; G2's folded 2nd harmonic stays under this ceiling. */
export const BASS_MIN_FREQUENCY = 30;
export const BASS_MAX_FREQUENCY = 280;
/** Violin E5 is 659 Hz; sharp detuning still stays under this ceiling. */
export const VIOLIN_MIN_FREQUENCY = 140;
export const VIOLIN_MAX_FREQUENCY = 1200;
export const VIOLA_MIN_FREQUENCY = 90;
export const VIOLA_MAX_FREQUENCY = 900;
/** Cello C2 can sit near 45 Hz when flat. */
export const CELLO_MIN_FREQUENCY = 42;
export const CELLO_MAX_FREQUENCY = 500;
export const CELLO_BUFFER_SIZE = 8192;
/** 7-string and baritone B1 is 61.74 Hz; a flat note can sit near 42 Hz. */
export const LOW_B_MIN_FREQUENCY = 42;
export const LOW_B_BUFFER_SIZE = 8192;
/** 5-string bass B0 is 30.87 Hz; a flat note can sit near 24 Hz. */
export const FIVE_STRING_BASS_MIN_FREQUENCY = 24;
export const FIVE_STRING_BASS_BUFFER_SIZE = 8192;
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
/** Boost only when the raw frame is above this, so silence is not amplified into false pitches. */
export const NORMALIZE_MIN_RMS = 0.0012;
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
