import { describe, expect, it } from "vitest";
import {
  ANALYSIS_BUFFER_SIZE,
  createPitchDetector,
  detectPitch,
} from "../src/pitch/detect";
import { matchGuitarString } from "../src/pitch/match";
import { detune, midiToFrequency, STANDARD_STRINGS } from "../src/pitch/notes";
import { guitarWave, sineWave } from "./helpers";

describe("selected-string matching", () => {
  it("maps each open-string fundamental to the selected string", () => {
    STANDARD_STRINGS.forEach((guitarString, index) => {
      const frequency = midiToFrequency(guitarString.midi, 440);
      const match = matchGuitarString(frequency, 440, index);
      expect(match?.index).toBe(index);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });
  });

  it("reports a slightly flat or sharp selected string without leaving it", () => {
    const e2 = midiToFrequency(40, 440);
    const flat = matchGuitarString(detune(e2, -9), 440, 0);
    const sharp = matchGuitarString(detune(e2, 7), 440, 0);
    expect(flat?.guitarString.label).toBe("E2");
    expect(flat!.cents).toBeCloseTo(-9, 5);
    expect(sharp?.guitarString.label).toBe("E2");
    expect(sharp!.cents).toBeCloseTo(7, 5);
  });

  it("keeps a badly flat A2 on A2 instead of jumping to E2", () => {
    const a2 = midiToFrequency(45, 440);
    const badlyFlat = detune(a2, -300);
    const match = matchGuitarString(badlyFlat, 440, 1);
    expect(match?.guitarString.label).toBe("A2");
    expect(match!.cents).toBeCloseTo(-300, 5);
  });

  it("keeps a badly sharp D3 on D3", () => {
    const d3 = midiToFrequency(50, 440);
    const badlySharp = detune(d3, 250);
    const match = matchGuitarString(badlySharp, 440, 2);
    expect(match?.guitarString.label).toBe("D3");
    expect(match!.cents).toBeCloseTo(250, 5);
  });

  it("maps a missing-fundamental low E harmonic back to the selected E2", () => {
    const e2 = midiToFrequency(40, 440);
    const secondHarmonic = e2 * 2;
    const detector = createPitchDetector();
    const pitch = detectPitch(detector, sineWave(secondHarmonic, 48000, ANALYSIS_BUFFER_SIZE), 48000);
    expect(pitch).not.toBeNull();
    const match = matchGuitarString(pitch!.frequency, 440, 0);
    expect(match?.guitarString.label).toBe("E2");
    expect(Math.abs(match!.cents)).toBeLessThan(4);
  });

  it("keeps the selected string even when the heard pitch is a harmonic", () => {
    const a2 = midiToFrequency(45, 440);
    const match = matchGuitarString(a2 * 2, 440, 1);
    expect(match?.guitarString.label).toBe("A2");
    expect(Math.abs(match!.cents)).toBeLessThan(0.01);
  });

  it("detects a guitar-like low E and matches the selected E2", () => {
    const e2 = midiToFrequency(40, 440);
    const detector = createPitchDetector();
    const pitch = detectPitch(
      detector,
      guitarWave(e2, 48000, ANALYSIS_BUFFER_SIZE, { missingFundamental: true }),
      48000,
    );
    expect(pitch).not.toBeNull();
    const match = matchGuitarString(pitch!.frequency, 440, 0);
    expect(match?.guitarString.label).toBe("E2");
    expect(Math.abs(match!.cents)).toBeLessThan(6);
  });

  it("reports a very sharp E2 as sharp instead of folding it flat", () => {
    const e2 = midiToFrequency(40, 440);
    for (const cents of [575, 750]) {
      const match = matchGuitarString(detune(e2, cents), 440, 0);
      expect(match?.guitarString.label).toBe("E2");
      expect(match!.cents).toBeCloseTo(cents, 5);
      expect(match!.cents).toBeGreaterThan(0);
    }
  });

  it("detects E2 three semitones flat and still matches the selected E2", () => {
    const e2 = midiToFrequency(40, 440);
    const badlyFlat = detune(e2, -300);
    const detector = createPitchDetector();
    const pitch = detectPitch(detector, guitarWave(badlyFlat, 48000, ANALYSIS_BUFFER_SIZE), 48000);
    expect(pitch).not.toBeNull();
    const match = matchGuitarString(pitch!.frequency, 440, 0);
    expect(match?.guitarString.label).toBe("E2");
    expect(match!.cents).toBeLessThan(-280);
  });
});
