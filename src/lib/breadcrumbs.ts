import type { ContentCollection } from "./api";
import { COLLECTION_META } from "./collections";
import { SITE_URL } from "./constants";

export type Breadcrumb = { label: string; href: string };

const standalonePages = {
  resume: { en: "Resume", zh: "简历" },
  atlas: { en: "My Atlas", zh: "我的地图集" },
};

export function getBreadcrumbs(
  lang: string,
  section: ContentCollection | keyof typeof standalonePages,
  detail?: Breadcrumb,
): Breadcrumb[] {
  const isEn = lang === "en";
  const home = { label: isEn ? "Home" : "首页", href: `/${lang}` };
  if (detail && section !== "visual") return [home, detail];

  const label = section === "resume" || section === "atlas"
    ? standalonePages[section][isEn ? "en" : "zh"]
    : COLLECTION_META[section][isEn ? "pluralEn" : "pluralZh"];

  return [
    home,
    { label, href: `/${lang}/${section}` },
    ...(detail ? [detail] : []),
  ];
}

export function breadcrumbSchema(items: Breadcrumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ label, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: `${SITE_URL}${href}`,
    })),
  };
}
