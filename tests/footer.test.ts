import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

describe("tip jar footer", () => {
  it("shows a quiet free-forever line with a Ko-fi link", () => {
    expect(html).toContain("Free forever, no ads ·");
    expect(html).toContain(
      '<a href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">Buy me a coffee</a>',
    );
  });

  it("uses the long title and a short phone note", () => {
    expect(html).toContain("<title>Absolutely Free Acoustic Guitar Tuner</title>");
    expect(html).toContain(">Absolutely Free Acoustic Guitar Tuner</h1>");
    expect(html).toContain("Works best on phones rather than laptops.");
  });
});
