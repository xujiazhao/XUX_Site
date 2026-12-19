"use client";

import Link from "next/link";
import type { PostSummary } from "@/lib/api";
import DateFormatter from "@/app/_components/date-formatter";
import { ExpandableToggleButton } from "./expandable-toggle-button";
import { useExpandableGrid } from "./use-expandable-grid";

type Props = {
  writings: PostSummary[];
  extraWritings?: PostSummary[];
  sectionKeySuffix?: string;
  lang: string;
  isEn: boolean;
};

export function WritingSection({
  writings,
  extraWritings,
  sectionKeySuffix,
  lang,
  isEn,
}: Props) {
  const {
    containerRef: gridRef,
    contentVisible,
    expanded,
    isAnimating,
    toggle,
  } = useExpandableGrid<HTMLDivElement>({
    homePathname: `/${lang}`,
    sectionKey: sectionKeySuffix ? `writing-${sectionKeySuffix}` : "writing",
  });

  const visible = extraWritings ? writings : writings.slice(0, 6);
  const extra = extraWritings ?? writings.slice(6);

  const renderItem = (post: PostSummary, isExtra = false) => (
    <Link
      key={post.slug}
      href={`/${lang}/writing/${post.slug}`}
      data-collapse-base={isExtra ? undefined : ""}
      style={isExtra && !expanded ? { display: "none" } : undefined}
      inert={isExtra && !contentVisible}
      className={`group grid grid-cols-[1fr_auto] items-baseline gap-y-1.5 sm:col-span-3 sm:grid-cols-subgrid sm:gap-y-0 border-b border-neutral-100 py-3 sm:py-2 transition-[color,background-color,opacity,transform] duration-300 hover:bg-neutral-100 motion-reduce:transition-none dark:border-neutral-800 dark:hover:bg-neutral-900 ${
        isExtra
          ? contentVisible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
          : ""
      }`}
    >
      <div className="col-span-2 min-w-0 sm:col-span-1 sm:mr-3">
        <h3 className="text-base font-semibold group-hover:underline">
          {post.title}
        </h3>
      </div>
      <div className="flex items-baseline sm:justify-end">
        {post.type && (
          <span className="inline-block rounded-lg bg-neutral-200 px-2 py-0.5 text-sm font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{post.type}</span>
        )}
      </div>
      <span className="whitespace-nowrap text-right text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
        <DateFormatter dateString={post.date} lang={lang} />
      </span>
    </Link>
  );

  return (
    <section className="mb-12 md:mb-20">
      <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
        {isEn ? "Writing" : "写作"}
      </h2>
      <div
        ref={gridRef}
        className="grid grid-cols-1 gap-x-2 sm:grid-cols-[1fr_auto_auto]"
      >
        {visible.map((post) => renderItem(post))}
        {extra.map((post) => renderItem(post, true))}
      </div>
      {extra.length > 0 && (
        <>
          <div className="flex justify-center mt-6">
            <ExpandableToggleButton
              onClick={toggle}
              disabled={isAnimating}
              expanded={expanded}
              label={expanded
                ? (isEn ? "Show less" : "收起")
                : (isEn ? `View ${extra.length} more` : `查看更多 ${extra.length} 篇`)}
            />
          </div>
        </>
      )}
    </section>
  );
}
