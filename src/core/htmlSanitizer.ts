// Shared HTML URL safety and lightweight XSS sanitization for Markdown rendering.

const UNSAFE_HTML_TAGS = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "style",
  "link",
  "meta",
  "base",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "template",
  "noscript",
]);

const URL_ATTRS = new Set(["href", "src", "xlink:href", "action", "poster"]);
const STRIPPED_ATTRS = new Set(["srcdoc", "formaction", "style"]);

/**
 * Return true when a URL is safe for inline rendered HTML (blocks javascript:, vbscript:, non-image data: URIs).
 */
export function isSafeHtmlUrl(raw: string, allowDataImage = true): boolean {
  const cleaned = raw.replace(/[\u0000-\u0020\u007f]+/g, "").toLowerCase();
  if (!cleaned) return false;
  if (
    cleaned.startsWith("javascript:") ||
    cleaned.startsWith("vbscript:") ||
    cleaned.startsWith("file:")
  ) {
    return false;
  }
  if (cleaned.startsWith("data:")) {
    return allowDataImage && cleaned.startsWith("data:image/") && !cleaned.startsWith("data:image/svg+xml");
  }
  return true;
}

function sanitizeNodeTree(root: Element): void {
  for (const child of Array.from(root.children)) {
    const tag = child.tagName.toLowerCase();
    if (UNSAFE_HTML_TAGS.has(tag)) {
      child.remove();
      continue;
    }

    for (const attr of Array.from(child.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on") || STRIPPED_ATTRS.has(name)) {
        child.removeAttribute(attr.name);
        continue;
      }
      if (URL_ATTRS.has(name) && !isSafeHtmlUrl(attr.value, true)) {
        child.removeAttribute(attr.name);
      }
    }

    sanitizeNodeTree(child);
  }
}

function sanitizeHtmlRegexFallback(html: string): string {
  const blockTags =
    "script|iframe|object|embed|style|noscript|template|form|textarea|select|button";
  const voidTags = "link|meta|base|input|embed";
  let cleaned = html
    .replace(new RegExp(`<(${blockTags})\\b[^>]*>[\\s\\S]*?<\\/\\1>`, "gi"), "")
    .replace(new RegExp(`<(${voidTags}|${blockTags})\\b[^>]*\\/?>`, "gi"), "")
    .replace(/\s+(?:on[a-z0-9_-]+|srcdoc|formaction)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  cleaned = cleaned.replace(
    /\s+(href|src|xlink:href|action|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (full, attrName: string, dq?: string, sq?: string, bare?: string) => {
      const val = dq ?? sq ?? bare ?? "";
      return isSafeHtmlUrl(val, true) ? ` ${attrName}="${val}"` : "";
    }
  );
  return cleaned;
}

/**
 * Strip dangerous tags, inline event handlers, and unsafe URLs from rendered Markdown HTML.
 */
export function sanitizeMarkdownHtml(html: string): string {
  if (!html) return "";
  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(html, "text/html");
    sanitizeNodeTree(doc.body);
    return doc.body.innerHTML;
  }
  return sanitizeHtmlRegexFallback(html);
}
