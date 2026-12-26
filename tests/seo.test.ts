import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import electric from "../electricguitar/index.html?raw";
import classical from "../classicalguitar/index.html?raw";
import bass from "../bassguitar/index.html?raw";
import kalimba from "../kalimba/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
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
  MANIFEST_DESCRIPTION,
  MANIFEST_NAME,
  MANIFEST_SHORT_NAME,
  shouldIncludeCloudflareAnalytics,
  shouldNoIndexPreview,
} from "../vite.config";

const HOME_TITLE = "Ad-Free Tuner — Free Kalimba, Guitar, Bass, Ukulele, Violin & Chromatic Tuners";
const GUITAR_DESCRIPTION =
  "Free acoustic guitar tuner for standard tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your guitar.";
const HOME_DESCRIPTION =
  "Free forever kalimba, guitar, bass, ukulele, violin, bowed, folk, and chromatic tuners. No ads, no sign-ups, no app needed. Choose an instrument, then play or sing a note.";
const ELECTRIC_DESCRIPTION =
  "Free electric guitar tuner for standard tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your electric guitar.";
const CLASSICAL_DESCRIPTION =
  "Free classical guitar tuner for standard nylon tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your classical guitar.";
const BASS_DESCRIPTION =
  "Free bass guitar tuner for standard 4-string tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your bass.";
const KALIMBA_DESCRIPTION =
  "Free 17-key kalimba tuner for standard C major tuning. No ads, no sign-ups, no app needed. Select a tine, then pluck it on your kalimba.";
  const UKULELE_DESCRIPTION =
  "Free ukulele tuner for standard GCEA tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your ukulele.";
const GUITALELE_DESCRIPTION =
  "Free guitalele tuner for standard ADGCEA tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your guitalele.";
const VIOLIN_DESCRIPTION =
  "Free violin tuner for standard GDAE tuning. No ads, no sign-ups, no app needed. Select a string, then bow or pluck it on your violin.";
const VIOLA_DESCRIPTION =
  "Free viola tuner for standard CGDA tuning. No ads, no sign-ups, no app needed. Select a string, then bow or pluck it on your viola.";
const CELLO_DESCRIPTION =
  "Free cello tuner for standard CGDA tuning. No ads, no sign-ups, no app needed. Select a string, then bow or pluck it on your cello.";
const DOUBLE_BASS_DESCRIPTION =
  "Free double bass tuner for standard EADG tuning. No ads, no sign-ups, no app needed. Select a string, then bow or pluck it on your double bass.";
const MANDOLIN_DESCRIPTION =
  "Free mandolin tuner for standard GDAE tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your mandolin.";
const BANJO_DESCRIPTION =
  "Free 5-string banjo tuner for open G tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your banjo.";
const TENOR_BANJO_DESCRIPTION =
  "Free tenor banjo tuner for standard CGDA tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your tenor banjo.";
const BOUZOUKI_DESCRIPTION =
  "Free Irish bouzouki tuner for standard GDAD tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your bouzouki.";
const TWELVE_DESCRIPTION =
  "Free 12-string guitar tuner for standard EADGBE courses. No ads, no sign-ups, no app needed. Select a course, then pluck it on your 12-string guitar.";
const SEVEN_DESCRIPTION =
  "Free 7-string guitar tuner for standard BEADGBE tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your 7-string guitar.";
const BARITONE_DESCRIPTION =
  "Free baritone guitar tuner for standard BEADF#B tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your baritone guitar.";
const FIVE_BASS_DESCRIPTION =
  "Free 5-string bass tuner for standard BEADG tuning. No ads, no sign-ups, no app needed. Select a string, then pluck it on your 5-string bass.";
const CHROMATIC_DESCRIPTION =
  "Free chromatic tuner for any instrument, winds, brass, and voice. No ads, no sign-ups, no app needed. Tap Start, then play or sing any note.";

