import Container from "@/app/_components/container";
import { getAllItemSummaries } from "@/lib/api";
import { getLifePhotos } from "@/lib/life-gallery";
import { PersonalizedHome } from "@/app/_components/personalized-home";
import { ChatWidget } from "@/app/_components/chat-widget";

export default async function HomeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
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
  const lifePhotos = await getLifePhotos();

  return (
    <main data-page-language={lang} className="overflow-x-clip">
      {children}
      <Container>
        <PersonalizedHome
          lang={lang}
          experiences={experiences}
          projects={projects}
          writings={writings}
          lifePhotos={lifePhotos}
        />
      </Container>
      <ChatWidget lang={lang} />
    </main>
  );
}
