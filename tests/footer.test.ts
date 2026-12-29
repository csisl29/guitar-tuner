import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
import chromatic from "../chromatic/index.html?raw";
import styles from "../src/style.css?raw";
import homeSource from "../src/home.ts?raw";

const TAGLINE = "Zero Ads · No Sign-Ups · Just Tune";
const instrumentPages = [guitar, ukulele, baritone, guitalele, chromatic];

describe("homepage lineup and copy", () => {
  it("shows five cards in one main grid with no Essentials disclosure", () => {
    expect(home).toContain('<h1 class="brand brand-lockup">');
    expect(home).toContain('<span class="brand-tuner">Guitar &amp; Ukulele Tuner</span>');
    expect(home).toContain(`<p class="tagline">${TAGLINE}</p>`);
    expect(home).toContain("<title>Ad-Free Guitar &amp; Ukulele Tuner</title>");
    expect(home).toContain('property="og:title" content="Ad-Free Guitar &amp; Ukulele Tuner"');
    expect(home).toContain('name="twitter:title" content="Ad-Free Guitar &amp; Ukulele Tuner"');
    expect(home).not.toMatch(/specialty/i);
    expect(home).not.toContain("section-title");
    expect(home).not.toContain("instrument-section");
    expect(home).not.toContain("essentials");
    expect(home).not.toContain("instrument-chevron");
    expect(homeSource).not.toContain("essentials");
    expect(home.match(/<nav class="instrument-grid"/g)?.length).toBe(1);

    const order = [
      "./acousticguitar/",
      "./ukulele/",
      "./baritoneukulele/",
      "./guitalele/",
      "./chromatic/",
    ].map((href) => home.indexOf(`href="${href}"`));
    for (const index of order) {
      expect(index).toBeGreaterThan(-1);
    }
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(home.match(/class="instrument-card"/g)?.length).toBe(5);

    expect(home).toContain(">Guitar</span>");
    expect(home).toContain("Acoustic, classical, electric · E A D G B E");
    expect(home).toContain(">Ukulele</span>");
    expect(home).toContain("Standard · G C E A");
    expect(home).toContain(">Baritone Ukulele</span>");
    expect(home).toContain("Standard · D G B E");
    expect(home).toContain(">Guitalele</span>");
    expect(home).toContain("Standard · A D G C E A");
    expect(home).toContain("Also called guilele, guitarlele or 6-string ukulele");
    expect(home).toContain(">Chromatic</span>");
    expect(home).not.toContain("Any instrument · Winds, brass, voice &amp; more");
    expect(home).not.toContain('instrument-tuning">Any instrument');
  });

  it("has no footer and no removed instruments", () => {
    expect(home).not.toContain("<footer");
    expect(home).not.toContain("footnote-list");
    expect(home).not.toContain("ko-fi.com");
    expect(home).not.toContain("instrument-group");
    for (const removed of [
      "kalimba",
      "lyreharp",
      "Lyre Harp",
      "guzheng",
      "Guzheng",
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
      "Bowed Strings",
      "Folk &amp; Plucked",
    ]) {
      expect(home.toLowerCase()).not.toContain(removed.toLowerCase());
    }
  });

  it("drops the golden hue from the chromatic card", () => {
    expect(home).not.toContain("instrument-card-chromatic");
    expect(styles).not.toContain("instrument-card-chromatic");
  });
});

describe("instrument pages", () => {
  it("uses the Zero Ads tagline everywhere and never the old slogans", () => {
    for (const html of instrumentPages) {
      expect(html).toContain(`<p class="tagline">${TAGLINE}</p>`);
      expect(html).not.toMatch(/free forever/i);
      expect(html).not.toMatch(/specialty/i);
    }
  });

  it("labels the standard guitar page as Guitar for acoustic, classical and electric, keeping /acousticguitar/", () => {
    expect(guitar).toContain('Guitar <span class="brand-tuner">Tuner</span>');
    expect(guitar).not.toContain("Acoustic Guitar <span");
    expect(guitar).toContain("Acoustic, classical, electric · E A D G B E");
    expect(guitar).toContain("acoustic, electric, and classical guitars");
    expect(guitar).toContain('data-instrument="acoustic-guitar"');
    expect(guitar).toContain('rel="canonical" href="https://adfreetuner.com/acousticguitar/"');
    expect(guitar).toContain('href="../"');
    expect(guitar).toContain("← All instruments");
    expect(guitar).toContain("Select a string above, then pluck it on your guitar");
  });

  it("keeps the donation link and drops the home-screen instructions on every instrument page", () => {
    for (const html of instrumentPages) {
      expect(html).not.toContain("Getting the best results");
      expect(html).not.toContain("Works best on phones and tablets");
      expect(html).not.toContain("Mic Audio Enhancements");
      expect(html).not.toContain("Related tuners");
      expect(html).not.toContain("Want it like an app");
      expect(html).not.toContain("like an app");
      expect(html).not.toContain("home screen");
      expect(html).not.toContain("footnote-list");
      expect(html).toContain(
        '<a class="donate-link" href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">Help cover the running cost.</a>',
      );
    }
  });

  it("keeps each instrument page wired to its instrument", () => {
    expect(ukulele).toContain('data-instrument="ukulele"');
    expect(ukulele).toContain("Select a string above, then pluck it on your ukulele");
    expect(baritone).toContain('data-instrument="baritone-ukulele"');
    expect(baritone).toContain("Select a string above, then pluck it on your baritone ukulele");
    expect(guitalele).toContain('data-instrument="guitalele"');
    expect(guitalele).toContain("Select a string above, then pluck it on your guitalele");
    expect(chromatic).toContain('data-instrument="chromatic"');
    expect(chromatic).toContain("Tap Start, then play or sing any note");
    expect(chromatic).toContain('id="start-btn"');
    expect(chromatic).not.toContain('id="headstock"');
  });

  it("only links to pages that still exist", () => {
    const kept = new Set(["../", "../ukulele/", "../guitalele/", "../baritoneukulele/", "../acousticguitar/", "../chromatic/"]);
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
