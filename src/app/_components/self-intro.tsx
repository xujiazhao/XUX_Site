"use client";

import Link from "next/link";
import { COLLABORATION_NOTE_EN, COLLABORATION_NOTE_ZH } from "@/lib/constants";
import { Tooltip } from "./tooltip";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { RiCloseLine } from "react-icons/ri";

type Props = {
  lang: string;
};

const ANIM_DURATION = 200; // ms, keep in sync with CSS duration-200
const ROTATING_TITLES = [
  { en: "UI Designer", zh: "UI 设计师" },
  { en: "Marketing Expert", zh: "市场专家" },
  { en: "AI-native Coder", zh: "AI 原生开发者" },
  { en: "PPT Expert", zh: "PPT 专家" },
  { en: "Educator", zh: "教育者" },
  { en: "Cat Lover", zh: "猫奴" },
] as const;

const CONTACT_ACTION_CLASS =
  "liquid-glass-control inline-flex h-10 w-full appearance-none select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-5 text-sm font-normal text-neutral-900 transition-[color,background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-neutral-100 dark:focus-visible:ring-offset-neutral-950 md:w-auto";

export function SelfIntro({ lang }: Props) {
  const isEn = lang === "en";

  // Desktop QR modal
  const [qrMounted, setQrMounted] = useState(false);
  const [qrVisible, setQrVisible] = useState(false);

  // Mobile WeChat modal
  const [mobileMounted, setMobileMounted] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openQR = useCallback(() => {
    setQrMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setQrVisible(true)));
  }, []);

  const closeQR = useCallback(() => {
    setQrVisible(false);
    setTimeout(() => setQrMounted(false), ANIM_DURATION);
  }, []);

  const openMobile = useCallback(() => {
    setMobileMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setMobileVisible(true)));
  }, []);

  const closeMobile = useCallback(() => {
    setMobileVisible(false);
    setTimeout(() => setMobileMounted(false), ANIM_DURATION);
  }, []);

  useEffect(() => {
    if (!qrMounted && !mobileMounted) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (qrMounted) closeQR();
      if (mobileMounted) closeMobile();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [qrMounted, mobileMounted, closeQR, closeMobile]);

  const [titleIndex, setTitleIndex] = useState(0);
  const [titleAnimationKey, setTitleAnimationKey] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(() => {
      if (document.documentElement.classList.contains("theme-switching")) return;
      setTitleIndex((prev) => (prev + 1) % ROTATING_TITLES.length);
      setTitleAnimationKey((prev) => prev + 1);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  const currentTitle = isEn ? ROTATING_TITLES[titleIndex].en : ROTATING_TITLES[titleIndex].zh;
  const prefixText = isEn ? "Full-stack Designer & " : "全栈设计师 & ";

  const handleWeChat = () => {
    if (window.innerWidth < 768) {
      openMobile();
    } else {
      openQR();
    }
  };

  const handleCopyWeChat = async () => {
    try {
      await navigator.clipboard.writeText("xux-ai");
      setToastMessage(isEn ? "Copied!" : "已复制!");
    } catch {
      setToastMessage(isEn ? "WeChat ID: xux-ai" : "请手动复制微信号：xux-ai");
    }
    closeMobile();
    setTimeout(() => setToastMessage(null), 2000);
  };

  return (
    <section className="flex-col md:flex-row flex items-start md:justify-between mt-16 mb-16 md:mb-12">
      <div className="w-full">
        <h1 className="text-5xl md:text-8xl font-bold tracking-tighter leading-tight md:pr-8 mb-2">
          {isEn ? "Jiazhao Xu" : "许嘉昭"}
        </h1>
        <p className="mb-8 whitespace-nowrap text-[clamp(0.875rem,4.5vw,1.5rem)] tracking-tight text-[#B85D00] dark:text-[#EE9933] md:text-3xl">
          <span className="sr-only">
            {isEn
              ? "Full-stack Designer, UI Designer, AI-native Coder & Educator"
              : "全栈设计师、UI 设计师、AI 原生开发者与教育者"}
          </span>
          <span aria-hidden="true" data-rotating-title>
            {prefixText}
            <span className="inline-block" key={titleAnimationKey}>
              {currentTitle.split("").map((char, index) => (
                <span
                  key={`${char}-${index}`}
                  data-rotating-title-letter
                  className="inline-block animate-letter-bounce"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </span>
          </span>
        </p>
        <div className="text-lg leading-relaxed mb-4">
          <p className="mb-4">
            {isEn ? (
              <>
                I am an AI product designer and builder. I connect user needs with business goals to shape product direction, simplify complex experiences, and bring ideas to life. I’m currently a Product Manager for Medeo at <Link href="/en/experience/one2x" className="animated-weight-link underline">ONE2X</Link>, with previous experience at <Link href="/en/experience/microsoft" className="animated-weight-link underline">Microsoft</Link> and <Link href="/en/experience/ant-international" className="animated-weight-link underline">Ant International</Link>.
              </>
            ) : (
              <>
                我是一名 AI 产品设计师与开发者，擅长结合用户需求与商业目标判断产品方向、收敛体验，并推动落地。目前在<Link href="/zh/experience/one2x" className="animated-weight-link underline">ONE2X</Link>担任 Medeo 产品经理，曾就职于<Link href="/zh/experience/microsoft" className="animated-weight-link underline">微软</Link>与<Link href="/zh/experience/ant-international" className="animated-weight-link underline">蚂蚁国际</Link>。
              </>
            )}
          </p>
          <p className="mb-4">
            {isEn
              ? COLLABORATION_NOTE_EN
              : COLLABORATION_NOTE_ZH}
          </p>
        </div>
        <div className="grid grid-cols-4 md:inline-flex md:flex-nowrap gap-3 text-sm">
          <Link href={`/${lang}/resume`} className={CONTACT_ACTION_CLASS}>
            {isEn ? "Resume" : "简历"}
          </Link>
          <a
            href="mailto:hello@xujiazhao.com"
            className={`${CONTACT_ACTION_CLASS} group relative`}
            aria-describedby="email-tooltip"
          >
            {isEn ? "Email" : "邮件"}
            <Tooltip id="email-tooltip">
              hello@xujiazhao.com
            </Tooltip>
          </a>
          <a href="https://www.linkedin.com/in/xujiazhao/" target="_blank" rel="noopener noreferrer" className={CONTACT_ACTION_CLASS}>
            {isEn ? "LinkedIn" : "领英"}
          </a>
          <button
            type="button"
            className={`${CONTACT_ACTION_CLASS} cursor-pointer`}
            onClick={handleWeChat}
          >
            {isEn ? "WeChat" : "微信"}
          </button>
        </div>
      </div>

      {/* WeChat QR Code Modal (Desktop/Tablet) */}
      {qrMounted && createPortal(
        <div
          className={`fixed inset-0 z-[60] flex items-center justify-center transition-colors duration-200 ${
            qrVisible ? "bg-black/50" : "bg-black/0"
          }`}
          onClick={closeQR}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wechat-qr-title"
        >
          <div
            className={`liquid-glass-panel mx-4 w-full max-w-xs rounded-[32px] p-6 transition-all duration-200 ${
              qrVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 id="wechat-qr-title" className="text-lg font-semibold">
                {isEn ? "Scan to add WeChat" : "扫码添加微信"}
              </h3>
              <button
                type="button"
                onClick={closeQR}
                aria-label={isEn ? "Close" : "关闭"}
                className="text-xl leading-none text-neutral-400 transition-colors hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <RiCloseLine aria-hidden="true" />
              </button>
            </div>
            <img
              src="/assets/functional-images/wechat-qr.webp"
              alt="WeChat QR Code"
              width={1110}
              height={1494}
              decoding="async"
              className="w-full rounded-lg"
            />
            <p className="mt-3 text-center text-sm text-neutral-500 dark:text-neutral-400">WeChat ID: xux-ai</p>
          </div>
        </div>,
        document.body
      )}

      {/* WeChat ID Modal (Mobile) */}
      {mobileMounted && createPortal(
        <div
          className={`fixed inset-0 z-[60] flex items-center justify-center transition-colors duration-200 ${
            mobileVisible ? "bg-black/50" : "bg-black/0"
          }`}
          onClick={closeMobile}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wechat-mobile-title"
        >
          <div
            className={`liquid-glass-panel mx-4 w-full max-w-xs rounded-[32px] p-6 transition-all duration-200 ${
              mobileVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 id="wechat-mobile-title" className="text-lg font-semibold">
                {isEn ? "WeChat" : "微信"}
              </h3>
              <button
                type="button"
                onClick={closeMobile}
                aria-label={isEn ? "Close" : "关闭"}
                className="text-xl leading-none text-neutral-400 transition-colors hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <RiCloseLine aria-hidden="true" />
              </button>
            </div>
            <p className="mb-4 text-center text-base text-neutral-700 dark:text-neutral-300">WeChat ID: <span className="font-semibold">xux-ai</span></p>
            <button
              type="button"
              onClick={() => void handleCopyWeChat()}
              className="liquid-glass-control liquid-glass-control--strong w-full rounded-xl py-2.5 text-sm font-medium text-neutral-900 transition-[background-color,box-shadow,transform] active:scale-[0.98] dark:text-neutral-100"
            >
              {isEn ? "Copy WeChat ID" : "复制 WeChat ID 到剪贴板"}
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* Toast */}
      {toastMessage && createPortal(
        <div className="fixed bottom-20 left-0 right-0 z-[60] flex justify-center animate-fade-in" role="status" aria-live="polite">
          <div className="rounded-full bg-neutral-800 px-4 py-2 text-sm text-white shadow-lg dark:bg-neutral-100 dark:text-neutral-900">
            {toastMessage}
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
