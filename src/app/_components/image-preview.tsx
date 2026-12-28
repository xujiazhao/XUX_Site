"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import { CloseButton } from "./close-button";

export type PreviewGallery = {
  items: { src: string; alt: string; caption?: string }[];
  initialIndex: number;
  trigger: HTMLElement;
};

type Props = PreviewGallery & { onClose: () => void };

export function ImagePreview({ items, initialIndex, trigger, onClose }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const startTouch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const item = items[index];
  const isEn = document.documentElement.lang === "en";
  const multiple = items.length > 1;
  const move = (step: number) => {
    setIndex((current) => (current + step + items.length) % items.length);
  };

  useLayoutEffect(() => {
    // Keep the site's custom cursor above the portal, but disable the page
    // and the floating chat trigger until focus returns to the thumbnail.
    const background = document.querySelectorAll<HTMLElement>(
      ".site-content-layer:not([inert]), [data-language-transition-floating]:not([inert])",
    );
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.current?.querySelector("button")?.focus({ preventScroll: true });
    background.forEach((el) => { el.inert = true; });
    return () => {
      background.forEach((el) => { el.inert = false; });
      document.documentElement.style.overflow = overflow;
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={item.alt || (isEn ? "Image preview" : "图片预览")}
      className={`fixed inset-0 z-[100] flex items-center justify-center overscroll-contain motion-reduce:!animate-none animate-lightbox-in ${
        item.caption ? "bg-black/85 p-4 backdrop-blur-md" : "bg-black/80 p-[5vh] cursor-zoom-out"
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
        else if (event.key === "ArrowLeft") move(-1);
        else if (event.key === "ArrowRight") move(1);
        else if (event.key === "Tab") {
          const buttons = event.currentTarget.querySelectorAll("button");
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.target !== (event.shiftKey ? first : last)) return;
          (event.shiftKey ? last : first).focus({ preventScroll: true });
        } else return;
        event.preventDefault();
        event.stopPropagation();
      }}
      onTouchStart={(event) => {
        const first = event.touches[0];
        startTouch.current = event.touches.length === 1
          ? { x: first.clientX, y: first.clientY }
          : null;
      }}
      onTouchCancel={() => { startTouch.current = null; }}
      onTouchEnd={(event) => {
        const start = startTouch.current;
        startTouch.current = null;
        if (!start || event.touches.length || (window.visualViewport?.scale ?? 1) > 1) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - start.x;
        if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(end.clientY - start.y)) {
          move(dx > 0 ? -1 : 1);
        }
      }}
    >
      <CloseButton overlay label={isEn ? "Close" : "关闭"} onClose={onClose} />
      {multiple && (
        <>
          <button
            type="button"
            onClick={() => move(-1)}
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 transition-colors hover:bg-black/60 hover:text-white"
            aria-label={isEn ? "Previous image" : "上一张"}
          >
            <RiArrowLeftSLine size={28} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 transition-colors hover:bg-black/60 hover:text-white"
            aria-label={isEn ? "Next image" : "下一张"}
          >
            <RiArrowRightSLine size={28} aria-hidden="true" />
          </button>
        </>
      )}
      {item.caption ? (
        <figure className="flex max-w-5xl min-w-0 flex-col items-center">
          <img
            src={item.src}
            alt={item.alt}
            className="max-h-[calc(100dvh-9rem)] w-auto max-w-full rounded-2xl object-contain shadow-2xl motion-reduce:!animate-none animate-lightbox-img"
          />
          <figcaption className="mt-3 text-center text-sm text-white/80">
            {item.caption}
          </figcaption>
        </figure>
      ) : (
        <img
          src={item.src}
          alt={item.alt}
          className="block max-w-full max-h-full object-contain rounded-lg shadow-2xl motion-reduce:!animate-none animate-lightbox-img"
        />
      )}
      {multiple && (
        <div aria-live="polite" aria-atomic="true" className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs text-white/85">
          <span className="sr-only">{item.alt} </span>
          {index + 1} / {items.length}
        </div>
      )}
    </div>,
    document.body,
  );
}
