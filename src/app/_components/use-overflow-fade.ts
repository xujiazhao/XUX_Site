"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

const MAX_LEFT_FADE_PX = 36;
const MAX_RIGHT_FADE_PX = 56;

export function useScrollReveal(
  scrollRef: RefObject<HTMLElement | null>,
  depsKey?: string | number,
) {
  const hoveredRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastLeftRef = useRef<number>(-1);
  const lastRightRef = useRef<number>(-1);
  const finePointerRef = useRef(false);

  const applyMaskVars = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const rightGutter = Math.max(0, (window.innerWidth - 1200) / 2);
    const canHoverReveal = hoveredRef.current && finePointerRef.current;

    const overflowPastMain = el.scrollWidth - el.clientWidth - el.scrollLeft;
    const effectiveRightOverflow = canHoverReveal
      ? overflowPastMain - rightGutter
      : overflowPastMain;

    // 1:1 gesture-driven fade widths (no timer transition during scroll, zero React re-renders)
    const nextLeft = Math.round(
      Math.max(0, Math.min(MAX_LEFT_FADE_PX, el.scrollLeft)),
    );
    const nextRight = Math.round(
      Math.max(0, Math.min(MAX_RIGHT_FADE_PX, effectiveRightOverflow)),
    );

    if (nextLeft !== lastLeftRef.current) {
      lastLeftRef.current = nextLeft;
      el.style.setProperty("--fade-left-size", `${nextLeft}px`);
    }
    if (nextRight !== lastRightRef.current) {
      lastRightRef.current = nextRight;
      el.style.setProperty("--fade-right-size", `${nextRight}px`);
    }
  }, [scrollRef]);

  const scheduleUpdate = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      applyMaskVars();
    });
  }, [applyMaskVars]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    finePointerRef.current = mediaQuery.matches;
    const onMediaChange = (event: MediaQueryListEvent) => {
      finePointerRef.current = event.matches;
      scheduleUpdate();
    };
    mediaQuery.addEventListener("change", onMediaChange);

    lastLeftRef.current = -1;
    lastRightRef.current = -1;
    applyMaskVars();
    scheduleUpdate();

    el.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleUpdate)
        : null;
    resizeObserver?.observe(el);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      mediaQuery.removeEventListener("change", onMediaChange);
      el.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, [scrollRef, applyMaskVars, scheduleUpdate, depsKey]);

  const hoverProps = {
    onMouseEnter: () => {
      hoveredRef.current = true;
      scheduleUpdate();
    },
    onMouseLeave: () => {
      hoveredRef.current = false;
      scheduleUpdate();
    },
  };

  return { hoverProps };
}
