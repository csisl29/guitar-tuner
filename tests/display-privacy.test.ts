import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
import chromatic from "../chromatic/index.html?raw";
import privacy from "../privacy/index.html?raw";
import { parseDisplayMode, DISPLAY_MODE_STORAGE_KEY } from "../src/ui/display-mode";
import { resonanceBarHeight, resonanceColour, resonanceSettled } from "../src/ui/resonance";

const instrumentPages = [guitar, ukulele, baritone, guitalele, chromatic];

function faqFromJsonLd(html: string): { name: string; text: string }[] {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const faq = blocks.map((m) => JSON.parse(m[1] ?? "")).find((data) => data["@type"] === "FAQPage");
  if (!faq) {
    return [];
  }
  return faq.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => ({
    name: q.name,
    text: q.acceptedAnswer.text,
  }));
}

function visibleText(html: string): string {
  return html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, "");
}

describe("FAQ structured data", () => {
  it("adds FAQPage data to every tuner page, matching the visible questions and answers", () => {
    for (const html of instrumentPages) {
      const faq = faqFromJsonLd(html);
      expect(faq.length).toBeGreaterThanOrEqual(2);
      const visible = visibleText(html);
      for (const item of faq) {
        expect(visible).toContain(item.name);
        expect(visible).toContain(item.text);
      }
    }
  });
});

describe("privacy page and links", () => {
  it("explains on-device microphone processing, no cookies and analytics", () => {
    expect(privacy).toContain("<title>Privacy | Ad-Free Tuner</title>");
    expect(privacy).toContain('rel="canonical" href="https://adfreetuner.com/privacy/"');
    expect(privacy).toContain('property="og:image" content="https://adfreetuner.com/og-image.png"');
    expect(privacy).toContain("processed on your device");
    expect(privacy).toContain("not recorded, stored or uploaded");
    expect(privacy).toContain("does not use cookies");
    expect(privacy).toContain("Cloudflare Web Analytics");
    expect(privacy).toContain("GitHub Pages");
    expect(privacy).toContain("Ko-fi");
    expect(privacy).toContain('<header class="top">');
    expect(privacy).not.toMatch(/contact|placeholder|mailto:/i);
    expect(privacy).toContain("M32 46c-1-8-4-15-9-21");
  });

  it("links to the privacy page from every page", () => {
    expect(home).toContain('href="./privacy/"');
    for (const html of instrumentPages) {
      expect(html).toContain('href="../privacy/"');
    }
  });
});

describe("dial and resonance display switch", () => {
  it("puts the switch on every tuner page", () => {
    for (const html of instrumentPages) {
      expect(html).toContain('id="display-toggle"');
      expect(html).toContain('data-display="dial"');
      expect(html).toContain('data-display="resonance"');
    }
  });

  it("defaults to the dial and remembers only known modes", () => {
    expect(DISPLAY_MODE_STORAGE_KEY).toBe("adfreetuner-display-mode");
    expect(parseDisplayMode(null)).toBe("dial");
    expect(parseDisplayMode("dial")).toBe("dial");
    expect(parseDisplayMode("something")).toBe("dial");
    expect(parseDisplayMode("resonance")).toBe("resonance");
  });

  it("settles the resonance bars as the pitch gets closer and turns green in tune", () => {
    expect(resonanceSettled(null, false)).toBe(0);
    expect(resonanceSettled(40, false)).toBeLessThan(resonanceSettled(15, false));
    expect(resonanceSettled(2, true)).toBe(1);
    expect(resonanceColour(null, false)).toBe("#b8c2bd");
    expect(resonanceColour(-20, false)).toBe("#1d4ed8");
    expect(resonanceColour(20, false)).toBe("#c2410c");
    expect(resonanceColour(1, true)).toBe("#15803d");
    for (let i = 0; i < 21; i++) {
      const h = resonanceBarHeight(i, 21, 0, true, 1234);
      expect(h).toBeGreaterThan(0);
      expect(h).toBeLessThanOrEqual(1);
    }
    // In tune, the shape is steady over time.
    expect(resonanceBarHeight(5, 21, 0, true, 0)).toBeCloseTo(resonanceBarHeight(5, 21, 0, true, 700), 6);
  });
});
