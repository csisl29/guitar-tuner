import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../guitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
import chromatic from "../chromatic/index.html?raw";
import privacy from "../privacy/index.html?raw";
import { parseDisplayMode, DISPLAY_MODE_STORAGE_KEY } from "../src/ui/display-mode";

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
  it("shows only the dial, with no switch, on the four instrument pages", () => {
    for (const html of [guitar, ukulele, baritone, guitalele]) {
      expect(html).not.toContain("display-toggle");
      expect(html).not.toContain("display-btn");
      expect(html).not.toContain("data-display");
      expect(html).not.toMatch(/resonance/i);
      expect(html).toContain('<script type="module" src="/src/main.ts"></script>');
      expect(html).toContain('id="gauge"');
    }
  });

  it("keeps the dial and resonance switch on the chromatic page", () => {
    expect(chromatic).toContain('id="display-toggle"');
    expect(chromatic).toContain('data-display="dial"');
    expect(chromatic).toContain('data-display="resonance"');
    expect(chromatic).toContain('<script type="module" src="/src/chromatic.ts"></script>');
  });

  it("limits the saved resonance choice to the Chromatic tuner in the privacy wording", () => {
    expect(privacy).toContain("the Dial or Resonance display on the Chromatic tuner");
  });

  it("defaults to the dial and remembers only known modes", () => {
    expect(DISPLAY_MODE_STORAGE_KEY).toBe("adfreetuner-display-mode");
    expect(parseDisplayMode(null)).toBe("dial");
    expect(parseDisplayMode("dial")).toBe("dial");
    expect(parseDisplayMode("something")).toBe("dial");
    expect(parseDisplayMode("resonance")).toBe("resonance");
  });

  it("treats the old resonance setting as the new resonance view", () => {
    expect(parseDisplayMode("resonance")).toBe("resonance");
    expect(parseDisplayMode("bars")).toBe("dial");
  });

  it("adds the chromatic card subtitle on the homepage", () => {
    expect(home).toContain('<span class="instrument-name">Chromatic</span>\n              <span class="instrument-aliases">Any note · Dial or resonance view</span>');
  });
});
