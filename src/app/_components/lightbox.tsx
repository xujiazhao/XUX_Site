"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import { CloseButton } from "./close-button";

type LightboxItem = {
  src: string;
  alt: string;
};

function isEligibleLightboxImage(img: HTMLImageElement): boolean {
  if (img.closest("a, button") || (img.complete && !img.naturalWidth)) return false;
  if (img.style.width.endsWith("px") && parseFloat(img.style.width) < 100) return false;
  // Below-the-fold images have intrinsic dimensions in the markup before
  // the browser starts loading them. Avoid forcing layout to build the list.
  const width = img.naturalWidth || Number(img.getAttribute("width"));
  const height = img.naturalHeight || Number(img.getAttribute("height"));
  return width >= 100 && height >= 100;
}

export function Lightbox({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [items, setItems] = useState<LightboxItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openForImage = useCallback((img: HTMLImageElement) => {
    const container = containerRef.current;
    const allImgs = container
      ? Array.from(container.querySelectorAll<HTMLImageElement>("img")).filter(
          isEligibleLightboxImage,
        )
      : [img];

    const gallery = allImgs.map((el) => ({ src: el.src, alt: el.alt || "" }));
    const index = Math.max(0, allImgs.indexOf(img));
    triggerRef.current = img;
    setItems(gallery);
    setActiveIndex(index);
  }, []);

  const close = useCallback(() => {
    setActiveIndex(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null || items.length <= 1
        ? prev
        : (prev - 1 + items.length) % items.length,
    );
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null || items.length <= 1 ? prev : (prev + 1) % items.length,
    );
  }, [items.length]);

  // Make eligible article images keyboard-focusable for WCAG accessibility
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const imgs = container.querySelectorAll<HTMLImageElement>("img");
    const enablePreview = (img: HTMLImageElement) => {
      if (!isEligibleLightboxImage(img)) return;
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      if (!img.getAttribute("aria-label")) {
        const label = document.documentElement.lang === "zh" ? "预览图片" : "Preview image";
        img.setAttribute("aria-label", img.alt || label);
      }
    };
    imgs.forEach(enablePreview);
    const handleLoad = (event: Event) => {
      if (event.target instanceof HTMLImageElement) enablePreview(event.target);
    };
    container.addEventListener("load", handleLoad, true);
    return () => container.removeEventListener("load", handleLoad, true);
  }, []);

  useEffect(() => {
    if (activeIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") showPrev();
      else if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, close, showPrev, showNext]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  return (
    <>
      <div
        ref={containerRef}
        data-lightbox
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target instanceof HTMLImageElement && isEligibleLightboxImage(target)) {
            e.preventDefault();
            openForImage(target);
          }
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          const target = e.target as HTMLElement;
          if (target instanceof HTMLImageElement && isEligibleLightboxImage(target)) {
            e.preventDefault();
            openForImage(target);
          }
        }}
      >
        {children}
      </div>

      {activeItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-[5vh] animate-lightbox-in cursor-zoom-out"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.alt || "Image preview"}
          >
            <CloseButton overlay label="Close" onClose={close} />

            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 transition-colors hover:bg-black/60 hover:text-white"
                  aria-label="Previous image"
                >
                  <RiArrowLeftSLine size={28} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 transition-colors hover:bg-black/60 hover:text-white"
                  aria-label="Next image"
                >
                  <RiArrowRightSLine size={28} aria-hidden="true" />
                </button>
              </>
            )}

            <img
              src={activeItem.src}
              alt={activeItem.alt}
              className="block max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-lightbox-img"
              onClick={(e) => e.stopPropagation()}
            />

            {hasMultiple && activeIndex !== null && (
              <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs text-white/85">
                {activeIndex + 1} / {items.length}
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
