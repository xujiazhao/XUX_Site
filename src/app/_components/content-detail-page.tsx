import Link from "next/link";
import { CMS_NAME, HOME_OG_IMAGE_URL, SITE_URL } from "@/lib/constants";
import Container from "@/app/_components/container";
import { PostBody } from "@/app/_components/post-body";
import { PostHeader } from "@/app/_components/post-header";
import type { ContentCollection } from "@/lib/api";
import { getItemBySlug } from "@/lib/api";
import markdownToHtml from "@/lib/markdownToHtml";
import { notFound } from "next/navigation";

type Props = {
  collection: ContentCollection;
  lang: string;
  slug: string;
};

const COLLECTION_NAMES: Record<ContentCollection, { en: string; zh: string }> = {
  project: { en: "Projects", zh: "项目" },
  experience: { en: "Experience", zh: "经历" },
  writing: { en: "Writing", zh: "写作" },
  creation: { en: "Creations", zh: "创作" },
};

export async function ContentDetailPage({ collection, lang, slug }: Props) {
  const post = getItemBySlug(collection, slug, lang);
  if (!post) notFound();

  const content = await markdownToHtml(post.content);
  const isEn = lang === "en";
  const isExperience = collection === "experience";
  const isWriting = collection === "writing";
  const isCreation = collection === "creation";

  const pageUrl = `${SITE_URL}/${lang}/${collection}/${post.slug}`;
  const imageUrl = new URL(post.ogImage.url || HOME_OG_IMAGE_URL, SITE_URL).href;
  const description = post.intro || post.excerpt || undefined;
  const authorNode = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: CMS_NAME,
    alternateName: "许嘉昭",
    url: `${SITE_URL}/${lang}`,
  };

  const primaryEntity = isWriting
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        url: pageUrl,
        headline: post.title,
        description,
        inLanguage: isEn ? "en" : "zh-CN",
        datePublished: post.date,
        dateModified: post.date,
        image: imageUrl,
        mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
        author: authorNode,
        publisher: authorNode,
      }
    : {
        "@context": "https://schema.org",
        "@type": isExperience ? "WebPage" : "CreativeWork",
        "@id": `${pageUrl}#item`,
        url: pageUrl,
        name: post.title,
        description,
        inLanguage: isEn ? "en" : "zh-CN",
        datePublished: post.date,
        image: imageUrl,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        author: authorNode,
        ...(post.skill && post.skill.length > 0 ? { keywords: post.skill.join(", ") } : {}),
      };

  const breadcrumbSchema = {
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
        name: isEn ? COLLECTION_NAMES[collection].en : COLLECTION_NAMES[collection].zh,
        item: `${SITE_URL}/${lang}/${collection}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: pageUrl,
      },
    ],
  };

  const structuredData = [primaryEntity, breadcrumbSchema];

  return (
    <main data-page-language={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Container>
        <article className="mx-auto mb-12 max-w-[1024px]">
          <PostHeader
            title={post.title}
            date={post.date}
            favicon={post.favicon}
            skill={isCreation ? post.skill : undefined}
            type={isExperience ? post.type : isWriting ? post.type : undefined}
            typeBadge={!isExperience}
            area={isExperience ? post.area : undefined}
            dateRange={isExperience ? post.dateRange : undefined}
            location={isExperience ? post.location : undefined}
            showDate={isWriting}
            lang={lang}
          />
          {isWriting && (
            <p className="mb-8 text-sm text-neutral-500 dark:text-neutral-400">
              {isEn ? "By " : "作者："}
              <Link href={`/${lang}`} className="underline">
                {isEn ? CMS_NAME : "许嘉昭"}
              </Link>
            </p>
          )}
          <PostBody content={content} />
          <nav
            aria-label={isEn ? "Collection navigation" : "栏目导航"}
            className="mt-14 border-t border-neutral-200/70 pt-6 text-sm text-neutral-500 dark:border-neutral-800/80 dark:text-neutral-400"
          >
            <Link
              href={`/${lang}/${collection}`}
              className="inline-flex items-center gap-1 transition-colors hover:text-neutral-900 hover:underline dark:hover:text-neutral-100"
            >
              ← {isEn ? `All ${COLLECTION_NAMES[collection].en}` : `查看全部${COLLECTION_NAMES[collection].zh}`}
            </Link>
          </nav>
        </article>
      </Container>
    </main>
  );
}
