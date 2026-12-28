import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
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

const HOME_TITLE = "Ad-Free Guitar &amp; Ukulele Tuner";
const HOME_DESCRIPTION =
  "Ad-free tuners for guitar (acoustic, classical, electric), ukulele, baritone ukulele, guitalele (guilele, guitarlele, 6-string ukulele), and chromatic. Zero ads, no sign-ups, just tune.";
const UKULELE_DESCRIPTION =
  "Ukulele tuner for standard re-entrant GCEA tuning with a high G string, for soprano, concert and tenor ukuleles. No ads, no sign-ups. Select a string, then pluck it.";
const BARITONE_UKULELE_DESCRIPTION =
  "Baritone ukulele tuner for standard linear DGBE tuning, the same notes as the top four guitar strings. No ads forever. Select a string, then pluck it.";
const GUITALELE_DESCRIPTION =
  "Guitalele tuner for standard ADGCEA tuning. Also called guilele, guitarlele, or 6-string ukulele. No ads forever. Select a string, then pluck it.";
const GUITAR_DESCRIPTION =
  "Guitar tuner for standard EADGBE tuning on acoustic, electric, and classical guitars. No ads forever, no app needed. Select a string, then pluck it on your guitar.";
const CHROMATIC_DESCRIPTION =
  "Chromatic tuner for any instrument, winds, brass, and voice. No ads forever, no app needed. Tap Start, then play or sing any note.";

const PAGES = [
  { html: home, title: HOME_TITLE, description: HOME_DESCRIPTION, url: "https://adfreetuner.com/", name: "Ad-Free Guitar & Ukulele Tuner" },
  { html: guitar, title: "Guitar Tuner — Standard Tuning, No Ads Forever", description: GUITAR_DESCRIPTION, url: "https://adfreetuner.com/acousticguitar/", name: "Guitar Tuner" },
  { html: ukulele, title: "Ukulele Tuner — Standard GCEA Tuning, No Ads, No Sign-Ups", description: UKULELE_DESCRIPTION, url: "https://adfreetuner.com/ukulele/", name: "Ukulele Tuner" },
  { html: baritone, title: "Baritone Ukulele Tuner — DGBE Tuning, No Ads Forever", description: BARITONE_UKULELE_DESCRIPTION, url: "https://adfreetuner.com/baritoneukulele/", name: "Baritone Ukulele Tuner" },
  { html: guitalele, title: "Guitalele Tuner (Guilele, Guitarlele, 6-String Ukulele) — No Ads Forever", description: GUITALELE_DESCRIPTION, url: "https://adfreetuner.com/guitalele/", name: "Guitalele Tuner" },
  { html: chromatic, title: "Chromatic Tuner — No Ads Forever", description: CHROMATIC_DESCRIPTION, url: "https://adfreetuner.com/chromatic/", name: "Chromatic Tuner" },
] as const;

describe("SEO files and share metadata", () => {
  it("publishes robots.txt and a production sitemap for the six kept pages", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /dev/");
    expect(robots).toContain("Sitemap: https://adfreetuner.com/sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    for (const page of PAGES) {
      expect(sitemap).toContain(`<loc>${page.url}</loc>`);
    }
    expect(sitemap).not.toContain("/dev/");
    expect(sitemap.match(/<loc>/g)?.length).toBe(6);
    for (const removed of ["kalimba", "lyreharp", "guzheng"]) {
      expect(sitemap).not.toContain(removed);
    }
    for (const removed of ["electricguitar", "classicalguitar", "bassguitar", "12string", "7string", "baritoneguitar", "5stringbass", "violin", "viola", "cello", "doublebass", "mandolin", "banjo", "bouzouki"]) {
      expect(sitemap).not.toContain(removed);
    }
  });

  it("adds tailored WebApplication JSON-LD and social preview tags", () => {
    expect(PAGES).toHaveLength(6);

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
      expect(page.html).not.toMatch(/free forever/i);
      expect(page.html).not.toMatch(/specialty/i);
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

  it("describes the PWA manifest", () => {
    expect(MANIFEST_NAME).toBe("Ad-Free Tuner");
    expect(MANIFEST_SHORT_NAME).toBe("Tuner");
    expect(MANIFEST_DESCRIPTION).toContain("guitar");
    expect(MANIFEST_DESCRIPTION).toContain("ukulele");
    expect(MANIFEST_DESCRIPTION).toContain("Zero ads, no sign-ups, just tune");
    expect(MANIFEST_DESCRIPTION).not.toMatch(/specialty/i);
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
