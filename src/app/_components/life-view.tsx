"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { RiCameraLine, RiCloseLine } from "react-icons/ri";
import type { PostSummary } from "@/lib/api";
import type { LifePhoto } from "@/lib/life-gallery";
import DateFormatter from "./date-formatter";

type Props = {
  lang: string;
  notes: PostSummary[];
  photos: LifePhoto[];
  visuals: PostSummary[];
};

type MasonryFilter = "all" | "photography" | "craft";

type MasonryItem =
  | {
      kind: "photo";
      id: string;
      src: string;
      title: string;
      subtitle?: string;
      photo: LifePhoto;
    }
  | {
      kind: "visual";
      id: string;
      src: string;
      title: string;
      tags: string[];
      href: string;
    };

export function LifeView({ lang, notes, photos, visuals }: Props) {
  const isEn = lang === "en";
  const [filter, setFilter] = useState<MasonryFilter>("all");
  const [activePhoto, setActivePhoto] = useState<LifePhoto | null>(null);

  const closeLightbox = useCallback(() => setActivePhoto(null), []);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhoto, closeLightbox]);

  const petPhotos = photos.filter((p) => p.category === "pet");
  const photographyPhotos = photos.filter((p) => p.category === "photography");

  const masonryItems: MasonryItem[] = [];
  if (filter === "all" || filter === "photography") {
    for (const photo of photographyPhotos) {
      masonryItems.push({
        kind: "photo",
        id: `photo-${photo.id}`,
        src: photo.src,
        title: isEn ? photo.titleEn : photo.titleZh,
        subtitle: isEn ? photo.locationEn : photo.locationZh,
        photo,
      });
    }
  }
  if (filter === "all" || filter === "craft") {
    for (const item of visuals) {
      const src = item.coverImage || item.firstImage;
      if (!src) continue;
      masonryItems.push({
        kind: "visual",
        id: `visual-${item.slug}`,
        src,
        title: item.title,
        tags: (item.skill || []).filter((t) => t !== "Archive"),
        href: `/${lang}/visual/${item.slug}`,
      });
    }
  }

  const filterTabs: { id: MasonryFilter; label: string }[] = [
    { id: "all", label: isEn ? "All" : "全部" },
    { id: "photography", label: isEn ? "Photography" : "摄影" },
    { id: "craft", label: isEn ? "Sketch & 3D Craft" : "手绘与建模" },
  ];

  return (
    <div className="mb-20">
      {/* 1. Top: Life Notes (随记) */}
      {notes.length > 0 && (
        <section className="mb-20">
          <h2 className="mb-6 text-3xl md:text-4xl font-bold tracking-tighter leading-tight">
            {isEn ? "Notes & Travels" : "随记与旅途"}
          </h2>
          <div
            className="grid"
            style={{ gridTemplateColumns: "1fr auto auto", columnGap: "0.5rem" }}
          >
            {notes.map((post) => (
              <Link
                key={post.slug}
                href={`/${lang}/writing/${post.slug}`}
                className="group col-span-3 grid grid-cols-subgrid items-baseline border-b border-neutral-100 py-2.5 transition-[color,background-color] duration-200 hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900"
              >
                <div className="min-w-0 mr-3">
                  <h3 className="text-base font-semibold group-hover:underline">
                    {post.title}
                  </h3>
                </div>
                <div className="flex items-baseline justify-end">
                  {post.type && (
                    <span className="inline-block rounded-lg bg-neutral-200 px-2 py-0.5 text-sm font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                      {post.type}
                    </span>
                  )}
                </div>
                <span className="whitespace-nowrap text-right text-base text-neutral-600 dark:text-neutral-400">
                  <DateFormatter dateString={post.date} lang={lang} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. Pets Corner (小动物专区) */}
      <section className="mb-20">
        <h2 className="mb-6 text-3xl md:text-4xl font-bold tracking-tighter leading-tight">
          {isEn ? "Pets" : "小动物"}
        </h2>
        {petPhotos.length > 0 ? (
          <div className="homepage-media-breakout grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {petPhotos.map((photo) => {
              const title = isEn ? photo.titleEn : photo.titleZh;
              const loc = isEn ? photo.locationEn : photo.locationZh;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhoto(photo)}
                  className="group block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933] rounded-[24px]"
                >
                  <div className="liquid-glass-media overflow-hidden rounded-[24px]">
                    <img
                      src={photo.src}
                      alt={title}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2 px-1">
                    <span className="text-sm font-semibold group-hover:underline">
                      {title}
                    </span>
                    {loc && (
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        {loc}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="liquid-glass-panel rounded-3xl px-7 py-10 text-center">
            <RiCameraLine
              aria-hidden="true"
              className="mx-auto mb-2.5 h-6 w-6 text-neutral-400 dark:text-neutral-500"
            />
            <p className="text-base font-medium text-neutral-800 dark:text-neutral-200">
              {isEn ? "Pet album coming soon" : "宠物相册整理中"}
            </p>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {isEn
                ? "Upload pet photos in Pages CMS (Pets & Photography Gallery) or content/life-gallery.md."
                : "在 Pages CMS 的 Pets & Photography Gallery 或 content/life-gallery.md 中添加 category: pet 即可自动展示。"}
            </p>
          </div>
        )}
      </section>

      {/* 3. Bottom: Masonry Visual Stream (摄影 Taste + 手绘/建模/渲染基本功) */}
      <section>
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tighter leading-tight">
            {isEn ? "Photography & Visual Craft" : "摄影与视觉基本功"}
          </h2>

          <div className="inline-flex flex-wrap items-center gap-2 text-sm">
            {filterTabs.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`liquid-glass-control cursor-pointer rounded-xl px-3.5 py-1.5 transition-colors ${
                    isActive
                      ? "text-[#EE9933] font-medium"
                      : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* True natural-aspect-ratio Masonry layout */}
        <div className="homepage-media-breakout columns-1 gap-5 sm:columns-2 lg:columns-3">
          {masonryItems.map((item) =>
            item.kind === "photo" ? (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePhoto(item.photo)}
                className="group mb-5 block w-full break-inside-avoid cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933] rounded-[24px]"
              >
                <div className="liquid-glass-media overflow-hidden rounded-[24px]">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2 px-1">
                  <h3 className="text-sm font-semibold leading-snug group-hover:underline">
                    {item.title}
                  </h3>
                  {item.subtitle && (
                    <span className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                      {item.subtitle}
                    </span>
                  )}
                </div>
              </button>
            ) : (
              <Link
                key={item.id}
                href={item.href}
                className="group mb-5 block w-full break-inside-avoid rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933]"
              >
                <div className="liquid-glass-media overflow-hidden rounded-[24px]">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-2 px-1">
                  <h3 className="text-sm font-semibold leading-snug group-hover:underline">
                    {item.title}
                  </h3>
                  {item.tags.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-block rounded-md bg-neutral-200 px-1.5 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ),
          )}
        </div>
      </section>

      {/* Fullscreen Lightbox for Photography & Pet shots */}
      {activePhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? activePhoto.titleEn : activePhoto.titleZh}
            onClick={closeLightbox}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-lightbox-in"
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label={isEn ? "Close" : "关闭"}
              className="fixed right-5 top-5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <RiCloseLine className="h-5 w-5" aria-hidden="true" />
            </button>
            <div
              className="max-h-[88vh] max-w-5xl"
              onClick={(event) => event.stopPropagation()}
            >
              <img
                src={activePhoto.src}
                alt={isEn ? activePhoto.titleEn : activePhoto.titleZh}
                className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl animate-lightbox-img"
              />
              <p className="mt-3 text-center text-sm text-white/80">
                {isEn ? activePhoto.titleEn : activePhoto.titleZh}
                {(isEn ? activePhoto.locationEn : activePhoto.locationZh)
                  ? ` · ${isEn ? activePhoto.locationEn : activePhoto.locationZh}`
                  : ""}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
