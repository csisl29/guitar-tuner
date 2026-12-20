import { describe, expect, it } from "vitest";
import { detectPitchYin } from "../src/pitch/yin";
import { matchGuitarString } from "../src/pitch/match";
import { detune, midiToFrequency, STANDARD_STRINGS } from "../src/pitch/notes";
import { guitarWave, sineWave } from "./helpers";

describe("standard-string matching", () => {
  it("maps each open-string fundamental to the correct string", () => {
    STANDARD_STRINGS.forEach((guitarString, index) => {
      const frequency = midiToFrequency(guitarString.midi, 440);
      const match = matchGuitarString(frequency, 440, null);
      expect(match?.index).toBe(index);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });
  });

  it("reports flat and sharp cents against the nearest string", () => {
    const e2 = midiToFrequency(40, 440);
    const flat = matchGuitarString(detune(e2, -9), 440, null);
    const sharp = matchGuitarString(detune(e2, 7), 440, null);
    expect(flat?.guitarString.label).toBe("E2");
    expect(flat!.cents).toBeCloseTo(-9, 5);
    expect(sharp?.guitarString.label).toBe("E2");
    expect(sharp!.cents).toBeCloseTo(7, 5);
  });

  it("maps a missing-fundamental low E harmonic back to E2", () => {
    const e2 = midiToFrequency(40, 440);
    const secondHarmonic = e2 * 2;
    const yin = detectPitchYin(sineWave(secondHarmonic, 48000, 4096), 48000);
    expect(yin).not.toBeNull();
    const match = matchGuitarString(yin!.frequency, 440, null);
    expect(match?.guitarString.label).toBe("E2");
    expect(match?.harmonic).toBe(2);
    expect(Math.abs(match!.cents)).toBeLessThan(4);
  });

  it("keeps a locked string even when the heard pitch is a harmonic", () => {
    const a2 = midiToFrequency(45, 440);
    const match = matchGuitarString(a2 * 2, 440, 1);
    expect(match?.guitarString.label).toBe("A2");
    expect(match?.harmonic).toBe(2);
    expect(Math.abs(match!.cents)).toBeLessThan(0.01);
  });

  it("follows A4 reference changes", () => {
    const e2At442 = midiToFrequency(40, 442);
    const match = matchGuitarString(e2At442, 442, null);
    expect(match?.guitarString.label).toBe("E2");
    expect(Math.abs(match!.cents)).toBeLessThan(0.01);
  });

  it("detects a guitar-like low E and matches E2", () => {
    const e2 = midiToFrequency(40, 440);
    const yin = detectPitchYin(guitarWave(e2, 48000, 4096, { missingFundamental: true }), 48000);
    expect(yin).not.toBeNull();
    const match = matchGuitarString(yin!.frequency, 440, 0);
    expect(match?.guitarString.label).toBe("E2");
    expect(Math.abs(match!.cents)).toBeLessThan(6);
  });
});
