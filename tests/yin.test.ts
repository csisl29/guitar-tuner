import { describe, expect, it } from "vitest";
import { detectPitchYin } from "../src/pitch/yin";
import { centsOff, detune, midiToFrequency, STANDARD_STRINGS } from "../src/pitch/notes";
import { centsError, guitarWave, sineWave } from "./helpers";

const SAMPLE_RATES = [44100, 48000];
const BUFFER = 4096;

describe("YIN pitch detection", () => {
  for (const sampleRate of SAMPLE_RATES) {
    for (const guitarString of STANDARD_STRINGS) {
      const frequency = midiToFrequency(guitarString.midi, 440);

      it(`detects ${guitarString.label} (${frequency.toFixed(2)} Hz) at ${sampleRate} Hz`, () => {
        const result = detectPitchYin(sineWave(frequency, sampleRate, BUFFER), sampleRate);
        expect(result).not.toBeNull();
        expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(3);
      });

      it(`detects slightly flat ${guitarString.label} at ${sampleRate} Hz`, () => {
        const flat = detune(frequency, -12);
        const result = detectPitchYin(sineWave(flat, sampleRate, BUFFER), sampleRate);
        expect(result).not.toBeNull();
        expect(Math.abs(centsOff(result!.frequency, flat))).toBeLessThan(3);
        expect(centsOff(result!.frequency, frequency)).toBeLessThan(-8);
      });

      it(`detects slightly sharp ${guitarString.label} at ${sampleRate} Hz`, () => {
        const sharp = detune(frequency, 11);
        const result = detectPitchYin(sineWave(sharp, sampleRate, BUFFER), sampleRate);
        expect(result).not.toBeNull();
        expect(Math.abs(centsOff(result!.frequency, sharp))).toBeLessThan(3);
        expect(centsOff(result!.frequency, frequency)).toBeGreaterThan(7);
      });

      it(`tracks harmonic-rich ${guitarString.label} without octave error at ${sampleRate} Hz`, () => {
        const result = detectPitchYin(guitarWave(frequency, sampleRate, BUFFER), sampleRate);
        expect(result).not.toBeNull();
        expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(5);
      });
    }
  }

  it("detects low E at 82.41 Hz cleanly", () => {
    const frequency = midiToFrequency(40, 440);
    expect(frequency).toBeCloseTo(82.4069, 3);
    const result = detectPitchYin(guitarWave(frequency, 48000, BUFFER), 48000);
    expect(result).not.toBeNull();
    expect(result!.frequency).toBeGreaterThan(80);
    expect(result!.frequency).toBeLessThan(85);
    expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(4);
  });

  it("returns null for silence", () => {
    const result = detectPitchYin(new Float32Array(BUFFER), 48000);
    expect(result).toBeNull();
  });
});
