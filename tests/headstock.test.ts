import { describe, expect, it } from "vitest";
import {
  BASS_HEADSTOCK_STRINGS,
  BANJO_HEADSTOCK_STRINGS,
  BARITONE_HEADSTOCK_STRINGS,
  BOWED_HEADSTOCK_STRINGS,
  DOUBLE_BASS_HEADSTOCK_STRINGS,
  FIVE_STRING_BASS_HEADSTOCK_STRINGS,
  FOLK_HEADSTOCK_STRINGS,
  ELECTRIC_HEADSTOCK_STRINGS,
  HEADSTOCK_STRINGS,
  SEVEN_STRING_HEADSTOCK_STRINGS,
  TWELVE_STRING_HEADSTOCK_STRINGS,
  UKULELE_HEADSTOCK_STRINGS,
} from "../src/ui/headstock";
import {
  BANJO_STRINGS,
  BARITONE_STRINGS,
  BASS_STRINGS,
  BOUZOUKI_STRINGS,
  CELLO_STRINGS,
  FIVE_STRING_BASS_STRINGS,
  MANDOLIN_STRINGS,
  SEVEN_STRING_STRINGS,
  TENOR_BANJO_STRINGS,
  STANDARD_STRINGS,
  TWELVE_STRING_STRINGS,
  UKULELE_STRINGS,
  VIOLA_STRINGS,
  VIOLIN_STRINGS,
} from "../src/pitch/notes";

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

  it("keeps electric and bass strings thickest on the low side", () => {
    expect(ELECTRIC_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(ELECTRIC_HEADSTOCK_STRINGS[0]!.thickness).toBeGreaterThan(ELECTRIC_HEADSTOCK_STRINGS[5]!.thickness);
    expect(BASS_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3]);
    expect(BASS_HEADSTOCK_STRINGS[0]!.thickness).toBeGreaterThan(BASS_HEADSTOCK_STRINGS[3]!.thickness);
    expect(BASS_STRINGS.map((string) => string.casual)).toEqual(["4 · E", "3 · A", "2 · D", "1 · G"]);
  });

  it("places bowed strings in player-facing 2+2 order", () => {
    expect(BOWED_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3]);
    expect(BOWED_HEADSTOCK_STRINGS.filter((string) => string.side === "left").map((string) => string.slot)).toEqual([
      "bottom",
      "top",
    ]);
    expect(BOWED_HEADSTOCK_STRINGS.filter((string) => string.side === "right").map((string) => string.slot)).toEqual([
      "top",
      "bottom",
    ]);
    expect(DOUBLE_BASS_HEADSTOCK_STRINGS[0]!.thickness).toBeGreaterThan(BOWED_HEADSTOCK_STRINGS[0]!.thickness);
    expect(VIOLIN_STRINGS.map((string) => string.casual)).toEqual(["4 · G", "3 · D", "2 · A", "1 · E"]);
    expect(VIOLA_STRINGS.map((string) => string.casual)).toEqual(["4 · C", "3 · G", "2 · D", "1 · A"]);
    expect(CELLO_STRINGS.map((string) => string.casual)).toEqual(["4 · C", "3 · G", "2 · D", "1 · A"]);
  });

  it("places folk and banjo strings in player-facing order", () => {
    expect(FOLK_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3]);
    expect(FOLK_HEADSTOCK_STRINGS.filter((string) => string.side === "left").map((string) => string.slot)).toEqual([
      "bottom",
      "top",
    ]);
    expect(BANJO_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3, 4]);
    expect(BANJO_STRINGS.map((string) => string.casual)).toEqual(["5 · g", "4 · D", "3 · G", "2 · B", "1 · D"]);
    expect(MANDOLIN_STRINGS.map((string) => string.casual)).toEqual(["4 · G", "3 · D", "2 · A", "1 · E"]);
    expect(TENOR_BANJO_STRINGS.map((string) => string.casual)).toEqual(["4 · C", "3 · G", "2 · D", "1 · A"]);
    expect(BOUZOUKI_STRINGS.map((string) => string.casual)).toEqual(["4 · G", "3 · D", "2 · A", "1 · D"]);
  });

  it("places 12-string, 7-string, baritone, and 5-string bass in player-facing order", () => {
    expect(TWELVE_STRING_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(TWELVE_STRING_HEADSTOCK_STRINGS.filter((string) => string.side === "left")).toHaveLength(3);
    expect(TWELVE_STRING_STRINGS[0]!.casual).toBe("6 · E / e");
    expect(SEVEN_STRING_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(SEVEN_STRING_HEADSTOCK_STRINGS.filter((string) => string.side === "left")).toHaveLength(4);
    expect(SEVEN_STRING_HEADSTOCK_STRINGS.filter((string) => string.side === "right")).toHaveLength(3);
    expect(SEVEN_STRING_STRINGS.map((string) => string.casual)).toEqual([
      "7 · B",
      "6 · E",
      "5 · A",
      "4 · D",
      "3 · G",
      "2 · B",
      "1 · E",
    ]);
    expect(BARITONE_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(BARITONE_STRINGS.map((string) => string.casual)).toEqual([
      "6 · B",
      "5 · E",
      "4 · A",
      "3 · D",
      "2 · F#",
      "1 · B",
    ]);
    expect(FIVE_STRING_BASS_HEADSTOCK_STRINGS.map((string) => string.index)).toEqual([0, 1, 2, 3, 4]);
    expect(FIVE_STRING_BASS_HEADSTOCK_STRINGS[0]!.thickness).toBeGreaterThan(
      FIVE_STRING_BASS_HEADSTOCK_STRINGS[4]!.thickness,
    );
    expect(FIVE_STRING_BASS_STRINGS.map((string) => string.casual)).toEqual([
      "5 · B",
      "4 · E",
      "3 · A",
      "2 · D",
      "1 · G",
    ]);
  });
});

