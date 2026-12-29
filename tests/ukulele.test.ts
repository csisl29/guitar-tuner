import { describe, expect, it } from "vitest";
import { INSTRUMENTS, UKULELE_FOLD_INDEXES, instrumentFromId } from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import { midiToFrequency, stringFrequency, UKULELE_STRINGS } from "../src/pitch/notes";
import ukulele from "../ukulele/index.html?raw";

describe("ukulele tuning", () => {
  it("uses standard re-entrant GCEA frequencies at A4 = 440", () => {
    expect(UKULELE_STRINGS.map((string) => string.label)).toEqual(["G4", "C4", "E4", "A4"]);
    expect(UKULELE_STRINGS.map((string) => string.midi)).toEqual([67, 60, 64, 69]);
    expect(stringFrequency(UKULELE_STRINGS[0]!)).toBeCloseTo(392.0, 1);
    expect(stringFrequency(UKULELE_STRINGS[1]!)).toBeCloseTo(261.63, 1);
    expect(stringFrequency(UKULELE_STRINGS[2]!)).toBeCloseTo(329.63, 1);
    expect(stringFrequency(UKULELE_STRINGS[3]!)).toBeCloseTo(440, 5);
  });

  it("registers the ukulele without octave folding", () => {
    const config = instrumentFromId("ukulele");
    expect(config).toBe(INSTRUMENTS.ukulele);
    expect(config.strings).toBe(UKULELE_STRINGS);
    expect(config.foldIndexes).toBe(UKULELE_FOLD_INDEXES);
    expect(UKULELE_FOLD_INDEXES.size).toBe(0);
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

  it("shows the four ukulele strings on the restored ukulele page", () => {
    expect(ukulele).toContain('data-instrument="ukulele"');
    expect(ukulele).toContain('class="picker picker-ukulele"');
    expect(ukulele).toContain("Ukulele <span class=\"brand-tuner\">Tuner</span>");
    expect(ukulele).toContain("Select a string above, then pluck it on your ukulele");
    for (const label of ["4 · G", "3 · C", "2 · E", "1 · A"]) {
      expect(ukulele).toContain(label);
    }
    expect(ukulele).toContain("high G");
    expect(ukulele).toContain('rel="canonical" href="https://adfreetuner.com/ukulele/"');
  });

  it("uses the clean guide and footer style", () => {
    expect(ukulele).toContain('<section class="tuning-guide"');
    expect(ukulele).not.toContain("Use it like an app");
    expect(ukulele).toContain("<h3>Support Ad-Free Tuner</h3>");
    expect(ukulele).toContain("<h3>Support Ad-Free Tuner</h3>");
    expect(ukulele).not.toContain("Related tuners");
    expect(ukulele).not.toContain("go out of tune");
    expect(ukulele).not.toContain("Getting the best results");
    expect(ukulele).not.toContain("Works best on phones and tablets");
    expect(ukulele).not.toContain("footnote-list");
    expect(ukulele).not.toContain("Specialty");
    expect(ukulele.toLowerCase()).not.toContain("acoustic guitar");
  });
});
