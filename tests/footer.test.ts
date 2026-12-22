import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import electric from "../electricguitar/index.html?raw";
import classical from "../classicalguitar/index.html?raw";
import bass from "../bassguitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import violin from "../violin/index.html?raw";
import viola from "../viola/index.html?raw";
import cello from "../cello/index.html?raw";
import doublebass from "../doublebass/index.html?raw";
import mandolin from "../mandolin/index.html?raw";
import banjo from "../banjo/index.html?raw";
import tenorbanjo from "../tenorbanjo/index.html?raw";
import bouzouki from "../bouzouki/index.html?raw";

describe("header, footer, and share tags", () => {
  it("uses a landing page with Guitar, Ukulele, Bowed Strings, and Folk options", () => {
    expect(home).toContain("<title>Ad-Free Tuner — Free Forever, No Ads, No App Needed</title>");
    expect(home).toContain("Ad-Free");
    expect(home).toContain(">Tuner</span>");
    expect(home).toContain('class="brand brand-lockup"');
    expect(home).toContain("Free forever · No ads · No sign-ups · No app needed");
    expect(home).toContain("Select an instrument");
    expect(guitar).toContain("Free forever · No ads · No sign-ups · No app needed");
    expect(ukulele).toContain("Free forever · No ads · No sign-ups · No app needed");
    expect(home).toContain('id="guitar-toggle"');
    expect(home).toContain('aria-expanded="false"');
    expect(home).toContain('aria-controls="guitar-panel"');
    expect(home).toContain(">Guitar</span>");
    expect(home).toContain('href="./acousticguitar/"');
    expect(home).toContain("Acoustic Guitar");
    expect(home).toContain("E · A · D · G · B · E");
    expect(home).toContain('href="./electricguitar/"');
    expect(home).toContain("Electric Guitar");
    expect(home).toContain('href="./classicalguitar/"');
    expect(home).toContain("Classical Guitar");
    expect(home).toContain('href="./bassguitar/"');
    expect(home).toContain("Bass Guitar");
    expect(home).toContain("E · A · D · G · 4-string");
    expect(home).toContain('href="./ukulele/"');
    expect(home).toContain("Ukulele");
    expect(home).toContain("Standard · G C E A");
    expect(home).toContain('id="bowed-toggle"');
    expect(home).toContain('aria-controls="bowed-panel"');
    expect(home).toContain(">Bowed Strings</span>");
    expect(home).toContain('href="./violin/"');
    expect(home).toContain("Violin");
    expect(home).toContain("G · D · A · E");
    expect(home).toContain('href="./viola/"');
    expect(home).toContain("Viola");
    expect(home).toContain('href="./cello/"');
    expect(home).toContain("Cello");
    expect(home).toContain("C · G · D · A · low");
    expect(home).toContain('href="./doublebass/"');
    expect(home).toContain("Double Bass");
    expect(home).toContain('id="folk-toggle"');
    expect(home).toContain('aria-controls="folk-panel"');
    expect(home).toContain(">Folk &amp; Plucked</span>");
    expect(home).toContain('href="./mandolin/"');
    expect(home).toContain("Mandolin");
    expect(home).toContain('href="./banjo/"');
    expect(home).toContain("5-String Banjo");
    expect(home).toContain("G · D · G · B · D");
    expect(home).toContain('href="./tenorbanjo/"');
    expect(home).toContain("Tenor Banjo");
    expect(home).toContain('href="./bouzouki/"');
    expect(home).toContain("Irish Bouzouki");
    expect(home).toContain("G · D · A · D");
    expect(home).toContain('property="og:url" content="https://adfreetuner.com/"');
  });

  it("keeps the guitar tuner heading and a back link", () => {
    expect(guitar).toContain("<title>Acoustic Guitar Tuner — Free Forever, No Ads, No App Needed</title>");
    expect(guitar).toContain('Acoustic Guitar <span class="brand-tuner">Tuner</span>');
    expect(guitar).toContain('href="../"');
    expect(guitar).toContain("← All instruments");
    expect(guitar).toContain('data-instrument="acoustic-guitar"');
    expect(guitar).toContain('property="og:url" content="https://adfreetuner.com/acousticguitar/"');
    expect(guitar).toContain('rel="canonical" href="https://adfreetuner.com/acousticguitar/"');
  });

  it("lists readable footnotes and a distinct donation link on every page", () => {
    for (const html of [home, guitar, electric, classical, bass, ukulele, violin, viola, cello, doublebass, mandolin, banjo, tenorbanjo, bouzouki]) {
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
    expect(electric).toContain('data-instrument="electric-guitar"');
    expect(electric).toContain("Select a string above, then pluck it on your electric guitar");
    expect(classical).toContain('data-instrument="classical-guitar"');
    expect(classical).toContain("Select a string above, then pluck it on your classical guitar");
    expect(bass).toContain('data-instrument="bass-guitar"');
    expect(bass).toContain("Select a string above, then pluck it on your bass");
    expect(bass).toContain("4 · E");
    expect(bass).toContain("1 · G");
    expect(violin).toContain('data-instrument="violin"');
    expect(violin).toContain("Select a string above, then bow or pluck it on your violin");
    expect(viola).toContain('data-instrument="viola"');
    expect(viola).toContain("Select a string above, then bow or pluck it on your viola");
    expect(cello).toContain('data-instrument="cello"');
    expect(cello).toContain("Select a string above, then bow or pluck it on your cello");
    expect(doublebass).toContain('data-instrument="double-bass"');
    expect(doublebass).toContain("Select a string above, then bow or pluck it on your double bass");
    expect(mandolin).toContain('data-instrument="mandolin"');
    expect(mandolin).toContain("Select a string above, then pluck it on your mandolin");
    expect(banjo).toContain('data-instrument="banjo"');
    expect(banjo).toContain("Select a string above, then pluck it on your banjo");
    expect(banjo).toContain("5 · g");
    expect(tenorbanjo).toContain('data-instrument="tenor-banjo"');
    expect(tenorbanjo).toContain("Select a string above, then pluck it on your tenor banjo");
    expect(bouzouki).toContain('data-instrument="bouzouki"');
    expect(bouzouki).toContain("Select a string above, then pluck it on your bouzouki");
  });
});
