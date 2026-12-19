import Link from "next/link";
import { RiArrowRightSLine } from "react-icons/ri";
import type { Breadcrumb } from "@/lib/breadcrumbs";

type Props = {
  lang: string;
  items: Breadcrumb[];
};

export function Breadcrumbs({ lang, items }: Props) {
  return (
    <nav
      aria-label={lang === "en" ? "Breadcrumb" : "面包屑导航"}
      className="min-w-0 text-sm text-neutral-500 dark:text-neutral-400 print:hidden"
    >
      <ol className="flex items-center gap-1 sm:gap-1.5">
        {items.map(({ label, href }, index) => {
          const current = index === items.length - 1;
          return (
            <li
              key={href}
              className={`flex items-center gap-1 sm:gap-1.5 ${current ? "min-w-0" : "shrink-0"}`}
            >
              {index > 0 && (
                <RiArrowRightSLine aria-hidden="true" className="h-4 w-4 shrink-0 opacity-60" />
              )}
              {current ? (
                <span aria-current="page" title={label} className="truncate text-neutral-700 dark:text-neutral-300">
                  {label}
                </span>
              ) : (
                <Link
                  href={href}
                  data-breadcrumb-home={index === 0 ? "" : undefined}
                  className="inline-flex min-h-9 items-center underline-offset-4 hover:underline focus-visible:underline"
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
