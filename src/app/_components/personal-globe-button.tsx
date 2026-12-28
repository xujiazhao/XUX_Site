"use client";

import { GLASS_ICON_BUTTON } from "./control-styles";
import Link from "next/link";
import { RiGlobeLine } from "react-icons/ri";

type Props = {
  lang: string;
};

export function PersonalGlobeButton({ lang }: Props) {
  const isEn = lang === "en";
  const label = isEn ? "Explore my world" : "探索我的世界";

  return (
    <Link
      href={`/${lang}/atlas`}
      scroll={false}
      className={GLASS_ICON_BUTTON}
      aria-label={label}
      title={label}
    >
      <RiGlobeLine aria-hidden="true" />
    </Link>
  );
}
