import { NextRequest, NextResponse } from "next/server";
import { getResumeByVariant } from "@resume/lib/resume-api";
import markdownToHtml from "@/lib/markdownToHtml";
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import { createHash } from "crypto";
import fs from "fs";
import path, { join } from "path";
import { isLanguage } from "@/lib/i18n";

export const runtime = "nodejs";
export const maxDuration = 60;

const isDev = process.env.NODE_ENV === "development";

// --- PDF Cache ---
// Vercel has a read-only filesystem; use /tmp for cache in production
const cacheDir = isDev
  ? join(process.cwd(), "resume", "cache")
  : join("/tmp", "resume-cache");
const mdDir = join(process.cwd(), "resume", "content");
const publicDir = path.resolve(process.cwd(), "public");
const SAFE_VARIANT = /^[a-z0-9][a-z0-9-]*$/;
const PDF_CACHE_VERSION = "geist-sans-variable-v2";
const geistFontPath = join(
  process.cwd(),
  "node_modules",
  "geist",
  "dist",
  "fonts",
  "geist-sans",
  "Geist-Variable.woff2",
);

const ALLOWED_EXTERNAL_HOSTS = new Set([
  "fonts.googleapis.com",
  "fonts.gstatic.com",
]);

const MIME_BY_EXT: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

// Singleflight map prevents concurrent cold-start requests from spawning
// multiple simultaneous Chromium processes and OOMing the function.
const inFlightGenerations = new Map<string, Promise<Buffer>>();

let geistFontCss: string | null = null;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getGeistFontCss(): string {
  if (geistFontCss) return geistFontCss;

  const fontBase64 = fs.readFileSync(geistFontPath).toString("base64");
  geistFontCss = `
    @font-face {
      font-family: "Geist Sans";
      src: url("data:font/woff2;base64,${fontBase64}") format("woff2");
      font-style: normal;
      font-weight: 100 900;
      font-display: block;
    }
  `;
  return geistFontCss;
}

/**
 * Inline local /assets/... images directly from public/ as data: URIs so
 * headless Chromium never needs to fetch over HTTP using an untrusted Host header.
 */
function inlineLocalImages(html: string): string {
  return html.replace(/src="(\/[^"]+)"/g, (match, relPath: string) => {
    try {
      const decoded = decodeURIComponent(relPath.split("?")[0]);
      const fullPath = path.resolve(publicDir, decoded.replace(/^\/+/, ""));
      if (!fullPath.startsWith(publicDir + path.sep) || !fs.existsSync(fullPath)) {
        return match;
      }
      const ext = path.extname(fullPath).toLowerCase();
      const mime = MIME_BY_EXT[ext];
      if (!mime) return match;
      const base64 = fs.readFileSync(fullPath).toString("base64");
      return `src="data:${mime};base64,${base64}"`;
    } catch {
      return match;
    }
  });
}

async function getBrowserExecutablePath(): Promise<string> {
  if (!isDev) return chromium.executablePath();

  const configuredPath = process.env.CHROME_EXECUTABLE_PATH;
  if (configuredPath && fs.existsSync(configuredPath)) return configuredPath;

  const candidatesByPlatform: Partial<Record<NodeJS.Platform, string[]>> = {
    darwin: [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ],
    linux: ["/usr/bin/google-chrome", "/usr/bin/chromium"],
    win32: ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"],
  };
  const executablePath = candidatesByPlatform[process.platform]?.find((p) =>
    fs.existsSync(p),
  );

  if (!executablePath) {
    throw new Error(
      "Chrome was not found. Set CHROME_EXECUTABLE_PATH to enable local PDF generation.",
    );
  }

  return executablePath;
}

function getMdHash(lang: string, variant: string): string | null {
  try {
    const mdPath = join(mdDir, lang, `${variant}.md`);
    if (!fs.existsSync(mdPath)) return null;
    const content = fs.readFileSync(mdPath, "utf8");
    return createHash("sha256")
      .update(PDF_CACHE_VERSION)
      .update(content)
      .digest("hex")
      .slice(0, 12);
  } catch (e) {
    console.warn("[resume-pdf] Failed to hash MD:", e);
    return null;
  }
}

function getCachedPdf(lang: string, variant: string, hash: string): Buffer | null {
  try {
    const cached = join(cacheDir, `${lang}-${variant}-${hash}.pdf`);
    if (fs.existsSync(cached)) {
      return fs.readFileSync(cached);
    }
  } catch (e) {
    console.warn("[resume-pdf] Cache read failed:", e);
  }
  return null;
}

