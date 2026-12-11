export type LifePhoto = {
  id: string;
  src: string;
  category: "pet" | "photography";
  title: {
    zh: string;
    en: string;
  };
  caption?: {
    zh: string;
    en: string;
  };
  location?: {
    zh: string;
    en: string;
  };
};

/**
 * Curated photos for the "Pets & Photography" (`life`) persona.
 * To add your own pet or photography shots:
 * 1. Export `.webp` files into `public/assets/images/life/`
 * 2. Append entries below with `category: "pet"` or `"photography"`.
 */
export const LIFE_PHOTOS: LifePhoto[] = [
  {
    id: "california-1",
    src: "/assets/images/2024-california-trip/2024-加州之行-Untitled.webp",
    category: "photography",
    title: { zh: "加州午后", en: "California Afternoon" },
    location: { zh: "加利福尼亚", en: "California" },
  },
  {
    id: "california-2",
    src: "/assets/images/2024-california-trip/2024-加州之行-Untitled_1.webp",
    category: "photography",
    title: { zh: "西岸公路光影", en: "West Coast Light" },
    location: { zh: "加利福尼亚", en: "California" },
  },
  {
    id: "california-3",
    src: "/assets/images/2024-california-trip/2024-加州之行-Untitled_2.webp",
    category: "photography",
    title: { zh: "海风与地平线", en: "Coastline & Horizon" },
    location: { zh: "加利福尼亚", en: "California" },
  },
  {
    id: "china-1",
    src: "/assets/images/tiptoeing-china/tiptoeing-china-01.webp",
    category: "photography",
    title: { zh: "神州散闻 · 拾光", en: "Tiptoeing China · I" },
    location: { zh: "中国", en: "China" },
  },
  {
    id: "china-2",
    src: "/assets/images/tiptoeing-china/tiptoeing-china-05.webp",
    category: "photography",
    title: { zh: "神州散闻 · 远山", en: "Tiptoeing China · II" },
    location: { zh: "中国", en: "China" },
  },
  {
    id: "china-3",
    src: "/assets/images/tiptoeing-china/tiptoeing-china-12.webp",
    category: "photography",
    title: { zh: "神州散闻 · 街景", en: "Tiptoeing China · III" },
    location: { zh: "中国", en: "China" },
  },
];
