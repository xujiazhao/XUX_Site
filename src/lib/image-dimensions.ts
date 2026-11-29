import fs from "fs";
import path from "path";
import sharp from "sharp";

export type ImageDimensions = {
  width: number;
  height: number;
};

const dimensionsCache = new Map<string, ImageDimensions | null>();

export async function getPublicImageDimensions(
  src: string,
): Promise<ImageDimensions | null> {
  if (!src.startsWith("/assets/")) return null;
  if (dimensionsCache.has(src)) return dimensionsCache.get(src) ?? null;

  try {
    const cleanSrc = decodeURIComponent(src.split("?")[0]);
    const publicRoot = path.resolve(process.cwd(), "public");
    const fullPath = path.resolve(publicRoot, cleanSrc.replace(/^\/+/, ""));
    if (!fullPath.startsWith(publicRoot + path.sep) || !fs.existsSync(fullPath)) {
      dimensionsCache.set(src, null);
      return null;
    }

    const metadata = await sharp(fullPath).metadata();
    const dims =
      metadata.width && metadata.height
        ? { width: metadata.width, height: metadata.height }
        : null;
    dimensionsCache.set(src, dims);
    return dims;
  } catch {
    dimensionsCache.set(src, null);
    return null;
  }
}
