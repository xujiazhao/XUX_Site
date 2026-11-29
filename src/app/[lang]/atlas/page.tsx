import type { Metadata } from "next";
import { PersonalGlobeOverlay } from "@/app/_components/personal-globe-overlay";
import { CMS_NAME, SITE_URL } from "@/lib/constants";
import { getLanguage } from "@/lib/i18n";
import { getPersonalGlobeData } from "@/lib/personal-globe";
import { getPageAlternates, getPageSocialMetadata } from "@/lib/seo";
import "./atlas.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: requestedLanguage } = await params;
  const lang = getLanguage(requestedLanguage);
  const isEn = lang === "en";
  const title = isEn ? "My Atlas" : "我的地图集";
  const description = isEn
    ? "An interactive atlas of the places and stories that shaped Jiazhao Xu."
    : "一份记录许嘉昭去过的地方与沿途故事的互动地图集。";

  return {
    title,
    description,
    alternates: getPageAlternates(lang, "/atlas"),
    ...getPageSocialMetadata({ lang, path: "/atlas", title, description }),
  };
}

export default async function AtlasPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: requestedLanguage } = await params;
  const lang = getLanguage(requestedLanguage);
  const isEn = lang === "en";
  const { places, routes } = getPersonalGlobeData(lang);
  const pageUrl = `${SITE_URL}/${lang}/atlas`;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${pageUrl}#places`,
      name: isEn ? "My Atlas — Places & Stories" : "我的地图集 — 足迹与故事",
      url: pageUrl,
      inLanguage: isEn ? "en" : "zh-CN",
      numberOfItems: places.length,
      itemListElement: places.map((place, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${place.title} (${place.location})`,
        description: place.content,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: isEn ? CMS_NAME : "许嘉昭",
          item: `${SITE_URL}/${lang}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: isEn ? "My Atlas" : "我的地图集",
          item: pageUrl,
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <PersonalGlobeOverlay lang={lang} places={places} routes={routes} />
    </>
  );
}
