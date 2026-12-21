import { defineConfig, type Plugin } from "vitest/config";

const DEFAULT_BASE_PATH = "/";

export function normalizeBasePath(value: string | undefined): string {
  const raw = (value ?? "").trim() || DEFAULT_BASE_PATH;
  const withLeading = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

function manifestFor(base: string): Record<string, unknown> {
  return {
    name: "Acoustic Guitar Tuner",
    short_name: "Tuner",
    description: "Free acoustic guitar tuner. No ads, no app needed.",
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

function readBasePathEnv(): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process;
  return proc?.env?.VITE_BASE_PATH;
}

const base = normalizeBasePath(readBasePathEnv());

export default defineConfig({
  base,
  plugins: [pwaManifestPlugin(base), previewRobotsPlugin(base)],
  build: {
    target: "es2022",
    sourcemap: false,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
