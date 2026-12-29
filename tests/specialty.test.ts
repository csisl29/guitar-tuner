import { describe, expect, it } from "vitest";
import {
  BARITONE_UKULELE_FOLD_INDEXES,
  INSTRUMENTS,
  instrumentFromId,
} from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import {
  BARITONE_UKULELE_STRINGS,
  STANDARD_STRINGS,
  midiToFrequency,
  stringFrequency,
} from "../src/pitch/notes";
import baritone from "../baritoneukulele/index.html?raw";
import home from "../index.html?raw";
// CSS ?raw imports come back empty under Vitest, so read the stylesheet from disk.
const { readFileSync } = (globalThis as unknown as {
  process: { getBuiltinModule(name: "fs"): { readFileSync(path: URL, encoding: "utf8"): string } };
}).process.getBuiltinModule("fs");
const styles = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
import ogScript from "../scripts/generate-og-image.py?raw";

describe("baritone ukulele tuning", () => {
  it("uses standard linear D3 G3 B3 E4 tuning", () => {
    expect(BARITONE_UKULELE_STRINGS.map((string) => string.label)).toEqual(["D3", "G3", "B3", "E4"]);
    expect(stringFrequency(BARITONE_UKULELE_STRINGS[0]!)).toBeCloseTo(146.83, 1);
    expect(stringFrequency(BARITONE_UKULELE_STRINGS[1]!)).toBeCloseTo(196.0, 1);
    expect(stringFrequency(BARITONE_UKULELE_STRINGS[2]!)).toBeCloseTo(246.94, 1);
    expect(stringFrequency(BARITONE_UKULELE_STRINGS[3]!)).toBeCloseTo(329.63, 1);
    expect(BARITONE_UKULELE_STRINGS.map((string) => string.midi)).toEqual(STANDARD_STRINGS.slice(2).map((string) => string.midi));
  });

  it("registers the baritone ukulele without octave folding", () => {
    const config = instrumentFromId("baritone-ukulele");
    expect(config.strings).toBe(BARITONE_UKULELE_STRINGS);
    expect(config.foldIndexes).toBe(BARITONE_UKULELE_FOLD_INDEXES);
    expect(BARITONE_UKULELE_FOLD_INDEXES.size).toBe(0);
  });

  it("matches each selected baritone ukulele string", () => {
    BARITONE_UKULELE_STRINGS.forEach((string, index) => {
      const match = matchSelectedString(midiToFrequency(string.midi, 440), 440, index, BARITONE_UKULELE_STRINGS, BARITONE_UKULELE_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });
  });

  it("explains why GCEA ukulele tuners do not suit a baritone and keeps the combined footer", () => {
    for (const label of ["4 · D", "3 · G", "2 · B", "1 · E"]) {
      expect(baritone).toContain(label);
    }
    expect(baritone).toContain('class="picker picker-baritone-ukulele"');
    expect(baritone).toContain("Why does a standard G C E A ukulele tuner not work for a baritone ukulele?");
    expect(baritone).not.toContain("Use it like an app");
    expect(baritone).toContain("<h3>Support Ad-Free Tuner</h3>");
    expect(baritone).not.toContain("Getting the best results");
    expect(baritone).not.toContain("footnote-list");
    expect(baritone.toLowerCase()).not.toContain("acoustic guitar");
  });
});

describe("standard guitar defaults", () => {
  it("keeps E2 A2 D3 G3 B3 E4 at A4 = 440 within ±8¢/±10¢", async () => {
    expect(INSTRUMENTS["acoustic-guitar"].strings.map((string) => string.label)).toEqual(["E2", "A2", "D3", "G3", "B3", "E4"]);
    const notes = await import("../src/pitch/notes");
    expect(notes.DEFAULT_A4).toBe(440);
    expect(notes.IN_TUNE_CENTS).toBe(8);
    expect(notes.IN_TUNE_EXIT_CENTS).toBe(10);
  });
});

describe("homepage title and equal-height cards", () => {
  it("uses the Ad-Free Guitar & Ukulele Tuner title and the Zero Ads subtitle in the OG image script", () => {
    expect(ogScript).toContain('"Guitar & Ukulele Tuner"');
    expect(ogScript).toContain('"Zero Ads · No Sign-Ups · Just Tune"');
    expect(ogScript).not.toContain("Specialty");
    expect(ogScript).not.toContain("Niche");
    const ogHtml = readFileSync(new URL("../scripts/og-image.html", import.meta.url), "utf8");
    for (const label of ["Guitar", "Ukulele", "Baritone Ukulele", "Guitalele", "Chromatic"]) {
      expect(ogHtml).toContain(`<b>${label}</b>`);
    }
    expect(ogHtml).toContain("Guitar &amp; Ukulele Tuner");
    expect(ogHtml).toContain("Zero Ads · No Sign-Ups · Just Tune");
  });

  it("makes every homepage card the same height with equal grid rows and no Essentials toggle", () => {
    const grid = /\.home \.instrument-grid \{[^}]*\}/.exec(styles)?.[0] ?? "";
    expect(grid).toContain("display: grid");
    expect(grid).toContain("grid-auto-rows: 1fr");
    expect(styles).toMatch(/\.home \.instrument-grid \.instrument-card \{[^}]*height: 100%/);
    expect(styles).not.toContain("essentials");
    expect(home).not.toContain("essentials");
    expect(home.match(/class="instrument-card"/g)?.length).toBe(5);
  });
});
