import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../guitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
import chromatic from "../chromatic/index.html?raw";
import styles from "../src/style.css?raw";
import homeSource from "../src/home.ts?raw";
import privacy from "../privacy/index.html?raw";

const TAGLINE = "Zero Ads · No Sign-Ups · Just Tune";
const instrumentPages = [guitar, ukulele, baritone, guitalele, chromatic];

describe("homepage lineup and copy", () => {
  it("shows five cards in one main grid with no Essentials disclosure", () => {
    expect(home).toContain('<h1 class="brand brand-lockup">');
    expect(home).toContain('<span class="brand-tuner">Guitar &amp; Ukulele Tuner</span>');
    expect(home).toContain(`<p class="tagline">${TAGLINE}</p>`);
    expect(home).toContain("<title>Free Online Guitar &amp; Ukulele Tuner – No Ads | Ad-Free Tuner</title>");
    expect(home).toContain('property="og:title" content="Free Online Guitar &amp; Ukulele Tuner – No Ads | Ad-Free Tuner"');
    expect(home).toContain('name="twitter:title" content="Free Online Guitar &amp; Ukulele Tuner – No Ads | Ad-Free Tuner"');
    expect(home).not.toMatch(/specialty/i);
    expect(home).not.toContain("section-title");
    expect(home).not.toContain("instrument-section");
    expect(home).not.toContain("essentials");
    expect(home).not.toContain("instrument-chevron");
    expect(homeSource).not.toContain("essentials");
    expect(home.match(/<nav class="instrument-grid"/g)?.length).toBe(1);

    const order = [
      "./guitar/",
      "./ukulele/",
      "./baritoneukulele/",
      "./guitalele/",
      "./chromatic/",
      "./guitar/chords/",
    ].map((href) => home.indexOf(`href="${href}"`));
    for (const index of order) {
      expect(index).toBeGreaterThan(-1);
    }
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(home.match(/class="instrument-card"/g)?.length).toBe(6);

    expect(home).toContain(">Guitar</span>");
    expect(home).toContain("Standard · E A D G B E");
    expect(home).toContain("For acoustic, classical and electric guitars");
    expect(home).not.toContain("Acoustic, classical, electric · E A D G B E");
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

  it("labels the standard guitar page as Guitar for acoustic, classical and electric, using /guitar/", () => {
    expect(guitar).toContain('Guitar <span class="brand-tuner">Tuner</span>');
    expect(guitar).not.toContain("Acoustic Guitar <span");
    expect(guitar).toContain("Acoustic, classical, electric · E A D G B E");
    expect(guitar).toContain("acoustic, classical and electric guitars");
    expect(guitar).toContain('data-instrument="acoustic-guitar"');
    expect(guitar).toContain('rel="canonical" href="https://adfreetuner.com/guitar/"');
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
        '<a href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">',
      );
      expect(html).toContain("<span>Donate</span></a>");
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
    const kept = new Set(["../", "../ukulele/", "../guitalele/", "../baritoneukulele/", "../guitar/", "../chromatic/", "../privacy/", "../guitar/chords/", "../ukulele/chords/", "../baritoneukulele/chords/", "../guitalele/chords/"]);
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

describe("homepage header: olive branch logo and distinct card icons", () => {
  const cardIcons = [...home.matchAll(/<span class="instrument-icon"[^>]*>([\s\S]*?)<\/span>/g)].map(
    (match) => (match[1] ?? "").replace(/\s+/g, " ").trim(),
  );

  it("gives every homepage card its own icon", () => {
    expect(cardIcons).toHaveLength(6);
    expect(new Set(cardIcons).size).toBe(6);
  });

  it("uses the olive branch and tuner dial logo in the homepage header", () => {
    const mark = home.match(/<span class="brand-mark"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? "";
    expect(mark).toContain("<svg");
    expect(mark).toContain('<path d="M9 46a23 23 0 0 1 46 0"');
    expect(mark).toContain("M32 46c-1-8-4-15-9-21");
    expect(mark).not.toContain("M3 16.5a9 9 0 0 1 18 0");
  });

  it("uses the same olive logo in every instrument page header", () => {
    for (const html of instrumentPages) {
      expect(html).toContain('<h1 class="brand brand-lockup">');
      expect(html).toContain("M32 46c-1-8-4-15-9-21");
    }
  });
});

describe("light theme with emerald accents", () => {
  const pages = ["index.html", "guitar/index.html", "ukulele/index.html", "baritoneukulele/index.html", "guitalele/index.html", "chromatic/index.html"];
  const { readFileSync } = (globalThis as unknown as {
    process: { getBuiltinModule(name: "fs"): { readFileSync(path: URL, encoding: "utf8"): string } };
  }).process.getBuiltinModule("fs");
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

  it("uses a light colour scheme and a light theme colour on every page", () => {
    for (const path of pages) {
      const html = read(path);
      expect(html).toContain('<meta name="theme-color" content="#f4f6f5" />');
      expect(html).toContain('<meta name="color-scheme" content="light" />');
      expect(html).not.toContain("black-translucent");
    }
    expect(css).toMatch(/:root \{[^}]*color-scheme: light;/);
    expect(css).toContain("--bg: #f4f6f5;");
  });

  it("uses the light colours in the install manifest", async () => {
    const readFs = readFileSync;
    const config = readFs(new URL("../vite.config.ts", import.meta.url), "utf8");
    expect(config).toContain('background_color: "#f4f6f5"');
    expect(config).toContain('theme_color: "#f4f6f5"');
  });

  it("replaces the amber accent with emerald and keeps no gold values", () => {
    expect(css).toContain("--accent: #047857;");
    expect(css).not.toMatch(/--gold/);
    for (const gold of ["#e4b15a", "#f3d08a", "228, 177, 90"]) {
      expect(css.toLowerCase()).not.toContain(gold);
    }
    expect(read("src/ui/headstock.ts").toLowerCase()).not.toContain("#e4b15a");
    expect(read("public/favicon.svg")).toContain("#065f46");
    expect(read("public/favicon.svg")).toContain("M32 46c-1-8-4-15-9-21");
  });

  it("keeps in tune distinct from a selected string", () => {
    // Selected: light green tint with an emerald edge. In tune: solid green fill with white text and a tick.
    expect(css).toMatch(/\.string-btn\.in-tune,[^{]*\{[^}]*#15803d[\s\S]*?color: #ffffff;/);
    // In tune on the headstock: the tuner key fills solid green and shows its tick straight away.
    expect(css).toMatch(/\.hs-string\.is-in-tune \.hs-check \{\s*display: block;/);
    expect(css).toMatch(/\.hs-string\.is-in-tune \.hs-key,[^{]*\{[^}]*fill: #22c55e;/);
  });

  it("keeps glow off the page and only on the selected headstock string", () => {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(clean).not.toMatch(/text-shadow\s*:/);
    expect(clean).not.toMatch(/radial-gradient\s*\(/);
    expect(clean).not.toMatch(/drop-shadow\(\s*0\s+0\s/);
    expect(clean).not.toContain("hs-halo");
    expect(read("src/ui/headstock.ts")).not.toContain("hs-halo");
    expect(clean).toMatch(/\.hs-string\.is-active \.hs-glow-line\s*\{[^}]*stroke: rgba\(110, 231, 183, 0\.34\)/);
    expect(clean).toMatch(/\.hs-string:focus-visible \.hs-focus-ring\s*\{[^}]*display: block/);
    expect(clean).toMatch(/a:focus-visible,[\s\S]*?outline: 2px solid var\(--accent\)/);

    for (const declaration of clean.matchAll(/box-shadow:\s*([^;]+);/g)) {
      for (const layer of (declaration[1] ?? "").split(/,(?![^(]*\))/)) {
        // A zero-offset shadow is only allowed as a crisp border with no blur.
        expect(layer.trim()).not.toMatch(/^(?:inset\s+)?0\s+0\s+[1-9]/);
      }
    }
  });

  it("puts the header on every page in a distinct panel", () => {
    for (const path of pages) {
      expect(read(path)).toContain('<header class="top">');
    }
    expect(css).toMatch(/#app > \.top\s*\{[^}]*background: #065f46;/);
    expect(css).toMatch(/#app > \.top :focus-visible\s*\{[^}]*outline: 2px solid #ffffff;/);
  });
});

describe("donate and privacy links", () => {
  const pages = [
    { name: "home", html: home, prefix: "./" },
    { name: "guitar", html: guitar, prefix: "../" },
    { name: "ukulele", html: ukulele, prefix: "../" },
    { name: "baritone ukulele", html: baritone, prefix: "../" },
    { name: "guitalele", html: guitalele, prefix: "../" },
    { name: "chromatic", html: chromatic, prefix: "../" },
    { name: "privacy", html: privacy, prefix: "../" },
  ];

  it("shows one shared line below the content on every page", () => {
    for (const page of pages) {
      const line = page.html.match(/<p class="home-links">(.*?)<\/p>\n {4}<\/div>/)?.[1] ?? "";
      const text = line
        .replace(/<span class="home-links-sep" aria-hidden="true">·<\/span>/g, " · ")
        .replace(/<[^>]+>/g, "");
      expect(text, page.name).toBe("Share · Donate · Privacy");
      expect(line, page.name).toContain('<a href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">');
      expect(line, page.name).toContain('<a href="' + page.prefix + 'privacy/">');
      expect(page.html.match(/class="home-links"/g), page.name).toHaveLength(1);
      expect(page.html.match(/https:\/\/ko-fi\.com\/csisl29/g), page.name).toHaveLength(1);
      for (const footer of page.html.match(/<footer[\s\S]*?<\/footer>/g) ?? []) {
        expect(footer, page.name).not.toContain("ko-fi.com");
        expect(footer, page.name).not.toContain("privacy/");
      }
      expect(page.html, page.name).not.toContain("donate-note");
      expect(page.html, page.name).not.toContain("privacy-note");
    }
    for (const html of [ukulele, baritone, guitalele]) {
      expect(html).not.toContain("<footer");
      expect(html).not.toContain("Support Ad-Free Tuner");
    }
    expect(guitar).toContain("<footer");
    expect(chromatic).toContain("<footer");
  });

  it("styles the bottom links as noticeable emerald underlined centred text", () => {
    const { readFileSync } = (globalThis as unknown as {
      process: { getBuiltinModule(name: "fs"): { readFileSync(path: URL, encoding: "utf8"): string } };
    }).process.getBuiltinModule("fs");
    const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
    const line = css.match(/\.home-links \{([^}]*)\}/)?.[1] ?? "";
    expect(line).toContain("justify-content: center;");
    expect(line).toContain("text-align: center;");
    expect(line).toContain("font-size: 15px;");
    expect(line).toContain("font-weight: 500;");
    expect(line).toContain("flex-wrap: wrap;");
    const links = css.match(/\.home-links a,\n\.home-links button\.share-link \{([^}]*)\}/)?.[1] ?? "";
    expect(links).toContain("color: var(--accent);");
    expect(links).toContain("border: 0;");
    expect(links).toContain("background: none;");
    expect(links).toContain("box-shadow: none;");
    expect(links).toContain("min-height: 44px;");
    expect(css).toMatch(/\.home-links a > span,\n\.home-links button\.share-link > span \{[^}]*text-decoration: underline;/);
  });
});
