import { remark } from "remark";
import html from "remark-html";
import remarkGfm from "remark-gfm";
import { getPublicImageDimensions } from "@/lib/image-dimensions";

type MarkdownOptions = {
  mediaSkeleton?: boolean;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Fix CJK bold (`**text**` adjacent to CJK punctuation doesn't parse in CommonMark)
 * while preserving fenced code blocks and inline code spans untouched.
 */
function convertCjkBoldSafely(markdown: string): string {
  const segments = markdown.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((segment, index) => {
      if (index % 2 === 1) return segment;
      return segment.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    })
    .join("");
}

function getAttr(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"));
  return match ? match[1] : null;
}

function addAttrIfMissing(tag: string, name: string, value: string): string {
  if (new RegExp(`\\b${name}\\s*=`, "i").test(tag)) return tag;
  return tag.replace(/^<([a-z0-9-]+)/i, `<$1 ${name}="${value}"`);
}

export default async function markdownToHtml(
  markdown: string,
  { mediaSkeleton = true }: MarkdownOptions = {},
) {
  let processed = markdown;

  // Process :::grid ... :::end blocks
  processed = processed.replace(
    /^:::grid\s*$([\s\S]*?)^:::end\s*$/gm,
    (_, innerBlock: string) => {
      const colRegex = /:::col-(\d+)\s*\n([\s\S]*?):::/g;
      const columns: { start: number; end: number; content: string }[] = [];
      let match;

      while ((match = colRegex.exec(innerBlock)) !== null) {
        const colNum = parseInt(match[1], 10);
        const content = match[2].trim();

        if (columns.length > 0) {
          const prev = columns[columns.length - 1];
          if (prev.end === 0) {
            prev.end = colNum - 1;
          }
        }

        columns.push({ start: colNum, end: 0, content });
      }

      if (columns.length > 0 && columns[columns.length - 1].end === 0) {
        columns[columns.length - 1].end = columns[columns.length - 1].start;
      }

      const totalSpan = columns.reduce((max, col) => Math.max(max, col.end), 0);
      const gridCols = totalSpan || columns.length;
      let gridHtml = `<div class="md-grid" style="grid-template-columns: repeat(${gridCols}, 1fr);">`;

      for (const col of columns) {
        const span = col.end - col.start + 1;
        const spanStyle = span > 1 ? ` style="grid-column: span ${span};"` : "";
        gridHtml += `<div class="md-grid-col"${spanStyle}>\n\n${col.content}\n\n</div>`;
      }

      gridHtml += "</div>\n";
      return gridHtml;
    },
  );

  // Legacy support: simple :::columns-N / ::: syntax
  processed = processed
    .replace(/^:::columns-(\d+)\s*$/gm, '<div class="md-columns-$1">')
    .replace(/^:::\s*$/gm, "</div>");

  // Pre-process <aside> blocks: structure into icon + content
  processed = processed.replace(
    /<aside>\s*([\s\S]*?)\s*<\/aside>/g,
    (_, inner: string) => {
      const trimmed = inner.trim();
      const lines = trimmed.split(/\n/);
      const firstLine = lines[0].trim();
      const rest = lines.slice(1).join("\n").trim();

      const paragraphs = rest
        .split(/\n\n+/)
        .filter((p) => p.trim())
        .map((p) => `<p>${p.trim()}</p>`)
        .join("\n");

      const iconHtml = `<span class="aside-icon">${firstLine}</span>`;
      return `<aside>${iconHtml}<div class="aside-content">${paragraphs}</div></aside>`;
    },
  );

  processed = convertCjkBoldSafely(processed);

  const result = await remark()
    .use(remarkGfm)
    .use(html, { sanitize: false })
    .process(processed);
  let htmlStr = result.toString();

  // Wrap <img> with non-empty alt text in <figure> with escaped <figcaption>
  htmlStr = htmlStr.replace(/<img\b[^>]*>/gi, (imgTag) => {
    const src = getAttr(imgTag, "src");
    const alt = getAttr(imgTag, "alt");
    if (!src || !alt || alt === "undefined") return imgTag;
    return `<figure>${imgTag}<figcaption>${escapeHtml(alt)}</figcaption></figure>`;
  });

  // Resolve intrinsic image dimensions for CLS prevention & LCP optimization
  const imgMatches = [...htmlStr.matchAll(/<img\b[^>]*>/gi)];
  const dimsBySrc = new Map<string, { width: number; height: number } | null>();
  await Promise.all(
    imgMatches.map(async (match) => {
      const src = getAttr(match[0], "src");
      if (src && !dimsBySrc.has(src)) {
        dimsBySrc.set(src, await getPublicImageDimensions(src));
      }
    }),
  );

  let imageIndex = 0;
  htmlStr = htmlStr.replace(/<img\b[^>]*>/gi, (rawTag) => {
    let imageTag = rawTag;
    const src = getAttr(imageTag, "src");
    const style = getAttr(imageTag, "style") || "";
    const styledWidth = style.match(/(?:^|;)\s*width\s*:\s*(\d+(?:\.\d+)?)px/i);
    const isSmallInline = Boolean(styledWidth && Number(styledWidth[1]) < 80);

    const dims = src ? dimsBySrc.get(src) ?? null : null;
    if (dims) {
      imageTag = addAttrIfMissing(imageTag, "width", String(dims.width));
      imageTag = addAttrIfMissing(imageTag, "height", String(dims.height));
    }

    if (!mediaSkeleton || isSmallInline) {
      imageTag = addAttrIfMissing(imageTag, "decoding", "async");
      return imageTag;
    }

    const isFirstImage = imageIndex++ === 0;
    if (isFirstImage) {
      imageTag = addAttrIfMissing(imageTag, "fetchpriority", "high");
      imageTag = addAttrIfMissing(imageTag, "decoding", "sync");
    } else {
      imageTag = addAttrIfMissing(imageTag, "loading", "lazy");
      imageTag = addAttrIfMissing(imageTag, "decoding", "async");
    }

    const aspectStyle = dims
      ? ` style="aspect-ratio: ${dims.width} / ${dims.height}"`
      : "";
    const wrapperClass = isFirstImage
      ? "media-skeleton-wrapper media-skeleton-lcp"
      : "media-skeleton-wrapper";
    return `<span class="${wrapperClass}"${aspectStyle}>${imageTag}</span>`;
  });

  // Harden embedded iframes with sandbox, referrer policy, lazy loading, and accessible title
  htmlStr = htmlStr.replace(/<iframe\b[^>]*>/gi, (iframeTag) => {
    let tag = iframeTag;
    tag = addAttrIfMissing(
      tag,
      "sandbox",
      "allow-scripts allow-same-origin allow-presentation allow-popups allow-forms",
    );
    tag = addAttrIfMissing(tag, "referrerpolicy", "strict-origin-when-cross-origin");
    tag = addAttrIfMissing(tag, "loading", "lazy");
    tag = addAttrIfMissing(tag, "title", "Embedded interactive content");
    return tag;
  });

  // Open external links in a new tab without creating duplicate attributes
  htmlStr = htmlStr.replace(/<a\b[^>]*href="https?:\/\/[^"]+"[^>]*>/gi, (anchorTag) => {
    let tag = anchorTag;
    tag = addAttrIfMissing(tag, "target", "_blank");
    tag = addAttrIfMissing(tag, "rel", "noopener noreferrer");
    return tag;
  });

  return htmlStr;
}
