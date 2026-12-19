"use client";

import Link from "next/link";
import { COLLABORATION_NOTE_EN, COLLABORATION_NOTE_ZH } from "@/lib/constants";
import {
  DEFAULT_VIEW_ID,
  LENSES,
  LENS_LIST,
  type ViewId,
} from "@/lib/personas";
import { Tooltip } from "./tooltip";
import { useScrollReveal } from "./use-overflow-fade";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RiArrowDownSLine, RiCheckLine, RiCloseLine } from "react-icons/ri";

type Props = {
  lang: string;
  viewId?: ViewId;
  onSelectView?: (viewId: ViewId) => void;
  hideHeading?: boolean;
  hideSubtitle?: boolean;
};

const ANIM_DURATION = 200; // ms, keep in sync with CSS duration-200

export const CONTACT_ACTION_CLASS =
  "liquid-glass-control inline-flex h-11 md:h-10 w-full appearance-none select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-1 md:px-5 text-sm font-normal text-neutral-900 transition-[color,background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-neutral-100 dark:focus-visible:ring-offset-neutral-950 md:w-auto";

const AMBIENT_CYCLE_IDS: ViewId[] = ["ai", "consumer", "fintech", "life"];
const WEIGHT_TRANSITION_MS = 220;
const COLLAPSE_DURATION_MS = 420;

// Exact cubic-bezier evaluator matching CSS `cubic-bezier(x1, y1, x2, y2)`
function makeCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sample = (a: number, b: number, t: number) =>
    ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const slope = (a: number, b: number, t: number) =>
    3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sample(x1, x2, t) - x;
      if (Math.abs(err) < 1e-5) break;
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sample(y1, y2, Math.max(0, Math.min(1, t)));
  };
}

// Matches `.animated-weight-link` / `.bubble-specialty-text` (220ms cubic-bezier(0.2, 0, 0, 1))
const easeWeight = makeCubicBezier(0.2, 0, 0, 1);
const easeCollapse = makeCubicBezier(0.22, 1, 0.36, 1);

type CollapseState = {
  id: ViewId;
  shiftX: number;
  active: boolean;
};

type SwitcherProps = Pick<Props, "lang" | "viewId" | "onSelectView">;

export function SubtitleLensSwitcher(props: SwitcherProps) {
  return (
    <>
      <CompactLensSwitcher {...props} />
      <DesktopLensSwitcher {...props} />
    </>
  );
}

function CompactLensSwitcher({
  lang,
  viewId = DEFAULT_VIEW_ID,
  onSelectView,
}: SwitcherProps) {
  const locale = lang === "en" ? "en" : "zh";
  const label = locale === "en" ? "Switch specialty" : "切换专长视角";
  const [open, setOpen] = useState(false);
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="compact-lenses relative z-20 mb-5 flex w-fit max-w-full flex-wrap items-center gap-x-1.5 gap-y-1 text-lg tracking-tight"
    >
      <span className="text-[#b85b09] dark:text-[#ee9933]">
        {locale === "en" ? "Full-stack Designer" : "全栈设计师"} &amp;
      </span>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label} · ${LENSES[viewId].label[locale]}`}
        onClick={() => setOpen((current) => !current)}
        className="liquid-glass-control inline-flex min-h-11 max-w-full cursor-pointer touch-manipulation select-none items-center gap-1.5 rounded-xl px-3 text-left font-medium text-[#b85b09] transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 motion-reduce:transition-none dark:text-[#ee9933]"
      >
        {LENSES[viewId].label[locale]}
        <RiArrowDownSLine
          aria-hidden="true"
          className={`h-5 w-5 shrink-0 motion-safe:transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={listId}
        role="group"
        aria-label={label}
        hidden={!open}
        className="liquid-glass-panel !absolute right-0 top-full mt-1.5 w-full rounded-xl p-1 sm:max-w-[280px]"
      >
        {LENS_LIST.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === viewId}
            onClick={() => {
              setOpen(false);
              trigger.current?.focus({ preventScroll: true });
              if (id !== viewId) onSelectView?.(id);
            }}
            className="flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-between rounded-lg px-3 text-left text-base hover:bg-neutral-100 aria-pressed:bg-neutral-100 aria-pressed:font-medium aria-pressed:text-[#af5200] dark:hover:bg-neutral-800 dark:aria-pressed:bg-neutral-800 dark:aria-pressed:text-[#ffb358]"
          >
            {label[locale]}
            {id === viewId && <RiCheckLine aria-hidden="true" className="h-5 w-5" />}
          </button>
        ))}
      </div>
    </div>
  );
}

