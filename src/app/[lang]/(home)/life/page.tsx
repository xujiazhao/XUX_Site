import { CMS_NAME, SITE_URL } from "@/lib/constants";
import { getLifePhotos } from "@/lib/life-gallery";
import { LANGUAGES } from "@/lib/i18n";
import { getPageAlternates, getPageSocialMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: string }> };

function lifeCopy(lang: string) {
  const isEn = lang === "en";
  const title = isEn ? "Notes, Cats & Photos" : "随记、猫猫与照片";
  const description = isEn
    ? "Jiazhao Xu’s personal notes, cats, and photos from the road."
    : "许嘉昭的生活随记、猫猫日常和旅途中的照片。";

  return { title, description };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const { title, description } = lifeCopy(lang);
  return {
    title,
    description,
    alternates: getPageAlternates(lang, "/life"),
    ...getPageSocialMetadata({ lang, path: "/life", title, description }),
  };
}

// The shared layout owns the visible gallery and title switcher.
export default async function LifePage({ params }: Props) {
  const { lang } = await params;
  const { title, description } = lifeCopy(lang);
  const photos = await getLifePhotos();
  const url = `${SITE_URL}/${lang}/life`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: title,
    description,
    inLanguage: lang === "en" ? "en" : "zh-CN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: CMS_NAME },
    hasPart: photos.map((photo) => ({
      "@type": "ImageObject",
      name: lang === "en" ? photo.titleEn : photo.titleZh,
      contentUrl: new URL(photo.src, SITE_URL).href,
      thumbnailUrl: photo.preview ? new URL(photo.preview, SITE_URL).href : undefined,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}
