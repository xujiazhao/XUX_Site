import Container from "@/app/_components/container";
import { ProjectCard } from "@/app/_components/content-cards";
import { CoverImage } from "@/app/_components/cover-image";
import DateFormatter from "@/app/_components/date-formatter";
import { ExperienceGrid } from "@/app/_components/experience-grid";
import { getAllItemSummaries, type ContentCollection } from "@/lib/api";
import { COLLECTION_META } from "@/lib/collections";
import { CMS_NAME, SITE_URL } from "@/lib/constants";
import { getLanguage } from "@/lib/i18n";
import { getPageAlternates, getPageSocialMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { RiBriefcaseLine } from "react-icons/ri";

export function getCollectionIndexMetadata(
  collection: ContentCollection,
  requestedLanguage: string,
): Metadata {
  const lang = getLanguage(requestedLanguage);
  const isEn = lang === "en";
  const meta = COLLECTION_META[collection];
  const title = isEn ? meta.pluralEn : meta.pluralZh;
  const description = isEn ? meta.descriptionEn : meta.descriptionZh;
  const path = `/${collection}`;

  return {
    title,
    description,
    alternates: getPageAlternates(lang, path),
    ...getPageSocialMetadata({ lang, path, title, description }),
  };
}

export function CollectionIndexPage({
  collection,
  requestedLanguage,
}: {
  collection: ContentCollection;
  requestedLanguage: string;
}) {
  const lang = getLanguage(requestedLanguage);
  const isEn = lang === "en";
  const meta = COLLECTION_META[collection];
  const title = isEn ? meta.pluralEn : meta.pluralZh;
  const description = isEn ? meta.descriptionEn : meta.descriptionZh;

  let items = getAllItemSummaries(collection, lang);
  if (collection === "project" || collection === "experience") {
    items = [...items].sort((a, b) => (b.sorting || 0) - (a.sorting || 0));
  }

  const pageUrl = `${SITE_URL}/${lang}/${collection}`;
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${pageUrl}#collection`,
      url: pageUrl,
      name: `${title} | ${CMS_NAME}`,
      description,
      inLanguage: isEn ? "en" : "zh-CN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      author: { "@id": `${SITE_URL}/#person` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.title,
          url: `${SITE_URL}/${lang}/${collection}/${item.slug}`,
        })),
      },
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
          name: title,
          item: pageUrl,
        },
      ],
    },
  ];

  return (
    <main data-page-language={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Container>
        <section className="mt-12 mb-24">
          <nav aria-label={isEn ? "Breadcrumb" : "面包屑导航"} className="mb-4 text-sm text-neutral-500 dark:text-neutral-400">
            <Link href={`/${lang}`} className="hover:underline">
              ← {isEn ? "Home" : "首页"}
            </Link>
          </nav>
          <h1 className="mb-3 text-4xl font-bold tracking-tighter leading-tight md:text-6xl">
            {title}
          </h1>
          <p className="mb-10 max-w-2xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400 md:text-lg">
            {description}
          </p>

          {collection === "experience" && (
            <ExperienceGrid
              experiences={items}
              lang={lang}
              isEn={isEn}
              icon={
                <RiBriefcaseLine
                  className="h-4 w-4"
                  style={{ position: "relative", top: "1px" }}
                />
              }
            />
          )}

          {collection === "project" && (
            <div className="homepage-media-breakout homepage-project-grid grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((post, index) => (
                <ProjectCard
                  key={post.slug}
                  post={post}
                  lang={lang}
                  priority={index < 3}
                  headingAs="h2"
                />
              ))}
            </div>
          )}

          {collection === "writing" && (
            <div
              className="grid grid-cols-1 gap-x-2 sm:grid-cols-[1fr_auto_auto]"
            >
              {items.map((post) => (
                <Link
                  key={post.slug}
                  href={`/${lang}/writing/${post.slug}`}
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-y-1.5 sm:col-span-3 sm:grid-cols-subgrid sm:gap-y-0 border-b border-neutral-100 py-2.5 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900"
                >
                  <div className="mr-3 min-w-0">
                    <h2 className="text-base font-semibold group-hover:underline">
                      {post.title}
                    </h2>
                  </div>
                  <div className="flex items-baseline sm:justify-end">
                    {post.type && (
                      <span className="inline-block rounded-lg bg-neutral-200 px-2 py-0.5 text-sm font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                        {post.type}
                      </span>
                    )}
                  </div>
                  <span className="whitespace-nowrap text-right text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
                    <DateFormatter dateString={post.date} lang={lang} />
                  </span>
                </Link>
              ))}
            </div>
          )}

          {collection === "visual" && (
            <div className="homepage-media-breakout homepage-creation-grid grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((post, index) => (
                <Link
                  key={post.slug}
                  href={`/${lang}/visual/${post.slug}`}
                  className="group block"
                >
                  {(post.coverImage || post.firstImage) && (
                    <CoverImage
                      src={post.coverImage || post.firstImage || ""}
                      alt={post.title}
                      priority={index < 4}
                      sizes="(min-width: 1280px) 310px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    />
                  )}
                  <div className="homepage-media-caption">
                    <h2 className="mt-2 text-base font-semibold group-hover:underline">
                      {post.title}
                    </h2>
                    {post.skill && post.skill.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {post.skill.map((tag) => (
                          <span
                            key={tag}
                            className="inline-block rounded-md bg-neutral-200 px-1.5 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </Container>
    </main>
  );
}
