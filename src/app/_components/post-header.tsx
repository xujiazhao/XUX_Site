import { PostTitle } from "@/app/_components/post-title";
import type { ReactNode } from "react";

type Props = {
  title: ReactNode;
  byline?: ReactNode;
  favicon?: string;
  skill?: string[];
  area?: string[];
  type?: string;
  dateRange?: string;
  location?: string;
};

export function PostHeader({ title, byline, favicon, skill, area, type, dateRange, location }: Props) {
  return (
    <header className={byline ? "mb-8 mt-8 border-b border-neutral-200 pb-6 dark:border-neutral-800 md:mt-14" : "mt-8"}>
      <PostTitle favicon={favicon}>{title}</PostTitle>
      {byline}
      {(skill && skill.length > 0) || (area && area.length > 0) || type || dateRange || location ? (
        <div className={`flex flex-col gap-1.5 ${byline ? "mt-3" : "mt-8"}`}>
          {(type || dateRange || location || (skill && skill.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {type && (
                <span className="text-base text-neutral-600 dark:text-neutral-400">
                  {type}
                </span>
              )}
              {skill && skill.map((tag) => (
                <span
                  key={tag}
                  className="inline-block rounded-lg bg-neutral-200 px-2 py-0.5 text-sm font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                >
                  {tag}
                </span>
              ))}
              {(dateRange || location) && (
                <span className="text-base text-neutral-600 dark:text-neutral-400">
                  {[dateRange, location].filter(Boolean).join(", ")}
                </span>
              )}
            </div>
          )}
          {area && area.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {area.map((tag) => {
                const isHighlighted = tag.startsWith("*");
                const label = isHighlighted ? tag.slice(1) : tag;
                return (
                  <span
                    key={tag}
                    className={`inline-block text-sm font-medium px-2 py-0.5 rounded-lg ${
                      isHighlighted
                        ? "bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900"
                        : "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                    }`}
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </header>
  );
}
