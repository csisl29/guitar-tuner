import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import kalimba from "../kalimba/index.html?raw";
import lyre from "../lyreharp/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guzheng from "../guzheng/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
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

const HOME_TITLE = "Ad-Free Tuner — Specialty Instrument Tuners for Kalimba, Lyre Harp, Guitalele &amp; Guzheng";
const HOME_DESCRIPTION =
  "Ad-free tuners for specialty instruments: kalimba, lyre harp, guitalele (guilele, guitarlele, 6-string ukulele), baritone ukulele, and guzheng, plus standard guitar and chromatic. No ads forever.";
const KALIMBA_DESCRIPTION =
  "Kalimba tuner for standard 17-key C major tuning. No ads forever, no app needed. Select a tine, then pluck it on your kalimba.";
const LYRE_DESCRIPTION =
  "Lyre harp tuner for the standard 16-string C major lyre (G3 to A5), with notes for 19-string lyres. No ads forever. Select a string, then pluck it.";
const BARITONE_UKULELE_DESCRIPTION =
  "Baritone ukulele tuner for standard linear DGBE tuning, the same notes as the top four guitar strings. No ads forever. Select a string, then pluck it.";
const GUZHENG_DESCRIPTION =
  "Guzheng tuner for the standard 21-string guzheng in D major pentatonic, from D2 to D6, with the green A strings marked. No ads forever. Select a string, then pluck it.";
const GUITALELE_DESCRIPTION =
  "Guitalele tuner for standard ADGCEA tuning. Also called guilele, guitarlele, or 6-string ukulele. No ads forever. Select a string, then pluck it.";
const GUITAR_DESCRIPTION =
  "Guitar tuner for standard EADGBE tuning on acoustic, electric, and classical guitars. No ads forever, no app needed. Select a string, then pluck it on your guitar.";
const CHROMATIC_DESCRIPTION =
  "Chromatic tuner for any instrument, winds, brass, and voice. No ads forever, no app needed. Tap Start, then play or sing any note.";

const PAGES = [
  { html: home, title: HOME_TITLE, description: HOME_DESCRIPTION, url: "https://adfreetuner.com/", name: "Ad-Free Tuner" },
  { html: kalimba, title: "Kalimba Tuner — No Ads Forever", description: KALIMBA_DESCRIPTION, url: "https://adfreetuner.com/kalimba/", name: "Kalimba Tuner" },
  { html: lyre, title: "Lyre Harp Tuner — 16-String C Major, No Ads Forever", description: LYRE_DESCRIPTION, url: "https://adfreetuner.com/lyreharp/", name: "Lyre Harp Tuner" },
  { html: guitalele, title: "Guitalele Tuner (Guilele, Guitarlele, 6-String Ukulele) — No Ads Forever", description: GUITALELE_DESCRIPTION, url: "https://adfreetuner.com/guitalele/", name: "Guitalele Tuner" },
  { html: baritone, title: "Baritone Ukulele Tuner — DGBE Tuning, No Ads Forever", description: BARITONE_UKULELE_DESCRIPTION, url: "https://adfreetuner.com/baritoneukulele/", name: "Baritone Ukulele Tuner" },
  { html: guzheng, title: "Guzheng Tuner — 21-String D Major Pentatonic, No Ads Forever", description: GUZHENG_DESCRIPTION, url: "https://adfreetuner.com/guzheng/", name: "Guzheng Tuner" },
  { html: guitar, title: "Guitar Tuner — Standard Tuning, No Ads Forever", description: GUITAR_DESCRIPTION, url: "https://adfreetuner.com/acousticguitar/", name: "Guitar Tuner" },
  { html: chromatic, title: "Chromatic Tuner — No Ads Forever", description: CHROMATIC_DESCRIPTION, url: "https://adfreetuner.com/chromatic/", name: "Chromatic Tuner" },
] as const;

describe("SEO files and share metadata", () => {
  it("publishes robots.txt and a production sitemap for the eight kept pages", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /dev/");
    expect(robots).toContain("Sitemap: https://adfreetuner.com/sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    for (const page of PAGES) {
      expect(sitemap).toContain(`<loc>${page.url}</loc>`);
    }
    expect(sitemap).not.toContain("/dev/");
    expect(sitemap.match(/<loc>/g)?.length).toBe(8);
    expect(sitemap).not.toContain("https://adfreetuner.com/ukulele/");
    for (const removed of ["electricguitar", "classicalguitar", "bassguitar", "12string", "7string", "baritoneguitar", "5stringbass", "violin", "viola", "cello", "doublebass", "mandolin", "banjo", "bouzouki"]) {
      expect(sitemap).not.toContain(removed);
    }
  });

  it("adds tailored WebApplication JSON-LD and social preview tags", () => {
    expect(PAGES).toHaveLength(8);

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
      expect(page.html).toContain("No ads forever");
      expect(page.html).not.toMatch(/free forever/i);
      expect(page.html).not.toMatch(/sign-ups/i);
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
    }
  });

  it("lists the guitalele alternate names for search", () => {
    for (const name of ["Guilele", "Guitarlele", "6-String Ukulele"]) {
      expect(guitalele).toContain(name);
    }
    expect(guitalele).toContain("guilele");
    expect(guitalele).toContain("guitarlele");
    expect(guitalele).toContain("6-string ukulele");
  });

  it("describes the specialty-instrument PWA manifest", () => {
    expect(MANIFEST_NAME).toBe("Ad-Free Tuner");
    expect(MANIFEST_SHORT_NAME).toBe("Tuner");
    expect(MANIFEST_DESCRIPTION).toContain("specialty instruments");
    expect(MANIFEST_DESCRIPTION).toContain("No ads forever");
    expect(MANIFEST_DESCRIPTION).not.toMatch(/sign-ups/i);
    expect(MANIFEST_DESCRIPTION.toLowerCase()).not.toContain("bowed");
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
