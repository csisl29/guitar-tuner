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
});
