import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

describe("tip jar footer", () => {
  it("shows a quiet free-forever line with a Ko-fi link", () => {
    expect(html).toContain("Free forever, no ads ·");
    expect(html).toContain(
      '<a href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">Buy me a coffee</a>',
    );
  });
});
