import { Breadcrumbs } from "@/app/_components/breadcrumbs";
import { breadcrumbSchema, getBreadcrumbs } from "@/lib/breadcrumbs";
import { getAllResumes } from "@resume/lib/resume-api";
import markdownToHtml from "@/lib/markdownToHtml";
import { ResumeViewer } from "@resume/components/resume-viewer";
import { SITE_URL } from "@/lib/constants";
import type { Metadata } from "next";
import { getPageAlternates, getPageSocialMetadata } from "@/lib/seo";
import "@resume/resume.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isEn = lang === "en";

  const title = isEn ? "Resume" : "简历";
  const description = isEn
    ? "Jiazhao Xu’s product design and management experience. Open to part-time, advisory, and startup collaborations in AI product design and prototyping."
    : "许嘉昭的产品设计与产品管理经历。目前以兼职、顾问及创业项目合作为主，欢迎围绕 AI 产品设计与原型开发展开交流。";

  return {
    title,
    description,
    alternates: getPageAlternates(lang, "/resume"),
    ...getPageSocialMetadata({ lang, path: "/resume", title, description }),
  };
}

async function getProcessedResumes(lang: string) {
  const resumes = getAllResumes(lang);
  return Promise.all(
    resumes.map(async ({ content, ...meta }) => ({
      ...meta,
      htmlContent: await markdownToHtml(content, { mediaSkeleton: false }),
    }))
  );
}

export default async function ResumePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isEn = lang === "en";
  const currentResumes = await getProcessedResumes(lang);
  const pageUrl = `${SITE_URL}/${lang}/resume`;

  const breadcrumbs = getBreadcrumbs(lang, "resume");
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${pageUrl}#profile`,
      url: pageUrl,
      name: isEn ? "Jiazhao Xu — Resume" : "许嘉昭 — 简历",
      inLanguage: isEn ? "en" : "zh-CN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: "Jiazhao Xu",
        alternateName: "许嘉昭",
        url: `${SITE_URL}/${lang}`,
      },
    },
    breadcrumbSchema(breadcrumbs),
  ];

  return (
    <main className="resume-page" data-page-language={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <div className="shrink-0 bg-white dark:bg-neutral-950 print:hidden">
        <div className="mx-auto max-w-[1200px] px-5 pt-2">
          <Breadcrumbs lang={lang} items={breadcrumbs} />
        </div>
      </div>
      <ResumeViewer
        variants={currentResumes}
        lang={lang}
      />
    </main>
  );
}
