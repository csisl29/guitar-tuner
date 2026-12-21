import { describe, expect, it } from "vitest";
import { normalizeBasePath } from "../vite.config";

describe("Vite base path", () => {
  it("defaults to the production GitHub Pages path", () => {
    expect(normalizeBasePath(undefined)).toBe("/guitar-tuner/");
    expect(normalizeBasePath("")).toBe("/guitar-tuner/");
  });

  it("adds missing leading and trailing slashes", () => {
    expect(normalizeBasePath("guitar-tuner")).toBe("/guitar-tuner/");
    expect(normalizeBasePath("/guitar-tuner")).toBe("/guitar-tuner/");
    expect(normalizeBasePath("guitar-tuner/")).toBe("/guitar-tuner/");
  });

  it("keeps the nested dev preview path", () => {
    expect(normalizeBasePath("/guitar-tuner/dev/")).toBe("/guitar-tuner/dev/");
    expect(normalizeBasePath("/guitar-tuner/dev")).toBe("/guitar-tuner/dev/");
  });
});
