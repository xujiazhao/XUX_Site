"use client";

import Link from "next/link";
import { COLLABORATION_NOTE_EN, COLLABORATION_NOTE_ZH } from "@/lib/constants";
import {
  DEFAULT_PERSONA_ID,
  PERSONA_LIST,
  PERSONAS,
  type PersonaId,
} from "@/lib/personas";
import { Tooltip } from "./tooltip";
import { useScrollReveal } from "./use-overflow-fade";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RiCloseLine } from "react-icons/ri";

type Props = {
  lang: string;
  personaId?: PersonaId;
  onSelectPersona?: (personaId: PersonaId) => void;
  hideHeading?: boolean;
  hideTablist?: boolean;
};

const ANIM_DURATION = 200; // ms, keep in sync with CSS duration-200

export const CONTACT_ACTION_CLASS =
  "liquid-glass-control inline-flex h-10 w-full appearance-none select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-5 text-sm font-normal text-neutral-900 transition-[color,background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-neutral-100 dark:focus-visible:ring-offset-neutral-950 md:w-auto";

export function PersonaTablist({
  lang,
  personaId = DEFAULT_PERSONA_ID,
  onSelectPersona,
  className = "",
}: {
  lang: string;
  personaId?: PersonaId;
  onSelectPersona?: (personaId: PersonaId) => void;
  className?: string;
}) {
  const isEn = lang === "en";
  const tablistRef = useRef<HTMLDivElement>(null);
  const { hoverProps } = useScrollReveal(tablistRef, `${lang}-${personaId}`);

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label={isEn ? "Switch perspective" : "切换了解我的视角"}
      {...hoverProps}
      className={`scroll-reveal-row mb-8 overflow-x-auto py-0.5 text-[clamp(1.0625rem,4.4vw,1.5rem)] tracking-tight [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:text-2xl lg:text-[1.75rem] ${className}`}
    >
      <div className="scroll-reveal-content flex flex-nowrap items-baseline gap-x-6 md:gap-x-7">
        {PERSONA_LIST.map((persona) => {
          const isActive = persona.id === personaId;
          const label = isEn ? persona.label.en : persona.label.zh;

          return (
            <button
              key={persona.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={(event) => {
                event.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  inline: "nearest",
                  block: "nearest",
                });
                if (!isActive) onSelectPersona?.(persona.id);
              }}
              className={`shrink-0 cursor-pointer whitespace-nowrap bg-transparent p-0 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933] focus-visible:ring-offset-4 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-950 rounded-md ${
                isActive
                  ? "text-[#EE9933] font-medium"
                  : "text-neutral-300 hover:text-neutral-600 dark:text-neutral-700 dark:hover:text-neutral-400"
              }`}
            >
              {isActive ? (
                <span className="inline-block" key={`active-${persona.id}`}>
                  {label.split("").map((char, index) => (
                    <span
                      key={`${char}-${index}`}
                      className="inline-block animate-letter-bounce"
                      style={{ animationDelay: `${index * 24}ms` }}
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  ))}
                </span>
              ) : (
                <span>{label}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PersonaBio({ lang, personaId }: { lang: string; personaId: PersonaId }) {
  const isEn = lang === "en";

  if (personaId === "ai-pm") {
    return isEn ? (
      <>
        I am an AI Product Manager and hands-on builder who turns user intent and business goals into shipped AI products. I’m currently Product Manager for Medeo at{" "}
        <Link href="/en/experience/one2x" className="animated-weight-link underline">
          ONE2X
        </Link>
        , previously led Copilot Podcast from 0 to 1 as DRI at{" "}
        <Link href="/en/experience/microsoft" className="animated-weight-link underline">
          Microsoft
        </Link>
        , and worked on global products at{" "}
        <Link href="/en/experience/ant-international" className="animated-weight-link underline">
          Ant International
        </Link>
        .
      </>
    ) : (
      <>
        我是一名深耕 AI 领域的产研合一产品经理，擅长从用户意图与商业目标出发定义 AI 产品方向，并用原型与代码推动落地。目前在
        <Link href="/zh/experience/one2x" className="animated-weight-link underline">
          ONE2X
        </Link>
        担任 Medeo 产品经理，曾在
        <Link href="/zh/experience/microsoft" className="animated-weight-link underline">
          微软
        </Link>
        作为 DRI 主导 Copilot Podcast 从 0 到 1 落地，并曾就职于
        <Link href="/zh/experience/ant-international" className="animated-weight-link underline">
          蚂蚁国际
        </Link>
        。
      </>
    );
  }

  if (personaId === "fullstack-designer") {
    return isEn ? (
      <>
        I am a Full-stack Designer and AI-native builder bridging industrial design, digital UX, and front-end engineering. Currently shaping Medeo’s product and code at{" "}
        <Link href="/en/experience/one2x" className="animated-weight-link underline">
          ONE2X
        </Link>
        , with prior experience leading global design systems at{" "}
        <Link href="/en/experience/microsoft" className="animated-weight-link underline">
          Microsoft
        </Link>{" "}
        and{" "}
        <Link href="/en/experience/ant-international" className="animated-weight-link underline">
          Ant International
        </Link>
        .
      </>
    ) : (
      <>
        我是一名全栈设计师与 AI 原生开发者，横跨工业设计、数字体验与前端工程，习惯把设计品味与代码实现收敛为一体。目前在
        <Link href="/zh/experience/one2x" className="animated-weight-link underline">
          ONE2X
        </Link>
        负责 Medeo 产品与原型落地，曾在
        <Link href="/zh/experience/microsoft" className="animated-weight-link underline">
          微软
        </Link>
        与
        <Link href="/zh/experience/ant-international" className="animated-weight-link underline">
          蚂蚁国际
        </Link>
        主导全球化产品设计体系。
      </>
    );
  }

  if (personaId === "fintech") {
    return isEn ? (
      <>
        I specialize in global payments and fintech products across cross-border settlement networks and Web3 trading. Previously shaped checkout experiences for Alipay+ and Apple at{" "}
        <Link href="/en/experience/ant-international" className="animated-weight-link underline">
          Ant International
        </Link>
        , worked on financial experiences at{" "}
        <Link href="/en/experience/microsoft" className="animated-weight-link underline">
          Microsoft
        </Link>
        , and co-founded the on-chain derivatives exchange{" "}
        <Link href="/en/project/aqua-exchange" className="animated-weight-link underline">
          AQUA Exchange
        </Link>
        .
      </>
    ) : (
      <>
        我深耕全球支付与金融科技产品领域，兼具跨境结算网络与 Web3 链上交易的实战经验。曾在
        <Link href="/zh/experience/ant-international" className="animated-weight-link underline">
          蚂蚁国际
        </Link>
        核心出海网络 Alipay+ 与 Apple 支付合作中打磨亿级收银体验，在
        <Link href="/zh/experience/microsoft" className="animated-weight-link underline">
          微软
        </Link>
        参与财经与智能理财产品设计，并作为联合创始人端到端打造链上衍生品交易所{" "}
        <Link href="/zh/project/aqua-exchange" className="animated-weight-link underline">
          AQUA Exchange
        </Link>
        。
      </>
    );
  }

  if (personaId === "life") {
    return isEn ? (
      <>
        Away from screens and product roadmaps, I’m a devoted pet person who loves wandering with a camera to capture light, cities, and quiet everyday moments. No metrics here—just my pets, travel frames, and a slower side of life.
      </>
    ) : (
      <>
        工作之外，我是一个重度猫奴，也喜欢带着相机在旅途中记录光影与偶遇的瞬间。这里没有 KPI 和路线图，只有陪伴我的小家伙、走过的城市和一些松弛的日常片段。
      </>
    );
  }

  return isEn ? (
    <>
      I am a Consumer Design Expert crafting resonant experiences for everyday users—from high-DAU surfaces like{" "}
      <Link href="/en/project/bing-news" className="animated-weight-link underline">
        Bing News
      </Link>{" "}
      and Alipay’s{" "}
      <Link href="/en/project/apple-alipay" className="animated-weight-link underline">
        Apple Zone
      </Link>{" "}
      to founding the physical TCG platform{" "}
      <Link href="/en/project/packland" className="animated-weight-link underline">
        Pack Land
      </Link>{" "}
      and creating consumer brand work.
    </>
  ) : (
    <>
      我是一名聚焦消费级产品与品牌体验的设计专家，热衷于为大众用户打造克制而有温度的产品。曾负责百万日活的支付宝{" "}
      <Link href="/zh/project/apple-alipay" className="animated-weight-link underline">
        Apple 专区
      </Link>
      与微软
      <Link href="/zh/project/bing-news" className="animated-weight-link underline">
        必应新闻
      </Link>
      体验增长，也独立操盘过实物潮玩抽卡平台{" "}
      <Link href="/zh/project/packland" className="animated-weight-link underline">
        Pack Land
      </Link>
      与多款消费品牌视觉创作。
    </>
  );
}

export function SelfIntro({
  lang,
  personaId = DEFAULT_PERSONA_ID,
  onSelectPersona,
  hideHeading = false,
  hideTablist = false,
}: Props) {
  const isEn = lang === "en";
  const currentPersona = PERSONAS[personaId] ?? PERSONAS[DEFAULT_PERSONA_ID];

  // Desktop QR modal
  const [qrMounted, setQrMounted] = useState(false);
  const [qrVisible, setQrVisible] = useState(false);

  // Mobile WeChat modal
  const [mobileMounted, setMobileMounted] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2200);
  }, []);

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

  const resumeHref = `/${lang}/resume?variant=${currentPersona.resumeVariant}`;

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
      showToast(isEn ? "Copied!" : "已复制!");
    } catch {
      showToast(isEn ? "WeChat ID: xux-ai" : "请手动复制微信号：xux-ai");
    }
    closeMobile();
  };

  return (
    <section
      className={`flex-col md:flex-row flex items-start md:justify-between mb-16 md:mb-12 ${
        hideHeading ? "mt-0" : "mt-16"
      }`}
    >
      <div className="w-full min-w-0">
        {!hideHeading && (
          <h1 className="text-5xl md:text-8xl font-bold tracking-tighter leading-tight md:pr-8 mb-2">
            {isEn ? "Jiazhao Xu" : "许嘉昭"}
          </h1>
        )}

        {!hideTablist && (
          <PersonaTablist
            lang={lang}
            personaId={personaId}
            onSelectPersona={onSelectPersona}
          />
        )}

        <div className="text-lg leading-relaxed mb-4">
          <p className="mb-4">
            <PersonaBio lang={lang} personaId={personaId} />
          </p>
          <p className="mb-4">
            {isEn ? COLLABORATION_NOTE_EN : COLLABORATION_NOTE_ZH}
          </p>
        </div>
        <div className="grid grid-cols-4 md:inline-flex md:flex-nowrap gap-3 text-sm">
          <Link href={resumeHref} className={CONTACT_ACTION_CLASS}>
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
          <a
            href="https://www.linkedin.com/in/xujiazhao/"
            target="_blank"
            rel="noopener noreferrer"
            className={CONTACT_ACTION_CLASS}
          >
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
            <p className="mt-3 text-center text-sm text-neutral-500 dark:text-neutral-400">
              WeChat ID: xux-ai
            </p>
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
            <p className="mb-4 text-center text-base text-neutral-700 dark:text-neutral-300">
              WeChat ID: <span className="font-semibold">xux-ai</span>
            </p>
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
        <div
          className="fixed bottom-20 left-0 right-0 z-[60] flex justify-center animate-fade-in"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-full bg-neutral-800 px-4 py-2 text-sm text-white shadow-lg dark:bg-neutral-100 dark:text-neutral-900">
            {toastMessage}
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
