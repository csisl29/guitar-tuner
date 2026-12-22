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
import twelve from "../12stringguitar/index.html?raw";
import seven from "../7stringguitar/index.html?raw";
import baritone from "../baritoneguitar/index.html?raw";
import fivebass from "../5stringbass/index.html?raw";
import chromatic from "../chromatic/index.html?raw";
import robots from "../public/robots.txt?raw";
import sitemap from "../public/sitemap.xml?raw";
import {
  CLOUDFLARE_ANALYTICS_SNIPPET,
  shouldIncludeCloudflareAnalytics,
  shouldNoIndexPreview,
} from "../vite.config";

const GUITAR_DESCRIPTION =
  "Free acoustic guitar tuner for standard tuning. No ads, no app needed. Select a string, then pluck it on your guitar.";
const HOME_DESCRIPTION =
  "Free guitar, ukulele, bowed, and folk string tuners. No ads, no app needed. Choose an instrument, then play a string.";
const ELECTRIC_DESCRIPTION =
  "Free electric guitar tuner for standard tuning. No ads, no app needed. Select a string, then pluck it on your electric guitar.";
const CLASSICAL_DESCRIPTION =
  "Free classical guitar tuner for standard nylon tuning. No ads, no app needed. Select a string, then pluck it on your classical guitar.";
const BASS_DESCRIPTION =
  "Free bass guitar tuner for standard 4-string tuning. No ads, no app needed. Select a string, then pluck it on your bass.";
const UKULELE_DESCRIPTION =
  "Free ukulele tuner for standard GCEA tuning. No ads, no app needed. Select a string, then pluck it on your ukulele.";
const VIOLIN_DESCRIPTION =
  "Free violin tuner for standard GDAE tuning. No ads, no app needed. Select a string, then bow or pluck it on your violin.";
const VIOLA_DESCRIPTION =
  "Free viola tuner for standard CGDA tuning. No ads, no app needed. Select a string, then bow or pluck it on your viola.";
const CELLO_DESCRIPTION =
  "Free cello tuner for standard CGDA tuning. No ads, no app needed. Select a string, then bow or pluck it on your cello.";
const DOUBLE_BASS_DESCRIPTION =
  "Free double bass tuner for standard EADG tuning. No ads, no app needed. Select a string, then bow or pluck it on your double bass.";
const MANDOLIN_DESCRIPTION =
  "Free mandolin tuner for standard GDAE tuning. No ads, no app needed. Select a string, then pluck it on your mandolin.";
const BANJO_DESCRIPTION =
  "Free 5-string banjo tuner for open G tuning. No ads, no app needed. Select a string, then pluck it on your banjo.";
const TENOR_BANJO_DESCRIPTION =
  "Free tenor banjo tuner for standard CGDA tuning. No ads, no app needed. Select a string, then pluck it on your tenor banjo.";
const BOUZOUKI_DESCRIPTION =
  "Free Irish bouzouki tuner for standard GDAD tuning. No ads, no app needed. Select a string, then pluck it on your bouzouki.";
const TWELVE_DESCRIPTION =
  "Free 12-string guitar tuner for standard EADGBE courses. No ads, no app needed. Select a course, then pluck it on your 12-string guitar.";
const SEVEN_DESCRIPTION =
  "Free 7-string guitar tuner for standard BEADGBE tuning. No ads, no app needed. Select a string, then pluck it on your 7-string guitar.";
const BARITONE_DESCRIPTION =
  "Free baritone guitar tuner for standard BEADF#B tuning. No ads, no app needed. Select a string, then pluck it on your baritone guitar.";
const FIVE_BASS_DESCRIPTION =
  "Free 5-string bass tuner for standard BEADG tuning. No ads, no app needed. Select a string, then pluck it on your 5-string bass.";
const CHROMATIC_DESCRIPTION =
  "Free chromatic tuner for any instrument, winds, brass, and voice. No ads, no app needed. Tap Start, then play or sing any note.";