function savePdfToCache(lang: string, variant: string, hash: string, buffer: Buffer) {
  try {
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
    const cachePath = join(cacheDir, `${lang}-${variant}-${hash}.pdf`);
    const tempPath = `${cachePath}.tmp-${process.pid}-${Date.now()}`;
    fs.writeFileSync(tempPath, buffer);
    fs.renameSync(tempPath, cachePath);

    const prefix = `${lang}-${variant}-`;
    const currentFile = `${lang}-${variant}-${hash}.pdf`;
    for (const f of fs.readdirSync(cacheDir)) {
      if (f.startsWith(prefix) && f.endsWith(".pdf") && f !== currentFile) {
        try {
          fs.unlinkSync(join(cacheDir, f));
        } catch {}
      }
    }
  } catch (e) {
    console.warn("[resume-pdf] Cache write failed:", e);
  }
}

function buildDownloadFilename(lang: string, variant: string) {
  const isEn = lang === "en";
  const now = new Date();
  const dateStr = `${now.getUTCFullYear()}.${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const name = isEn ? "JiazhaoXu" : "许嘉昭";
  const roleMap: Record<string, string> = {
    "product-designer": isEn ? "FullStackDesigner" : "全栈设计师",
    "product-manager": isEn ? "ProductManager" : "产品经理",
  };
  const role = roleMap[variant] || variant;
  const filename = `${name}_${role}_${dateStr}.pdf`;
  const asciiFilename = filename.replace(/[^\x20-\x7E]/g, "_");
  const encodedFilename = encodeURIComponent(filename);
  return { asciiFilename, encodedFilename };
}

function buildPdfHeaders(lang: string, variant: string, hash: string | null): HeadersInit {
  const { asciiFilename, encodedFilename } = buildDownloadFilename(lang, variant);
  return {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodedFilename}`,
    "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    ...(hash ? { ETag: `"${lang}-${variant}-${hash}"` } : {}),
  };
}

