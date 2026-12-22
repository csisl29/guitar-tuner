import { describe, expect, it } from "vitest";
import {
  ANALYSIS_BUFFER_SIZE,
  BASS_BUFFER_SIZE,
  BASS_MAX_FREQUENCY,
  BASS_MIN_FREQUENCY,
  CELLO_BUFFER_SIZE,
  CELLO_MAX_FREQUENCY,
  CELLO_MIN_FREQUENCY,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  VIOLIN_MAX_FREQUENCY,
  VIOLIN_MIN_FREQUENCY,
  createPitchDetector,
  detectPitch,
} from "../src/pitch/detect";
import {
  BASS_FOLD_INDEXES,
  CELLO_FOLD_INDEXES,
  INSTRUMENTS,
  VIOLA_FOLD_INDEXES,
  VIOLIN_FOLD_INDEXES,
} from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import {
  BASS_STRINGS,
  CELLO_STRINGS,
  VIOLA_STRINGS,
  VIOLIN_STRINGS,
  midiToFrequency,
  stringFrequency,
} from "../src/pitch/notes";
import { centsError, guitarWave } from "./helpers";

describe("bowed string tuning", () => {
  it("uses standard violin, viola, cello, and double bass frequencies", () => {
    expect(VIOLIN_STRINGS.map((string) => string.midi)).toEqual([55, 62, 69, 76]);
    expect(stringFrequency(VIOLIN_STRINGS[0]!)).toBeCloseTo(196.0, 1);
    expect(stringFrequency(VIOLIN_STRINGS[3]!)).toBeCloseTo(659.25, 1);
    expect(VIOLA_STRINGS.map((string) => string.midi)).toEqual([48, 55, 62, 69]);
    expect(stringFrequency(VIOLA_STRINGS[0]!)).toBeCloseTo(130.81, 1);
    expect(CELLO_STRINGS.map((string) => string.midi)).toEqual([36, 43, 50, 57]);
    expect(stringFrequency(CELLO_STRINGS[0]!)).toBeCloseTo(65.41, 1);
    expect(BASS_STRINGS.map((string) => string.midi)).toEqual([28, 33, 38, 43]);
  });

  it("keeps existing guitar, ukulele, and bass detector defaults unchanged", () => {
    expect(INSTRUMENTS["acoustic-guitar"].minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].maxFrequency).toBe(DEFAULT_MAX_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].bufferSize).toBe(ANALYSIS_BUFFER_SIZE);
    expect(INSTRUMENTS.ukulele.highpassHz).toBe(55);
    expect(INSTRUMENTS["bass-guitar"].minFrequency).toBe(BASS_MIN_FREQUENCY);
    expect(INSTRUMENTS["bass-guitar"].bufferSize).toBe(BASS_BUFFER_SIZE);
  });

  it("gives violin a max frequency that covers E5 and sharp detuning", () => {
    expect(INSTRUMENTS.violin.minFrequency).toBe(VIOLIN_MIN_FREQUENCY);
    expect(INSTRUMENTS.violin.maxFrequency).toBe(VIOLIN_MAX_FREQUENCY);
    expect(INSTRUMENTS.violin.maxFrequency).toBeGreaterThanOrEqual(1200);
    expect(INSTRUMENTS.violin.foldIndexes).toBe(VIOLIN_FOLD_INDEXES);
  });

  it("covers flat cello C2 and reuses the bass detector for double bass", () => {
    expect(INSTRUMENTS.cello.minFrequency).toBe(CELLO_MIN_FREQUENCY);
    expect(INSTRUMENTS.cello.maxFrequency).toBe(CELLO_MAX_FREQUENCY);
    expect(INSTRUMENTS.cello.bufferSize).toBe(CELLO_BUFFER_SIZE);
    expect(INSTRUMENTS.cello.highpassHz).toBeLessThan(45);
    expect(INSTRUMENTS.cello.foldIndexes).toEqual(CELLO_FOLD_INDEXES);
    expect(INSTRUMENTS["double-bass"].minFrequency).toBe(BASS_MIN_FREQUENCY);
    expect(INSTRUMENTS["double-bass"].maxFrequency).toBe(BASS_MAX_FREQUENCY);
    expect(INSTRUMENTS["double-bass"].bufferSize).toBe(BASS_BUFFER_SIZE);
    expect(INSTRUMENTS["double-bass"].foldIndexes).toBe(BASS_FOLD_INDEXES);
    expect(INSTRUMENTS.viola.foldIndexes).toBe(VIOLA_FOLD_INDEXES);
  });

  it("detects violin E5 and a sharp E5 under the violin ceiling", () => {
    const detector = createPitchDetector(ANALYSIS_BUFFER_SIZE);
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

    const sharp = detectPitch(
      detector,
      guitarWave(1100, 48000, ANALYSIS_BUFFER_SIZE),
      48000,
      VIOLIN_MIN_FREQUENCY,
      VIOLIN_MAX_FREQUENCY,
    );
    expect(sharp).not.toBeNull();
  });

  for (const violaString of VIOLA_STRINGS) {
    const frequency = midiToFrequency(violaString.midi, 440);
    it(`detects and matches viola ${violaString.label}`, () => {
      const detector = createPitchDetector();
      const result = detectPitch(detector, guitarWave(frequency, 48000, ANALYSIS_BUFFER_SIZE), 48000);
      expect(result).not.toBeNull();
      const index = VIOLA_STRINGS.indexOf(violaString);
      const match = matchSelectedString(result!.frequency, 440, index, VIOLA_STRINGS, VIOLA_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(violaString.label);
      expect(Math.abs(match!.cents)).toBeLessThan(6);
    });
  }

  it("detects cello C2 and a flat C2 near 45 Hz", () => {
    const detector = createPitchDetector(CELLO_BUFFER_SIZE);
    for (const frequency of [65.41, 45]) {
      const result = detectPitch(
        detector,
        guitarWave(frequency, 48000, CELLO_BUFFER_SIZE),
        48000,
        CELLO_MIN_FREQUENCY,
        CELLO_MAX_FREQUENCY,
      );
      expect(result).not.toBeNull();
      expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(6);
    }
  });

  it("folds cello C2 and G2 second harmonics and leaves D3 unfolded", () => {
    const c2 = midiToFrequency(36, 440);
    const folded = matchSelectedString(c2 * 2, 440, 0, CELLO_STRINGS, CELLO_FOLD_INDEXES);
    expect(folded?.guitarString.label).toBe("C2");
    expect(Math.abs(folded!.cents)).toBeLessThan(4);

    const g2 = midiToFrequency(43, 440);
    const foldedG = matchSelectedString(g2 * 2, 440, 1, CELLO_STRINGS, CELLO_FOLD_INDEXES);
    expect(foldedG?.guitarString.label).toBe("G2");

    const d3 = midiToFrequency(50, 440);
    const unfolded = matchSelectedString(d3 * 2, 440, 2, CELLO_STRINGS, CELLO_FOLD_INDEXES);
    expect(unfolded).toBeNull();
  });

  it("detects double bass E1 with the bass detector window", () => {
    const detector = createPitchDetector(BASS_BUFFER_SIZE);
    const e1 = midiToFrequency(28, 440);
    const result = detectPitch(
      detector,
      guitarWave(e1, 48000, BASS_BUFFER_SIZE),
      48000,
      BASS_MIN_FREQUENCY,
      BASS_MAX_FREQUENCY,
    );
    expect(result).not.toBeNull();
    expect(Math.abs(centsError(result!.frequency, e1))).toBeLessThan(5);
    const match = matchSelectedString(result!.frequency, 440, 0, BASS_STRINGS, BASS_FOLD_INDEXES);
    expect(match?.guitarString.label).toBe("E1");
  });
});
