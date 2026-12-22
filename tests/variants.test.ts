import { describe, expect, it } from "vitest";
import {
  ANALYSIS_BUFFER_SIZE,
  BASS_MAX_FREQUENCY,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  FIVE_STRING_BASS_BUFFER_SIZE,
  FIVE_STRING_BASS_MIN_FREQUENCY,
  LOW_B_BUFFER_SIZE,
  LOW_B_MIN_FREQUENCY,
  createPitchDetector,
  detectPitch,
} from "../src/pitch/detect";
import {
  BARITONE_FOLD_INDEXES,
  FIVE_STRING_BASS_FOLD_INDEXES,
  GUITAR_FOLD_INDEXES,
  INSTRUMENTS,
  SEVEN_STRING_FOLD_INDEXES,
  TWELVE_STRING_FOLD_INDEXES,
} from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import {
  BARITONE_STRINGS,
  FIVE_STRING_BASS_STRINGS,
  SEVEN_STRING_STRINGS,
  TWELVE_STRING_STRINGS,
  midiToFrequency,
  stringFrequency,
} from "../src/pitch/notes";
import { centsError, guitarWave } from "./helpers";

describe("remaining guitar and bass variants", () => {
  it("uses standard 12-string, 7-string, baritone, and 5-string bass frequencies", () => {
    expect(TWELVE_STRING_STRINGS.map((string) => string.midi)).toEqual([40, 45, 50, 55, 59, 64]);
    expect(TWELVE_STRING_STRINGS.map((string) => string.casual)).toEqual([
      "6 · E / e",
      "5 · A / a",
      "4 · D / d",
      "3 · G / g",
      "2 · B",
      "1 · E",
    ]);
    expect(SEVEN_STRING_STRINGS.map((string) => string.midi)).toEqual([35, 40, 45, 50, 55, 59, 64]);
    expect(stringFrequency(SEVEN_STRING_STRINGS[0]!)).toBeCloseTo(61.74, 1);
    expect(BARITONE_STRINGS.map((string) => string.midi)).toEqual([35, 40, 45, 50, 54, 59]);
    expect(stringFrequency(BARITONE_STRINGS[0]!)).toBeCloseTo(61.74, 1);
    expect(stringFrequency(BARITONE_STRINGS[4]!)).toBeCloseTo(185.0, 1);
    expect(FIVE_STRING_BASS_STRINGS.map((string) => string.midi)).toEqual([23, 28, 33, 38, 43]);
    expect(stringFrequency(FIVE_STRING_BASS_STRINGS[0]!)).toBeCloseTo(30.87, 1);
    expect(stringFrequency(FIVE_STRING_BASS_STRINGS[4]!)).toBeCloseTo(98.0, 1);
  });

  it("keeps existing tuner detector defaults unchanged", () => {
    expect(INSTRUMENTS["acoustic-guitar"].minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].maxFrequency).toBe(DEFAULT_MAX_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].bufferSize).toBe(ANALYSIS_BUFFER_SIZE);
    expect(INSTRUMENTS["acoustic-guitar"].highpassHz).toBe(55);
    expect(INSTRUMENTS["bass-guitar"].minFrequency).toBe(30);
    expect(INSTRUMENTS["bass-guitar"].bufferSize).toBe(8192);
    expect(INSTRUMENTS.ukulele.bufferSize).toBe(ANALYSIS_BUFFER_SIZE);
    expect(INSTRUMENTS.violin.maxFrequency).toBe(1200);
  });

  it("uses guitar defaults for 12-string and low-B / 5-string bass windows otherwise", () => {
    expect(INSTRUMENTS["twelve-string-guitar"].minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS["twelve-string-guitar"].foldIndexes).toBe(TWELVE_STRING_FOLD_INDEXES);
    expect(INSTRUMENTS["twelve-string-guitar"].foldIndexes).toEqual(GUITAR_FOLD_INDEXES);
    expect(INSTRUMENTS["seven-string-guitar"].minFrequency).toBe(LOW_B_MIN_FREQUENCY);
    expect(INSTRUMENTS["seven-string-guitar"].bufferSize).toBe(LOW_B_BUFFER_SIZE);
    expect(INSTRUMENTS["seven-string-guitar"].highpassHz).toBe(32);
    expect(INSTRUMENTS["seven-string-guitar"].foldIndexes).toEqual(SEVEN_STRING_FOLD_INDEXES);
    expect(INSTRUMENTS["baritone-guitar"].minFrequency).toBe(LOW_B_MIN_FREQUENCY);
    expect(INSTRUMENTS["baritone-guitar"].foldIndexes).toEqual(BARITONE_FOLD_INDEXES);
    expect(INSTRUMENTS["five-string-bass"].minFrequency).toBe(FIVE_STRING_BASS_MIN_FREQUENCY);
    expect(INSTRUMENTS["five-string-bass"].maxFrequency).toBe(BASS_MAX_FREQUENCY);
    expect(INSTRUMENTS["five-string-bass"].bufferSize).toBe(FIVE_STRING_BASS_BUFFER_SIZE);
    expect(INSTRUMENTS["five-string-bass"].highpassHz).toBe(18);
    expect(INSTRUMENTS["five-string-bass"].foldIndexes).toEqual(FIVE_STRING_BASS_FOLD_INDEXES);
  });

  it("detects 7-string B1 and folds its second harmonic", () => {
    const detector = createPitchDetector(LOW_B_BUFFER_SIZE);
    const b1 = midiToFrequency(35, 440);
    const result = detectPitch(
      detector,
      guitarWave(b1, 48000, LOW_B_BUFFER_SIZE),
      48000,
      LOW_B_MIN_FREQUENCY,
      DEFAULT_MAX_FREQUENCY,
    );
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, b1))).toBeLessThan(5);

    const match = matchSelectedString(b1, 440, 0, SEVEN_STRING_STRINGS, SEVEN_STRING_FOLD_INDEXES);
    expect(match?.guitarString.label).toBe("B1");
    const folded = matchSelectedString(b1 * 2, 440, 0, SEVEN_STRING_STRINGS, SEVEN_STRING_FOLD_INDEXES);
    expect(folded?.guitarString.label).toBe("B1");
    expect(Math.abs(folded!.cents)).toBeLessThan(4);
  });

  it("detects baritone B1 and F#3", () => {
    const detector = createPitchDetector(LOW_B_BUFFER_SIZE);
    for (const [index, label] of [
      [0, "B1"],
      [4, "F#3"],
    ] as const) {
      const frequency = midiToFrequency(BARITONE_STRINGS[index]!.midi, 440);
      const result = detectPitch(
        detector,
        guitarWave(frequency, 48000, LOW_B_BUFFER_SIZE),
        48000,
        LOW_B_MIN_FREQUENCY,
        DEFAULT_MAX_FREQUENCY,
      );
      expect(result).not.toBeNull();
      const match = matchSelectedString(
        result!.frequency,
        440,
        index,
        BARITONE_STRINGS,
        BARITONE_FOLD_INDEXES,
      );
      expect(match?.guitarString.label).toBe(label);
    }
  });

  it("detects 5-string bass B0 and folds its second harmonic", () => {
    const detector = createPitchDetector(FIVE_STRING_BASS_BUFFER_SIZE);
    const b0 = midiToFrequency(23, 440);
    const result = detectPitch(
      detector,
      guitarWave(b0, 48000, FIVE_STRING_BASS_BUFFER_SIZE),
      48000,
      FIVE_STRING_BASS_MIN_FREQUENCY,
      BASS_MAX_FREQUENCY,
    );
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, b0))).toBeLessThan(5);

    const folded = matchSelectedString(
      b0 * 2,
      440,
      0,
      FIVE_STRING_BASS_STRINGS,
      FIVE_STRING_BASS_FOLD_INDEXES,
    );
    expect(folded?.guitarString.label).toBe("B0");
    expect(Math.abs(folded!.cents)).toBeLessThan(4);

    FIVE_STRING_BASS_STRINGS.forEach((string, index) => {
      const frequency = midiToFrequency(string.midi, 440);
      const match = matchSelectedString(
        frequency,
        440,
        index,
        FIVE_STRING_BASS_STRINGS,
        FIVE_STRING_BASS_FOLD_INDEXES,
      );
      expect(match?.guitarString.label).toBe(string.label);
    });
  });

  it("matches each 12-string course against the standard guitar fundamentals", () => {
    TWELVE_STRING_STRINGS.forEach((string, index) => {
      const frequency = midiToFrequency(string.midi, 440);
      const match = matchSelectedString(
        frequency,
        440,
        index,
        TWELVE_STRING_STRINGS,
        TWELVE_STRING_FOLD_INDEXES,
      );
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });
  });
});