async function generateResumePdf(
  lang: string,
  variant: string,
  title: string,
  markdownContent: string,
  hash: string | null,
): Promise<Buffer> {
  const isEn = lang === "en";
  const htmlContent = await markdownToHtml(markdownContent, {
    mediaSkeleton: false,
  });
  const resolvedHtml = inlineLocalImages(htmlContent);

  const padding = isEn ? "0.55in" : "15mm";
  const width = isEn ? "8.5in" : "210mm";
  const minHeight = isEn ? "11in" : "297mm";
  const embeddedGeistFont = getGeistFontCss();

  const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  ${!isEn ? '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&display=swap" rel="stylesheet">' : ""}
  <style>
    ${embeddedGeistFont}
    /* Tailwind preflight subset */
    *, ::before, ::after { box-sizing: border-box; border-width: 0; border-style: solid; }
    html { line-height: 1.5; }
    body { margin: 0; line-height: inherit; }
    h1, h2, h3, h4, h5, h6, p { margin: 0; }
    ul, ol { margin: 0; padding: 0; list-style: none; }
    img { display: block; max-width: 100%; }
    a { color: inherit; text-decoration: inherit; }
    body {
      font-family: 'Geist Sans', ${isEn
        ? "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        : "'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif"};
      color: #171717;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .resume-paper {
      width: ${width};
      min-height: ${minHeight};
      padding: ${padding};
    }
    .resume-content { width: 100%; }
    /* Scope typography under .resume-content to match resume/resume.css exactly */
    .resume-content h1 { font-size: 22pt; font-weight: 700; margin-bottom: 2pt; line-height: 1.2; color: #171717; display: flex; align-items: center; }
    .resume-content h1::after { content: ''; margin-left: auto; width: 22pt; height: 22pt; flex-shrink: 0; background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M44.7119 61.3301L26.6653 99.9947H3.99979C1.78826 99.9947 0 98.0371 0 95.8309V3.83578C0 1.62425 1.78826 0 3.99979 0H44.7119L30.4005 30.665H44.7119L30.4005 61.3301H44.7119ZM95.9949 0H57.2033L48.1721 19.3482H62.4835L48.1721 50.0132H99.9947V3.83578C99.9947 1.62425 98.2064 0 95.9949 0ZM39.1567 99.9947H95.9949C98.2064 99.9947 99.9947 98.0371 99.9947 95.8309V61.3354H57.2033L39.1567 100V99.9947Z' fill='%23ee9933'/%3E%3C/svg%3E"); background-size: contain; background-repeat: no-repeat; }
    .resume-content h2 { font-size: 10.5pt; font-weight: 500; margin-top: 10pt; margin-bottom: 4pt; padding-bottom: 0pt; border-bottom: none; color: #ee9933; text-transform: uppercase; }
    .resume-content h3 { font-size: 10.5pt; font-weight: 600; margin-top: 8pt; margin-bottom: 2pt; color: #171717; display: flex; align-items: center; gap: 4pt; }
    .resume-content h3 img { width: 14pt; height: 14pt; border-radius: 0; object-fit: cover; flex-shrink: 0; }
    .resume-content .resume-meta { margin-left: auto; font-size: 10.5pt; font-weight: 600; color: #737373; white-space: nowrap; flex-shrink: 0; }
    .resume-content .resume-contact { float: right; font-size: 9pt; font-weight: 400; color: #737373; }
    .resume-content .resume-contact a { color: #2563eb; text-decoration: underline; }
    .resume-content p { font-size: 9.5pt; line-height: 1.3; margin-top: 0; margin-bottom: 4pt; color: #171717; }
    .resume-content h1 + p { font-size: 10.5pt; }
    .resume-content strong { font-weight: 600; }
    .resume-content hr { display: none; }
    .resume-content ul { padding-left: 18pt; margin-top: 0pt; margin-bottom: 0pt; list-style-type: disc; }
    .resume-content li { font-size: 9.5pt; line-height: 1.2; margin-bottom: 3pt; color: #171717; margin-left: -4pt; padding-left: 4pt; }
    .resume-content li::marker { font-size: 7pt; }
    .resume-content ul ul { padding-left: 10pt; margin-top: 3pt; margin-bottom: 1pt; list-style-type: none; }
    .resume-content ul ul li::before { content: '\\2013'; position: absolute; left: -8pt; color: #171717; }
    .resume-content ul ul li { position: relative; margin-left: 0; padding-left: 0; }
    .resume-content ul ul li::marker { content: none; }
    .resume-content a { color: #b09494; text-decoration: none; }
    .resume-toolbar, .resume-paper-wrapper { display: none; }
    .resume-page { background: white; min-height: auto; }
    .resume-paper {
      box-shadow: none;
      border-radius: 0;
      overflow: visible;
    }
  </style>
</head>
<body>
  <div class="resume-paper">
    <div class="resume-content">
      ${resolvedHtml}
    </div>
  </div>
</body>
</html>`;

  const browser = await puppeteer.launch({
    args: isDev ? [] : chromium.args,
    defaultViewport: { width: 1920, height: 1080 },
    executablePath: await getBrowserExecutablePath(),
    headless: true,
  });

  try {
    const page = await browser.newPage();

    // Prevent SSRF: only allow data: URIs and Google Fonts for zh PDF parity
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith("data:") || url === "about:blank") {
        void req.continue();
        return;
      }
      try {
        const parsed = new URL(url);
        if (!isEn && ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname)) {
          void req.continue();
          return;
        }
      } catch {}
      void req.abort();
    });

    await page.setContent(fullHtml, { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.waitForNetworkIdle({ idleTime: 400, timeout: 15000 }).catch(() => {});
    await page.evaluate(async () => {
      await document.fonts.ready;
      const images = Array.from(document.images);
      await Promise.all(
        images.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
              }),
        ),
      );
    });

    const geistLoaded = await page.evaluate(() =>
      document.fonts.check('12px "Geist Sans"'),
    );
    if (!geistLoaded) {
      throw new Error("Geist Sans failed to load in the PDF renderer");
    }

    const paperHeight = await page.evaluate(() => {
      const paper = document.querySelector(".resume-paper");
      return paper ? paper.scrollHeight : 0;
    });

    const paperWidthIn = isEn ? 8.5 : 210 / 25.4;
    const minHeightIn = isEn ? 11 : 297 / 25.4;
    const actualHeightIn = paperHeight / 96;
    const finalHeightIn = Math.max(actualHeightIn + 0.1, minHeightIn);

    const pdfUint8 = await page.pdf({
      width: `${paperWidthIn}in`,
      height: `${finalHeightIn}in`,
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    const pdfBuffer = Buffer.from(pdfUint8);

    if (hash) {
      savePdfToCache(lang, variant, hash, pdfBuffer);
    }

    return pdfBuffer;
  } finally {
    await browser.close().catch((error) => {
      console.warn("[resume-pdf] Failed to close browser:", error);
    });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "en";
  const variant = searchParams.get("variant") || "product-designer";

  if (!isLanguage(lang) || !SAFE_VARIANT.test(variant)) {
    return NextResponse.json({ error: "Invalid resume request" }, { status: 400 });
  }

  const resume = getResumeByVariant(lang, variant);
  if (!resume) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  const hash = getMdHash(lang, variant);
  if (hash) {
    const cached = getCachedPdf(lang, variant, hash);
    if (cached) {
      return new NextResponse(new Uint8Array(cached), {
        headers: buildPdfHeaders(lang, variant, hash),
      });
    }
  }

  const flightKey = `${lang}:${variant}:${hash || "nohash"}`;
  let generation = inFlightGenerations.get(flightKey);
  if (!generation) {
    generation = generateResumePdf(
      lang,
      variant,
      resume.title,
      resume.content,
      hash,
    ).finally(() => {
      inFlightGenerations.delete(flightKey);
    });
    inFlightGenerations.set(flightKey, generation);
  }

  try {
    const pdfBuffer = await generation;
    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: buildPdfHeaders(lang, variant, hash),
    });
  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 },
    );
  }
}
