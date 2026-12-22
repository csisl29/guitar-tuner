import { describe, expect, it } from "vitest";
import { UKULELE_FOLD_INDEXES } from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import { midiToFrequency, stringFrequency, UKULELE_STRINGS } from "../src/pitch/notes";

describe("ukulele tuning", () => {
  it("uses standard re-entrant GCEA frequencies at A4 = 440", () => {
    expect(UKULELE_STRINGS.map((string) => string.label)).toEqual(["G4", "C4", "E4", "A4"]);
    expect(UKULELE_STRINGS.map((string) => string.midi)).toEqual([67, 60, 64, 69]);
    expect(stringFrequency(UKULELE_STRINGS[0]!)).toBeCloseTo(392.0, 1);
    expect(stringFrequency(UKULELE_STRINGS[1]!)).toBeCloseTo(261.63, 1);
    expect(stringFrequency(UKULELE_STRINGS[2]!)).toBeCloseTo(329.63, 1);
    expect(stringFrequency(UKULELE_STRINGS[3]!)).toBeCloseTo(440, 5);
  });

  it("matches each selected ukulele string without octave folding", () => {
    UKULELE_STRINGS.forEach((string, index) => {
      const frequency = midiToFrequency(string.midi, 440);
      const match = matchSelectedString(frequency, 440, index, UKULELE_STRINGS, UKULELE_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });

    const g4 = midiToFrequency(67, 440);
    const harmonic = matchSelectedString(g4 * 2, 440, 0, UKULELE_STRINGS, UKULELE_FOLD_INDEXES);
    expect(harmonic).toBeNull();
  });
});
