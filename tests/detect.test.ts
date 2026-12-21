import { describe, expect, it } from "vitest";
import {
  ANALYSIS_BUFFER_SIZE,
  MIN_VOLUME_DB,
  computeRms,
  createPitchDetector,
  detectPitch,
  normalizeForDetection,
} from "../src/pitch/detect";
import { micConstraints } from "../src/audio/engine";
import { matchGuitarString } from "../src/pitch/match";
import { centsOff, detune, midiToFrequency, STANDARD_STRINGS } from "../src/pitch/notes";
import { centsError, concatBuffers, guitarWave, sineWave } from "./helpers";

const SAMPLE_RATES = [44100, 48000];

describe("pitchy MPM detection", () => {
  for (const sampleRate of SAMPLE_RATES) {
    for (const guitarString of STANDARD_STRINGS) {
      const frequency = midiToFrequency(guitarString.midi, 440);

      it(`detects harmonic-rich ${guitarString.label} at ${sampleRate} Hz`, () => {
        const detector = createPitchDetector();
        const result = detectPitch(
          detector,
          guitarWave(frequency, sampleRate, ANALYSIS_BUFFER_SIZE),
          sampleRate,
        );
        expect(result).not.toBeNull();
        expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(5);
      });
    }
  }

  it("detects low E down to about 65 Hz", () => {
    const detector = createPitchDetector();
    const result = detectPitch(detector, guitarWave(65, 48000, ANALYSIS_BUFFER_SIZE), 48000);
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, 65))).toBeLessThan(3);
  });

  it("detects a quiet phone-mic level acoustic note", () => {
    const detector = createPitchDetector();
    const quiet = guitarWave(110, 48000, ANALYSIS_BUFFER_SIZE, { amplitude: 0.02, decay: true });
    expect(computeRms(quiet)).toBeGreaterThan(0.003);
    const result = detectPitch(detector, quiet, 48000);
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, 110))).toBeLessThan(8);
  });

  it("detects a decaying harmonic-rich pluck", () => {
    const detector = createPitchDetector();
    const pluck = guitarWave(82.41, 48000, ANALYSIS_BUFFER_SIZE, { decay: true });
    const result = detectPitch(detector, pluck, 48000);
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, 82.41))).toBeLessThan(8);
  });

  it("tracks rapid repeated plucks without stalling on the previous window", () => {
    const detector = createPitchDetector();
    const first = guitarWave(110, 48000, ANALYSIS_BUFFER_SIZE, { decay: true });
    const gap = new Float32Array(800);
    const second = guitarWave(detune(110, -18), 48000, ANALYSIS_BUFFER_SIZE, { decay: true });
    const stream = concatBuffers([first, gap, second]);

    const firstWindow = stream.subarray(0, ANALYSIS_BUFFER_SIZE);
    const secondWindow = stream.subarray(stream.length - ANALYSIS_BUFFER_SIZE);
    const firstPitch = detectPitch(detector, firstWindow, 48000);
    const secondPitch = detectPitch(detector, secondWindow, 48000);

    expect(firstPitch).not.toBeNull();
    expect(secondPitch).not.toBeNull();
    expect(centsOff(secondPitch!.frequency, 110)).toBeLessThan(-10);
  });

  it("returns null for silence", () => {
    const detector = createPitchDetector();
    const result = detectPitch(detector, new Float32Array(ANALYSIS_BUFFER_SIZE), 48000);
    expect(result).toBeNull();
  });

  it("still detects a clean sine for high E4", () => {
    const detector = createPitchDetector();
    const e4 = midiToFrequency(64, 440);
    const result = detectPitch(detector, sineWave(e4, 44100, ANALYSIS_BUFFER_SIZE), 44100);
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, e4))).toBeLessThan(4);
  });
});

describe("harmonic-rich guitar with a louder 2nd harmonic", () => {
  for (const guitarString of STANDARD_STRINGS) {
    const frequency = midiToFrequency(guitarString.midi, 440);

    it(`locks ${guitarString.label} to the true pitch at 48 kHz`, () => {
      const detector = createPitchDetector();
      const result = detectPitch(
        detector,
        guitarWave(frequency, 48000, ANALYSIS_BUFFER_SIZE, { strongSecondHarmonic: true }),
        48000,
      );
      expect(result).not.toBeNull();
      expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(3);
    });
  }
});

describe("quiet laptop-mic frames", () => {
  it("lowers the detector volume floor for quieter laptop mics", () => {
    expect(MIN_VOLUME_DB).toBe(-58);
  });

  it("boosts a quiet frame without changing a loud phone frame", () => {
    const quiet = guitarWave(110, 48000, ANALYSIS_BUFFER_SIZE, { amplitude: 0.004 });
    const loud = guitarWave(110, 48000, ANALYSIS_BUFFER_SIZE, { amplitude: 0.4 });
    const boosted = normalizeForDetection(quiet);
    const unchanged = normalizeForDetection(loud);

    expect(computeRms(quiet)).toBeLessThan(0.02);
    expect(computeRms(boosted)).toBeGreaterThan(computeRms(quiet) * 2);
    expect(computeRms(unchanged)).toBeCloseTo(computeRms(loud), 5);
  });

  it("does not amplify near-silence into a fake pitch", () => {
    const silence = new Float32Array(ANALYSIS_BUFFER_SIZE);
    const normalized = normalizeForDetection(silence);
    expect(computeRms(normalized)).toBe(0);
    expect(detectPitch(createPitchDetector(), normalized, 48000)).toBeNull();
  });

  for (const guitarString of STANDARD_STRINGS.slice(0, 2)) {
    const frequency = midiToFrequency(guitarString.midi, 440);

    it(`locks quiet bass-rolled ${guitarString.label} when the 2nd harmonic is stronger`, () => {
      const detector = createPitchDetector();
      const quiet = guitarWave(frequency, 48000, ANALYSIS_BUFFER_SIZE, {
        amplitude: 0.006,
        strongSecondHarmonic: true,
      });
      const result = detectPitch(detector, normalizeForDetection(quiet), 48000);
      expect(result).not.toBeNull();
      const match = matchGuitarString(result!.frequency, 440, guitarString.number === 6 ? 0 : 1);
      expect(match?.guitarString.label).toBe(guitarString.label);
      expect(Math.abs(match!.cents)).toBeLessThan(6);
    });
  }
});

describe("raw microphone constraints", () => {
  it("asks for unprocessed audio without forcing a mono beamforming channel", () => {
    const constraints = micConstraints();
    expect(constraints.echoCancellation).toBe(false);
    expect(constraints.noiseSuppression).toBe(false);
    expect(constraints.autoGainControl).toBe(false);
    expect(constraints).not.toHaveProperty("channelCount");
    expect(constraints).toMatchObject({ voiceIsolation: false });
  });

  it("can omit voiceIsolation for older browsers", () => {
    expect(micConstraints(undefined, false)).not.toHaveProperty("voiceIsolation");
  });
});

describe("selected-string folding", () => {
  it("folds a 2nd-harmonic low E reading back onto E2", () => {
    const e2 = midiToFrequency(40, 440);
    const match = matchGuitarString(e2 * 2, 440, 0);
    expect(match?.guitarString.label).toBe("E2");
    expect(Math.abs(match!.cents)).toBeLessThan(4);
  });
});
