// Shared filename and compound extension helpers (.nii.gz, .tar.gz) across UI, exports, and archives.

const COMPOUND_EXTENSIONS = [".nii.gz", ".tar.gz"] as const;

/**
 * Extract display leaf name and normalized lowercase extension, preserving compound suffixes.
 */
export function splitLeafNameAndExt(rawName: string): { name: string; ext: string } {
  const leaf = rawName.split(/[/\\]/).pop() || rawName;
  const lower = leaf.toLowerCase();
  for (const compound of COMPOUND_EXTENSIONS) {
    if (lower.endsWith(compound)) {
      return { name: leaf, ext: compound.slice(1) };
    }
  }
  const dotIdx = leaf.lastIndexOf(".");
  return {
    name: leaf,
    ext: dotIdx > 0 ? leaf.slice(dotIdx + 1).toLowerCase() : "",
  };
}

/**
 * Extract normalized lowercase extension (including .nii.gz / .tar.gz).
 */
export function getFileExtension(rawName: string): string {
  return splitLeafNameAndExt(rawName).ext;
}

/**
 * Remove the single or compound extension from a filename for export naming.
 */
export function stripFileExtension(fileName: string): string {
  const lower = fileName.toLowerCase();
  for (const compound of COMPOUND_EXTENSIONS) {
    if (lower.endsWith(compound)) {
      return fileName.slice(0, -compound.length) || "export";
    }
  }
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(0, dot) : fileName || "export";
}
