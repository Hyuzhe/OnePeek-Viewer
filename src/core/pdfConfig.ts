// Shared PDF.js worker and offline CMap / standard font configuration.
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export function ensurePdfWorker(): void {
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }
}

function resolvePdfAssetBaseUrl(subpath: string): string {
  const baseHref = typeof document !== "undefined" ? document.baseURI : undefined;
  if (baseHref) {
    try {
      return new URL(subpath, baseHref).href;
    } catch {
      // Fallback to root-relative path if document.baseURI is non-standard
    }
  }
  return `/${subpath}`;
}

export function createPdfDocumentParams(
  data: Uint8Array
): Parameters<typeof pdfjsLib.getDocument>[0] {
  ensurePdfWorker();
  return {
    data,
    // Bundled local CMaps + standard fonts allow non-embedded CJK CIDFonts (e.g. STSong-Light / UniGB-UCS2-H) to render offline.
    cMapUrl: resolvePdfAssetBaseUrl("pdfjs/cmaps/"),
    cMapPacked: true,
    standardFontDataUrl: resolvePdfAssetBaseUrl("pdfjs/standard_fonts/"),
    useSystemFonts: true,
  };
}
