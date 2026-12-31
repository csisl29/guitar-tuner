import { describe, expect, it } from "vitest";
import { normalizeBasePath } from "../vite.config";

describe("Vite base path", () => {
  it("defaults to the production custom-domain root", () => {
    expect(normalizeBasePath(undefined)).toBe("/");
    expect(normalizeBasePath("")).toBe("/");
    expect(normalizeBasePath("/")).toBe("/");
  });

  it("adds missing leading and trailing slashes", () => {
    expect(normalizeBasePath("dev")).toBe("/dev/");
    expect(normalizeBasePath("/dev")).toBe("/dev/");
    expect(normalizeBasePath("dev/")).toBe("/dev/");
  });

  it("keeps the nested dev preview path", () => {
    expect(normalizeBasePath("/dev/")).toBe("/dev/");
    expect(normalizeBasePath("/dev")).toBe("/dev/");
  });

  it("builds the homepage, the five kept instrument pages, privacy and the old guitar redirect", async () => {
    const config = (await import("../vite.config")).default;
    expect(config.build?.rollupOptions?.input).toEqual({
      main: "index.html",
      baritoneukulele: "baritoneukulele/index.html",
      ukulele: "ukulele/index.html",
      guitalele: "guitalele/index.html",
      guitar: "guitar/index.html",
      guitarChords: "guitar/chords/index.html",
      ukuleleChords: "ukulele/chords/index.html",
      baritoneukuleleChords: "baritoneukulele/chords/index.html",
      guitaleleChords: "guitalele/chords/index.html",
      acousticguitar: "acousticguitar/index.html",
      chromatic: "chromatic/index.html",
      privacy: "privacy/index.html",
    });
  });
});
