"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RiArrowLeftSLine, RiArrowRightSLine, RiCloseLine } from "react-icons/ri";

type LightboxItem = {
  src: string;
  alt: string;
};

function isEligibleLightboxImage(img: HTMLImageElement): boolean {
  return (
    img.naturalWidth >= 100 &&
    img.naturalHeight >= 100 &&
    img.width >= 100 &&
    img.height >= 100
  );
}

export function Lightbox({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [items, setItems] = useState<LightboxItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openForImage = useCallback((img: HTMLImageElement) => {
    if (!isEligibleLightboxImage(img)) return;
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

    const imgs = Array.from(container.querySelectorAll<HTMLImageElement>("img"));
    imgs.forEach((img) => {
      const styleWidth = img.style.width ? Number.parseFloat(img.style.width) : null;
      if (styleWidth !== null && styleWidth < 80) return;
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      if (!img.getAttribute("aria-label")) {
        img.setAttribute("aria-label", img.alt || "Preview image");
      }
    });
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
          if (target.tagName === "IMG") {
            e.preventDefault();
            openForImage(target as HTMLImageElement);
          }
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          const target = e.target as HTMLElement;
          if (target.tagName === "IMG") {
            e.preventDefault();
            openForImage(target as HTMLImageElement);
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
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              className="absolute top-4 right-4 z-10 rounded-full p-2 text-white/70 transition-colors hover:text-white"
              aria-label="Close"
            >
              <RiCloseLine size={24} aria-hidden="true" />
            </button>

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
