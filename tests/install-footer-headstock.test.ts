import { describe, expect, it } from "vitest";
import home from "../index.html?raw";
import guitar from "../acousticguitar/index.html?raw";
import homeSource from "../src/home.ts?raw";
import mainSource from "../src/main.ts?raw";
import headstockSource from "../src/ui/headstock.ts?raw";
import { isIosDevice, isStandaloneDisplay } from "../src/install";
import { GUITAR_HEADSTOCK_STORAGE_KEY } from "../src/ui/headstock";
import { MANIFEST_NAME } from "../vite.config";

describe("homepage install button", () => {
  it("has a hidden install button and an iPhone Add to Home Screen sheet", () => {
    expect(home).toContain('<div class="install-wrap" id="install-wrap" hidden>');
    expect(home).toContain('id="install-btn"');
    expect(home).toContain('<span id="install-label">Install app</span>');
    expect(home).toContain('id="install-sheet"');
    expect(home).toContain("Add to your Home Screen");
    expect(home).toContain("<strong>Share</strong>");
    expect(home).toContain("<strong>Add to Home Screen</strong>");
    expect(homeSource).toContain("setupInstallButton");
  });

  it("keeps the installed app name as Ad-Free Tuner", () => {
    expect(MANIFEST_NAME).toBe("Ad-Free Tuner");
    expect(home).toContain('apple-mobile-web-app-title" content="Ad-Free Tuner"');
  });

  it("recognises iPhone, iPad and desktop-mode iPad browsers", () => {
    expect(isIosDevice({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1" })).toBe(true);
    expect(isIosDevice({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) CriOS/130.0" })).toBe(true);
    expect(isIosDevice({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Safari/605.1.15", platform: "MacIntel", maxTouchPoints: 5 })).toBe(true);
    expect(isIosDevice({ userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/130.0 Mobile", platform: "Linux armv8l", maxTouchPoints: 5 })).toBe(false);
    expect(isIosDevice({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0", platform: "Win32", maxTouchPoints: 0 })).toBe(false);
  });

  it("treats standalone, fullscreen and iOS home-screen launches as installed", () => {
    const win = (modes: string[], standalone?: boolean) => ({
      matchMedia: (query: string) => ({ matches: modes.some((mode) => query.includes(mode)) }),
      navigator: { standalone },
    });
    expect(isStandaloneDisplay(win([]))).toBe(false);
    expect(isStandaloneDisplay(win(["standalone"]))).toBe(true);
    expect(isStandaloneDisplay(win([], true))).toBe(true);
  });

  it("shows the Chromatic card with just its title", () => {
    const card = home.slice(home.indexOf('href="./chromatic/"'));
    const end = card.indexOf("</a>");
    expect(card.slice(0, end)).toContain(">Chromatic</span>");
    expect(card.slice(0, end)).not.toContain("instrument-tuning");
  });
});

describe("guitar footer guide", () => {
  it("adds beginner tips, standard tuning with a mnemonic, and a short FAQ", () => {
    expect(guitar).toContain("Quick tuning tips");
    expect(guitar).toContain("Find a quiet spot.");
    expect(guitar).toContain("Tune one string at a time.");
    expect(guitar).toContain("Tune up to the note.");
    expect(guitar).toContain("Standard guitar tuning");
    expect(guitar).toContain("easy way to remember it");
    for (const question of [
      "Is this guitar tuner free?",
      "Do I need an account or an app?",
      "Does it work offline?",
      "Why is tuning less accurate on my computer?",
      "What is standard guitar tuning?",
    ]) {
      expect(guitar).toContain("<h3>" + question + "</h3>");
    }
    expect(guitar).toContain("Help cover the running cost.");
  });

  it("publishes matching FAQ structured data", () => {
    const blocks = [...guitar.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!));
    const faq = blocks.find((block) => block["@type"] === "FAQPage");
    expect(faq).toBeTruthy();
    expect(faq.mainEntity).toHaveLength(5);
    for (const entry of faq.mainEntity) {
      expect(guitar).toContain("<h3>" + entry.name + "</h3>");
      expect(guitar).toContain(entry.acceptedAnswer.text);
    }
    expect(blocks.some((block) => block["@type"] === "WebApplication")).toBe(true);
  });
});

describe("premium headstocks and the guitar headstock switch", () => {
  it("adds a small Acoustic / Electric picture switch to the guitar page only", () => {
    expect(guitar).toContain('id="headstock-style"');
    expect(guitar).toContain('data-headstock="acoustic"');
    expect(guitar).toContain('data-headstock="electric"');
    expect(mainSource).toContain("setupGuitarHeadstockSwitch");
    expect(GUITAR_HEADSTOCK_STORAGE_KEY).toBe("adfreetuner-guitar-headstock");
    expect(headstockSource).toContain("localStorage");
  });

  it("draws every instrument headstock in the same sleek modern style", () => {
    for (const label of [
      "Guitar headstock facing the player, acoustic style",
      "Guitar headstock facing the player, electric six-in-line style",
      "Ukulele headstock facing the player",
      "Baritone ukulele headstock facing the player",
      "Guitalele headstock facing the player",
    ]) {
      expect(headstockSource).toContain(label);
    }
    for (const feature of ["hsFace", "hsRim", "hsSheen", "hs-key", "hs-post-ring", "hsShadow"]) {
      expect(headstockSource).toContain(feature);
    }
  });

  it("passes tuning feedback to the headstock without changing pitch logic", () => {
    expect(mainSource).toContain("lastTuneStatus");
    expect(headstockSource).toContain("is-flat");
    expect(headstockSource).toContain("is-hearing");
  });
});
