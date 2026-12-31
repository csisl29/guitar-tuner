import { beforeAll, describe, expect, it } from "vitest";
import { build, type Rollup } from "vite";
import { createConfig } from "../vite.config";
import sitemap from "../public/sitemap.xml?raw";
import serviceWorker from "../public/sw.js?raw";

const sourcePages = import.meta.glob(
  ["../index.html", "../*/index.html"],
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

function text(value: string | Uint8Array | undefined): string {
  if (value === undefined) return "";
  return typeof value === "string" ? value : new TextDecoder().decode(value);
}

describe("source links to the guitar tuner", () => {
  it("links only to /guitar/ and leaves no links to the old address", () => {
    expect(Object.keys(sourcePages)).toContain("../guitar/index.html");
    for (const [path, html] of Object.entries(sourcePages)) {
      expect(html.toLowerCase(), path).not.toContain("acousticguitar");
    }
    expect(sourcePages["../index.html"]).toContain('<a class="instrument-card" href="./guitar/">');
  });
});

describe.each(["/", "/dev/"])("guitar URL build at %s", (base) => {
  let files: Map<string, string>;

  beforeAll(async () => {
    const config = createConfig(base);
    const result = (await build({
      ...config,
      configFile: false,
      root: new URL("..", import.meta.url).pathname,
      logLevel: "silent",
      build: { ...config.build, write: false },
    })) as Rollup.RolldownOutput;
    files = new Map(
      result.output.map((item) => [
        item.fileName,
        item.type === "asset" ? text(item.source) : item.code,
      ]),
    );
  }, 60000);

  it("builds the full guitar tuner at /guitar/", () => {
    const guitar = files.get("guitar/index.html") ?? "";
    expect(guitar).toContain('data-instrument="acoustic-guitar"');
    expect(guitar).not.toContain('id="display-toggle"');
    expect(guitar).toContain('id="gauge"');
    expect(guitar).toContain('rel="canonical" href="https://adfreetuner.com/guitar/"');
    expect(guitar).toContain('property="og:url" content="https://adfreetuner.com/guitar/"');
    expect(guitar).toContain('"url": "https://adfreetuner.com/guitar/"');
    expect(guitar).toContain('type="module"');
  });

  it("builds a standalone redirect from the old address", () => {
    const redirect = files.get("acousticguitar/index.html") ?? "";
    expect(redirect).toContain('<link rel="canonical" href="https://adfreetuner.com/guitar/" />');
    expect(redirect).toContain('<meta name="robots" content="noindex" />');
    expect(redirect).toContain('<meta http-equiv="refresh" content="0; url=' + base + 'guitar/" />');
    expect(redirect).toContain('<a href="' + base + 'guitar/">Open the guitar tuner</a>');
    expect(redirect).not.toContain("cloudflareinsights");
    expect(redirect).not.toMatch(/<script[^>]+src=/i);
    expect(redirect.match(/<script\b/g)).toHaveLength(1);

    const script = redirect.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
    const replaced: string[] = [];
    const location = { search: "?x=1&z=two", hash: "#y", replace: (url: string) => replaced.push(url) };
    new Function("location", script)(location);
    expect(replaced).toEqual([base + "guitar/?x=1&z=two#y"]);

    if (base === "/dev/") {
      for (const [path, content] of files) {
        if (path.endsWith(".html")) {
          expect(content, path).toContain('<meta name="robots" content="noindex, nofollow" />');
        }
      }
    } else {
      expect(redirect).not.toContain("nofollow");
      expect(files.get("guitar/index.html")).not.toContain('name="robots"');
      expect(files.get("guitar/index.html")).toContain("cloudflareinsights.com");
    }
  });

  it("builds standalone redirects from all four old chord pages to their tuners", () => {
    for (const instrument of ["guitar", "ukulele", "baritoneukulele", "guitalele"]) {
      const redirect = files.get(instrument + "/chords/index.html") ?? "";
      expect(redirect, instrument).toContain('<link rel="canonical" href="https://adfreetuner.com/' + instrument + '/" />');
      expect(redirect).toContain('<meta name="robots" content="noindex" />');
      expect(redirect).toContain('<meta http-equiv="refresh" content="0; url=' + base + instrument + '/" />');
      expect(redirect).not.toContain("cloudflareinsights");
      expect(redirect).not.toMatch(/<script[^>]+src=/i);
      expect(redirect).not.toContain('id="chord-chips"');
      expect(redirect.match(/<script\b/g)).toHaveLength(1);
      expect(sitemap).not.toContain("<loc>https://adfreetuner.com/" + instrument + "/chords/</loc>");

      const script = redirect.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
      const replaced: string[] = [];
      const location = { search: "?x=1&z=two", hash: "#y", replace: (url: string) => replaced.push(url) };
      new Function("location", script)(location);
      expect(replaced).toEqual([base + instrument + "/?x=1&z=two#y"]);

      const tuner = files.get(instrument + "/index.html") ?? "";
      expect(tuner, instrument).not.toContain("Check your chords");
      expect(tuner).not.toContain('href="./chords/"');
    }
    const home = files.get("index.html") ?? "";
    expect(home).not.toContain("Chord Checker");
    expect(home).not.toContain("/chords/");
  });

  it("has no remaining built links to the old address", () => {
    for (const [path, content] of files) {
      expect(content.toLowerCase(), path).not.toContain("acousticguitar");
    }
    expect(files.get("index.html")).toContain('href="./guitar/"');
    const manifest = files.get("manifest.webmanifest") ?? "";
    expect(JSON.parse(manifest).start_url).toBe(base);
  });
});

describe("sitemap and offline cache after the guitar move", () => {
  it("lists the new guitar URL with its update date and omits the old one", () => {
    const entries = [...sitemap.matchAll(/<url>\s*<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>\s*<\/url>/g)]
      .map((match) => ({ url: match[1], lastmod: match[2] }));
    expect(entries).toContainEqual({ url: "https://adfreetuner.com/guitar/", lastmod: "2026-12-30" });
    expect(sitemap).not.toContain("acousticguitar");
  });

  it("deletes the previous cache for its own scope and keeps other caches", async () => {
    const handlers = new Map<string, (event: Record<string, unknown>) => void>();
    const deleted: string[] = [];
    const keys = [
      "guitar-tuner-v2:https://adfreetuner.com/",
      "guitar-tuner-v3:https://adfreetuner.com/",
      "guitar-tuner-v4:https://adfreetuner.com/",
      "guitar-tuner-v5:https://adfreetuner.com/",
      "guitar-tuner-v6:https://adfreetuner.com/",
      "guitar-tuner-v2:https://adfreetuner.com/dev/",
      "unrelated-cache",
    ];
    const self = {
      registration: { scope: "https://adfreetuner.com/" },
      clients: { claim: async () => undefined },
      addEventListener: (name: string, handler: (event: Record<string, unknown>) => void) => handlers.set(name, handler),
    };
    const oldUrl = "https://adfreetuner.com/acousticguitar/";
    const otherUrl = "https://adfreetuner.com/ukulele/";
    const store = new Map<string, Map<string, string>>();
    for (const key of keys) {
      store.set(key, new Map([[oldUrl, "old guitar"], [otherUrl, "ukulele"]]));
    }
    store.set("guitar-tuner-v6:https://adfreetuner.com/", new Map());
    const caches = {
      keys: async () => keys,
      open: async (key: string) => {
        if (!store.has(key)) store.set(key, new Map());
        const cache = store.get(key)!;
        return {
          keys: async () => [...cache.keys()].map((url) => new Request(url)),
          match: async (request: Request) => cache.get(request.url),
          put: async (request: Request, response: string) => { cache.set(request.url, response); },
        };
      },
      delete: async (key: string) => {
        deleted.push(key);
        return true;
      },
    };
    new Function("self", "caches", serviceWorker)(self, caches);
    let pending: Promise<unknown> = Promise.resolve();
    handlers.get("activate")?.({ waitUntil: (promise: Promise<unknown>) => { pending = promise; } });
    await pending;
    expect(deleted).toEqual(["guitar-tuner-v2:https://adfreetuner.com/", "guitar-tuner-v3:https://adfreetuner.com/", "guitar-tuner-v4:https://adfreetuner.com/", "guitar-tuner-v5:https://adfreetuner.com/"]);
    expect([...store.get("guitar-tuner-v6:https://adfreetuner.com/")!.entries()]).toEqual([[otherUrl, "ukulele"]]);
  });
});