const PAGES = [
  { html: home, title: HOME_TITLE, description: HOME_DESCRIPTION, url: "https://adfreetuner.com/", name: "Ad-Free Tuner" },
  { html: guitar, title: "Acoustic Guitar Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: GUITAR_DESCRIPTION, url: "https://adfreetuner.com/acousticguitar/", name: "Acoustic Guitar Tuner" },
  { html: electric, title: "Electric Guitar Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: ELECTRIC_DESCRIPTION, url: "https://adfreetuner.com/electricguitar/", name: "Electric Guitar Tuner" },
  { html: classical, title: "Classical Guitar Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: CLASSICAL_DESCRIPTION, url: "https://adfreetuner.com/classicalguitar/", name: "Classical Guitar Tuner" },
  { html: bass, title: "Bass Guitar Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: BASS_DESCRIPTION, url: "https://adfreetuner.com/bassguitar/", name: "Bass Guitar Tuner" },
  { html: twelve, title: "12-String Guitar Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: TWELVE_DESCRIPTION, url: "https://adfreetuner.com/12stringguitar/", name: "12-String Guitar Tuner" },
  { html: seven, title: "7-String Guitar Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: SEVEN_DESCRIPTION, url: "https://adfreetuner.com/7stringguitar/", name: "7-String Guitar Tuner" },
  { html: baritone, title: "Baritone Guitar Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: BARITONE_DESCRIPTION, url: "https://adfreetuner.com/baritoneguitar/", name: "Baritone Guitar Tuner" },
  { html: fivebass, title: "5-String Bass Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: FIVE_BASS_DESCRIPTION, url: "https://adfreetuner.com/5stringbass/", name: "5-String Bass Tuner" },
  { html: kalimba, title: "Kalimba Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: KALIMBA_DESCRIPTION, url: "https://adfreetuner.com/kalimba/", name: "Kalimba Tuner" },
  { html: ukulele, title: "Ukulele Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: UKULELE_DESCRIPTION, url: "https://adfreetuner.com/ukulele/", name: "Ukulele Tuner" },
  { html: guitalele, title: "Guitalele Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: GUITALELE_DESCRIPTION, url: "https://adfreetuner.com/guitalele/", name: "Guitalele Tuner" },
  { html: violin, title: "Violin Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: VIOLIN_DESCRIPTION, url: "https://adfreetuner.com/violin/", name: "Violin Tuner" },
  { html: viola, title: "Viola Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: VIOLA_DESCRIPTION, url: "https://adfreetuner.com/viola/", name: "Viola Tuner" },
  { html: cello, title: "Cello Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: CELLO_DESCRIPTION, url: "https://adfreetuner.com/cello/", name: "Cello Tuner" },
  { html: doublebass, title: "Double Bass Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: DOUBLE_BASS_DESCRIPTION, url: "https://adfreetuner.com/doublebass/", name: "Double Bass Tuner" },
  { html: mandolin, title: "Mandolin Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: MANDOLIN_DESCRIPTION, url: "https://adfreetuner.com/mandolin/", name: "Mandolin Tuner" },
  { html: banjo, title: "5-String Banjo Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: BANJO_DESCRIPTION, url: "https://adfreetuner.com/banjo/", name: "5-String Banjo Tuner" },
  { html: tenorbanjo, title: "Tenor Banjo Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: TENOR_BANJO_DESCRIPTION, url: "https://adfreetuner.com/tenorbanjo/", name: "Tenor Banjo Tuner" },
  { html: bouzouki, title: "Irish Bouzouki Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: BOUZOUKI_DESCRIPTION, url: "https://adfreetuner.com/bouzouki/", name: "Irish Bouzouki Tuner" },
  { html: chromatic, title: "Chromatic Tuner — Free Forever, No Ads, No Sign-ups, No App Needed", description: CHROMATIC_DESCRIPTION, url: "https://adfreetuner.com/chromatic/", name: "Chromatic Tuner" },
] as const;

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
    expect(sitemap).toContain("<loc>https://adfreetuner.com/kalimba/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/ukulele/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/guitalele/</loc>");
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
    expect(sitemap.match(/<loc>/g)?.length).toBe(21);
  });

  it("adds tailored WebApplication JSON-LD and social preview tags", () => {
    expect(PAGES).toHaveLength(21);
    expect(home).toContain(`<title>${HOME_TITLE}</title>`);
    expect(home).toContain("no sign-ups");
    expect(home).toContain("chromatic");

    for (const page of PAGES) {
      expect(page.html).toContain(`<title>${page.title}</title>`);
      expect(page.html.includes(`content="${page.description}"`)).toBe(true);
      expect(page.html).toContain(`property="og:title" content="${page.title}"`);
      expect(page.html).toContain(`property="og:description"`);
      expect(page.html).toContain(page.description);
      expect(page.html).toContain(`property="og:url" content="${page.url}"`);
      expect(page.html).toContain(`rel="canonical" href="${page.url}"`);
      expect(page.html).toContain(`name="twitter:title" content="${page.title}"`);
      expect(page.html).toContain(`"name": "${page.name}"`);
      expect(page.html).toContain(`"url": "${page.url}"`);
      expect(page.html).toContain(`"description": "${page.description}"`);
      expect(page.html).toContain("no sign-ups");
      expect(page.html).toContain('apple-mobile-web-app-title" content="Ad-Free Tuner"');
      expect(page.html).toContain('<script type="application/ld+json">');
      expect(page.html).toContain('"@type": "WebApplication"');
      expect(page.html).toContain('"applicationCategory": "MusicApplication"');
      expect(page.html).toContain('"isAccessibleForFree": true');
      expect(page.html).toContain('property="og:image" content="https://adfreetuner.com/og-image.png"');
      expect(page.html).toContain('name="twitter:card" content="summary_large_image"');
      expect(page.html).toContain('name="twitter:image" content="https://adfreetuner.com/og-image.png"');
      expect(page.html).not.toContain('name="robots" content="noindex, nofollow"');
      expect(page.html).not.toContain("cloudflareinsights.com");
      if (
        page.url !== "https://adfreetuner.com/" &&
        page.url !== "https://adfreetuner.com/acousticguitar/"
      ) {
        expect(page.html.toLowerCase()).not.toContain("acoustic guitar");
      }
    }
  });

  it("describes the multi-instrument PWA manifest", () => {
    expect(MANIFEST_NAME).toBe("Ad-Free Tuner");
    expect(MANIFEST_SHORT_NAME).toBe("Tuner");
    expect(MANIFEST_DESCRIPTION).toContain("chromatic");
    expect(MANIFEST_DESCRIPTION).toContain("no sign-ups");
    expect(MANIFEST_DESCRIPTION.toLowerCase()).not.toContain("acoustic guitar");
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
