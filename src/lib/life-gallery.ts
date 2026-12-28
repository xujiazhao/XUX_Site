import fs from "fs";
import matter from "gray-matter";
import { join } from "path";
import { cache } from "react";
import { getPublicImageDimensions, type ImageDimensions } from "./image-dimensions";

type PhotoEntry = {
  id: string;
  src: string;
  preview?: string;
  category: "pet" | "photography";
  titleEn: string;
  titleZh: string;
  locationEn?: string;
  locationZh?: string;
};

export type LifePhoto = PhotoEntry & { dimensions: ImageDimensions | null };

const LIFE_GALLERY_PATH = join(process.cwd(), "content", "life-gallery.md");

function readPhotos(): PhotoEntry[] {
  if (!fs.existsSync(LIFE_GALLERY_PATH)) return [];
  const raw = fs.readFileSync(LIFE_GALLERY_PATH, "utf8");
  const { data } = matter(raw);
  if (!Array.isArray(data.photos)) return [];

  const photos: PhotoEntry[] = [];
  for (const entry of data.photos) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id : "";
    const src = typeof record.src === "string" ? record.src : "";
    const category = record.category === "pet" ? "pet" : "photography";
    if (!id || !src) continue;
    photos.push({
      id,
      src,
      preview: typeof record.preview === "string" ? record.preview : undefined,
      category,
      titleEn: typeof record.titleEn === "string" ? record.titleEn : id,
      titleZh: typeof record.titleZh === "string" ? record.titleZh : id,
      locationEn:
        typeof record.locationEn === "string" ? record.locationEn : undefined,
      locationZh:
        typeof record.locationZh === "string" ? record.locationZh : undefined,
    });
  }
  return photos;
}

// Reserve each photo's space before the browser balances the columns.
export const getLifePhotos = cache(async (): Promise<LifePhoto[]> =>
  Promise.all(readPhotos().map(async (photo) => ({
    ...photo,
    dimensions: await getPublicImageDimensions(photo.preview || photo.src),
  }))),
);
