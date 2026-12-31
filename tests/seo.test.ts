import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../guitar/index.html?raw";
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

const HOME_TITLE = "Free Online Guitar &amp; Ukulele Tuner – No Ads | Ad-Free Tuner";
const HOME_DESCRIPTION =
  "Free online guitar and ukulele tuner with zero ads and no sign-ups. Tune guitar (acoustic, classical, electric), ukulele, baritone ukulele, guitalele and any instrument with the chromatic tuner.";
const UKULELE_DESCRIPTION =
  "Free online ukulele tuner for standard GCEA tuning with a high G string, for soprano, concert and tenor ukuleles. No ads, no sign-ups. Select a string, then pluck it.";
const BARITONE_UKULELE_DESCRIPTION =
  "Free online baritone ukulele tuner for standard DGBE tuning, the same notes as the top four guitar strings. No ads, no sign-ups. Select a string, then pluck it.";
const GUITALELE_DESCRIPTION =
  "Free online guitalele tuner for standard A D G C E A tuning. Also called Guilele, Guitarlele or 6-String Ukulele. No ads, no sign-ups. Select a string, then pluck it.";
const GUITAR_DESCRIPTION =
  "Free online guitar tuner for standard E A D G B E tuning on acoustic, classical and electric guitars. No ads, no sign-ups, no app. Select a string, then pluck it.";
const CHROMATIC_DESCRIPTION =
  "Free chromatic tuner online for any instrument, including winds, brass and voice. No ads, no sign-ups, no app needed. Tap Start, then play or sing any note.";

const PAGES = [
  { html: home, title: HOME_TITLE, description: HOME_DESCRIPTION, url: "https://adfreetuner.com/", name: "Ad-Free Guitar & Ukulele Tuner" },
  { html: guitar, title: "Free Online Guitar Tuner – No Ads | Ad-Free Tuner", description: GUITAR_DESCRIPTION, url: "https://adfreetuner.com/guitar/", name: "Guitar Tuner" },
  { html: ukulele, title: "Free Ukulele Tuner (GCEA) – No Ads | Ad-Free Tuner", description: UKULELE_DESCRIPTION, url: "https://adfreetuner.com/ukulele/", name: "Ukulele Tuner" },
  { html: baritone, title: "Baritone Ukulele Tuner (DGBE) – No Ads | Ad-Free Tuner", description: BARITONE_UKULELE_DESCRIPTION, url: "https://adfreetuner.com/baritoneukulele/", name: "Baritone Ukulele Tuner" },
  { html: guitalele, title: "Guitalele Tuner (ADGCEA) – No Ads | Ad-Free Tuner", description: GUITALELE_DESCRIPTION, url: "https://adfreetuner.com/guitalele/", name: "Guitalele Tuner" },
  { html: chromatic, title: "Free Chromatic Tuner Online – No Ads | Ad-Free Tuner", description: CHROMATIC_DESCRIPTION, url: "https://adfreetuner.com/chromatic/", name: "Chromatic Tuner" },
] as const;

describe("SEO files and share metadata", () => {
  it("publishes robots.txt and a production sitemap for the kept pages and privacy", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /dev/");
    expect(robots).toContain("Sitemap: https://adfreetuner.com/sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    for (const page of PAGES) {
      expect(sitemap).toContain(`<loc>${page.url}</loc>`);
    }
    expect(sitemap).not.toContain("/dev/");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/privacy/</loc>");
    expect(sitemap.match(/<loc>/g)?.length).toBe(11);
    expect(sitemap.match(/<lastmod>2026-12-29<\/lastmod>/g)?.length).toBe(6);
    expect(sitemap).toMatch(/<loc>https:\/\/adfreetuner\.com\/guitar\/<\/loc>\s*<lastmod>2026-12-30<\/lastmod>/);
    expect(sitemap).not.toContain("acousticguitar");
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
      expect(page.html).not.toMatch(/no ads forever/i);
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
