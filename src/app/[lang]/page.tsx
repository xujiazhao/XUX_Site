import Container from "@/app/_components/container";
import { getAllItemSummaries } from "@/lib/api";
import { SelfIntro } from "@/app/_components/self-intro";
import { ExperienceGrid } from "@/app/_components/experience-grid";
import { CreationSection } from "@/app/_components/creation-section";
import { WritingSection } from "@/app/_components/writing-section";
import { ProjectCard } from "@/app/_components/content-cards";
import { HomeViewStateRestorer } from "@/app/_components/home-view-state-restorer";
import { ChatWidget } from "@/app/_components/chat-widget";
import { RiBriefcaseLine } from "react-icons/ri";
import {
  SITE_DESCRIPTION_EN,
  SITE_DESCRIPTION_ZH,
  CMS_NAME,
  SITE_URL,
} from "@/lib/constants";

export default async function Index({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const experiences = getAllItemSummaries("experience", lang)
    .sort((a, b) => (b.sorting || 0) - (a.sorting || 0));
  const projects = getAllItemSummaries("project", lang)
    .sort((a, b) => (b.sorting || 0) - (a.sorting || 0));
  const writings = getAllItemSummaries("writing", lang);
  const creations = getAllItemSummaries("creation", lang);

  const isEn = lang === "en";
  const description = isEn ? SITE_DESCRIPTION_EN : SITE_DESCRIPTION_ZH;
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: CMS_NAME,
      alternateName: ["许嘉昭", "XUX"],
      description,
      inLanguage: ["en", "zh-CN"],
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Jiazhao Xu",
      alternateName: "许嘉昭",
      url: SITE_URL,
      jobTitle: isEn ? "AI Product Designer & Builder" : "AI 产品设计师与开发者",
      worksFor: { "@type": "Organization", name: "ONE2X", url: "https://www.one2x.ai/" },
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "ArtCenter College of Design" },
        { "@type": "CollegeOrUniversity", name: "Tsinghua University" },
        { "@type": "CollegeOrUniversity", name: "INSEAD" },
      ],
      description,
      sameAs: ["https://www.linkedin.com/in/xujiazhao/"],
      knowsAbout: isEn
        ? [
            "AI product design",
            "AI user experience design",
            "product strategy",
            "interaction design",
            "prototyping",
            "front-end development",
          ]
        : ["AI 产品设计", "AI 用户体验设计", "产品策略", "交互设计", "原型开发", "前端开发"],
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/${lang}#profile`,
      url: `${SITE_URL}/${lang}`,
      name: isEn ? "Jiazhao Xu — AI Product Designer & Builder" : "许嘉昭 — AI 产品设计与开发",
      description,
      inLanguage: isEn ? "en" : "zh-CN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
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
      <HomeViewStateRestorer homePathname={`/${lang}`} />
      <Container>
        <SelfIntro lang={lang} />

        {/* Experience Section - Table */}
        <section className="mb-20">
          <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
            {isEn ? "Experience" : "经历"}
          </h2>
          <ExperienceGrid
            experiences={experiences}
            lang={lang}
            isEn={isEn}
            icon={<RiBriefcaseLine className="w-4 h-4" style={{ position: 'relative', top: '1px' }} />}
          />
        </section>

        {/* Project Section - Cards */}
        <section className="mb-32">
          <h2 className="mb-8 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
             {isEn ? "Project" : "项目"}
          </h2>
          <div className="homepage-media-breakout homepage-project-grid grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((post, index) => (
              <ProjectCard
                key={post.slug}
                post={post}
                lang={lang}
                priority={index < 3}
              />
            ))}
          </div>
        </section>

        {/* Writing Section - List */}
        <WritingSection writings={writings} lang={lang} isEn={isEn} />

        {/* Creation Section */}
        <CreationSection creations={creations} lang={lang} isEn={isEn} />
      </Container>
      <ChatWidget lang={lang} />
    </main>
  );
}
