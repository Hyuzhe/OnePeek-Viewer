// Copies pdfjs-dist CMaps & standard fonts into build outputs and serves them during Vite dev.
import { cpSync, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const PROJECT_ROOT = dirname(fileURLToPath(import.meta.url));
const PDFJS_ROOT = resolve(PROJECT_ROOT, "node_modules/pdfjs-dist");

const ASSET_SUBDIRS = [
  { routePrefix: "/pdfjs/cmaps/", sourceDir: resolve(PDFJS_ROOT, "cmaps"), targetRel: "pdfjs/cmaps" },
  {
    routePrefix: "/pdfjs/standard_fonts/",
    sourceDir: resolve(PDFJS_ROOT, "standard_fonts"),
    targetRel: "pdfjs/standard_fonts",
  },
] as const;

export function pdfJsAssetsPlugin(outDirRelative: string): Plugin {
  return {
    name: "onepeek-pdfjs-assets",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url || "").split("?")[0];
        const entry = ASSET_SUBDIRS.find((item) => reqPath.startsWith(item.routePrefix));
        if (!entry) {
          next();
          return;
        }
        const relFile = decodeURIComponent(reqPath.slice(entry.routePrefix.length));
        const fullPath = resolve(entry.sourceDir, relFile);
        const safeRel = relative(entry.sourceDir, fullPath);
        if (
          !relFile ||
          safeRel.startsWith("..") ||
          !existsSync(fullPath) ||
          !statSync(fullPath).isFile()
        ) {
          res.statusCode = 404;
          res.end();
          return;
        }
        res.setHeader("Content-Type", "application/octet-stream");
        res.end(readFileSync(fullPath));
      });
    },
    closeBundle() {
      const outDir = resolve(PROJECT_ROOT, outDirRelative);
      for (const entry of ASSET_SUBDIRS) {
        if (existsSync(entry.sourceDir)) {
          cpSync(entry.sourceDir, resolve(outDir, entry.targetRel), { recursive: true, force: true });
        }
      }
    },
  };
}
