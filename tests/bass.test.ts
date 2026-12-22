import { describe, expect, it } from "vitest";
import {
  BASS_BUFFER_SIZE,
  BASS_MAX_FREQUENCY,
  BASS_MIN_FREQUENCY,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  createPitchDetector,
  detectPitch,
} from "../src/pitch/detect";
import { BASS_FOLD_INDEXES, INSTRUMENTS } from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import { midiToFrequency, stringFrequency, BASS_STRINGS } from "../src/pitch/notes";
import { centsError, guitarWave } from "./helpers";

describe("bass guitar tuning", () => {
  it("uses standard 4-string EADG frequencies at A4 = 440", () => {
    expect(BASS_STRINGS.map((string) => string.label)).toEqual(["E1", "A1", "D2", "G2"]);
    expect(BASS_STRINGS.map((string) => string.midi)).toEqual([28, 33, 38, 43]);
    expect(stringFrequency(BASS_STRINGS[0]!)).toBeCloseTo(41.2, 1);
    expect(stringFrequency(BASS_STRINGS[1]!)).toBeCloseTo(55.0, 1);
    expect(stringFrequency(BASS_STRINGS[2]!)).toBeCloseTo(73.42, 1);
    expect(stringFrequency(BASS_STRINGS[3]!)).toBeCloseTo(98.0, 1);
  });

  it("keeps guitar and ukulele detection defaults unchanged", () => {
    expect(INSTRUMENTS["acoustic-guitar"].minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].maxFrequency).toBe(DEFAULT_MAX_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].bufferSize).toBe(4096);
    expect(INSTRUMENTS["acoustic-guitar"].highpassHz).toBe(55);
    expect(INSTRUMENTS.ukulele.minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS.ukulele.bufferSize).toBe(4096);
    expect(INSTRUMENTS["electric-guitar"].foldIndexes).toEqual(INSTRUMENTS["acoustic-guitar"].foldIndexes);
    expect(INSTRUMENTS["classical-guitar"].foldIndexes).toEqual(INSTRUMENTS["acoustic-guitar"].foldIndexes);
  });

  it("uses a bass-only frequency window and longer analysis buffer", () => {
    expect(INSTRUMENTS["bass-guitar"].minFrequency).toBe(BASS_MIN_FREQUENCY);
    expect(INSTRUMENTS["bass-guitar"].maxFrequency).toBe(BASS_MAX_FREQUENCY);
    expect(INSTRUMENTS["bass-guitar"].bufferSize).toBe(BASS_BUFFER_SIZE);
    expect(INSTRUMENTS["bass-guitar"].highpassHz).toBeLessThan(32);
  });

  for (const sampleRate of [44100, 48000]) {
    for (const bassString of BASS_STRINGS) {
      const frequency = midiToFrequency(bassString.midi, 440);

      it(`detects harmonic-rich ${bassString.label} at ${sampleRate} Hz`, () => {
        const detector = createPitchDetector(BASS_BUFFER_SIZE);
        const result = detectPitch(
          detector,
          guitarWave(frequency, sampleRate, BASS_BUFFER_SIZE),
          sampleRate,
          BASS_MIN_FREQUENCY,
          BASS_MAX_FREQUENCY,
        );
        expect(result).not.toBeNull();
        expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(5);
      });
    }
  }

  it("detects a flat bass E1 down to about 32 Hz", () => {
    const detector = createPitchDetector(BASS_BUFFER_SIZE);
    const result = detectPitch(
      detector,
      guitarWave(32, 48000, BASS_BUFFER_SIZE),
      48000,
      BASS_MIN_FREQUENCY,
      BASS_MAX_FREQUENCY,
    );
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, 32))).toBeLessThan(5);
  });

  it("matches each selected bass string and folds a 2nd-harmonic reading", () => {
    BASS_STRINGS.forEach((string, index) => {
      const frequency = midiToFrequency(string.midi, 440);
      const match = matchSelectedString(frequency, 440, index, BASS_STRINGS, BASS_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);

      const folded = matchSelectedString(frequency * 2, 440, index, BASS_STRINGS, BASS_FOLD_INDEXES);
      expect(folded?.guitarString.label).toBe(string.label);
      expect(Math.abs(folded!.cents)).toBeLessThan(4);
    });
  });
});
