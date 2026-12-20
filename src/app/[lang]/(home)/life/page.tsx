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
  const title = isEn ? "Notes, Cats & Photos" : "随记、猫猫与照片";
  const description = isEn
    ? "Jiazhao Xu’s personal notes, cats, and photos from the road."
    : "许嘉昭的生活随记、猫猫日常和旅途中的照片。";

  return {
    title,
    description,
    alternates: getPageAlternates(lang, "/life"),
    ...getPageSocialMetadata({ lang, path: "/life", title, description }),
  };
}

// The shared layout renders the Life view and keeps the title switcher mounted.
export default function LifePage() {
  return null;
}
