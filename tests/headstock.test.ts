import { describe, expect, it } from "vitest";
import { HEADSTOCK_STRINGS, UKULELE_HEADSTOCK_STRINGS } from "../src/ui/headstock";
import { STANDARD_STRINGS, UKULELE_STRINGS } from "../src/pitch/notes";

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

  it("places the four ukulele strings in player-facing 2+2 order", () => {
    expect(UKULELE_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3]);
    expect(UKULELE_HEADSTOCK_STRINGS.filter((string) => string.side === "left").map((string) => string.slot)).toEqual([
      "bottom",
      "top",
    ]);
    expect(UKULELE_HEADSTOCK_STRINGS.filter((string) => string.side === "right").map((string) => string.slot)).toEqual([
      "top",
      "bottom",
    ]);
    expect(UKULELE_STRINGS.map((string) => string.casual)).toEqual(["4 · G", "3 · C", "2 · E", "1 · A"]);
  });
});

