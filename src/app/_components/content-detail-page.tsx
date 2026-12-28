import { Suspense } from "react";
import { ARCHIVE_PROJECTS } from "@/lib/collections";
import { ArchiveBreadcrumbs } from "./archive-breadcrumbs";
import { Breadcrumbs } from "@/app/_components/breadcrumbs";
import { breadcrumbSchema, getBreadcrumbs } from "@/lib/breadcrumbs";
import Link from "next/link";
import { CMS_NAME, HOME_OG_IMAGE_URL, SITE_URL } from "@/lib/constants";
import DateFormatter from "@/app/_components/date-formatter";
import Container from "@/app/_components/container";
import { PostBody } from "@/app/_components/post-body";
import { PostHeader } from "@/app/_components/post-header";
import { WritingTag } from "./writing-tag";
import type { ContentCollection } from "@/lib/api";
import { getItemBySlug } from "@/lib/api";
import markdownToHtml from "@/lib/markdownToHtml";
import { notFound } from "next/navigation";
import { isMonthOnly } from "@/lib/writing-date";

type Props = {
  collection: ContentCollection;
  lang: string;
  slug: string;
};

// Keep short Chinese words together when a headline wraps across lines.
function wrapChineseTitle(title: string) {
  const words = new Intl.Segmenter("zh", { granularity: "word" }).segment(title);
  return Array.from(words, ({ segment, index }) =>
    /^\p{Script=Han}{2,5}$/u.test(segment) ? (
      <span key={index} className="whitespace-nowrap">{segment}</span>
    ) : segment,
  );
}

export async function ContentDetailPage({ collection, lang, slug }: Props) {
  const post = getItemBySlug(collection, slug, lang);
  if (!post) notFound();

  const content = await markdownToHtml(post.content);
  const isEn = lang === "en";
  const isExperience = collection === "experience";
  const isWriting = collection === "writing";
  const isVisual = collection === "visual";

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
        datePublished: isMonthOnly(post.date) ? undefined : post.date,
        articleSection: post.type || undefined,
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
        // Experience dates describe a tenure, not the publication of a page.
        datePublished: isExperience ? undefined : post.date,
        image: imageUrl,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        author: authorNode,
        ...(post.skill && post.skill.length > 0 ? { keywords: post.skill.join(", ") } : {}),
      };

  const detail = { label: post.title, href: `/${lang}/${collection}/${post.slug}` };
  const breadcrumbs = getBreadcrumbs(lang, collection, detail);
  const archiveTrail = collection === "project" && ARCHIVE_PROJECTS.has(slug)
    ? getBreadcrumbs(lang, "visual", detail)
    : null;
  const primaryTrail = <Breadcrumbs lang={lang} items={breadcrumbs} />;
  const structuredData = [
    primaryEntity,
    breadcrumbSchema(breadcrumbs),
    ...(archiveTrail ? [breadcrumbSchema(archiveTrail)] : []),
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
        <article className={`mx-auto mt-4 mb-12 md:mt-6 ${isWriting ? "writing-article max-w-[46rem]" : "max-w-[1024px]"}`}>
          {archiveTrail ? (
            <Suspense fallback={primaryTrail}>
              <ArchiveBreadcrumbs
                project={primaryTrail}
                archive={<Breadcrumbs lang={lang} items={archiveTrail} />}
              />
            </Suspense>
          ) : primaryTrail}
          <PostHeader
            title={isWriting && lang === "zh" ? wrapChineseTitle(post.title) : post.title}
            favicon={post.favicon}
            skill={isVisual || post.skill?.length ? post.skill : undefined}
            type={isExperience ? post.type : undefined}
            area={isExperience ? post.area : undefined}
            dateRange={isExperience ? post.dateRange : undefined}
            location={isExperience ? post.location : undefined}
            byline={isWriting && (
              <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-5 text-neutral-600 dark:text-neutral-400 sm:text-sm">
                <Link href={`/${lang}`} rel="author" className="font-medium underline underline-offset-4">
                  {isEn ? CMS_NAME : "许嘉昭"}
                </Link>
                <span aria-hidden="true">·</span>
                <DateFormatter dateString={post.date} lang={lang} />
                {post.type && <WritingTag type={post.type} />}
              </p>
            )}
          />
          <PostBody content={content} />
          <nav
            aria-label={isEn ? "Back to home" : "返回首页"}
            className="mt-14 border-t border-neutral-200/70 pt-6 text-sm text-neutral-500 dark:border-neutral-800/80 dark:text-neutral-400"
          >
            <Link
              href={`/${lang}`}
              className="inline-flex items-center gap-1 transition-colors hover:text-neutral-900 hover:underline dark:hover:text-neutral-100"
            >
              ← {isEn ? "Back to Home" : "返回首页"}
            </Link>
          </nav>
        </article>
      </Container>
    </main>
  );
}
