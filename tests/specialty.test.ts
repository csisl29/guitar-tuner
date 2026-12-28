import { describe, expect, it } from "vitest";
import {
  BARITONE_UKULELE_FOLD_INDEXES,
  GUZHENG_FOLD_INDEXES,
  INSTRUMENTS,
  LYRE_HARP_FOLD_INDEXES,
  instrumentFromId,
} from "../src/instruments";
import { matchSelectedString } from "../src/pitch/match";
import {
  BARITONE_UKULELE_STRINGS,
  GUZHENG_STRINGS,
  LYRE_HARP_STRINGS,
  STANDARD_STRINGS,
  midiToFrequency,
  stringFrequency,
} from "../src/pitch/notes";
import {
  GUZHENG_MAX_FREQUENCY,
  GUZHENG_MIN_FREQUENCY,
  LYRE_HARP_MAX_FREQUENCY,
  LYRE_HARP_MIN_FREQUENCY,
} from "../src/pitch/detect";
import lyre from "../lyreharp/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guzheng from "../guzheng/index.html?raw";
import headstockSource from "../src/ui/headstock.ts?raw";
// CSS ?raw imports come back empty under Vitest, so read the stylesheet from disk.
const { readFileSync } = (globalThis as unknown as {
  process: { getBuiltinModule(name: "fs"): { readFileSync(path: URL, encoding: "utf8"): string } };
}).process.getBuiltinModule("fs");
const styles = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
import ogScript from "../scripts/generate-og-image.py?raw";
import langSource from "../src/ui/guzheng-lang.ts?raw";
import mainSource from "../src/main.ts?raw";

describe("lyre harp tuning", () => {
  it("uses the standard 16-string C major tuning from G3 to A5", () => {
    expect(LYRE_HARP_STRINGS.map((string) => string.label)).toEqual([
      "G3", "A3", "B3", "C4", "D4", "E4", "F4", "G4",
      "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5",
    ]);
    expect(LYRE_HARP_STRINGS.map((string) => string.number)).toEqual([...Array(16).keys()].map((i) => i + 1));
    expect(stringFrequency(LYRE_HARP_STRINGS[0]!)).toBeCloseTo(196.0, 1);
    expect(stringFrequency(LYRE_HARP_STRINGS[8]!)).toBeCloseTo(440, 5);
    expect(stringFrequency(LYRE_HARP_STRINGS[15]!)).toBeCloseTo(880.0, 1);
  });

  it("registers the lyre harp with a range covering G3 to A5 and 19-string lyres", () => {
    const config = instrumentFromId("lyre-harp");
    expect(config.strings).toBe(LYRE_HARP_STRINGS);
    expect(config.foldIndexes).toBe(LYRE_HARP_FOLD_INDEXES);
    expect(LYRE_HARP_MIN_FREQUENCY).toBeLessThan(174.61);
    expect(LYRE_HARP_MAX_FREQUENCY).toBeGreaterThan(1046.5);
  });

  it("matches each selected lyre string", () => {
    LYRE_HARP_STRINGS.forEach((string, index) => {
      const match = matchSelectedString(midiToFrequency(string.midi, 440), 440, index, LYRE_HARP_STRINGS, LYRE_HARP_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });
  });

  it("shows 16 numbered strings, the 19-string mapping, and the combined footer", () => {
    for (let i = 0; i < 16; i++) {
      expect(lyre).toContain(`data-index="${i}"`);
    }
    expect(lyre).toContain("1 · G3");
    expect(lyre).toContain("16 · A5");
    expect(lyre).toContain("<h3>How is a 19-string lyre harp tuned?</h3>");
    expect(lyre).toContain("F3, G3, A3, B3, C4");
    expect(lyre).toContain("<h3>Use it like an app</h3>");
    expect(lyre).not.toContain("Getting the best results");
    expect(lyre).not.toContain("footnote-list");
    expect(lyre.toLowerCase()).not.toContain("acoustic guitar");
  });
});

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
    expect(baritone).toContain("<h3>Use it like an app</h3>");
    expect(baritone).not.toContain("Getting the best results");
    expect(baritone).not.toContain("footnote-list");
    expect(baritone.toLowerCase()).not.toContain("acoustic guitar");
  });
});

