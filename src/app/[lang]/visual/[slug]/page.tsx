import { ContentDetailPage } from "@/app/_components/content-detail-page";
import { getContentMetadata, getContentStaticParams } from "@/lib/content-page";
import type { Metadata } from "next";

type Params = {
  params: Promise<{
    lang: string;
    slug: string;
  }>;
};

export default async function VisualDetailPage({ params }: Params) {
  const { lang, slug } = await params;
  return <ContentDetailPage collection="visual" lang={lang} slug={slug} />;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, slug } = await params;
  return getContentMetadata("visual", slug, lang);
}

export async function generateStaticParams() {
  return getContentStaticParams("visual");
}