function DesktopLensSwitcher({
  lang,
  viewId = DEFAULT_VIEW_ID,
  onSelectView,
}: SwitcherProps) {
  const isEn = lang === "en";
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const prefixRef = useRef<HTMLSpanElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Map<ViewId, HTMLButtonElement>>(new Map());
  const closeTimerRef = useRef<number | null>(null);
  const collapseTimerRef = useRef<number | null>(null);
  const collapseRafRef = useRef<number | null>(null);
  const bubbleRafRef = useRef<number | null>(null);
  const bubblePosRef = useRef<{ left: number; width: number } | null>(null);
  const suppressReopenUntilLeaveRef = useRef(false);
  const dragStateRef = useRef<{
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);
  const openedAtRef = useRef(0);
  const prevTargetRef = useRef<ViewId>(viewId);
  const prevAmbientRef = useRef<number>(0);
  const prevViewRef = useRef<ViewId>(viewId);

  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [collapseState, setCollapseState] = useState<CollapseState | null>(null);
  const [leadingView, setLeadingView] = useState<ViewId>(viewId);
  const [hoveredView, setHoveredView] = useState<ViewId | null>(null);
  const [hasPicked, setHasPicked] = useState(() => viewId !== DEFAULT_VIEW_ID);
  const [bubbleReady, setBubbleReady] = useState(false);

  // Ambient letter-bounce teaser inside slot 0 before the visitor makes a manual pick
  const [ambientIdx, setAmbientIdx] = useState(0);
  const [ambientAnimKey, setAmbientAnimKey] = useState(0);

  // Active specialty always anchors slot 0 when settled so re-hover never shifts or flickers
  const orderedLenses = useMemo(() => {
    const lead = LENS_LIST.find((item) => item.id === leadingView);
    if (!lead) return LENS_LIST;
    return [lead, ...LENS_LIST.filter((item) => item.id !== leadingView)];
  }, [leadingView]);

  const paintBubble = useCallback((left: number, width: number) => {
    bubblePosRef.current = { left, width };
    const el = bubbleRef.current;
    if (!el) return;
    el.style.width = `${width}px`;
    el.style.transform = `translateX(${left}px)`;
  }, []);

  const stopBubbleRaf = useCallback(() => {
    if (bubbleRafRef.current !== null) {
      window.cancelAnimationFrame(bubbleRafRef.current);
      bubbleRafRef.current = null;
    }
  }, []);

  const cancelTimers = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    if (collapseRafRef.current !== null) {
      window.cancelAnimationFrame(collapseRafRef.current);
      collapseRafRef.current = null;
    }
    stopBubbleRaf();
  }, [stopBubbleRaf]);

  useEffect(() => cancelTimers, [cancelTimers]);

  // Sync external view changes (URL / browser history)
  useEffect(() => {
    if (prevViewRef.current !== viewId) {
      prevViewRef.current = viewId;
      if (viewId !== DEFAULT_VIEW_ID) setHasPicked(true);
      if (!collapseTimerRef.current) setLeadingView(viewId);
    }
  }, [viewId]);

  const openSwitcher = useCallback(
    (force = false) => {
      if (!force && suppressReopenUntilLeaveRef.current) return;
      if (force) suppressReopenUntilLeaveRef.current = false;
      cancelTimers();
      setCollapseState(null);
      if (!isExpanded) {
        openedAtRef.current = performance.now();
      }
      setIsExpanded(true);
    },
    [cancelTimers, isExpanded],
  );

  const collapseTo = useCallback(
    (targetId: ViewId) => {
      cancelTimers();

      const btn = tabRefs.current.get(targetId);
      const fromLeft = btn?.offsetLeft ?? 0;
      const liveWidth = btn?.getBoundingClientRect().width ?? 0;

      // Smoothly return horizontal scroll flush to the left edge
      scrollContainerRef.current?.scrollTo({ left: 0, behavior: "smooth" });

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const wasOpen = isExpanded || collapseState !== null;
      setIsExpanded(false);
      setHoveredView(null);

      if (reducedMotion || !wasOpen) {
        setCollapseState(null);
        setLeadingView(targetId);
        if (liveWidth > 0) paintBubble(0, liveWidth);
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollLeft = 0;
        }
        return;
      }

      const startLeft = bubblePosRef.current?.left ?? fromLeft;
      const startWidth = bubblePosRef.current?.width ?? liveWidth;

      // Frame 0: lock chosen tab and bubble at their exact current slot position
      setCollapseState({ id: targetId, shiftX: -fromLeft, active: false });
      if (startWidth > 0) paintBubble(startLeft, startWidth);

      // Frame 1: glide chosen tab + Liquid Glass bubble smoothly left in unison to x = 0,
      // while tracking the chosen word's font-weight relaxing 600 -> 400 in real time
      collapseRafRef.current = window.requestAnimationFrame(() => {
        collapseRafRef.current = window.requestAnimationFrame(() => {
          collapseRafRef.current = null;
          setCollapseState((prev) => (prev ? { ...prev, active: true } : null));

          const startTime = performance.now();
          const tickCollapse = (now: number) => {
            const p = Math.min(1, (now - startTime) / COLLAPSE_DURATION_MS);
            const e = easeCollapse(p);
            const targetBtn = tabRefs.current.get(targetId);
            const currentTargetWidth =
              targetBtn?.getBoundingClientRect().width ?? startWidth;
            const curLeft = startLeft + (0 - startLeft) * e;
            const curWidth =
              startWidth + (currentTargetWidth - startWidth) * e;
            paintBubble(curLeft, curWidth);

            if (p < 1) {
              bubbleRafRef.current = window.requestAnimationFrame(tickCollapse);
            } else {
              bubbleRafRef.current = null;
            }
          };
          bubbleRafRef.current = window.requestAnimationFrame(tickCollapse);
        });
      });

      // After glide finishes, anchor targetId at slot 0 in the same render (0px handoff)
      collapseTimerRef.current = window.setTimeout(() => {
        collapseTimerRef.current = null;
        stopBubbleRaf();
        setCollapseState(null);
        setLeadingView(targetId);
        const targetBtn = tabRefs.current.get(targetId);
        if (targetBtn) {
          paintBubble(0, targetBtn.getBoundingClientRect().width);
        }
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollLeft = 0;
        }
        if (
          !prefixRef.current?.matches(":hover") &&
          !targetBtn?.matches(":hover")
        ) {
          suppressReopenUntilLeaveRef.current = false;
        }
      }, COLLAPSE_DURATION_MS + 40);
    },
    [cancelTimers, collapseState, isExpanded, paintBubble, stopBubbleRaf],
  );

  const scheduleCloseSwitcher = useCallback(() => {
    suppressReopenUntilLeaveRef.current = false;
    if (!isExpanded || dragStateRef.current) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      if (dragStateRef.current) return;
      collapseTo(viewId);
    }, 90);
  }, [collapseTo, isExpanded, viewId]);

  // Press-and-drag horizontal scroll for mouse users when expanded row overflows
  const handleScrollPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!isExpanded || event.button !== 0 || event.pointerType !== "mouse") {
        return;
      }
      const el = scrollContainerRef.current;
      if (!el || el.scrollWidth <= el.clientWidth + 1) return;

      dragStateRef.current = {
        startX: event.clientX,
        startScrollLeft: el.scrollLeft,
        moved: false,
      };
    },
    [isExpanded],
  );

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      const drag = dragStateRef.current;
      const el = scrollContainerRef.current;
      if (!drag || !el) return;

      const dx = event.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true;
        setIsDragging(true);
      }
      if (drag.moved) {
        el.scrollLeft = drag.startScrollLeft - dx;
      }
    };

    const endDrag = (event: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;
      const wasDragged = drag.moved;
      dragStateRef.current = null;
      setIsDragging(false);

      if (wasDragged) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 0);
      }

      // If pointer was released outside the switcher container, collapse cleanly
      const container = scrollContainerRef.current;
      if (container && !container.contains(event.target as Node)) {
        suppressReopenUntilLeaveRef.current = false;
        collapseTo(viewId);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [collapseTo, viewId]);

  // Allow mouse-wheel horizontal scrolling while hovering an overflowing expanded row
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !isExpanded) return;

    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      if (delta === 0) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      const next = Math.max(0, Math.min(maxScroll, el.scrollLeft + delta));
      if (next !== el.scrollLeft) {
        event.preventDefault();
        el.scrollLeft = next;
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [isExpanded]);

  // Ambient letter-bounce cycling at rest before manual pick (does not mutate page content)
  useEffect(() => {
    if (isExpanded || collapseState !== null || hasPicked) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      if (!rowRef.current?.offsetWidth || document.documentElement.classList.contains("theme-switching")) return;
      setAmbientIdx((prev) => (prev + 1) % AMBIENT_CYCLE_IDS.length);
      setAmbientAnimKey((prev) => prev + 1);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [isExpanded, collapseState, hasPicked]);

  // Close on outside tap or Escape (supports touch & keyboard users)
  useEffect(() => {
    if (!isExpanded) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rowRef.current?.contains(event.target as Node)) {
        suppressReopenUntilLeaveRef.current = false;
        collapseTo(viewId);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        suppressReopenUntilLeaveRef.current = false;
        collapseTo(viewId);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isExpanded, collapseTo, viewId]);

  const isRestingAmbient = !isExpanded && !collapseState && !hasPicked;
  const ambientViewId = AMBIENT_CYCLE_IDS[ambientIdx];
  const targetView = hoveredView ?? viewId;

  const measureActiveBubble = useCallback(() => {
    const id = isExpanded ? targetView : leadingView;
    const btn = tabRefs.current.get(id);
    if (!btn) return null;
    return {
      left: isExpanded ? btn.offsetLeft : 0,
      width: btn.getBoundingClientRect().width,
    };
  }, [isExpanded, leadingView, targetView]);

  // Unified 120fps rAF bubble driver:
  // - Same tab expanding/contracting (400 <-> 600): tracks live sub-pixel width 1:1 with zero lag
  // - Switching tabs or ambient cycle: interpolates on the exact 220ms cubic-bezier(0.2, 0, 0, 1)
  //   curve as `.bubble-specialty-text`, tracking the target tab's live font-weight width
  useLayoutEffect(() => {
    if (collapseState !== null) return;
    stopBubbleRaf();

    const target = measureActiveBubble();
    if (!target) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prevPos = bubblePosRef.current;
    const targetChanged = prevTargetRef.current !== targetView;
    const ambientChanged = prevAmbientRef.current !== ambientIdx;
    prevTargetRef.current = targetView;
    prevAmbientRef.current = ambientIdx;

    if (!prevPos || reducedMotion) {
      paintBubble(target.left, target.width);
      setBubbleReady(true);
      return;
    }

    setBubbleReady(true);
    const startLeft = prevPos.left;
    const startWidth = prevPos.width;
    const shouldInterpolate = targetChanged || ambientChanged;
    const startTime = performance.now();

    // Run slightly past 220ms so final sub-pixel font-weight settle is captured cleanly
    const totalTrackMs = WEIGHT_TRANSITION_MS + 40;

    const tick = (now: number) => {
      const live = measureActiveBubble();
      if (!live) {
        bubbleRafRef.current = null;
        return;
      }

      const elapsed = now - startTime;
      if (shouldInterpolate) {
        const p = Math.min(1, elapsed / WEIGHT_TRANSITION_MS);
        const e = easeWeight(p);
        paintBubble(
          startLeft + (live.left - startLeft) * e,
          startWidth + (live.width - startWidth) * e,
        );
      } else {
        // Same tab: CSS font-weight is already running 220ms cubic-bezier(0.2, 0, 0, 1),
        // so mirror its live width 1:1 with zero double-easing lag.
        paintBubble(live.left, live.width);
      }

      if (elapsed < totalTrackMs) {
        bubbleRafRef.current = window.requestAnimationFrame(tick);
      } else {
        paintBubble(live.left, live.width);
        bubbleRafRef.current = null;
      }
    };

    if (!shouldInterpolate) {
      paintBubble(target.left, target.width);
    }
    bubbleRafRef.current = window.requestAnimationFrame(tick);

    return () => stopBubbleRaf();
  }, [
    isExpanded,
    collapseState,
    leadingView,
    targetView,
    ambientIdx,
    lang,
    measureActiveBubble,
    paintBubble,
    stopBubbleRaf,
  ]);

  useEffect(() => {
    const onResize = () => {
      if (collapseState !== null) return;
      const box = measureActiveBubble();
      if (box) paintBubble(box.left, box.width);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [collapseState, measureActiveBubble, paintBubble]);

  const handleTabClick = (id: ViewId, isSlot0: boolean) => {
    if (suppressNextClickRef.current) return;
    // Touch tap on collapsed slot 0 fires synthetic mouseenter right before click;
    // ignore the opening tap so mobile users can actually pick another specialty.
    if (isSlot0 && (!isExpanded || performance.now() - openedAtRef.current < 240)) {
      if (!isExpanded) openSwitcher(true);
      return;
    }
    setHasPicked(true);
    suppressReopenUntilLeaveRef.current = true;
    if (id !== viewId) {
      onSelectView?.(id);
    }
    collapseTo(id);
  };

  const isScrollable = isExpanded || collapseState !== null;
  const { hoverProps: scrollRevealHoverProps } = useScrollReveal(
    scrollContainerRef,
    `${lang}-${leadingView}-${isScrollable ? 1 : 0}`,
  );

  return (
    <div
      ref={scrollContainerRef}
      onPointerDown={handleScrollPointerDown}
      {...scrollRevealHoverProps}
      className={`desktop-lenses scroll-reveal-row mb-8 -ml-3 pl-3 pr-3 py-1.5 select-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        isScrollable
          ? "pointer-events-auto overflow-x-auto"
          : "pointer-events-none overflow-x-hidden"
      } ${isDragging ? "cursor-grabbing" : ""}`}
    >
      <div
        ref={rowRef}
        onMouseLeave={scheduleCloseSwitcher}
        className={`inline-flex w-max flex-nowrap items-center whitespace-nowrap text-xl md:text-3xl tracking-tight ${
          isScrollable ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Anchored left prefix — always brand orange, fixed at x=0 */}
        <span
          ref={prefixRef}
          onMouseEnter={() => openSwitcher()}
          onClick={() => openSwitcher(true)}
          className="pointer-events-auto inline-flex shrink-0 cursor-pointer select-none items-center py-1.5 font-normal text-[#EE9933]"
        >
          <span>{isEn ? "Full-stack Designer" : "全栈设计师"}</span>
          <span aria-hidden="true" className="ml-[0.26em] mr-[0.2em]">
            &amp;
          </span>
        </span>

        {/* Single-layer specialty track — slot 0 never fades out on hover (zero flicker) */}
        <div
          role="tablist"
          aria-label={isEn ? "Switch specialty" : "切换专长视角"}
          className="relative inline-flex flex-nowrap items-center"
        >
          {/* Persistent single Liquid Glass bubble driven directly at 120fps in rAF */}
          <span
            ref={bubbleRef}
            aria-hidden="true"
            className={`liquid-glass-control pointer-events-none absolute top-0 bottom-0 left-0 rounded-2xl ${
              bubbleReady ? "opacity-100" : "opacity-0"
            }`}
          />

          {orderedLenses.map((lens, idx) => {
            const isSlot0 = idx === 0;
            const isCollapsingTarget = collapseState?.id === lens.id;
            const isActive = collapseState
              ? isCollapsingTarget
              : lens.id === viewId;
            const isInBubble = collapseState
              ? isCollapsingTarget
              : isExpanded
                ? lens.id === targetView
                : isSlot0;
            const isHoveredInBubble = isExpanded && lens.id === targetView;

            const showAmbientTeaser = isSlot0 && isRestingAmbient;
            const displayLabel = showAmbientTeaser
              ? isEn
                ? LENSES[ambientViewId].label.en
                : LENSES[ambientViewId].label.zh
              : isEn
                ? lens.label.en
                : lens.label.zh;
            const isBouncing = showAmbientTeaser && ambientAnimKey > 0;

            const isVisible =
              isExpanded || (collapseState ? isCollapsingTarget : isSlot0);

            const buttonStyle: React.CSSProperties = collapseState
              ? isCollapsingTarget
                ? {
                    opacity: 1,
                    visibility: "visible",
                    transform: collapseState.active
                      ? `translateX(${collapseState.shiftX}px)`
                      : "translateX(0px)",
                    transition: collapseState.active
                      ? `transform ${COLLAPSE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                      : "none",
                  }
                : {
                    opacity: 0,
                    visibility: "hidden",
                    transition:
                      "opacity 150ms ease-out, visibility 0ms linear 150ms",
                  }
              : isSlot0
                ? { opacity: 1, visibility: "visible" }
                : {
                    opacity: isExpanded ? 1 : 0,
                    visibility: isExpanded ? "visible" : "hidden",
                    transition: isExpanded
                      ? "opacity 180ms ease-out"
                      : "opacity 150ms ease-out, visibility 0ms linear 150ms",
                  };

            return (
              <button
                key={lens.id}
                ref={(node) => {
                  if (node) tabRefs.current.set(lens.id, node);
                  else tabRefs.current.delete(lens.id);
                }}
                type="button"
                role="tab"
                tabIndex={isVisible ? 0 : -1}
                aria-selected={isActive}
                aria-hidden={!isVisible}
                onMouseEnter={() => {
                  if (dragStateRef.current?.moved) return;
                  if (!isExpanded && !isSlot0) return;
                  openSwitcher();
                  setHoveredView(lens.id);
                }}
                onFocus={() => {
                  if (!isExpanded && !isSlot0) return;
                  openSwitcher();
                  setHoveredView(lens.id);
                }}
                onClick={() => handleTabClick(lens.id, isSlot0)}
                style={buttonStyle}
                className={`relative z-10 inline-flex shrink-0 items-center whitespace-nowrap rounded-2xl px-3 py-1.5 text-xl md:text-3xl tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933] motion-reduce:!transition-none ${
                  isVisible
                    ? isDragging
                      ? "pointer-events-auto cursor-grabbing"
                      : "pointer-events-auto cursor-pointer"
                    : "pointer-events-none"
                }`}
              >
                {/* SSR fallback glass bubble on slot 0 before client hydration measures bubbleRef */}
                {!bubbleReady && isSlot0 && (
                  <span
                    aria-hidden="true"
                    className="liquid-glass-control pointer-events-none absolute inset-0 rounded-2xl"
                  />
                )}

                {/* Visible specialty text — naturally bolds 400 -> 600 on hover and pushes following items right */}
                <span
                  key={
                    showAmbientTeaser
                      ? `${ambientViewId}-${ambientAnimKey}`
                      : lens.id
                  }
                  className={`relative z-10 inline-flex items-center bubble-specialty-text ${
                    isInBubble
                      ? isHoveredInBubble
                        ? "bubble-specialty-text--hovered text-[#EE9933]"
                        : "text-[#EE9933]"
                      : "text-neutral-400 dark:text-neutral-500"
                  }`}
                >
                  {isBouncing
                    ? displayLabel.split("").map((char, charIdx) => (
                        <span
                          key={`${char}-${charIdx}`}
                          className="inline-block animate-letter-bounce"
                          style={{ animationDelay: `${charIdx * 35}ms` }}
                        >
                          {char === " " ? "\u00A0" : char}
                        </span>
                      ))
                    : displayLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ViewBio({ lang, viewId }: { lang: string; viewId: ViewId }) {
  const isEn = lang === "en";

  if (viewId === "ai") {
    return isEn ? (
      <>
        I am a Full-stack Designer and AI Product Manager who bridges product strategy, UX craft, and front-end code to ship AI products. I’m currently Product Manager for Medeo at{" "}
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
        我是一名全栈设计师与 AI 产品经理，擅长从用户意图与商业目标出发定义 AI 产品方向，并用设计、原型与前端代码推动落地。目前在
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

  if (viewId === "fintech") {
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

  if (viewId === "consumer") {
    return isEn ? (
      <>
        I craft resonant consumer experiences for everyday users—from high-DAU surfaces like{" "}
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
        我热衷于为大众用户打造克制而有温度的消费级体验。曾负责百万日活的支付宝{" "}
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

  if (viewId === "life") {
    return isEn ? (
      <>
        Away from screens and product roadmaps, I’m a devoted pet person who loves wandering with a camera—and keeping my hands warm with sketching and 3D craft. No metrics here, just travel notes, pets, photography, and visual studies.
      </>
    ) : (
      <>
        工作之外，我是一个重度猫奴，也喜欢带着相机在旅途中记录光影，偶尔翻翻当年打磨手绘、建模与渲染的基本功。这里没有 KPI 和路线图，只有随记、小动物、摄影和纯粹的视觉作品。
      </>
    );
  }

  // Default "all" overview
  return isEn ? (
    <>
      I am an AI product designer and builder. I connect user needs with business goals to shape product direction, simplify complex experiences, and bring ideas to life. I’m currently a Product Manager for Medeo at{" "}
      <Link href="/en/experience/one2x" className="animated-weight-link underline">
        ONE2X
      </Link>
      , with previous experience at{" "}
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
      我是一名 AI 产品设计师与开发者，擅长结合用户需求与商业目标判断产品方向、收敛体验，并推动落地。目前在
      <Link href="/zh/experience/one2x" className="animated-weight-link underline">
        ONE2X
      </Link>
      担任 Medeo 产品经理，曾就职于
      <Link href="/zh/experience/microsoft" className="animated-weight-link underline">
        微软
      </Link>
      与
      <Link href="/zh/experience/ant-international" className="animated-weight-link underline">
        蚂蚁国际
      </Link>
      。
    </>
  );
}

export function SelfIntro({
  lang,
  viewId = DEFAULT_VIEW_ID,
  onSelectView,
  hideHeading = false,
  hideSubtitle = false,
}: Props) {
  const isEn = lang === "en";
  const resumeHref = `/${lang}/resume?variant=${LENSES[viewId].resumeVariant}`;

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
      className={`flex-col md:flex-row flex items-start md:justify-between mb-12 md:mb-20 ${
        hideHeading ? "mt-0" : "mt-16"
      }`}
    >
      <div className="w-full min-w-0">
        {!hideHeading && (
          <h1 className="text-5xl md:text-8xl font-bold tracking-tighter leading-tight md:pr-8 mb-2">
            {isEn ? "Jiazhao Xu" : "许嘉昭"}
          </h1>
        )}

        {!hideSubtitle && (
          <SubtitleLensSwitcher
            lang={lang}
            viewId={viewId}
            onSelectView={onSelectView}
          />
        )}

        <div className="text-base md:text-lg leading-relaxed mb-5 md:mb-4">
          <p className="mb-4">
            <ViewBio lang={lang} viewId={viewId} />
          </p>
          {viewId !== "life" && (
            <p className="mb-4">
              {isEn ? COLLABORATION_NOTE_EN : COLLABORATION_NOTE_ZH}
            </p>
          )}
        </div>
        {viewId !== "life" && (
          <div className="grid grid-cols-2 min-[360px]:grid-cols-4 md:inline-flex md:flex-nowrap gap-2 md:gap-3 text-sm">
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
        )}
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
