"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CloseButton } from "./close-button";
import type { PostSummary } from "@/lib/api";
import type { LifePhoto } from "@/lib/life-gallery";
import { WritingList } from "./writing-list";

type Props = {
  lang: string;
  notes: PostSummary[];
  photos: LifePhoto[];
};

const SECTION_TITLE = "mb-6 text-3xl md:text-4xl font-bold tracking-tighter leading-tight";

function PhotoTile({ photo, isEn, onOpen }: {
  photo: LifePhoto;
  isEn: boolean;
  onOpen: (photo: LifePhoto) => void;
}) {
  const title = isEn ? photo.titleEn : photo.titleZh;
  const location = isEn ? photo.locationEn : photo.locationZh;
  const isCat = photo.category === "pet";
  const { dimensions, src } = photo;
  const ratio = dimensions ? dimensions.width / dimensions.height : 1;
  const wide = isCat && ratio > 1;

  return (
    <button
      type="button"
      onClick={() => onOpen(photo)}
      style={isCat ? { flexGrow: ratio } : undefined}
      className={`group block w-full min-w-0 cursor-pointer rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933] sm:rounded-[24px] ${
        isCat ? "lg:basis-0 lg:min-w-[140px]" : "mb-5 break-inside-avoid sm:mb-6"
      } ${wide ? "col-span-2" : ""}`}
    >
      <span className="liquid-glass-media block rounded-2xl sm:rounded-[24px]">
        <img
          src={photo.preview || src}
          alt={title}
          width={dimensions?.width}
          height={dimensions?.height}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.02]"
        />
      </span>
      <span className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 px-1 text-sm">
        <span className="font-semibold leading-snug group-hover:underline">{title}</span>
        {location && (
          <span className="text-xs text-neutral-500 dark:text-neutral-400">{location}</span>
        )}
      </span>
    </button>
  );
}

export function LifeView({ lang, notes, photos }: Props) {
  const isEn = lang === "en";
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

  const renderPhoto = (photo: LifePhoto) => (
    <PhotoTile key={photo.id} photo={photo} isEn={isEn} onOpen={setActivePhoto} />
  );

  return (
    <div className="mb-12 space-y-12 md:mb-20 md:space-y-20">
      {notes.length > 0 && (
        <section>
          <h2 className={SECTION_TITLE}>{isEn ? "Notes" : "随记"}</h2>
          <WritingList lang={lang} posts={notes} />
        </section>
      )}

      {petPhotos.length > 0 && (
        <section>
          <h2 className={SECTION_TITLE}>{isEn ? "Cats" : "猫猫"}</h2>
          <div className="homepage-media-breakout grid grid-cols-2 items-start gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-4 lg:flex lg:flex-wrap">
            {petPhotos.map(renderPhoto)}
          </div>
        </section>
      )}

      {photographyPhotos.length > 0 && (
        <section>
          <h2 className={SECTION_TITLE}>{isEn ? "Photos" : "照片"}</h2>
          <div className="homepage-media-breakout columns-2 gap-3 sm:gap-5 lg:columns-3">
            {photographyPhotos.map(renderPhoto)}
          </div>
        </section>
      )}

      {activePhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? activePhoto.titleEn : activePhoto.titleZh}
            onClick={closeLightbox}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-lightbox-in"
          >
            <CloseButton overlay label={isEn ? "Close" : "关闭"} onClose={closeLightbox} />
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
