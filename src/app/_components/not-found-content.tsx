import { GLASS_ACTION_BUTTON } from "./control-styles";
import type { Language } from "@/lib/i18n";
import Link from "next/link";

export function NotFoundContent({
  lang,
  hasFooter = false,
}: {
  lang: Language;
  hasFooter?: boolean;
}) {
  const isEn = lang === "en";

  return (
    <main data-page-language={lang}>
      <div
        className={`mx-auto flex max-w-[1024px] items-center justify-center px-5 py-16 ${
          hasFooter
            ? "min-h-[calc(100vh-7rem)]"
            : "min-h-[calc(100vh-3.5rem)]"
        }`}
      >
        <section className="max-w-xl text-center" aria-labelledby="not-found-title">
          <p className="mb-4 text-7xl font-semibold tracking-tight text-neutral-200 dark:text-neutral-800 md:text-8xl">
            404
          </p>
          <h1 id="not-found-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
            {isEn ? "Page not found" : "页面未找到"}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-neutral-500 dark:text-neutral-400 md:text-lg">
            {isEn
              ? "The page you requested does not exist or may have moved."
              : "你访问的页面不存在，或已被移动到其他位置。"}
          </p>
          <Link
            href={`/${lang}`}
            className={`${GLASS_ACTION_BUTTON} mt-8`}
          >
            {isEn ? "Go to homepage" : "前往首页"}
          </Link>
        </section>
      </div>
    </main>
  );
}
