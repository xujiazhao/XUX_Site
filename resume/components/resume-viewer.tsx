"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { RiDownloadLine, RiLoader4Line } from "react-icons/ri";
import { GLASS_ICON_BUTTON } from "@/app/_components/control-styles";
import { GlassDropdown } from "@/app/_components/glass-dropdown";

interface ResumeVariant {
  variant: string;
  label: string;
  title: string;
  htmlContent: string;
}

interface ResumeViewerProps {
  variants: ResumeVariant[];
  lang: string;
}

function saveVariant(variant: string) {
  try {
    localStorage.setItem("resume-variant", variant);
  } catch {
    // The URL still identifies the variant when storage is blocked.
  }
}

export function ResumeViewer({ variants, lang }: ResumeViewerProps) {
  const [activeVariant, setActiveVariant] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const resumeRef = useRef<HTMLDivElement>(null);

  const current = variants[activeVariant] || variants[0];

  const isEn = lang === "en";
  const paperClass = isEn ? "resume-paper-letter" : "resume-paper-a4";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlVariant = params.get("variant");
    if (urlVariant) {
      const urlIndex = variants.findIndex((variant) => variant.variant === urlVariant);
      if (urlIndex >= 0) {
        setActiveVariant(urlIndex);
        saveVariant(urlVariant);
        return;
      }
    }
    try {
      const saved = localStorage.getItem("resume-variant");
      const savedIndex = variants.findIndex((variant) => variant.variant === saved);
      if (savedIndex >= 0) setActiveVariant(savedIndex);
    } catch {
      // Keep the default variant.
    }
  }, [variants]);

  // Calculate scale for mobile to fit paper in viewport
  const wrapperRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const updateScale = useCallback(() => {
    if (!wrapperRef.current || !paperRef.current) return;
    const paperWidthPx = isEn ? 8.5 * 96 : 210 * 96 / 25.4;
    const wrapperWidth = wrapperRef.current.clientWidth;
    const padding = wrapperWidth < 900 ? 40 : 48;
    const availableWidth = wrapperWidth - padding;
    if (availableWidth < paperWidthPx) {
      const scale = availableWidth / paperWidthPx;
      wrapperRef.current.style.setProperty('--resume-scale', String(scale));
      // Compensate: set explicit height on paper to its scaled height so scroll area is correct
      const paperHeight = paperRef.current.scrollHeight;
      paperRef.current.style.marginBottom = `${-(paperHeight * (1 - scale))}px`;
    } else {
      wrapperRef.current.style.setProperty('--resume-scale', '1');
      paperRef.current.style.removeProperty('margin-bottom');
    }
  }, [isEn]);

  useEffect(() => {
    updateScale();
    window.addEventListener('resize', updateScale);
    const paper = paperRef.current;
    const resizeObserver = paper && typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(updateScale)
      : null;
    if (paper && resizeObserver) resizeObserver.observe(paper);
    return () => {
      window.removeEventListener('resize', updateScale);
      resizeObserver?.disconnect();
    };
  }, [updateScale, activeVariant]);

  const handleDownloadPDF = async () => {
    if (downloading) return;
    setDownloading(true);
    const variant = current.variant;
    const url = `/api/resume-pdf?lang=${lang}&variant=${variant}`;
    
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      
      if (!res.ok) throw new Error("PDF generation failed");
      
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      const now = new Date();
      const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`;
      const name = isEn ? "JiazhaoXu" : "许嘉昭";
      const roleMap: Record<string, string> = {
        'product-designer': isEn ? 'FullStackDesigner' : '全栈设计师',
        'product-manager': isEn ? 'ProductManager' : '产品经理',
      };
      const role = roleMap[current.variant] || current.label;
      a.download = `${name}_${role}_${dateStr}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("PDF download failed:", err);
      alert(isEn ? "PDF generation failed. Please try again." : "PDF 生成失败，请重试。");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="resume-viewer">
      {/* Toolbar */}
      <div className="resume-toolbar">
        <div className="resume-toolbar-inner">
          <GlassDropdown
            label={isEn ? "Resume version" : "简历版本"}
            options={variants.map(({ label }, index) => ({ label, value: index }))}
            value={activeVariant}
            onChange={(index) => {
              const { variant } = variants[index];
              setActiveVariant(index);
              const url = new URL(window.location.href);
              url.searchParams.set("variant", variant);
              window.history.replaceState(window.history.state, "", url);
              saveVariant(variant);
            }}
          />

          <div className="resume-toolbar-actions">
            <span className="resume-download-hint">
              {isEn ? "PDF generation may take ~10s" : "PDF生成约需10秒"}
            </span>
            <button
              type="button"
              className={GLASS_ICON_BUTTON}
              onClick={handleDownloadPDF}
              disabled={downloading}
              aria-busy={downloading}
              aria-label={isEn ? "Download PDF" : "下载 PDF"}
              title={isEn ? "Download PDF" : "下载 PDF"}
            >
              {downloading ? (
                <RiLoader4Line aria-hidden="true" className="motion-safe:animate-spin" />
              ) : (
                <RiDownloadLine aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Paper */}
      <div ref={wrapperRef} className="resume-paper-wrapper">
        <div ref={paperRef} className={`resume-paper ${paperClass}`}>
          <div
            ref={resumeRef}
            className="resume-content"
            dangerouslySetInnerHTML={{ __html: current.htmlContent }}
          />
        </div>
      </div>
    </div>
  );
}
