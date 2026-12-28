import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import kalimba from "../kalimba/index.html?raw";
import lyre from "../lyreharp/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guzheng from "../guzheng/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
import chromatic from "../chromatic/index.html?raw";
import styles from "../src/style.css?raw";

const TAGLINE = "Specialty instruments · No ads forever";
const instrumentPages = [guitar, kalimba, lyre, guitalele, baritone, guzheng, chromatic];

describe("homepage lineup and copy", () => {
  it("leads with specialty instruments and keeps essentials underneath", () => {
    expect(home).toContain(TAGLINE);
    expect(home).toContain('<h2 id="specialty-heading" class="section-title">Specialty Instruments</h2>');
    expect(home).toContain('<h2 id="essentials-heading" class="section-title">Essentials</h2>');
    expect(home).toContain("Standard Guitar and Chromatic — just in case you need them.");

    const specialty = home.indexOf('id="specialty-heading"');
    const essentials = home.indexOf('id="essentials-heading"');
    expect(specialty).toBeGreaterThan(-1);
    expect(essentials).toBeGreaterThan(specialty);

    const order = [
      "./kalimba/",
      "./lyreharp/",
      "./guitalele/",
      "./baritoneukulele/",
      "./guzheng/",
      "./acousticguitar/",
      "./chromatic/",
    ].map(
      (href) => home.indexOf(`href="${href}"`),
    );
    for (const index of order) {
      expect(index).toBeGreaterThan(-1);
    }
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(order[4]!).toBeLessThan(essentials);
    expect(order[5]!).toBeGreaterThan(essentials);

    expect(home).toContain(">Kalimba</span>");
    expect(home).toContain("17-key · C major");
    expect(home).toContain(">Lyre Harp</span>");
    expect(home).toContain("16-string · C major · G3 to A5");
    expect(home).toContain(">Baritone Ukulele</span>");
    expect(home).toContain("Standard · D G B E");
    expect(home).toContain(">Guzheng</span>");
    expect(home).toContain("21-string · D major pentatonic");
    expect(home).not.toContain('href="./ukulele/"');
    expect(home).toContain(">Guitalele</span>");
    expect(home).toContain("Standard · A D G C E A");
    expect(home).toContain("Also called guilele, guitarlele or 6-string ukulele");
    expect(home).toContain(">Guitar</span>");
    expect(home).toContain("Standard · E A D G B E");
    expect(home).toContain(">Chromatic</span>");
    expect(home).toContain("Any instrument · Winds, brass, voice &amp; more");
  });

  it("has no footer, no dropdown groups, and no removed instruments", () => {
    expect(home).not.toContain("<footer");
    expect(home).not.toContain("footnote-list");
    expect(home).not.toContain("ko-fi.com");
    expect(home).not.toContain("instrument-toggle");
    expect(home).not.toContain("instrument-submenu");
    for (const removed of [
      "electricguitar",
      "classicalguitar",
      "bassguitar",
      "12stringguitar",
      "7stringguitar",
      "baritoneguitar",
      "5stringbass",
      "violin",
      "viola",
      "cello",
      "doublebass",
      "mandolin",
      "banjo",
      "bouzouki",
      'href="./ukulele/"',
      "Standard · G C E A",
      "Bowed Strings",
      "Folk &amp; Plucked",
    ]) {
      expect(home).not.toContain(removed);
    }
  });

  it("drops the golden hue from the chromatic card", () => {
    expect(home).not.toContain("instrument-card-chromatic");
    expect(styles).not.toContain("instrument-card-chromatic");
  });
});

describe("instrument pages", () => {
  it("uses the new tagline everywhere and never the old slogan", () => {
    for (const html of [home, ...instrumentPages]) {
      expect(html).toContain(TAGLINE);
      expect(html).not.toMatch(/free forever/i);
      expect(html).not.toMatch(/sign-ups/i);
      expect(html).not.toMatch(/just tune/i);
    }
  });

  it("labels the standard guitar page as Guitar while keeping /acousticguitar/", () => {
    expect(guitar).toContain('Guitar <span class="brand-tuner">Tuner</span>');
    expect(guitar).not.toContain("Acoustic Guitar <span");
    expect(guitar).toContain("Standard tuning · E A D G B E");
    expect(guitar).toContain('data-instrument="acoustic-guitar"');
    expect(guitar).toContain('rel="canonical" href="https://adfreetuner.com/acousticguitar/"');
    expect(guitar).toContain('href="../"');
    expect(guitar).toContain("← All instruments");
    expect(guitar).toContain("Select a string above, then pluck it on your guitar");
  });

  it("keeps the info footer on every instrument page", () => {
    for (const html of instrumentPages) {
      expect(html).toContain("Works best on phones and tablets. On Windows, turn off");
      expect(html).toContain('<span class="nowrap">Mic Audio Enhancements</span>');
      expect(html).toContain("Want it like an app? Add this site to your home screen");
      expect(html).toContain(
        '<a class="donate-link" href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">Help cover the running cost.</a>',
      );
    }
  });

  it("keeps each instrument page wired to its instrument", () => {
    expect(kalimba).toContain('data-instrument="kalimba"');
    expect(kalimba).toContain("Select a tine above or below, then pluck it on your kalimba");
    expect(lyre).toContain('data-instrument="lyre-harp"');
    expect(lyre).toContain("Select a string above or below, then pluck it on your lyre harp");
    expect(baritone).toContain('data-instrument="baritone-ukulele"');
    expect(baritone).toContain("Select a string above, then pluck it on your baritone ukulele");
    expect(guzheng).toContain('data-instrument="guzheng"');
    expect(guzheng).toContain("Select a string above or below, then pluck it on your guzheng");
    expect(guitalele).toContain('data-instrument="guitalele"');
    expect(guitalele).toContain("Select a string above, then pluck it on your guitalele");
    expect(chromatic).toContain('data-instrument="chromatic"');
    expect(chromatic).toContain("Tap Start, then play or sing any note");
    expect(chromatic).toContain('id="start-btn"');
    expect(chromatic).not.toContain('id="headstock"');
  });

  it("only links to pages that still exist", () => {
    const kept = new Set(["../", "../kalimba/", "../lyreharp/", "../guitalele/", "../baritoneukulele/", "../guzheng/", "../acousticguitar/", "../chromatic/"]);
    for (const html of instrumentPages) {
      for (const match of html.matchAll(/href="(\.\.\/[^"]*)"/g)) {
        expect(kept.has(match[1]!)).toBe(true);
      }
    }
    for (const match of home.matchAll(/href="(\.\/[^"]*)"/g)) {
      expect(kept.has(match[1]!.replace("./", "../"))).toBe(true);
    }
  });
});
