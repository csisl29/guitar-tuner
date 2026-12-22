import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";

describe("header, footer, and share tags", () => {
  it("uses a landing page with two instrument cards", () => {
    expect(home).toContain("<title>Ad-Free Tuner — Free Forever, No Ads, No App Needed</title>");
    expect(home).toContain(">Ad-Free Tuner</h1>");
    expect(home).toContain("Free forever · No ads · No sign-ups · No app needed");
    expect(guitar).toContain("Free forever · No ads · No sign-ups · No app needed");
    expect(ukulele).toContain("Free forever · No ads · No sign-ups · No app needed");
    expect(home).toContain('href="./acousticguitar/"');
    expect(home).toContain("Acoustic Guitar");
    expect(home).toContain("Standard · E A D G B E");
    expect(home).toContain('href="./ukulele/"');
    expect(home).toContain("Ukulele");
    expect(home).toContain("Standard · G C E A");
    expect(home).toContain('property="og:url" content="https://adfreetuner.com/"');
  });

  it("keeps the guitar tuner heading and a back link", () => {
    expect(guitar).toContain("<title>Acoustic Guitar Tuner — Free Forever, No Ads, No App Needed</title>");
    expect(guitar).toContain(">Acoustic Guitar Tuner</h1>");
    expect(guitar).toContain('href="../"');
    expect(guitar).toContain("← All instruments");
    expect(guitar).toContain('data-instrument="acoustic-guitar"');
    expect(guitar).toContain('property="og:url" content="https://adfreetuner.com/acousticguitar/"');
    expect(guitar).toContain('rel="canonical" href="https://adfreetuner.com/acousticguitar/"');
  });

  it("lists readable footnotes and a distinct donation link on every page", () => {
    for (const html of [home, guitar, ukulele]) {
      expect(html).toContain("Works best on phones. On Windows, turn off");
      expect(html).toContain('<span class="nowrap">Mic Audio Enhancements</span>');
      expect(html).toContain("Want it like an app? Add this site to your home screen");
      expect(html).toContain(
        '<a href="https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios" target="_blank" rel="noopener noreferrer">iPhone</a>',
      );
      expect(html).toContain(
        '<a class="donate-link" href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">Help cover the running cost.</a>',
      );
      expect(html).toContain("Enjoy using the tuner?");
    }
    expect(guitar).toContain("Select a string above, then pluck it on your guitar");
    expect(ukulele).toContain("Select a string above, then pluck it on your ukulele");
    expect(ukulele).toContain("<title>Ukulele Tuner — Free Forever, No Ads, No App Needed</title>");
    expect(ukulele).toContain('data-instrument="ukulele"');
    expect(ukulele).toContain("4 · G");
    expect(ukulele).toContain("3 · C");
    expect(ukulele).toContain("2 · E");
    expect(ukulele).toContain("1 · A");
  });
});
