import type { Ref } from "react";
import Link from "next/link";
import type { PostSummary } from "@/lib/api";
import DateFormatter from "./date-formatter";
import { WritingTag } from "./writing-tag";

type Props = {
  lang: string;
  posts: PostSummary[];
  headingAs?: "h2" | "h3";
  expansion?: {
    containerRef: Ref<HTMLDivElement>;
    extra: PostSummary[];
    expanded: boolean;
    contentVisible: boolean;
  };
};

export function WritingList({ lang, posts, headingAs: Heading = "h3", expansion }: Props) {
  const rows = expansion ? posts.concat(expansion.extra) : posts;

  return (
    <div
      ref={expansion?.containerRef}
      className="writing-list grid grid-cols-1 gap-x-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
    >
      {rows.map((post, index) => {
        const isExtra = index >= posts.length;
        const hidden = isExtra && !expansion?.contentVisible;

        return (
          <Link
            key={post.slug}
            href={`/${lang}/writing/${post.slug}`}
            data-collapse-base={isExtra ? undefined : ""}
            style={isExtra && !expansion?.expanded ? { display: "none" } : undefined}
            inert={hidden}
            className={`group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-y-1.5 border-b border-neutral-100 py-3 transition-[background-color,opacity,transform] duration-300 hover:bg-neutral-100 motion-reduce:transition-none dark:border-neutral-800 dark:hover:bg-neutral-900 sm:col-span-3 sm:grid-cols-subgrid sm:gap-y-0 sm:py-2 ${hidden ? "pointer-events-none -translate-y-2 opacity-0" : ""}`}
          >
            <Heading className="col-span-2 min-w-0 text-pretty text-base font-semibold [overflow-wrap:anywhere] group-hover:underline group-focus-visible:underline sm:col-span-1 sm:mr-3">
              {post.title}
            </Heading>
            <div className="flex items-baseline sm:justify-end">
              {post.type && <WritingTag type={post.type} />}
            </div>
            <span className="whitespace-nowrap text-right text-sm text-neutral-600 dark:text-neutral-400 sm:text-base">
              <DateFormatter dateString={post.date} lang={lang} />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
