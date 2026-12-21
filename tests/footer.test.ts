import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

describe("header, footer, and share tags", () => {
  it("keeps the heading short and puts the value props in a tagline", () => {
    expect(html).toContain("<title>Acoustic Guitar Tuner — Free Forever, No Ads, No App Needed</title>");
    expect(html).toContain(">Acoustic Guitar Tuner</h1>");
    expect(html).toContain("Free forever · No ads · No app needed");
    expect(html).toContain('property="og:url" content="https://adfreetuner.com/"');
    expect(html).toContain('property="og:type" content="website"');
  });

  it("keeps the phone note and a quiet coffee link without repeating the tagline", () => {
    expect(html).toContain(
      "Works best on phones. On Windows, turn off Mic Audio Enhancements if notes cut out.",
    );
    expect(html).toContain("Enjoy using the tuner?");
    expect(html).toContain(
      '<a href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">Help cover the cost of running the website.</a>',
    );
    expect(html).not.toContain("Help cover the cost of running this site");
    expect(html).toContain("Select a string above, then pluck it on your guitar");
    expect(html).not.toContain("Select a string below, then pluck it on your guitar");
    expect(html).not.toContain("Select a string below to begin");
    expect(html).not.toContain("Enjoying the tuner?");
    expect(html).not.toContain("Free forever, no ads ·");
  });
});
