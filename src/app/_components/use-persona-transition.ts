"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { ViewId } from "@/lib/personas";

const EXIT_DURATION_MS = 200;
const ENTER_DURATION_MS = 300;

type ActiveAnimation = {
  frame: number;
  finish: (completed: boolean) => void;
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Mirrors `LanguageTransition` opacity choreography:
 * 1. Linear 200ms fade-out (current opacity -> 0)
 * 2. Commit new view while invisible and settle for 2 frames
 * 3. Cubic ease-out 300ms fade-in (0 -> 1)
 */
export function usePersonaTransition(
  initialView: ViewId,
  contentRef: RefObject<HTMLElement | null>,
) {
  const [selectedView, setSelectedView] = useState<ViewId>(initialView);
  const [displayedView, setDisplayedView] = useState<ViewId>(initialView);

  const displayedRef = useRef<ViewId>(initialView);
  const opacityRef = useRef<number>(1);
  const animRef = useRef<ActiveAnimation | null>(null);
  const settleFramesRef = useRef<number[]>([]);
  const tokenRef = useRef(0);

  const setOpacity = useCallback(
    (value: number) => {
      opacityRef.current = value;
      const el = contentRef.current;
      if (!el) return;
      if (value >= 1) {
        el.style.removeProperty("opacity");
      } else {
        el.style.opacity = String(value);
      }
    },
    [contentRef],
  );

  const cancelOngoing = useCallback(() => {
    if (animRef.current) {
      window.cancelAnimationFrame(animRef.current.frame);
      animRef.current.finish(false);
      animRef.current = null;
    }
    settleFramesRef.current.forEach((id) => window.cancelAnimationFrame(id));
    settleFramesRef.current = [];
  }, []);

  const animateOpacity = useCallback(
    ({
      from,
      to,
      duration,
      easeOut = false,
    }: {
      from: number;
      to: number;
      duration: number;
      easeOut?: boolean;
    }): Promise<boolean> => {
      cancelOngoing();

      if (duration <= 0 || Math.abs(to - from) < 0.001) {
        setOpacity(to);
        return Promise.resolve(true);
      }

      setOpacity(from);

      return new Promise<boolean>((resolve) => {
        const startedAt = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - startedAt) / duration);
          const eased = easeOut ? 1 - Math.pow(1 - progress, 3) : progress;
          setOpacity(from + (to - from) * eased);

          if (progress >= 1) {
            animRef.current = null;
            resolve(true);
            return;
          }

          const frame = window.requestAnimationFrame(tick);
          if (animRef.current) animRef.current.frame = frame;
        };

        const frame = window.requestAnimationFrame(tick);
        animRef.current = { frame, finish: resolve };
      });
    },
    [cancelOngoing, setOpacity],
  );

  const waitTwoFrames = useCallback(
    () =>
      new Promise<void>((resolve) => {
        const first = window.requestAnimationFrame(() => {
          const second = window.requestAnimationFrame(() => {
            settleFramesRef.current = [];
            resolve();
          });
          settleFramesRef.current = [second];
        });
        settleFramesRef.current = [first];
      }),
    [],
  );

  useEffect(() => () => cancelOngoing(), [cancelOngoing]);

  const setImmediate = useCallback(
    (nextId: ViewId) => {
      tokenRef.current += 1;
      cancelOngoing();
      displayedRef.current = nextId;
      setSelectedView(nextId);
      setDisplayedView(nextId);
      setOpacity(1);
    },
    [cancelOngoing, setOpacity],
  );

  const transitionTo = useCallback(
    async (nextId: ViewId) => {
      setSelectedView(nextId);

      const token = ++tokenRef.current;

      if (prefersReducedMotion() || !contentRef.current) {
        cancelOngoing();
        displayedRef.current = nextId;
        setDisplayedView(nextId);
        setOpacity(1);
        return;
      }

      if (displayedRef.current === nextId) {
        const current = opacityRef.current;
        if (current < 1) {
          await animateOpacity({
            from: current,
            to: 1,
            duration: Math.max(80, ENTER_DURATION_MS * (1 - current)),
            easeOut: true,
          });
        }
        return;
      }

      const startOpacity = opacityRef.current;
      const exitDuration = Math.max(40, EXIT_DURATION_MS * startOpacity);
      const exited = await animateOpacity({
        from: startOpacity,
        to: 0,
        duration: exitDuration,
        easeOut: false,
      });

      if (!exited || tokenRef.current !== token) return;

      displayedRef.current = nextId;
      setDisplayedView(nextId);

      await waitTwoFrames();
      if (tokenRef.current !== token) return;

      await animateOpacity({
        from: 0,
        to: 1,
        duration: ENTER_DURATION_MS,
        easeOut: true,
      });
    },
    [animateOpacity, cancelOngoing, contentRef, setOpacity, waitTwoFrames],
  );

  return {
    selectedView,
    displayedView,
    setImmediate,
    transitionTo,
  };
}
