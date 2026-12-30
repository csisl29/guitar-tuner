import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import home from "../index.html?raw";
import guitar from "../guitar/index.html?raw";
import ukulele from "../ukulele/index.html?raw";
import baritone from "../baritoneukulele/index.html?raw";
import guitalele from "../guitalele/index.html?raw";
import chromatic from "../chromatic/index.html?raw";
import privacy from "../privacy/index.html?raw";
import mainSource from "../src/main.ts?raw";
import chromaticSource from "../src/chromatic.ts?raw";
import homeSource from "../src/home.ts?raw";
import privacySource from "../src/privacy.ts?raw";
import {
  canonicalShareUrl,
  setupShare,
  sharePage,
  type ShareNavigator,
} from "../src/ui/share";

const pages = [
  { name: "home", html: home, path: "", source: homeSource },
  { name: "guitar", html: guitar, path: "guitar/", source: mainSource },
  { name: "ukulele", html: ukulele, path: "ukulele/", source: mainSource },
  { name: "baritone ukulele", html: baritone, path: "baritoneukulele/", source: mainSource },
  { name: "guitalele", html: guitalele, path: "guitalele/", source: mainSource },
  { name: "chromatic", html: chromatic, path: "chromatic/", source: chromaticSource },
  { name: "privacy", html: privacy, path: "privacy/", source: privacySource },
];

/** A minimal page for testing the share button; the project tests run without a browser. */
class FakeElement {
  className = "";
  textContent = "";
  id = "";
  type = "";
  htmlFor = "";
  value = "";
  readOnly = false;
  children: FakeElement[] = [];
  siblings: FakeElement[] = [];
  attributes = new Map<string, string>();
  listeners = new Map<string, (event: { key?: string }) => unknown>();
  focus = vi.fn();
  select = vi.fn();
  scrollIntoView = vi.fn();
  removed = false;

  constructor(readonly tag: string) {}
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }
  append(...elements: FakeElement[]): void {
    this.children.push(...elements);
  }
  after(element: FakeElement): void {
    this.siblings.push(element);
  }
  remove(): void {
    this.removed = true;
  }
  addEventListener(name: string, listener: (event: { key?: string }) => unknown): void {
    this.listeners.set(name, listener);
  }
}

