import { describe, expect, it } from "vitest";
import { GUITALELE_FOLD_INDEXES, INSTRUMENTS, instrumentFromId } from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import { GUITALELE_STRINGS, STANDARD_STRINGS, midiToFrequency, stringFrequency } from "../src/pitch/notes";
import guitalele from "../guitalele/index.html?raw";

describe("guitalele tuning", () => {
  it("uses standard A D G C E A frequencies at A4 = 440", () => {
    expect(GUITALELE_STRINGS.map((string) => string.label)).toEqual(["A2", "D3", "G3", "C4", "E4", "A4"]);
    expect(GUITALELE_STRINGS.map((string) => string.midi)).toEqual([45, 50, 55, 60, 64, 69]);
    expect(GUITALELE_STRINGS.map((string) => string.casual)).toEqual([
      "6 · Thick A",
      "5 · D",
      "4 · G",
      "3 · C",
      "2 · E",
      "1 · Thin a",
    ]);
    expect(stringFrequency(GUITALELE_STRINGS[0]!)).toBeCloseTo(110.0, 1);
    expect(stringFrequency(GUITALELE_STRINGS[1]!)).toBeCloseTo(146.83, 1);
    expect(stringFrequency(GUITALELE_STRINGS[2]!)).toBeCloseTo(196.0, 1);
    expect(stringFrequency(GUITALELE_STRINGS[3]!)).toBeCloseTo(261.63, 1);
    expect(stringFrequency(GUITALELE_STRINGS[4]!)).toBeCloseTo(329.63, 1);
    expect(stringFrequency(GUITALELE_STRINGS[5]!)).toBeCloseTo(440, 5);
  });

  it("is a standard guitar pitched up a perfect fourth", () => {
    GUITALELE_STRINGS.forEach((string, index) => {
      expect(string.midi - STANDARD_STRINGS[index]!.midi).toBe(5);
    });
  });

  it("registers the guitalele instrument without changing guitar defaults", () => {
    const config = instrumentFromId("guitalele");
    expect(config.id).toBe("guitalele");
    expect(config.strings).toBe(GUITALELE_STRINGS);
    expect(config.idlePrompt).toBe("Select a string above, then pluck it on your guitalele");
    expect(config.foldIndexes).toBe(GUITALELE_FOLD_INDEXES);
    expect(INSTRUMENTS["acoustic-guitar"].strings.map((string) => string.label)).toEqual([
      "E2",
      "A2",
      "D3",
      "G3",
      "B3",
      "E4",
    ]);
  });

  it("matches each selected guitalele string", () => {
    GUITALELE_STRINGS.forEach((string, index) => {
      const frequency = midiToFrequency(string.midi, 440);
      const match = matchSelectedString(frequency, 440, index, GUITALELE_STRINGS, GUITALELE_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });

    const a2 = midiToFrequency(45, 440);
    const harmonic = matchSelectedString(a2 * 2, 440, 0, GUITALELE_STRINGS, GUITALELE_FOLD_INDEXES);
    expect(harmonic?.guitarString.label).toBe("A2");
    expect(Math.abs(harmonic!.cents)).toBeLessThan(0.01);
  });

  it("shows the six guitalele strings and the combined tuning guide", () => {
    expect(guitalele).toContain('data-instrument="guitalele"');
    expect(guitalele).toContain("Guitalele <span class=\"brand-tuner\">Tuner</span>");
    expect(guitalele).toContain("Select a string above, then pluck it on your guitalele");
    for (const label of ["6 · Thick A", "5 · D", "4 · G", "3 · C", "2 · E", "1 · Thin a"]) {
      expect(guitalele).toContain(label);
    }
    expect(guitalele).toContain('<section class="tuning-guide"');
    expect(guitalele).not.toContain("Use it like an app");
    expect(guitalele).toContain("<h3>Support Ad-Free Tuner</h3>");
    expect(guitalele).not.toContain("Getting the best results");
    expect(guitalele).not.toContain("Works best on phones and tablets");
    expect(guitalele).not.toContain("footnote-list");
    expect(guitalele.toLowerCase()).not.toContain("acoustic guitar");
  });

  it("names the other common guitalele names on the page", () => {
    expect(guitalele).toContain("Also called guilele, guitarlele or 6-string ukulele");
    expect(guitalele).toContain("Yamaha sells it as the Guitalele");
    expect(guitalele).toContain("<h3>Is a guilele or 6-string ukulele the same as a guitalele?</h3>");
  });
});
