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

  it("builds every instrument page", async () => {
    const config = (await import("../vite.config")).default;
    expect(config.build?.rollupOptions?.input).toEqual({
      main: "index.html",
      acousticguitar: "acousticguitar/index.html",
      electricguitar: "electricguitar/index.html",
      classicalguitar: "classicalguitar/index.html",
      bassguitar: "bassguitar/index.html",
      "12stringguitar": "12stringguitar/index.html",
      "7stringguitar": "7stringguitar/index.html",
      baritoneguitar: "baritoneguitar/index.html",
      "5stringbass": "5stringbass/index.html",
      kalimba: "kalimba/index.html",
      ukulele: "ukulele/index.html",
      guitalele: "guitalele/index.html",
      violin: "violin/index.html",
      viola: "viola/index.html",
      cello: "cello/index.html",
      doublebass: "doublebass/index.html",
      mandolin: "mandolin/index.html",
      banjo: "banjo/index.html",
      tenorbanjo: "tenorbanjo/index.html",
      bouzouki: "bouzouki/index.html",
      chromatic: "chromatic/index.html",
    });
  });
});
