import { describe, expect, it } from "vitest";
import {
  ANALYSIS_BUFFER_SIZE,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  VIOLA_MAX_FREQUENCY,
  VIOLA_MIN_FREQUENCY,
  VIOLIN_MAX_FREQUENCY,
  VIOLIN_MIN_FREQUENCY,
  createPitchDetector,
  detectPitch,
} from "../src/pitch/detect";
import {
  BANJO_FOLD_INDEXES,
  BOUZOUKI_FOLD_INDEXES,
  INSTRUMENTS,
  MANDOLIN_FOLD_INDEXES,
  TENOR_BANJO_FOLD_INDEXES,
} from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import {
  BANJO_STRINGS,
  BOUZOUKI_STRINGS,
  MANDOLIN_STRINGS,
  TENOR_BANJO_STRINGS,
  midiToFrequency,
  stringFrequency,
} from "../src/pitch/notes";
import { centsError, guitarWave } from "./helpers";

describe("folk and plucked tuning", () => {
  it("uses standard mandolin, banjo, tenor banjo, and bouzouki frequencies", () => {
    expect(MANDOLIN_STRINGS.map((string) => string.midi)).toEqual([55, 62, 69, 76]);
    expect(stringFrequency(MANDOLIN_STRINGS[3]!)).toBeCloseTo(659.25, 1);
    expect(BANJO_STRINGS.map((string) => string.midi)).toEqual([67, 50, 55, 59, 62]);
    expect(stringFrequency(BANJO_STRINGS[0]!)).toBeCloseTo(392.0, 1);
    expect(stringFrequency(BANJO_STRINGS[1]!)).toBeCloseTo(146.83, 1);
    expect(TENOR_BANJO_STRINGS.map((string) => string.midi)).toEqual([48, 55, 62, 69]);
    expect(stringFrequency(TENOR_BANJO_STRINGS[0]!)).toBeCloseTo(130.81, 1);
    expect(BOUZOUKI_STRINGS.map((string) => string.midi)).toEqual([43, 50, 57, 62]);
    expect(stringFrequency(BOUZOUKI_STRINGS[0]!)).toBeCloseTo(98.0, 1);
  });

  it("keeps existing tuner detector defaults unchanged", () => {
    expect(INSTRUMENTS["acoustic-guitar"].minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].maxFrequency).toBe(DEFAULT_MAX_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].bufferSize).toBe(ANALYSIS_BUFFER_SIZE);
    expect(INSTRUMENTS.violin.maxFrequency).toBe(VIOLIN_MAX_FREQUENCY);
    expect(INSTRUMENTS.viola.maxFrequency).toBe(VIOLA_MAX_FREQUENCY);
    expect(INSTRUMENTS["double-bass"].highpassHz).toBe(22);
  });

  it("reuses violin and viola ranges and guitar defaults where requested", () => {
    expect(INSTRUMENTS.mandolin.minFrequency).toBe(VIOLIN_MIN_FREQUENCY);
    expect(INSTRUMENTS.mandolin.maxFrequency).toBe(VIOLIN_MAX_FREQUENCY);
    expect(INSTRUMENTS.mandolin.foldIndexes).toBe(MANDOLIN_FOLD_INDEXES);
    expect(INSTRUMENTS.banjo.minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS.banjo.foldIndexes).toBe(BANJO_FOLD_INDEXES);
    expect(INSTRUMENTS["tenor-banjo"].minFrequency).toBe(VIOLA_MIN_FREQUENCY);
    expect(INSTRUMENTS["tenor-banjo"].maxFrequency).toBe(VIOLA_MAX_FREQUENCY);
    expect(INSTRUMENTS["tenor-banjo"].foldIndexes).toBe(TENOR_BANJO_FOLD_INDEXES);
    expect(INSTRUMENTS.bouzouki.minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS.bouzouki.foldIndexes).toEqual(BOUZOUKI_FOLD_INDEXES);
  });

  it("detects mandolin E5 inside the violin frequency window", () => {
    const detector = createPitchDetector();
    const e5 = midiToFrequency(76, 440);
    const result = detectPitch(
      detector,
      guitarWave(e5, 48000, ANALYSIS_BUFFER_SIZE),
      48000,
      VIOLIN_MIN_FREQUENCY,
      VIOLIN_MAX_FREQUENCY,
    );
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, e5))).toBeLessThan(5);
    const match = matchSelectedString(result!.frequency, 440, 3, MANDOLIN_STRINGS, MANDOLIN_FOLD_INDEXES);
    expect(match?.guitarString.label).toBe("E5");
  });

  it("detects the re-entrant banjo 5th string and the other open-G strings", () => {
    const detector = createPitchDetector();
    BANJO_STRINGS.forEach((string, index) => {
      const frequency = midiToFrequency(string.midi, 440);
      const result = detectPitch(detector, guitarWave(frequency, 48000, ANALYSIS_BUFFER_SIZE), 48000);
      expect(result).not.toBeNull();
      const match = matchSelectedString(result!.frequency, 440, index, BANJO_STRINGS, BANJO_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(6);
    });
    expect(BANJO_STRINGS[0]!.label).toBe("G4");
    expect(stringFrequency(BANJO_STRINGS[0]!)).toBeGreaterThan(stringFrequency(BANJO_STRINGS[1]!));
  });

  it("detects and matches each tenor banjo string", () => {
    const detector = createPitchDetector();
    TENOR_BANJO_STRINGS.forEach((string, index) => {
      const frequency = midiToFrequency(string.midi, 440);
      const result = detectPitch(
        detector,
        guitarWave(frequency, 48000, ANALYSIS_BUFFER_SIZE),
        48000,
        VIOLA_MIN_FREQUENCY,
        VIOLA_MAX_FREQUENCY,
      );
      expect(result).not.toBeNull();
      const match = matchSelectedString(result!.frequency, 440, index, TENOR_BANJO_STRINGS, TENOR_BANJO_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
    });
  });

  it("detects bouzouki G2 and folds its second harmonic", () => {
    const detector = createPitchDetector();
    const g2 = midiToFrequency(43, 440);
    const result = detectPitch(detector, guitarWave(g2, 48000, ANALYSIS_BUFFER_SIZE), 48000);
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, g2))).toBeLessThan(5);

    const folded = matchSelectedString(g2 * 2, 440, 0, BOUZOUKI_STRINGS, BOUZOUKI_FOLD_INDEXES);
    expect(folded?.guitarString.label).toBe("G2");
    expect(Math.abs(folded!.cents)).toBeLessThan(4);

    const d4 = midiToFrequency(62, 440);
    const unfolded = matchSelectedString(d4 * 2, 440, 3, BOUZOUKI_STRINGS, BOUZOUKI_FOLD_INDEXES);
    expect(unfolded).toBeNull();
  });
});
