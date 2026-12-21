import { describe, expect, it } from "vitest";
import {
  ANALYSIS_BUFFER_SIZE,
  createPitchDetector,
  detectPitch,
} from "../src/pitch/detect";
import { centsOff, detune, midiToFrequency, STANDARD_STRINGS } from "../src/pitch/notes";
import { centsError, guitarWave, sineWave } from "./helpers";

const SAMPLE_RATES = [44100, 48000];

describe("open-string pitch detection", () => {
  for (const sampleRate of SAMPLE_RATES) {
    for (const guitarString of STANDARD_STRINGS) {
      const frequency = midiToFrequency(guitarString.midi, 440);

      it(`detects ${guitarString.label} (${frequency.toFixed(2)} Hz) at ${sampleRate} Hz`, () => {
        const detector = createPitchDetector();
        const result = detectPitch(
          detector,
          sineWave(frequency, sampleRate, ANALYSIS_BUFFER_SIZE),
          sampleRate,
        );
        expect(result).not.toBeNull();
        expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(3);
      });

      it(`detects slightly flat ${guitarString.label} at ${sampleRate} Hz`, () => {
        const detector = createPitchDetector();
        const flat = detune(frequency, -12);
        const result = detectPitch(
          detector,
          sineWave(flat, sampleRate, ANALYSIS_BUFFER_SIZE),
          sampleRate,
        );
        expect(result).not.toBeNull();
        expect(Math.abs(centsOff(result!.frequency, flat))).toBeLessThan(3);
        expect(centsOff(result!.frequency, frequency)).toBeLessThan(-8);
      });

      it(`detects slightly sharp ${guitarString.label} at ${sampleRate} Hz`, () => {
        const detector = createPitchDetector();
        const sharp = detune(frequency, 11);
        const result = detectPitch(
          detector,
          sineWave(sharp, sampleRate, ANALYSIS_BUFFER_SIZE),
          sampleRate,
        );
        expect(result).not.toBeNull();
        expect(Math.abs(centsOff(result!.frequency, sharp))).toBeLessThan(3);
        expect(centsOff(result!.frequency, frequency)).toBeGreaterThan(7);
      });

      it(`tracks harmonic-rich ${guitarString.label} without octave error at ${sampleRate} Hz`, () => {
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
});
