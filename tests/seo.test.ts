import { describe, expect, it } from "vitest";
import html from "../index.html?raw";
import robots from "../public/robots.txt?raw";
import sitemap from "../public/sitemap.xml?raw";
import {
  CLOUDFLARE_ANALYTICS_SNIPPET,
  shouldIncludeCloudflareAnalytics,
  shouldNoIndexPreview,
} from "../vite.config";

const DESCRIPTION =
  "Free acoustic guitar tuner for standard tuning. No ads, no app needed. Select a string, then pluck it on your guitar.";

describe("SEO files and share metadata", () => {
  it("publishes robots.txt and a production sitemap", () => {
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /dev/");
    expect(robots).toContain("Sitemap: https://adfreetuner.com/sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(sitemap).toContain("<loc>https://adfreetuner.com/</loc>");
    expect(sitemap).not.toContain("/dev/");
  });

  it("adds WebApplication JSON-LD and social preview tags", () => {
    expect(html).toContain('<script type="application/ld+json">');
    expect(html).toContain('"@type": "WebApplication"');
    expect(html).toContain('"name": "Acoustic Guitar Tuner"');
    expect(html).toContain('"url": "https://adfreetuner.com/"');
    expect(html).toContain('"applicationCategory": "MusicApplication"');
    expect(html).toContain('"operatingSystem": "Any"');
    expect(html).toContain('"isAccessibleForFree": true');
    expect(html).toContain('"price": "0"');
    expect(html).toContain('"priceCurrency": "USD"');
    expect(html).toContain(`"description": "${DESCRIPTION}"`);
    expect(html).toContain('property="og:image" content="https://adfreetuner.com/og-image.png"');
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="630"');
    expect(html).toContain(
      'property="og:image:alt" content="Acoustic Guitar Tuner — Free forever, no ads, no app needed"',
    );
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain(
      'name="twitter:title" content="Acoustic Guitar Tuner — Free Forever, No Ads, No App Needed"',
    );
    expect(html).toContain(`content="${DESCRIPTION}"`);
    expect(html).toContain('name="twitter:image" content="https://adfreetuner.com/og-image.png"');
    expect(html).not.toContain('name="robots" content="noindex, nofollow"');
  });

  it("marks only the /dev/ preview as noindex", () => {
    expect(shouldNoIndexPreview("/")).toBe(false);
    expect(shouldNoIndexPreview("/dev/")).toBe(true);
    expect(shouldNoIndexPreview("/dev")).toBe(true);
  });

  it("includes Cloudflare analytics only on production builds", () => {
    expect(html).not.toContain("cloudflareinsights.com");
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
