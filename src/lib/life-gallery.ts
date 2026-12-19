import fs from "fs";
import matter from "gray-matter";
import { join } from "path";
import { cache } from "react";

export type LifePhoto = {
  id: string;
  src: string;
  category: "pet" | "photography";
  titleEn: string;
  titleZh: string;
  locationEn?: string;
  locationZh?: string;
};

const LIFE_GALLERY_PATH = join(process.cwd(), "content", "life-gallery.md");

export const getLifePhotos = cache((): LifePhoto[] => {
  if (!fs.existsSync(LIFE_GALLERY_PATH)) return [];
  const raw = fs.readFileSync(LIFE_GALLERY_PATH, "utf8");
  const { data } = matter(raw);
  if (!Array.isArray(data.photos)) return [];

  const photos: LifePhoto[] = [];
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
});
