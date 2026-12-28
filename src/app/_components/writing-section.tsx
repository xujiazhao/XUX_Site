"use client";

import type { PostSummary } from "@/lib/api";
import { WritingList } from "./writing-list";
import { ExpandableToggleButton } from "./expandable-toggle-button";
import { useExpandableGrid } from "./use-expandable-grid";

type Props = {
  writings: PostSummary[];
  extraWritings?: PostSummary[];
  sectionKeySuffix?: string;
  variant?: "writing" | "notes";
  lang: string;
  isEn: boolean;
};

export function WritingSection({
  writings,
  extraWritings,
  sectionKeySuffix,
  variant = "writing",
  lang,
  isEn,
}: Props) {
  const isNotes = variant === "notes";
  const limit = isNotes ? 5 : 6;
  const {
    containerRef,
    contentVisible,
    expanded,
    isAnimating,
    toggle,
  } = useExpandableGrid<HTMLDivElement>({
    homePathname: isNotes ? `/${lang}/life` : `/${lang}`,
    sectionKey: sectionKeySuffix ? `${variant}-${sectionKeySuffix}` : variant,
  });

  const visible = extraWritings ? writings : writings.slice(0, limit);
  const extra = extraWritings ?? writings.slice(limit);
  const title = isNotes ? (isEn ? "Notes" : "随记") : (isEn ? "Writing" : "写作");

  return (
    <section id={variant} className="mb-12 scroll-mt-20 md:mb-20">
      <h2 className={`mb-6 font-bold tracking-tighter leading-tight ${isNotes ? "text-3xl md:text-4xl" : "text-4xl md:text-5xl"}`}>
        {title}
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
