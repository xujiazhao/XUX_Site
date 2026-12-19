import {
  CollectionIndexPage,
  getCollectionIndexMetadata,
} from "@/app/_components/collection-index-page";
import type { Metadata } from "next";

type Params = {
  params: Promise<{
    lang: string;
  }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang } = await params;
  return getCollectionIndexMetadata("visual", lang);
}

export default async function VisualIndexPage({ params }: Params) {
  const { lang } = await params;
  return <CollectionIndexPage collection="visual" requestedLanguage={lang} />;
}
