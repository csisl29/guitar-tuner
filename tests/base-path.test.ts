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

  it("builds the homepage and the seven kept instrument pages", async () => {
    const config = (await import("../vite.config")).default;
    expect(config.build?.rollupOptions?.input).toEqual({
      main: "index.html",
      kalimba: "kalimba/index.html",
      lyreharp: "lyreharp/index.html",
      baritoneukulele: "baritoneukulele/index.html",
      guzheng: "guzheng/index.html",
      guitalele: "guitalele/index.html",
      acousticguitar: "acousticguitar/index.html",
      chromatic: "chromatic/index.html",
    });
  });
});
