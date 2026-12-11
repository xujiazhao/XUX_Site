import Container from "@/app/_components/container";
import { getAllItemSummaries } from "@/lib/api";
import { PersonalizedHome } from "@/app/_components/personalized-home";
import { LANGUAGES } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export default async function WelcomePage({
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
  const creations = getAllItemSummaries("creation", lang);

  return (
    <main data-page-language={lang} className="overflow-x-clip">
      <Container>
        <PersonalizedHome
          lang={lang}
          experiences={experiences}
          projects={projects}
          writings={writings}
          creations={creations}
          initialForceWelcome
        />
      </Container>
    </main>
  );
}