describe("guzheng tuning", () => {
  it("uses the standard 21-string D major pentatonic tuning from D2 to D6", () => {
    expect(GUZHENG_STRINGS.map((string) => string.number)).toEqual([...Array(21).keys()].map((i) => 21 - i));
    expect(GUZHENG_STRINGS.map((string) => string.label)).toEqual([
      "D2", "E2", "F#2", "A2", "B2",
      "D3", "E3", "F#3", "A3", "B3",
      "D4", "E4", "F#4", "A4", "B4",
      "D5", "E5", "F#5", "A5", "B5",
      "D6",
    ]);
    expect(stringFrequency(GUZHENG_STRINGS[0]!)).toBeCloseTo(73.42, 1);
    expect(stringFrequency(GUZHENG_STRINGS[20]!)).toBeCloseTo(1174.66, 1);
    expect(stringFrequency(GUZHENG_STRINGS[13]!)).toBeCloseTo(440, 5);
  });

  it("marks the green A strings 3, 8, 13 and 18", () => {
    expect(GUZHENG_STRINGS.filter((string) => string.green).map((string) => string.number)).toEqual([18, 13, 8, 3]);
    expect(GUZHENG_STRINGS.filter((string) => string.green).every((string) => string.name === "A")).toBe(true);
  });

  it("keeps the green A strings on the diagram while the buttons stay neutral", () => {
    expect(headstockSource).toContain('guzheng-string${string.green ? " is-green" : ""}');
    expect(guzheng).toContain("marked in green on the diagram above");
    expect(guzheng).not.toContain("diagram and buttons");
  });

  it("registers the guzheng with a range covering D2 to D6", () => {
    const config = instrumentFromId("guzheng");
    expect(config.strings).toBe(GUZHENG_STRINGS);
    expect(config.foldIndexes).toBe(GUZHENG_FOLD_INDEXES);
    expect(GUZHENG_MIN_FREQUENCY).toBeLessThan(73.42);
    expect(GUZHENG_MAX_FREQUENCY).toBeGreaterThan(1174.66);
  });

  it("matches each selected guzheng string", () => {
    GUZHENG_STRINGS.forEach((string, index) => {
      const match = matchSelectedString(midiToFrequency(string.midi, 440), 440, index, GUZHENG_STRINGS, GUZHENG_FOLD_INDEXES);
      expect(match?.guitarString.label).toBe(string.label);
      expect(Math.abs(match!.cents)).toBeLessThan(0.01);
    });
  });

  it("shows 21 numbered buttons that start neutral, with the combined footer", () => {
    for (let i = 0; i < 21; i++) {
      expect(guzheng).toContain(`data-index="${i}"`);
    }
    expect(guzheng).toContain("21 · D2");
    expect(guzheng).toContain("1 · D6");
    expect(guzheng).not.toContain("string-btn-green");
    expect(guzheng).not.toContain("Green buttons");
    expect(guzheng.match(/<button class="string-btn" data-index=/g)?.length).toBe(21);
    expect(guzheng).toContain("What are the green strings on a guzheng?</h3>");
    expect(guzheng).toContain("movable bridge");
    expect(guzheng).toContain("tuning wrench");
    expect(guzheng).toContain("Use it like an app</h3>");
    expect(guzheng).not.toContain("Getting the best results");
    expect(guzheng).not.toContain("footnote-list");
    expect(guzheng.toLowerCase()).not.toContain("acoustic guitar");
  });
});

describe("standard guitar defaults", () => {
  it("keeps E2 A2 D3 G3 B3 E4", () => {
    expect(INSTRUMENTS["acoustic-guitar"].strings.map((string) => string.label)).toEqual(["E2", "A2", "D3", "G3", "B3", "E4"]);
  });
});

describe("homepage subtitle and equal-height cards", () => {
  it("uses the Built for Specialty Instruments subtitle in the OG image script", () => {
    expect(ogScript).toContain('"Built for Specialty Instruments · Zero Ads"');
    expect(ogScript).not.toContain('"No ads forever",');
    expect(ogScript).not.toContain("Niche");
  });

  it("makes every homepage card the same height with equal grid rows", () => {
    const grid = /\.home \.instrument-grid \{[^}]*\}/.exec(styles)?.[0] ?? "";
    expect(grid).toContain("display: grid");
    expect(grid).toContain("grid-auto-rows: 1fr");
    expect(styles).toMatch(/\.home \.instrument-grid \.instrument-card \{[^}]*height: 100%/);
    expect(styles).toMatch(/\.essentials-panel\[hidden\] \{\s*display: none/);
  });
});

describe("guzheng EN / 中文 toggle", () => {
  it("adds an EN | 中文 toggle to the guzheng header only", () => {
    expect(guzheng).toContain('class="lang-toggle"');
    expect(guzheng).toContain('data-lang="en"');
    expect(guzheng).toContain('data-lang="zh"');
    expect(guzheng).toContain(">中文</button>");
    expect(guzheng).toContain('<html lang="en">');
    for (const html of [lyre, baritone]) {
      expect(html).not.toContain("lang-toggle");
    }
  });

  it("includes Simplified Chinese copy for the heading, controls, guide and green A-string FAQ", () => {
    for (const text of [
      "古筝调音器",
      "21弦 · D大调五声音阶 (D2–D6)",
      "停止调音",
      "第21弦（最低音）至 第1弦（最高音）",
      "如何为21弦古筝调音",
      "古筝调音常见问题",
      "绿色琴弦为A音（简谱5音）",
      "第3、8、13和18弦",
      "已在上方图示标出",
      "像应用一样使用",
      "支持 Ad-Free Tuner",
      "偏低 ↑",
      "偏高 ↓",
      "音准 ✓",
    ]) {
      expect(langSource).toContain(text);
    }
    expect(langSource).toContain('"zh-Hans"');
    expect(langSource).toContain("localStorage");
    expect(langSource).toContain("adfreetuner-guzheng-lang");
    expect(mainSource).toContain("initGuzhengLanguage()");
    expect(guzheng.toLowerCase()).not.toContain("acoustic guitar");
    expect(langSource.toLowerCase()).not.toContain("acoustic guitar");
  });

  it("marks the translatable guzheng copy with i18n keys that all have Chinese text", () => {
    const keys = [...guzheng.matchAll(/data-i18n(?:-html|-aria)?="([^"]+)"/g)].map((m) => m[1]!);
    expect(keys.length).toBeGreaterThan(20);
    for (const key of keys) {
      expect(langSource).toMatch(new RegExp(`\\b${key}:`));
    }
  });
});
