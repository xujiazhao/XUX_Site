import { HomeViewStateRestorer } from "@/app/_components/home-view-state-restorer";
import {
  SITE_DESCRIPTION_EN,
  SITE_DESCRIPTION_ZH,
  SITE_NAME_EN,
  SITE_NAME_ZH,
  CMS_NAME,
  SITE_URL,
} from "@/lib/constants";

export default async function Index({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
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
      jobTitle: isEn ? "Product Manager, Medeo" : "Medeo 产品经理",
      worksFor: { "@type": "Organization", name: "ONE2X", url: "https://www.one2x.ai/" },
      affiliation: { "@type": "CollegeOrUniversity", name: "Tsinghua University" },
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "ArtCenter College of Design" },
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
      name: isEn ? SITE_NAME_EN : SITE_NAME_ZH,
      description,
      inLanguage: isEn ? "en" : "zh-CN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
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
      <HomeViewStateRestorer homePathname={`/${lang}`} />
    </>
  );
}
