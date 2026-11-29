import {
  CollectionIndexPage,
  getCollectionIndexMetadata,
} from "@/app/_components/collection-index-page";
import { LANGUAGES } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return getCollectionIndexMetadata("creation", lang);
}

export default async function CreationIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return <CollectionIndexPage collection="creation" requestedLanguage={lang} />;
}
