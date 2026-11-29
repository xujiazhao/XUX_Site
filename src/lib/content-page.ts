import type { ContentCollection } from "@/lib/api";
import { getSlugs, getItemBySlug, hasItem } from "@/lib/api";
import { COLLECTION_META } from "@/lib/collections";
import { CMS_NAME } from "@/lib/constants";
import { getPageAlternates, getPageSocialMetadata } from "@/lib/seo";
import { LANGUAGES } from "@/lib/i18n";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export function getContentMetadata(
  collection: ContentCollection,
  slug: string,
  lang: string,
): Metadata {
  const post = getItemBySlug(collection, slug, lang);
  if (!post) notFound();

  const meta = COLLECTION_META[collection];
  const description =
    post.intro ||
    post.excerpt ||
    (lang === "zh"
      ? `${post.title}｜许嘉昭的${meta.singularZh}`
      : `${post.title} – ${meta.singularEn} by ${CMS_NAME}`);

  const path = `/${collection}/${post.slug}`;
  const availableLanguages = LANGUAGES.filter((language) =>
    hasItem(collection, post.slug, language),
  );

  return {
    title: post.title,
    description,
    alternates: getPageAlternates(lang, path, availableLanguages),
    ...getPageSocialMetadata({
      lang,
      path,
      title: post.title,
      description,
      image: post.ogImage.url,
      article: collection === "writing",
    }),
  };
}

export function getContentStaticParams(collection: ContentCollection) {
  return LANGUAGES.flatMap((lang) =>
    getSlugs(collection, lang).map((slug) => ({ lang, slug })),
  );
}
