import Container from "@/app/_components/container";
import { getAllItemSummaries } from "@/lib/api";
import { getLifePhotos } from "@/lib/life-gallery";
import { PersonalizedHome } from "@/app/_components/personalized-home";
import { ChatWidget } from "@/app/_components/chat-widget";
import { LANGUAGES } from "@/lib/i18n";
import { getPageAlternates, getPageSocialMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isEn = lang === "en";
  const title = isEn ? "Photography & Pets" : "摄影与宠物";
  const description = isEn
    ? "Off-duty moments from Jiazhao Xu: travel notes, pets, photography, and foundational sketching & 3D craft."
    : "许嘉昭工作之外的松弛时刻：随记、小动物、摄影作品与手绘建模基本功。";

  return {
    title,
    description,
    alternates: getPageAlternates(lang, "/life"),
    ...getPageSocialMetadata({ lang, path: "/life", title, description }),
  };
}

export default async function LifePage({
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

  return (
    <main data-page-language={lang} className="overflow-x-clip">
      <Container>
        <PersonalizedHome
          lang={lang}
          experiences={experiences}
          projects={projects}
          writings={writings}
          visuals={visuals}
          lifePhotos={lifePhotos}
          initialView="life"
        />
      </Container>
      <ChatWidget lang={lang} />
    </main>
  );
}