function fakePage(html: string, path = "") {
  const line = new FakeElement("p");
  const button = new FakeElement("button");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const hasLine = html.includes('<p class="home-links">');
  const hasButton = html.includes('<button type="button" class="share-link">');
  const lineWithQuery = Object.assign(line, {
    querySelector: (selector: string) =>
      selector === ".share-link" && hasButton ? button : null,
  });
  const doc = {
    location: {
      href: "https://adfreetuner.com/dev/" + path + "?utm_source=test#top",
      pathname: "/dev/" + path,
      search: "?utm_source=test",
      hash: "#top",
    },
    querySelector: (selector: string) => {
      if (selector === 'link[rel="canonical"]') {
        return canonical ? { getAttribute: () => canonical } : null;
      }
      if (selector === ".home-links" && hasLine) {
        return lineWithQuery;
      }
      return null;
    },
    createElement: (tag: string) => new FakeElement(tag),
  } as unknown as Document;

  const flush = async (): Promise<void> => {
    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }
  };
  return {
    doc,
    line,
    button,
    status: () => line.children[0]!,
    click: async () => {
      await button.listeners.get("click")!({});
      await flush();
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("sharing a page", () => {
  it("adds Share, Donate and Privacy in that order on all seven pages", () => {
    expect(pages).toHaveLength(7);
    for (const page of pages) {
      const lines = [...page.html.matchAll(/<p class="home-links">([\s\S]*?)<\/p>/g)];
      expect(lines, page.name).toHaveLength(1);
      const line = lines[0]![1]!;
      const labels = [...line.matchAll(/<span>(Share|Donate|Privacy)<\/span>/g)].map((m) => m[1]);
      expect(labels, page.name).toEqual(["Share", "Donate", "Privacy"]);
      expect(line.match(/<span class="home-links-sep" aria-hidden="true">·<\/span>/g), page.name).toHaveLength(2);
      expect(line, page.name).toMatch(/^<button type="button" class="share-link">/);
      expect(line.match(/<svg [^>]*aria-hidden="true"/g), page.name).toHaveLength(3);
      expect(page.html.slice(0, lines[0]!.index).lastIndexOf("</footer>"), page.name).toBe(
        page.html.lastIndexOf("</footer>"),
      );
      expect(page.source, page.name).toContain('import { setupShare } from "./ui/share";');
      expect(page.source, page.name).toMatch(/^setupShare\(\);$/m);
    }
  });

  it.each(pages)("shares the canonical production URL of $name", async (page) => {
    const fake = fakePage(page.html, page.path);
    const share = vi.fn(async (_data: ShareData) => {});
    const writeText = vi.fn(async (_text: string) => {});
    setupShare(fake.doc, { share, clipboard: { writeText } });
    await fake.click();

    expect(share).toHaveBeenCalledTimes(1);
    expect(share).toHaveBeenCalledWith({
      title: "Ad-Free Guitar & Ukulele Tuner",
      text: "Free tuner with zero ads and no sign-ups",
      url: "https://adfreetuner.com/" + page.path,
    });
    expect(writeText).not.toHaveBeenCalled();
    expect(fake.status().textContent).toBe("");
  });

  it("removes query strings and fragments from the shared address", () => {
    const html = '<link rel="canonical" href="https://adfreetuner.com/guitar/?utm_source=x#top" />';
    expect(canonicalShareUrl(fakePage(html, "guitar/").doc)).toBe("https://adfreetuner.com/guitar/");
  });

  it.each(pages)("copies the $name link and clears the confirmation after two seconds", async (page) => {
    const fake = fakePage(page.html, page.path);
    const writeText = vi.fn(async (_text: string) => {});
    setupShare(fake.doc, { clipboard: { writeText } });
    expect(fake.status().attributes.get("aria-live")).toBe("polite");

    await fake.click();
    expect(writeText).toHaveBeenCalledWith("https://adfreetuner.com/" + page.path);
    expect(fake.status().textContent).toBe("Link copied");

    vi.advanceTimersByTime(1999);
    expect(fake.status().textContent).toBe("Link copied");
    vi.advanceTimersByTime(1);
    expect(fake.status().textContent).toBe("");
  });

  it("does nothing when the user cancels the share sheet", async () => {
    const fake = fakePage(guitar, "guitar/");
    const share = vi.fn(async () => {
      throw new DOMException("Share cancelled", "AbortError");
    });
    const writeText = vi.fn(async () => {});
    setupShare(fake.doc, { share, clipboard: { writeText } });

    await fake.click();
    expect(share).toHaveBeenCalledTimes(1);
    expect(writeText).not.toHaveBeenCalled();
    expect(fake.status().textContent).toBe("");
    expect(fake.line.siblings).toHaveLength(0);

    // The button still works after cancelling.
    await fake.click();
    expect(share).toHaveBeenCalledTimes(2);
  });

  it("shows a selected text field when the clipboard fails or is missing", async () => {
    const variants: ShareNavigator[] = [
      {
        clipboard: {
          writeText: async () => {
            throw new Error("Permission denied");
          },
        },
      },
      {},
    ];
    for (const nav of variants) {
      const fake = fakePage(ukulele, "ukulele/");
      setupShare(fake.doc, nav);
      await fake.click();

      const panel = fake.line.siblings[0]!;
      const input = panel.children.find((child) => child.tag === "input")!;
      expect(input.value).toBe("https://adfreetuner.com/ukulele/");
      expect(input.readOnly).toBe(true);
      expect(input.focus).toHaveBeenCalled();
      expect(input.select).toHaveBeenCalled();
      expect(fake.status().textContent).not.toBe("Link copied");

      vi.advanceTimersByTime(5000);
      expect(panel.removed).toBe(false);
      panel.listeners.get("keydown")!({ key: "Escape" });
      expect(panel.removed).toBe(true);
      expect(fake.button.focus).toHaveBeenCalled();
    }
  });

  it("falls back to copying if the share sheet fails for another reason", async () => {
    const writeText = vi.fn(async () => {});
    const share = vi.fn(async () => {
      throw new DOMException("Not allowed", "NotAllowedError");
    });
    await expect(
      sharePage("https://adfreetuner.com/", { share, clipboard: { writeText } }),
    ).resolves.toBe("copied");
    expect(writeText).toHaveBeenCalledWith("https://adfreetuner.com/");
  });
});
