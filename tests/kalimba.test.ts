import { describe, expect, it } from "vitest";
import { INSTRUMENTS, KALIMBA_FOLD_INDEXES } from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import {
  KALIMBA_STRINGS,
  midiToFrequency,
  stringFrequency,
  tuneCallout,
} from "../src/pitch/notes";
import { KALIMBA_TINE_ORDER } from "../src/ui/headstock";

describe("kalimba tuning", () => {
  it("uses standard 17-key C major frequencies at A4 = 440", () => {
    expect(KALIMBA_STRINGS).toHaveLength(17);
    expect(KALIMBA_STRINGS.map((tine) => tine.label)).toEqual([
      "C4", "D4", "E4", "F4", "G4", "A4", "B4",
      "C5", "D5", "E5", "F5", "G5", "A5", "B5",
      "C6", "D6", "E6",
    ]);
    expect(stringFrequency(KALIMBA_STRINGS[0]!)).toBeCloseTo(261.63, 1);
    expect(stringFrequency(KALIMBA_STRINGS[1]!)).toBeCloseTo(293.66, 1);
    expect(stringFrequency(KALIMBA_STRINGS[2]!)).toBeCloseTo(329.63, 1);
    expect(stringFrequency(KALIMBA_STRINGS[5]!)).toBeCloseTo(440, 5);
    expect(stringFrequency(KALIMBA_STRINGS[16]!)).toBeCloseTo(1318.51, 1);
  });

  it("orders tines alternating left and right from center C4", () => {
    expect(KALIMBA_TINE_ORDER.map((index) => KALIMBA_STRINGS[index]!.label)).toEqual([
      "D6", "B5", "G5", "E5", "C5", "A4", "F4", "D4",
      "C4",
      "E4", "G4", "B4", "D5", "F5", "A5", "C6", "E6",
    ]);
  });

  it("matches each selected kalimba tine without octave folding", () => {
    KALIMBA_STRINGS.forEach((tine, index) => {
      const frequency = midiToFrequency(tine.midi, 440);
      const match = matchSelectedString(frequency, 440, index, KALIMBA_STRINGS, KALIMBA_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(tine.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });

    const c4 = midiToFrequency(60, 440);
    const harmonic = matchSelectedString(c4 * 2, 440, 0, KALIMBA_STRINGS, KALIMBA_FOLD_INDEXES);
    expect(harmonic).toBeNull();
  });

  it("covers the full C4–E6 frequency range and uses tine callout wording", () => {
    const config = INSTRUMENTS.kalimba;
    expect(config.minFrequency).toBeLessThan(261.63);
    expect(config.maxFrequency).toBeGreaterThan(1318.51);
    expect(config.lowpassHz).toBeGreaterThan(1318.51);
    expect(config.calloutStyle).toBe("tine");
    expect(tuneCallout("flat", config.calloutStyle)).toBe("Tap bottom ↑");
    expect(tuneCallout("sharp", config.calloutStyle)).toBe("Tap top ↓");
    expect(tuneCallout("in-tune", config.calloutStyle)).toBe("In tune ✓");
  });
});