import Container from "@/app/_components/container";
import { getAllItemSummaries } from "@/lib/api";
import { getLifePhotos } from "@/lib/life-gallery";
import { PersonalizedHome } from "@/app/_components/personalized-home";
import { HomeViewStateRestorer } from "@/app/_components/home-view-state-restorer";
import { ChatWidget } from "@/app/_components/chat-widget";
import {
  SITE_DESCRIPTION_EN,
  SITE_DESCRIPTION_ZH,
  CMS_NAME,
  SITE_URL,
} from "@/lib/constants";

export default async function Index({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const experiences = getAllItemSummaries("experience", lang).sort(
    (a, b) => (b.sorting || 0) - (a.sorting || 0),
  );
  const projects = getAllItemSummaries("project", lang).sort(
    (a, b) => (b.sorting || 0) - (a.sorting || 0),
  );
  const writings = getAllItemSummaries("writing", lang);
  const visuals = getAllItemSummaries("visual", lang);
  const lifePhotos = getLifePhotos();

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
      jobTitle: isEn ? "Full-stack Builder & Product Designer" : "全栈产品人与设计师",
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
      name: isEn ? "Jiazhao Xu — Full-stack Builder" : "许嘉昭 — 全栈产品人",
      description,
      inLanguage: isEn ? "en" : "zh-CN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
  ];

  return (
    <main data-page-language={lang} className="overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <HomeViewStateRestorer homePathname={`/${lang}`} />
      <Container>
        <PersonalizedHome
          lang={lang}
          experiences={experiences}
          projects={projects}
          writings={writings}
          visuals={visuals}
          lifePhotos={lifePhotos}
        />
      </Container>
      <ChatWidget lang={lang} />
    </main>
  );
}
