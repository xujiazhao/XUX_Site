"use client";

import type { PostSummary } from "@/lib/api";
import { WritingList } from "./writing-list";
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
    containerRef,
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

  return (
    <section className="mb-12 md:mb-20">
      <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
        {isEn ? "Writing" : "写作"}
      </h2>
      <WritingList
        lang={lang}
        posts={visible}
        expansion={{ containerRef, extra, expanded, contentVisible }}
      />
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
