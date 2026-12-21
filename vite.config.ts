import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

interface TesseractAssetMapping {
  urlPath: string;
  srcRelative: string;
  contentType: string;
}

const TESSERACT_ASSETS: TesseractAssetMapping[] = [
  {
    urlPath: "tesseract/worker.min.js",
    srcRelative: "node_modules/tesseract.js/dist/worker.min.js",
    contentType: "application/javascript; charset=utf-8",
  },
  {
    urlPath: "tesseract/core/tesseract-core-lstm.wasm.js",
    srcRelative: "node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js",
    contentType: "application/javascript; charset=utf-8",
  },
  {
    urlPath: "tesseract/core/tesseract-core-simd-lstm.wasm.js",
    srcRelative: "node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js",
    contentType: "application/javascript; charset=utf-8",
  },
  {
    urlPath: "tesseract/core/tesseract-core-relaxedsimd-lstm.wasm.js",
    srcRelative: "node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js",
    contentType: "application/javascript; charset=utf-8",
  },
  {
    urlPath: "tesseract/lang/eng.traineddata.gz",
    srcRelative: "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
    contentType: "application/gzip",
  },
];

/**
 * Serves local Tesseract.js worker, WASM LSTM cores, and English traineddata
 * straight from node_modules in dev mode and copies them to dist/tesseract/
 * on build — keeping OCR 100% free, local, and CDN-independent without
 * bloating the Git repo with binary files.
 */
function copyTesseractAssetsPlugin(): Plugin {
  let rootDir = process.cwd();
  let outDir = "dist";
  return {
    name: "sarang-tesseract-assets",
    configResolved(config) {
      rootDir = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || "").split("?")[0].replace(/^\/+/, "");
        const match = TESSERACT_ASSETS.find((a) => a.urlPath === cleanUrl);
        if (!match) return next();
        const absSrc = path.resolve(rootDir, match.srcRelative);
        if (!fs.existsSync(absSrc)) {
          res.statusCode = 404;
          res.end("Tesseract asset not found");
          return;
        }
        res.setHeader("Content-Type", match.contentType);
        res.setHeader("Cache-Control", "public, max-age=86400");
        fs.createReadStream(absSrc).pipe(res);
      });
    },
    closeBundle() {
      for (const asset of TESSERACT_ASSETS) {
        const absSrc = path.resolve(rootDir, asset.srcRelative);
        const absDest = path.resolve(outDir, asset.urlPath);
        if (fs.existsSync(absSrc)) {
          fs.mkdirSync(path.dirname(absDest), { recursive: true });
          fs.copyFileSync(absSrc, absDest);
        }
      }
    },
  };
}

/**
 * Generates dist/sw.js at build time containing the exact list of
 * built static assets so the PWA works 100% offline immediately after first visit.
 * Heavy OCR assets under tesseract/ are runtime-cached on first use so the
 * initial app shell stays tiny and fast to install on mobile.
 */
function sarangServiceWorkerPlugin(): Plugin {
  let outDir = "dist";
  return {
    name: "sarang-sw-precache",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const files: string[] = [];
      const walk = (dir: string) => {
        if (!fs.existsSync(dir)) return;
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else {
            const rel = path.relative(outDir, full).split(path.sep).join("/");
            if (
              rel !== "sw.js" &&
              !rel.endsWith(".map") &&
              !rel.startsWith("tesseract/")
            ) {
              files.push(`./${rel}`);
            }
          }
        }
      };
      walk(outDir);
      const precacheList = Array.from(new Set(["./", "./index.html", ...files]));
      const buildStamp = `sarang-quotes-${Date.now()}`;

      const swSource = `/* Service Worker for SARANG ENTERPRISES Quotations PWA */
const CACHE_NAME = ${JSON.stringify(buildStamp)};
const PRECACHE_ASSETS = ${JSON.stringify(precacheList, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("sarang-quotes-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests: serve cached app shell offline, try network first when online
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html").then((res) => res || caches.match("./")))
    );
    return;
  }

  // Static assets (including Tesseract OCR files on first use): cache-first with runtime cache fill
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
`;
      fs.writeFileSync(path.join(outDir, "sw.js"), swSource, "utf-8");
    },
  };
}

export default defineConfig({
  base: "/pwa/",
  plugins: [react(), copyTesseractAssetsPlugin(), sarangServiceWorkerPlugin()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
