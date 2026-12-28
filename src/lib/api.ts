import { Post } from "@/interfaces/post";
import { isLanguage } from "@/lib/i18n";
import fs from "fs";
import matter from "gray-matter";
import { join } from "path";
import { cache } from "react";

export type PostSummary = Omit<Post, "content">;

const contentDirectory = join(process.cwd(), "content");
const SAFE_SLUG = /^[a-z0-9][a-z0-9-]*$/;

export const CONTENT_COLLECTIONS = [
  "visual",
  "experience",
  "project",
  "writing",
] as const;

export type ContentCollection = (typeof CONTENT_COLLECTIONS)[number];

// Collections that support both shared (content/{collection}/) and
// language-specific (content/{lang}/{collection}/) files.
const HYBRID_COLLECTIONS = new Set<ContentCollection>(["visual"]);

function getMarkdownSlugs(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name.replace(/\.md$/, ""))
    .filter((slug) => SAFE_SLUG.test(slug))
    .sort();
}

function normalizeDate(value: unknown, getFallback: () => Date): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }

  if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
    return value;
  }

  return getFallback().toISOString();
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function asNumberRecord(value: unknown): Record<string, number> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const result: Record<string, number> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "number" && Number.isFinite(entry)) {
      result[key] = entry;
    }
  }
  return Object.keys(result).length ? result : undefined;
}

function asStringRecord(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string" && entry.trim().length > 0) {
      result[key] = entry;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function resolveItemPath(
  collection: ContentCollection,
  realSlug: string,
  lang: string,
): string | null {
  if (!isLanguage(lang) || !SAFE_SLUG.test(realSlug)) return null;

  if (HYBRID_COLLECTIONS.has(collection)) {
    const langPath = join(contentDirectory, lang, collection, `${realSlug}.md`);
    if (fs.existsSync(langPath)) return langPath;
    const sharedPath = join(contentDirectory, collection, `${realSlug}.md`);
    return fs.existsSync(sharedPath) ? sharedPath : null;
  }

  const langPath = join(contentDirectory, lang, collection, `${realSlug}.md`);
  return fs.existsSync(langPath) ? langPath : null;
}

export const hasItem = cache(
  (collection: ContentCollection, slug: string, lang: string): boolean => {
    const realSlug = slug.replace(/\.md$/, "");
    return resolveItemPath(collection, realSlug, lang) !== null;
  },
);

export const getSlugs = cache(
  (collection: ContentCollection, lang: string): string[] => {
    if (!isLanguage(lang)) return [];

    const langDir = join(contentDirectory, lang, collection);
    const sharedDir = join(contentDirectory, collection);

    if (HYBRID_COLLECTIONS.has(collection)) {
      const langSlugs = getMarkdownSlugs(langDir);
      const sharedSlugs = getMarkdownSlugs(sharedDir);
      const langSet = new Set(langSlugs);
      return [...langSlugs, ...sharedSlugs.filter((slug) => !langSet.has(slug))];
    }

    return getMarkdownSlugs(langDir);
  },
);

export const getItemBySlug = cache(
  (collection: ContentCollection, slug: string, lang: string): Post | null => {
    const realSlug = slug.replace(/\.md$/, "");
    const fullPath = resolveItemPath(collection, realSlug, lang);
    if (!fullPath) return null;

    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);
    const coverImage = asString(data.coverImage);
    const ogImageUrl =
      typeof data.ogImage?.url === "string" ? data.ogImage.url : coverImage;

    const post: Post = {
      slug: realSlug,
      title: asString(data.title, "Untitled"),
      date: normalizeDate(data.date, () => fs.statSync(fullPath).mtime),
      coverImage,
      excerpt: asString(data.excerpt),
      ogImage: { url: ogImageUrl },
      content,
      intro: asString(data.intro),
      location: asString(data.location),
      dateRange: asString(data.dateRange),
      type: asString(data.type),
      sorting: typeof data.sorting === "number" ? data.sorting : 0,
      personaSorting: asNumberRecord(data.personaSorting),
      area: asStringArray(data.area),
      skill: asStringArray(data.skill),
      favicon: asString(data.favicon),
      featuredIn: asStringArray(data.featuredIn),
      displayIn: asStringArray(data.displayIn),
      personaIntros: asStringRecord(data.personaIntros),
      firstImage: (() => {
        const match = content.match(/!\[.*?\]\((.*?)\)/);
        return coverImage || match?.[1] || "";
      })(),
    };

    return post;
  },
);

export const getAllItems = cache(
  (collection: ContentCollection, lang: string): Post[] => {
    const slugs = getSlugs(collection, lang);
    return slugs
      .map((slug) => getItemBySlug(collection, slug, lang))
      .filter((post): post is Post => post !== null)
      .sort((a, b) => {
        const dateDifference = Date.parse(b.date) - Date.parse(a.date);
        return dateDifference || a.slug.localeCompare(b.slug);
      });
  },
);

export const getAllItemSummaries = cache(
  (collection: ContentCollection, lang: string): PostSummary[] =>
    getAllItems(collection, lang).map(({ content: _content, ...summary }) => summary),
);
