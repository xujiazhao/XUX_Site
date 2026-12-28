"use client";

import Link from "next/link";
import { RiArrowRightSLine } from "react-icons/ri";
import { useCallback, useEffect, useRef, useState } from "react";
import { ExpandableToggleButton } from "./expandable-toggle-button";
import { EXPANDABLE_GRID_DURATION_MS } from "./use-expandable-grid";
import { useScrollReveal } from "./use-overflow-fade";
import {
  readHomeSectionExpanded,
  writeHomeSectionExpanded,
} from "./home-return-history";

type Experience = {
  slug: string;
  title: string;
  favicon?: string;
  dateRange?: string;
  date?: string;
  location?: string;
  type?: string;
  area?: string[];
};

type Props = {
  experiences: Experience[];
  extraExperiences?: Experience[];
  sectionKeySuffix?: string;
  lang: string;
  isEn: boolean;
  icon: React.ReactNode;
};

const ROW_H = "h-10"; // 40px fixed row height
const HEADER_H = "h-8"; // 32px header height
const ROW_H_PX = 40;
const HEADER_H_PX = 32;

export function ExperienceGrid({
  experiences,
  extraExperiences = [],
  sectionKeySuffix,
  lang,
  isEn,
  icon,
}: Props) {
  const homePathname = `/${lang}`;
  const sectionKey = sectionKeySuffix
    ? `experience-${sectionKeySuffix}`
    : "experience";

  const readInitialExpanded = () =>
    readHomeSectionExpanded(homePathname, sectionKey);

  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(readInitialExpanded);
  const [contentVisible, setContentVisible] = useState(readInitialExpanded);
  const [isAnimating, setIsAnimating] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { hoverProps } = useScrollReveal(scrollAreaRef, `${lang}-${expanded}`);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const framesRef = useRef<number[]>([]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    framesRef.current.forEach(cancelAnimationFrame);
  }, []);

  const afterTwoFrames = useCallback((callback: () => void) => {
    const first = requestAnimationFrame(() => {
      const second = requestAnimationFrame(callback);
      framesRef.current.push(second);
    });
    framesRef.current.push(first);
  }, []);

  const resetHeight = useCallback((el: HTMLDivElement) => {
    el.style.transition = "none";
    el.style.maxHeight = "";
    el.style.overflowY = "";
  }, []);

  const toggle = useCallback(() => {
    if (isAnimating) return;
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resetHeight(container);
      const next = !expanded;
      writeHomeSectionExpanded(homePathname, sectionKey, next);
      setExpanded(next);
      setContentVisible(next);
      return;
    }

    const collapsedHeight = HEADER_H_PX + experiences.length * ROW_H_PX;
    const expandedHeight =
      HEADER_H_PX + (experiences.length + extraExperiences.length) * ROW_H_PX;

    setIsAnimating(true);
    container.style.transition = "none";
    container.style.maxHeight = `${container.scrollHeight}px`;
    container.style.overflowY = "hidden";
    void container.offsetHeight;

    if (expanded) {
      writeHomeSectionExpanded(homePathname, sectionKey, false);
      setContentVisible(false);
      afterTwoFrames(() => {
        container.style.transition = `max-height ${EXPANDABLE_GRID_DURATION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`;
        container.style.maxHeight = `${collapsedHeight}px`;
        timerRef.current = setTimeout(() => {
          setExpanded(false);
          const resetFrame = requestAnimationFrame(() => {
            resetHeight(container);
            setIsAnimating(false);
          });
          framesRef.current.push(resetFrame);
        }, EXPANDABLE_GRID_DURATION_MS);
      });
      return;
    }

    writeHomeSectionExpanded(homePathname, sectionKey, true);
    setExpanded(true);
    afterTwoFrames(() => {
      setContentVisible(true);
      container.style.transition = `max-height ${EXPANDABLE_GRID_DURATION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`;
      container.style.maxHeight = `${expandedHeight}px`;
      timerRef.current = setTimeout(() => {
        resetHeight(container);
        setIsAnimating(false);
      }, EXPANDABLE_GRID_DURATION_MS);
    });
  }, [
    afterTwoFrames,
    expanded,
    experiences.length,
    extraExperiences.length,
    homePathname,
    isAnimating,
    resetHeight,
    sectionKey,
  ]);

  const allExperiences: Array<{ exp: Experience; isExtra: boolean }> = [
    ...experiences.map((exp) => ({ exp, isExtra: false })),
    ...extraExperiences.map((exp) => ({ exp, isExtra: true })),
  ];

  const getExtraRowMotionClass = (isExtra: boolean) =>
    isExtra
      ? contentVisible
        ? "translate-y-0 opacity-100"
        : "pointer-events-none -translate-y-2 opacity-0"
      : "";

  return (
    <div>
      <div className="divide-y divide-neutral-100 dark:divide-neutral-800 md:hidden">
        {allExperiences.map(({ exp, isExtra }) => {
          if (isExtra && !expanded) return null;
          return (
            <Link
              key={exp.slug}
              href={`/${lang}/experience/${exp.slug}`}
              className="flex items-center gap-3 py-3 active:bg-neutral-100 dark:active:bg-neutral-900"
            >
              {exp.favicon && (
                <img
                  src={exp.favicon}
                  alt=""
                  width={20}
                  height={20}
                  className={`h-5 w-5 shrink-0 object-contain ${exp.favicon === "/assets/favicon/one2x.svg" ? "dark:invert" : ""}`}
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-semibold leading-snug">{exp.title}</div>
                <div className="mt-1 flex flex-wrap gap-x-2 text-[13px] leading-5 text-neutral-600 dark:text-neutral-400">
                  <span>{exp.dateRange || exp.date}</span>
                  <span>{[exp.location, exp.type].filter(Boolean).join(" · ")}</span>
                </div>
              </div>
              <RiArrowRightSLine aria-hidden="true" className="h-4 w-4 shrink-0 text-neutral-400" />
            </Link>
          );
        })}
      </div>
      <div
        ref={containerRef}
        className="scroll-reveal-trigger relative hidden text-base whitespace-nowrap md:flex"
        onMouseEnter={hoverProps.onMouseEnter}
        onMouseOver={(event) => {
          const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-row]");
          const nextRow = cell?.dataset.row;
          if (nextRow) {
            setHoveredRow((prev) => (prev === nextRow ? prev : nextRow));
          }
        }}
        onMouseLeave={() => {
          setHoveredRow(null);
          hoverProps.onMouseLeave();
        }}
      >
        {/* Continuous full-row background & divider tracks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0"
        >
          <div className={`${HEADER_H} border-b border-neutral-200 dark:border-neutral-800`} />
          {allExperiences.map(({ exp, isExtra }) => (
            <div
              key={`track-${exp.slug}`}
              style={isExtra && !expanded ? { display: "none" } : undefined}
              className={`${ROW_H} border-b border-neutral-100 transition-[background-color,opacity,transform] duration-200 motion-reduce:transition-none dark:border-neutral-800 ${
                hoveredRow === exp.slug
                  ? "bg-neutral-100/75 dark:bg-neutral-900/75"
                  : "bg-transparent"
              } ${getExtraRowMotionClass(isExtra)}`}
            />
          ))}
        </div>

        {/* Pinned left column (fixed width across expand/collapse) */}
        <div className="relative z-10 flex-shrink-0">
          <div className={`${HEADER_H} flex items-center pr-4 font-semibold text-neutral-500 dark:text-neutral-400`}>
            {icon}
            <span className="hidden md:inline ml-1.5">{isEn ? "Name" : "名称"}</span>
          </div>
          {allExperiences.map(({ exp, isExtra }) => (
            <Link
              key={exp.slug}
              href={`/${lang}/experience/${exp.slug}`}
              data-row={exp.slug}
              style={isExtra && !expanded ? { display: "none" } : undefined}
              inert={isExtra && !contentVisible}
              className={`${ROW_H} flex cursor-pointer items-center pr-4 font-semibold transition-[opacity,transform] duration-300 motion-reduce:transition-none ${getExtraRowMotionClass(isExtra)}`}
            >
              {exp.favicon && (
                <img
                  src={exp.favicon}
                  alt=""
                  width={16}
                  height={16}
                  decoding="async"
                  className={`w-4 h-4 flex-shrink-0 ${exp.favicon === "/assets/favicon/one2x.svg" ? "dark:invert" : ""}`}
                />
              )}
              <span className="hidden md:inline ml-1.5">{exp.title}</span>
            </Link>
          ))}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden h-0"
          >
            {allExperiences.map(({ exp }) => (
              <div
                key={`lock-${exp.slug}`}
                className="flex items-center pr-4 font-semibold"
              >
                {exp.favicon && <span className="inline-block w-4 h-4 flex-shrink-0" />}
                <span className="hidden md:inline ml-1.5">{exp.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scrollable right area */}
        <div
          ref={scrollAreaRef}
          className="scroll-reveal-row relative z-10 overflow-x-auto flex-1 min-w-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="exp-scroll-grid scroll-reveal-content">
            <div className={`${HEADER_H} flex items-center pr-5 font-semibold text-neutral-500 dark:text-neutral-400 md:hidden`}>
              {isEn ? "Name" : "名称"}
            </div>
            <div className={`${HEADER_H} flex items-center pr-5 font-semibold text-neutral-500 dark:text-neutral-400`}>
              {isEn ? "Time Range" : "时间"}
            </div>
            <div className={`${HEADER_H} flex items-center pr-5 font-semibold text-neutral-500 dark:text-neutral-400`}>
              {isEn ? "Location" : "地点"}
            </div>
            <div className={`${HEADER_H} flex items-center pr-5 font-semibold text-neutral-500 dark:text-neutral-400`}>
              {isEn ? "Type" : "类型"}
            </div>
            <div className={`${HEADER_H} flex items-center pr-2 font-semibold text-neutral-500 dark:text-neutral-400`}>
              {isEn ? "Area" : "领域"}
            </div>

            {allExperiences.map(({ exp, isExtra }) => {
              const href = `/${lang}/experience/${exp.slug}`;
              const hiddenStyle = isExtra && !expanded ? { display: "none" } : undefined;
              const isInert = isExtra && !contentVisible;
              const motionClass = getExtraRowMotionClass(isExtra);
              const baseCell = `${ROW_H} flex cursor-pointer items-center transition-[opacity,transform] duration-300 motion-reduce:transition-none ${motionClass}`;

              return [
                <Link
                  key={`${exp.slug}-name`}
                  href={href}
                  data-row={exp.slug}
                  style={hiddenStyle}
                  inert={isInert}
                  className={`${baseCell} pr-5 font-semibold md:hidden`}
                >
                  {exp.title}
                </Link>,
                <Link
                  key={`${exp.slug}-date`}
                  href={href}
                  data-row={exp.slug}
                  style={hiddenStyle}
                  inert={isInert}
                  className={`${baseCell} pr-5 text-neutral-600 dark:text-neutral-400`}
                >
                  {exp.dateRange || exp.date}
                </Link>,
                <Link
                  key={`${exp.slug}-loc`}
                  href={href}
                  data-row={exp.slug}
                  style={hiddenStyle}
                  inert={isInert}
                  className={`${baseCell} pr-5 text-neutral-600 dark:text-neutral-400`}
                >
                  {exp.location}
                </Link>,
                <Link
                  key={`${exp.slug}-type`}
                  href={href}
                  data-row={exp.slug}
                  style={hiddenStyle}
                  inert={isInert}
                  className={`${baseCell} pr-5 text-neutral-600 dark:text-neutral-400`}
                >
                  {exp.type}
                </Link>,
                <Link
                  key={`${exp.slug}-area`}
                  href={href}
                  data-row={exp.slug}
                  style={hiddenStyle}
                  inert={isInert}
                  className={`${baseCell} pr-2`}
                >
                  {exp.area && exp.area.length > 0 && (
                    <div className="flex gap-1">
                      {exp.area.map((tag) => {
                        const isHighlighted = tag.startsWith("*");
                        const label = isHighlighted ? tag.slice(1) : tag;
                        return (
                          <span
                            key={tag}
                            className={`inline-block text-sm font-medium px-2 py-0.5 rounded-lg ${
                              isHighlighted
                                ? "bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900"
                                : "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                            }`}
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </Link>,
              ];
            })}

            {allExperiences.map(({ exp }) => [
              <div
                key={`lock-${exp.slug}-name`}
                aria-hidden="true"
                className="pointer-events-none select-none overflow-hidden h-0 pr-5 font-semibold md:hidden"
              >
                {exp.title}
              </div>,
              <div
                key={`lock-${exp.slug}-date`}
                aria-hidden="true"
                className="pointer-events-none select-none overflow-hidden h-0 pr-5"
              >
                {exp.dateRange || exp.date}
              </div>,
              <div
                key={`lock-${exp.slug}-loc`}
                aria-hidden="true"
                className="pointer-events-none select-none overflow-hidden h-0 pr-5"
              >
                {exp.location}
              </div>,
              <div
                key={`lock-${exp.slug}-type`}
                aria-hidden="true"
                className="pointer-events-none select-none overflow-hidden h-0 pr-5"
              >
                {exp.type}
              </div>,
              <div
                key={`lock-${exp.slug}-area`}
                aria-hidden="true"
                className="pointer-events-none select-none overflow-hidden h-0"
              />,
            ])}
          </div>
        </div>
      </div>
      {extraExperiences.length > 0 && (
        <div className="mt-6 flex justify-center">
          <ExpandableToggleButton
            onClick={toggle}
            disabled={isAnimating}
            expanded={expanded}
            label={
              expanded
                ? isEn
                  ? "Show less"
                  : "收起其余经历"
                : isEn
                  ? `View ${extraExperiences.length} more`
                  : `查看其余 ${extraExperiences.length} 段经历`
            }
          />
        </div>
      )}
    </div>
  );
}
