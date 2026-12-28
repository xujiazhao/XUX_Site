"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePreview, type PreviewGallery } from "./image-preview";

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
  const [gallery, setGallery] = useState<PreviewGallery | null>(null);

  const openForImage = useCallback((img: HTMLImageElement) => {
    const container = containerRef.current;
    const allImgs = container
      ? Array.from(container.querySelectorAll<HTMLImageElement>("img")).filter(
          isEligibleLightboxImage,
        )
      : [img];

    setGallery({
      items: allImgs.map((el) => ({ src: el.src, alt: el.alt })),
      initialIndex: allImgs.indexOf(img),
      trigger: img,
    });
  }, []);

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

      {gallery && <ImagePreview {...gallery} onClose={() => setGallery(null)} />}
    </>
  );
}
