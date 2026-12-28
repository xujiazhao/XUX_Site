"use client";

import { useState } from "react";
import { ImagePreview, type PreviewGallery } from "./image-preview";
import type { PostSummary } from "@/lib/api";
import type { LifePhoto } from "@/lib/life-gallery";
import { WritingSection } from "./writing-section";

type Props = {
  lang: string;
  notes: PostSummary[];
  photos: LifePhoto[];
};

const SECTION_TITLE = "mb-6 text-3xl md:text-4xl font-bold tracking-tighter leading-tight";

function PhotoTile({ photo, isEn, onOpen }: {
  photo: LifePhoto;
  isEn: boolean;
  onOpen: (trigger: HTMLButtonElement) => void;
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
      onClick={(event) => onOpen(event.currentTarget)}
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
  const [gallery, setGallery] = useState<PreviewGallery | null>(null);

  const petPhotos = photos.filter((p) => p.category === "pet");
  const photographyPhotos = photos.filter((p) => p.category === "photography");

  const renderPhoto = (photo: LifePhoto, index: number, group: LifePhoto[]) => (
    <PhotoTile
      key={photo.id}
      photo={photo}
      isEn={isEn}
      onOpen={(trigger) => {
        setGallery({
          trigger,
          initialIndex: index,
          items: group.map((entry) => {
            const alt = isEn ? entry.titleEn : entry.titleZh;
            const location = isEn ? entry.locationEn : entry.locationZh;
            return { src: entry.src, alt, caption: location ? `${alt} · ${location}` : alt };
          }),
        });
      }}
    />
  );

  return (
    <div className="mb-12 space-y-12 md:mb-20 md:space-y-20">
      {notes.length > 0 && (
        <WritingSection variant="notes" writings={notes} lang={lang} isEn={isEn} />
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

      {gallery && <ImagePreview {...gallery} onClose={() => setGallery(null)} />}
    </div>
  );
}