describe("SEO files and share metadata", () => {
  it("publishes robots.txt and a production sitemap for every page", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /dev/");
    expect(robots).toContain("Sitemap: https://adfreetuner.com/sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(sitemap).toContain("<loc>https://adfreetuner.com/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/acousticguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/electricguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/classicalguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/bassguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/12stringguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/7stringguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/baritoneguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/5stringbass/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/ukulele/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/violin/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/viola/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/cello/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/doublebass/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/mandolin/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/banjo/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/tenorbanjo/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/bouzouki/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/chromatic/</loc>");
    expect(sitemap).not.toContain("/dev/");
  });

  it("adds tailored WebApplication JSON-LD and social preview tags", () => {
    expect(home).toContain('"name": "Ad-Free Tuner"');
    expect(home).toContain('"url": "https://adfreetuner.com/"');
    expect(home).toContain(`"description": "${HOME_DESCRIPTION}"`);
    expect(guitar).toContain('"name": "Acoustic Guitar Tuner"');
    expect(guitar).toContain('"url": "https://adfreetuner.com/acousticguitar/"');
    expect(guitar).toContain(`"description": "${GUITAR_DESCRIPTION}"`);
    expect(ukulele).toContain('"name": "Ukulele Tuner"');
    expect(ukulele).toContain('"url": "https://adfreetuner.com/ukulele/"');
    expect(ukulele).toContain(`"description": "${UKULELE_DESCRIPTION}"`);
    expect(electric).toContain('"name": "Electric Guitar Tuner"');
    expect(electric).toContain('"url": "https://adfreetuner.com/electricguitar/"');
    expect(electric).toContain(`"description": "${ELECTRIC_DESCRIPTION}"`);
    expect(classical).toContain('"name": "Classical Guitar Tuner"');
    expect(classical).toContain('"url": "https://adfreetuner.com/classicalguitar/"');
    expect(classical).toContain(`"description": "${CLASSICAL_DESCRIPTION}"`);
    expect(bass).toContain('"name": "Bass Guitar Tuner"');
    expect(bass).toContain('"url": "https://adfreetuner.com/bassguitar/"');
    expect(bass).toContain(`"description": "${BASS_DESCRIPTION}"`);
    expect(violin).toContain('"name": "Violin Tuner"');
    expect(violin).toContain('"url": "https://adfreetuner.com/violin/"');
    expect(violin).toContain(`"description": "${VIOLIN_DESCRIPTION}"`);
    expect(viola).toContain('"name": "Viola Tuner"');
    expect(viola).toContain('"url": "https://adfreetuner.com/viola/"');
    expect(viola).toContain(`"description": "${VIOLA_DESCRIPTION}"`);
    expect(cello).toContain('"name": "Cello Tuner"');
    expect(cello).toContain('"url": "https://adfreetuner.com/cello/"');
    expect(cello).toContain(`"description": "${CELLO_DESCRIPTION}"`);
    expect(doublebass).toContain('"name": "Double Bass Tuner"');
    expect(doublebass).toContain('"url": "https://adfreetuner.com/doublebass/"');
    expect(doublebass).toContain(`"description": "${DOUBLE_BASS_DESCRIPTION}"`);
    expect(mandolin).toContain('"name": "Mandolin Tuner"');
    expect(mandolin).toContain('"url": "https://adfreetuner.com/mandolin/"');
    expect(mandolin).toContain(`"description": "${MANDOLIN_DESCRIPTION}"`);
    expect(banjo).toContain('"name": "5-String Banjo Tuner"');
    expect(banjo).toContain('"url": "https://adfreetuner.com/banjo/"');
    expect(banjo).toContain(`"description": "${BANJO_DESCRIPTION}"`);
    expect(tenorbanjo).toContain('"name": "Tenor Banjo Tuner"');
    expect(tenorbanjo).toContain('"url": "https://adfreetuner.com/tenorbanjo/"');
    expect(tenorbanjo).toContain(`"description": "${TENOR_BANJO_DESCRIPTION}"`);
    expect(bouzouki).toContain('"name": "Irish Bouzouki Tuner"');
    expect(bouzouki).toContain('"url": "https://adfreetuner.com/bouzouki/"');
    expect(bouzouki).toContain(`"description": "${BOUZOUKI_DESCRIPTION}"`);
    expect(twelve).toContain('"name": "12-String Guitar Tuner"');
    expect(twelve).toContain('"url": "https://adfreetuner.com/12stringguitar/"');
    expect(twelve).toContain(`"description": "${TWELVE_DESCRIPTION}"`);
    expect(seven).toContain('"name": "7-String Guitar Tuner"');
    expect(seven).toContain('"url": "https://adfreetuner.com/7stringguitar/"');
    expect(seven).toContain(`"description": "${SEVEN_DESCRIPTION}"`);
    expect(baritone).toContain('"name": "Baritone Guitar Tuner"');
    expect(baritone).toContain('"url": "https://adfreetuner.com/baritoneguitar/"');
    expect(baritone).toContain(`"description": "${BARITONE_DESCRIPTION}"`);
    expect(fivebass).toContain('"name": "5-String Bass Tuner"');
    expect(fivebass).toContain('"url": "https://adfreetuner.com/5stringbass/"');
    expect(fivebass).toContain(`"description": "${FIVE_BASS_DESCRIPTION}"`);
    expect(chromatic).toContain('"name": "Chromatic Tuner"');
    expect(chromatic).toContain('"url": "https://adfreetuner.com/chromatic/"');
    expect(chromatic).toContain(`"description": "${CHROMATIC_DESCRIPTION}"`);

    for (const html of [home, guitar, electric, classical, bass, twelve, seven, baritone, fivebass, ukulele, violin, viola, cello, doublebass, mandolin, banjo, tenorbanjo, bouzouki, chromatic]) {
      expect(html).toContain('<script type="application/ld+json">');
      expect(html).toContain('"@type": "WebApplication"');
      expect(html).toContain('"applicationCategory": "MusicApplication"');
      expect(html).toContain('"isAccessibleForFree": true');
      expect(html).toContain('property="og:image" content="https://adfreetuner.com/og-image.png"');
      expect(html).toContain('name="twitter:card" content="summary_large_image"');
      expect(html).toContain('name="twitter:image" content="https://adfreetuner.com/og-image.png"');
      expect(html).not.toContain('name="robots" content="noindex, nofollow"');
      expect(html).not.toContain("cloudflareinsights.com");
    }
  });

  it("marks only the /dev/ preview as noindex", () => {
    expect(shouldNoIndexPreview("/")).toBe(false);
    expect(shouldNoIndexPreview("/dev/")).toBe(true);
    expect(shouldNoIndexPreview("/dev")).toBe(true);
  });

  it("includes Cloudflare analytics only on production builds", () => {
    expect(shouldIncludeCloudflareAnalytics("/")).toBe(true);
    expect(shouldIncludeCloudflareAnalytics("/dev/")).toBe(false);
    expect(shouldIncludeCloudflareAnalytics("/dev")).toBe(false);
    expect(CLOUDFLARE_ANALYTICS_SNIPPET).toContain(
      "https://static.cloudflareinsights.com/beacon.min.js",
    );
    expect(CLOUDFLARE_ANALYTICS_SNIPPET).toContain(
      `data-cf-beacon='{"token": "923002126d7647e483cd06826956fdb7"}'`,
    );
  });
});
