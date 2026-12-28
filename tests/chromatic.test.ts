import { describe, expect, it } from "vitest";
import {
  ANALYSIS_BUFFER_SIZE,
  CHROMATIC_BUFFER_SIZE,
  CHROMATIC_MAX_FREQUENCY,
  CHROMATIC_MIN_FREQUENCY,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  createPitchDetector,
  detectPitch,
} from "../src/pitch/detect";
import { INSTRUMENTS } from "../src/instruments";
import { chromaticNoteFromMidi, matchChromatic } from "../src/pitch/match";
import { centsOff, detune, midiToFrequency } from "../src/pitch/notes";
import { centsError, guitarWave } from "./helpers";

describe("chromatic tuner", () => {
  it("keeps guitar and guitalele detector defaults unchanged", () => {
    expect(INSTRUMENTS["acoustic-guitar"].minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].maxFrequency).toBe(DEFAULT_MAX_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].bufferSize).toBe(ANALYSIS_BUFFER_SIZE);
    expect(INSTRUMENTS.guitalele.highpassHz).toBe(55);
    expect(INSTRUMENTS.chromatic.minFrequency).toBe(CHROMATIC_MIN_FREQUENCY);
    expect(INSTRUMENTS.chromatic.maxFrequency).toBe(CHROMATIC_MAX_FREQUENCY);
    expect(INSTRUMENTS.chromatic.bufferSize).toBe(CHROMATIC_BUFFER_SIZE);
    expect(INSTRUMENTS.chromatic.chromatic).toBe(true);
    expect(INSTRUMENTS.chromatic.idlePrompt).toBe("Tap Start, then play or sing any note");
  });

  it("names sharps and octaves from MIDI numbers", () => {
    expect(chromaticNoteFromMidi(24).label).toBe("C1");
    expect(chromaticNoteFromMidi(61).label).toBe("C#4");
    expect(chromaticNoteFromMidi(66).label).toBe("F#4");
    expect(chromaticNoteFromMidi(69).label).toBe("A4");
    expect(chromaticNoteFromMidi(70).label).toBe("A#4");
    expect(chromaticNoteFromMidi(95).label).toBe("B6");
  });

  it("maps low, mid, and high notes to the nearest chromatic pitch", () => {
    const cases = [
      [32.7, "C1"],
      [61.74, "B1"],
      [185.0, "F#3"],
      [277.18, "C#4"],
      [440, "A4"],
      [466.16, "A#4"],
      [1975.53, "B6"],
    ] as const;

    for (const [frequency, label] of cases) {
      const match = matchChromatic(frequency, 440);
      expect(match?.guitarString.label).toBe(label);
      expect(Math.abs(match!.cents)).toBeLessThan(1);
    }
  });

  it("keeps ±50 cent readings on the nearest semitone boundary", () => {
    const a4 = 440;
    const sharp = matchChromatic(detune(a4, 49), 440);
    const flat = matchChromatic(detune(a4, -49), 440);
    expect(sharp?.guitarString.label).toBe("A4");
    expect(flat?.guitarString.label).toBe("A4");
    expect(sharp!.cents).toBeCloseTo(49, 5);
    expect(flat!.cents).toBeCloseTo(-49, 5);

    const above = matchChromatic(detune(a4, 51), 440);
    const below = matchChromatic(detune(a4, -51), 440);
    expect(above?.guitarString.label).toBe("A#4");
    expect(below?.guitarString.label).toBe("G#4");
    expect(above!.cents).toBeCloseTo(-49, 5);
    expect(below!.cents).toBeCloseTo(49, 5);

    const plusFifty = matchChromatic(detune(a4, 50), 440);
    const minusFifty = matchChromatic(detune(a4, -50), 440);
    expect(Math.abs(plusFifty!.cents)).toBeCloseTo(50, 5);
    expect(Math.abs(minusFifty!.cents)).toBeCloseTo(50, 5);
    expect(["A4", "A#4"]).toContain(plusFifty!.guitarString.label);
    expect(["A4", "G#4"]).toContain(minusFifty!.guitarString.label);
    expect(Math.abs(centsOff(detune(a4, 50), plusFifty!.targetFrequency))).toBeCloseTo(
      Math.abs(plusFifty!.cents),
      5,
    );
  });

  it("detects chromatic C1, A4, and B6 inside the chromatic window", () => {
    const detector = createPitchDetector(CHROMATIC_BUFFER_SIZE);
    for (const midi of [24, 69, 95]) {
      const frequency = midiToFrequency(midi, 440);
      const result = detectPitch(
        detector,
        guitarWave(frequency, 48000, CHROMATIC_BUFFER_SIZE),
        48000,
        CHROMATIC_MIN_FREQUENCY,
        CHROMATIC_MAX_FREQUENCY,
      );
      expect(result).not.toBeNull();
      expect(Math.abs(centsError(result!.frequency, frequency))).toBeLessThan(5);
      const match = matchChromatic(result!.frequency, 440);
      expect(match?.guitarString.label).toBe(chromaticNoteFromMidi(midi).label);
    }
  });
});
