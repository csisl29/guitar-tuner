import { PitchDetector } from "pitchy";

export const ANALYSIS_BUFFER_SIZE = 2048;
export const MIN_CLARITY = 0.72;
export const MIN_VOLUME_DB = -48;

export interface PitchReading {
  frequency: number;
  clarity: number;
}

export function createPitchDetector(
  bufferSize = ANALYSIS_BUFFER_SIZE,
): PitchDetector<Float32Array> {
  const detector = PitchDetector.forFloat32Array(bufferSize);
  detector.clarityThreshold = 0.8;
  detector.minVolumeDecibels = MIN_VOLUME_DB;
  return detector;
}

export function detectPitch(
  detector: PitchDetector<Float32Array>,
  buffer: Float32Array,
  sampleRate: number,
): PitchReading | null {
  if (buffer.length !== detector.inputLength || sampleRate <= 0) {
    return null;
  }

  const [frequency, clarity] = detector.findPitch(buffer, sampleRate);
  if (!Number.isFinite(frequency) || frequency <= 0 || clarity < MIN_CLARITY) {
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
