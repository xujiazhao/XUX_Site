"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { RiCameraLine, RiCloseLine } from "react-icons/ri";
import { LIFE_PHOTOS, type LifePhoto } from "@/lib/life-gallery";
import { CoverImage } from "./cover-image";

type Props = {
  lang: string;
};

type FilterTab = "all" | "pet" | "photography";

export function LifeGallerySection({ lang }: Props) {
  const isEn = lang === "en";
  const [filter, setFilter] = useState<FilterTab>("all");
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

  const petPhotos = LIFE_PHOTOS.filter((item) => item.category === "pet");
  const visiblePhotos =
    filter === "all"
      ? LIFE_PHOTOS
      : LIFE_PHOTOS.filter((item) => item.category === filter);

  const tabs: { id: FilterTab; label: string }[] = [
    { id: "all", label: isEn ? "All" : "全部" },
    { id: "pet", label: isEn ? "Pets" : "宠物日常" },
    { id: "photography", label: isEn ? "Photography" : "摄影作品" },
  ];

  return (
    <section className="mb-28">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
          {isEn ? "Pets & Photography" : "宠物与摄影"}
        </h2>

        <div className="inline-flex items-center gap-2 text-sm">
          {tabs.map((tab) => {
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

      {visiblePhotos.length > 0 ? (
        <div className="homepage-media-breakout homepage-project-grid grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePhotos.map((photo, index) => {
            const title = isEn ? photo.title.en : photo.title.zh;
            const location = photo.location
              ? isEn
                ? photo.location.en
                : photo.location.zh
              : null;

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActivePhoto(photo)}
                className="group block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933] rounded-[24px] sm:rounded-[48px]"
              >
                <CoverImage
                  src={photo.src}
                  alt={title}
                  priority={index < 3}
                  sizes="(min-width: 1280px) 416px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
                <div className="homepage-media-caption mt-2 flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold leading-snug group-hover:underline">
                    {title}
                  </h3>
                  {location && (
                    <span className="shrink-0 text-sm text-neutral-500 dark:text-neutral-400">
                      {location}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="liquid-glass-panel rounded-3xl px-8 py-12 text-center">
          <RiCameraLine
            aria-hidden="true"
            className="mx-auto mb-3 h-7 w-7 text-neutral-400 dark:text-neutral-500"
          />
          <p className="text-base font-medium text-neutral-800 dark:text-neutral-200">
            {isEn ? "Pet album coming soon" : "宠物相册整理中"}
          </p>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            {isEn
              ? "Add `.webp` photos into `public/assets/images/life/` and register them in `src/lib/life-gallery.ts`."
              : "将宠物照片（.webp）放入 public/assets/images/life/ 并在 src/lib/life-gallery.ts 中登记即可展示。"}
          </p>
        </div>
      )}

      {filter === "all" && petPhotos.length === 0 && (
        <p className="mt-6 text-sm text-neutral-500 dark:text-neutral-400">
          {isEn
            ? "More pet photos are on the way—stay tuned."
            : "更多宠物日常照片正在挑片整理中，敬请期待。"}
        </p>
      )}

      {/* Lightbox modal */}
      {activePhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? activePhoto.title.en : activePhoto.title.zh}
            onClick={closeLightbox}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-lightbox-in"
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
                alt={isEn ? activePhoto.title.en : activePhoto.title.zh}
                className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl animate-lightbox-img"
              />
              <p className="mt-3 text-center text-sm text-white/80">
                {isEn ? activePhoto.title.en : activePhoto.title.zh}
                {activePhoto.location
                  ? ` · ${isEn ? activePhoto.location.en : activePhoto.location.zh}`
                  : ""}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
