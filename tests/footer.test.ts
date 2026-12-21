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

  it("lists readable footnotes and a distinct donation link", () => {
    expect(html).toContain("Works best on phones. On Windows, turn off");
    expect(html).toContain('<span class="nowrap">Mic Audio Enhancements</span>');
    expect(html).toContain("if notes cut out.");
    expect(html).toContain("Want it like an app? Add this site to your home screen");
    expect(html).toContain(
      '<a href="https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios" target="_blank" rel="noopener noreferrer">iPhone</a>',
    );
    expect(html).toContain(
      '<a href="https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&amp;hl=en" target="_blank" rel="noopener noreferrer">Android</a>',
    );
    expect(html).toContain("Enjoy using the tuner?");
    expect(html).toContain(
      '<a class="donate-link" href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">Help cover the running cost.</a>',
    );
    expect(html).not.toContain("Help cover the cost of running the website");
    expect(html).not.toContain("Help cover the cost of running this site");
    expect(html).toContain("Select a string above, then pluck it on your guitar");
    expect(html).not.toContain("Select a string below, then pluck it on your guitar");
    expect(html).not.toContain("Select a string below to begin");
    expect(html).not.toContain("Enjoying the tuner?");
    expect(html).not.toContain("Free forever, no ads ·");
  });
});
