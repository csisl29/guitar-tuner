import { defineConfig, type Plugin } from "vitest/config";

const DEFAULT_BASE_PATH = "/";

export const MANIFEST_NAME = "Ad-Free Tuner";
export const MANIFEST_SHORT_NAME = "Tuner";
export const MANIFEST_DESCRIPTION =
    "Free kalimba, guitar, bass, ukulele, bowed, folk, and chromatic tuners. No ads, no sign-ups, no app needed.";

export function normalizeBasePath(value: string | undefined): string {
  const raw = (value ?? "").trim() || DEFAULT_BASE_PATH;
  const withLeading = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

function manifestFor(base: string): Record<string, unknown> {
  return {
    name: MANIFEST_NAME,
    short_name: MANIFEST_SHORT_NAME,
    description: MANIFEST_DESCRIPTION,
    id: base,
    start_url: base,
    scope: base,
    display: "standalone",
    orientation: "portrait",
    background_color: "#07090c",
    theme_color: "#07090c",
    icons: [
      {
        src: `${base}icon-192.png`,
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: `${base}icon-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };
}

function pwaManifestPlugin(base: string): Plugin {
  const source = `${JSON.stringify(manifestFor(base), null, 2)}\n`;
  return {
    name: "pwa-manifest-base",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = "url" in req ? String(req.url ?? "") : "";
        const url = rawUrl.split("?")[0];
        if (url === `${base}manifest.webmanifest`) {
          res.setHeader("Content-Type", "application/manifest+json");
          res.end(source);
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "manifest.webmanifest",
        source,
      });
    },
  };
}

export function shouldNoIndexPreview(base: string): boolean {
  return normalizeBasePath(base) === "/dev/";
}

export const CLOUDFLARE_ANALYTICS_SNIPPET =
  `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "923002126d7647e483cd06826956fdb7"}'></script><!-- End Cloudflare Web Analytics -->`;

export function shouldIncludeCloudflareAnalytics(base: string): boolean {
  return normalizeBasePath(base) === "/";
}

function previewRobotsPlugin(base: string): Plugin {
  return {
    name: "preview-robots-noindex",
    transformIndexHtml(html) {
      if (!shouldNoIndexPreview(base)) {
        return html;
      }
      return html.replace(
        "</head>",
        '    <meta name="robots" content="noindex, nofollow" />\n  </head>',
      );
    },
  };
}

function cloudflareAnalyticsPlugin(base: string): Plugin {
  return {
    name: "cloudflare-web-analytics",
    transformIndexHtml(html) {
      if (!shouldIncludeCloudflareAnalytics(base)) {
        return html;
      }
      return html.replace("</body>", `    ${CLOUDFLARE_ANALYTICS_SNIPPET}\n  </body>`);
    },
  };
}

function readBasePathEnv(): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process;
  return proc?.env?.VITE_BASE_PATH;
}

const base = normalizeBasePath(readBasePathEnv());

export default defineConfig({
  base,
  plugins: [pwaManifestPlugin(base), previewRobotsPlugin(base), cloudflareAnalyticsPlugin(base)],
  build: {
    target: "es2022",
    sourcemap: false,
    rollupOptions: {
      input: {
        main: "index.html",
        acousticguitar: "acousticguitar/index.html",
        electricguitar: "electricguitar/index.html",
        classicalguitar: "classicalguitar/index.html",
        bassguitar: "bassguitar/index.html",
        "12stringguitar": "12stringguitar/index.html",
        "7stringguitar": "7stringguitar/index.html",
        baritoneguitar: "baritoneguitar/index.html",
        "5stringbass": "5stringbass/index.html",
        kalimba: "kalimba/index.html",
        ukulele: "ukulele/index.html",
        guitalele: "guitalele/index.html",
        violin: "violin/index.html",
        viola: "viola/index.html",
        cello: "cello/index.html",
        doublebass: "doublebass/index.html",
        mandolin: "mandolin/index.html",
        banjo: "banjo/index.html",
        tenorbanjo: "tenorbanjo/index.html",
        bouzouki: "bouzouki/index.html",
        chromatic: "chromatic/index.html",
      },
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
