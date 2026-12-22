import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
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
  "Free acoustic guitar and ukulele tuners. No ads, no app needed. Choose an instrument, then pluck a string.";
const UKULELE_DESCRIPTION =
  "Free ukulele tuner for standard GCEA tuning. No ads, no app needed. Select a string, then pluck it on your ukulele.";

describe("SEO files and share metadata", () => {
  it("publishes robots.txt and a production sitemap for all three pages", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /dev/");
    expect(robots).toContain("Sitemap: https://adfreetuner.com/sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(sitemap).toContain("<loc>https://adfreetuner.com/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/acousticguitar/</loc>");
    expect(sitemap).toContain("<loc>https://adfreetuner.com/ukulele/</loc>");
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

    for (const html of [home, guitar, ukulele]) {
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
