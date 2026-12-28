import { describe, expect, it } from "vitest";
import {
  BARITONE_UKULELE_HEADSTOCK_STRINGS,
  HEADSTOCK_STRINGS,
} from "../src/ui/headstock";
import {
  BARITONE_UKULELE_STRINGS,
  GUITALELE_STRINGS,
  GUZHENG_STRINGS,
  LYRE_HARP_STRINGS,
  STANDARD_STRINGS,
} from "../src/pitch/notes";
import { INSTRUMENTS } from "../src/instruments";
import headstockSource from "../src/ui/headstock.ts?raw";

describe("headstock layout", () => {
  it("places the six strings in player-facing 3+3 order", () => {
    expect(HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(HEADSTOCK_STRINGS.filter((string) => string.side === "left").map((string) => string.slot)).toEqual([
      "bottom",
      "middle",
      "top",
    ]);
    expect(HEADSTOCK_STRINGS.filter((string) => string.side === "right").map((string) => string.slot)).toEqual([
      "top",
      "middle",
      "bottom",
    ]);
  });

  it("draws string 6 thickest and string 1 thinnest", () => {
    const thicknesses = HEADSTOCK_STRINGS.map((string) => string.thickness);
    expect(thicknesses[0]).toBeGreaterThan(thicknesses[1]!);
    expect(thicknesses[4]).toBeGreaterThan(thicknesses[5]!);
    expect(STANDARD_STRINGS[0]!.casual).toBe("6 · Thick E");
    expect(STANDARD_STRINGS[5]!.casual).toBe("1 · Thin e");
  });

  it("places the four baritone ukulele strings in player-facing 2+2 order", () => {
    expect(BARITONE_UKULELE_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3]);
    expect(BARITONE_UKULELE_HEADSTOCK_STRINGS.filter((string) => string.side === "left").map((string) => string.slot)).toEqual([
      "bottom",
      "top",
    ]);
    expect(BARITONE_UKULELE_HEADSTOCK_STRINGS.filter((string) => string.side === "right").map((string) => string.slot)).toEqual([
      "top",
      "bottom",
    ]);
    expect(BARITONE_UKULELE_STRINGS.map((string) => string.casual)).toEqual(["4 · D", "3 · G", "2 · B", "1 · E"]);
  });

  it("keeps the guitalele on the six-string 3+3 layout", () => {
    expect(GUITALELE_STRINGS).toHaveLength(HEADSTOCK_STRINGS.length);
  });

  it("draws a lyre harp diagram with all 16 strings and a guzheng diagram with all 21", () => {
    expect(headstockSource).toContain("lyreHarpMarkup");
    expect(headstockSource).toContain("guzhengMarkup");
    expect(LYRE_HARP_STRINGS).toHaveLength(16);
    expect(GUZHENG_STRINGS).toHaveLength(21);
  });

  it("only knows the kept instruments", () => {
    expect(Object.keys(INSTRUMENTS).sort()).toEqual(
      ["acoustic-guitar", "baritone-ukulele", "chromatic", "guitalele", "guzheng", "kalimba", "lyre-harp"],
    );
    for (const removed of ["electric", "classical", "bass", "twelve", "seven", "baritone-guitar", "bowed", "folk", "banjo", "function ukuleleMarkup"]) {
      expect(headstockSource.toLowerCase()).not.toContain(removed.toLowerCase());
    }
  });
});
