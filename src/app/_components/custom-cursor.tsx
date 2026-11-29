"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Persist last known pointer state across [lang] layout remounts so switching
// languages never hides the custom cursor until the mouse moves again.
let lastPointerState: { x: number; y: number; visible: boolean } | null = null;

// Inlined from public/assets/cursor/cursor-arrow.svg and cursor-dot.svg
// to avoid 2 runtime fetch() requests and DOMParser overhead on every load.
const ARROW_PATH_DATA =
  "M1.85295 2.91621C1.85142 1.87952 3.05917 1.31088 3.85726 1.97253L18.1859 13.8515C18.982 14.5115 18.6511 15.8001 17.6356 15.9949L10.2382 17.4143C10.0365 17.453 9.84776 17.5418 9.68944 17.6727L3.88313 22.4699C3.08598 23.1285 1.88193 22.5626 1.8804 21.5285L1.85295 2.91621Z";
const DOT_PATH_DATA =
  "M12 2C17.5228 2 22 6.4772 22 12C22 17.5228 17.5228 22 12 22C6.4772 22 2 17.5228 2 12C2 6.4772 6.4772 2 12 2Z";

const OUTLINE_POINTS = 24;
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

type CursorPoint = { x: number; y: number };

let cachedPolygons: { arrow: string; dot: string } | null = null;

function toPolygon(points: CursorPoint[]) {
  return `polygon(${points
    .map(({ x, y }) => `${x.toFixed(3)}px ${y.toFixed(3)}px`)
    .join(",")})`;
}

function signedArea(points: CursorPoint[]) {
  return points.reduce((area, point, index) => {
    const next = points[(index + 1) % points.length];
    return area + point.x * next.y - next.x * point.y;
  }, 0);
}

function samplePath(pathData: string) {
  const path = document.createElementNS(SVG_NAMESPACE, "path");
  path.setAttribute("d", pathData);
  const length = path.getTotalLength();
  if (!Number.isFinite(length) || length <= 0) {
    throw new Error("Cursor SVG path has no measurable outline");
  }

  return Array.from({ length: OUTLINE_POINTS }, (_, index) => {
    const point = path.getPointAtLength((length * index) / OUTLINE_POINTS);
    return { x: point.x, y: point.y };
  });
}

function alignOutline(reference: CursorPoint[], outline: CursorPoint[]) {
  const matchingDirection =
    signedArea(reference) * signedArea(outline) >= 0
      ? outline
      : [...outline].reverse();
  let bestOffset = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let offset = 0; offset < matchingDirection.length; offset += 1) {
    const distance = reference.reduce((total, point, index) => {
      const candidate =
        matchingDirection[(index + offset) % matchingDirection.length];
      return (
        total + (point.x - candidate.x) ** 2 + (point.y - candidate.y) ** 2
      );
    }, 0);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestOffset = offset;
    }
  }

  return reference.map(
    (_, index) =>
      matchingDirection[(index + bestOffset) % matchingDirection.length],
  );
}

function getCursorPolygons() {
  if (cachedPolygons) return cachedPolygons;
  const arrow = samplePath(ARROW_PATH_DATA);
  const dot = samplePath(DOT_PATH_DATA);
  cachedPolygons = {
    arrow: toPolygon(arrow),
    dot: toPolygon(alignOutline(arrow, dot)),
  };
  return cachedPolygons;
}

const ACTION_SELECTOR = [
  "a",
  "button:not(:disabled)",
  "summary",
  '[role="button"]',
  "label[for]",
  "select:not(:disabled)",
  'input[type="button"]:not(:disabled)',
  'input[type="submit"]:not(:disabled)',
  'input[type="reset"]:not(:disabled)',
  'input[type="checkbox"]:not(:disabled)',
  'input[type="radio"]:not(:disabled)',
  'input[type="file"]:not(:disabled)',
  ".cursor-pointer",
  ".markdown img",
  '[data-cursor="action"]',
].join(",");

const TEXT_SELECTOR = [
  "textarea",
  '[contenteditable="true"]',
  "input:not([type])",
  'input[type="text"]',
  'input[type="email"]',
  'input[type="search"]',
  'input[type="password"]',
  'input[type="url"]',
  'input[type="tel"]',
  'input[type="number"]',
].join(",");

const ARROW_SELECTOR = '[data-cursor="arrow"]';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const shapeRef = useRef<HTMLSpanElement>(null);

  useIsomorphicLayoutEffect(() => {
    const cursor = cursorRef.current;
    const shape = shapeRef.current;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!cursor || !shape || !finePointer.matches) return;

    const root = document.documentElement;
    const isSafari = /^((?!chrome|chromium|crios|android|edg|opr).)*safari/i.test(
      navigator.userAgent,
    );
    let pulseTimer: number | undefined;
    let pulseFrame = 0;
    let arrowPolygon: string | null = null;
    let dotPolygon: string | null = null;
    let actionState = false;
    let hiddenState = false;
    let lastTarget: Element | null = null;

    cursor.dataset.safari = String(isSafari);
    root.classList.add("custom-cursor-enabled");
    root.classList.toggle("safari-engine", isSafari);

    try {
      const polygons = getCursorPolygons();
      arrowPolygon = polygons.arrow;
      dotPolygon = polygons.dot;
      shape.style.setProperty(
        "--custom-cursor-clip",
        cursor.dataset.action === "true" ? dotPolygon : arrowPolygon,
      );
    } catch {
      // Keep the CSS fallback if SVG geometry sampling fails.
    }

    const updateTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element) || target === lastTarget) return;
      lastTarget = target;

      const isAction =
        !target.closest(ARROW_SELECTOR) && Boolean(target.closest(ACTION_SELECTOR));
      const isHidden = Boolean(target.closest(TEXT_SELECTOR));

      if (hiddenState !== isHidden) {
        hiddenState = isHidden;
        cursor.dataset.hidden = String(isHidden);
      }

      if (actionState === isAction) return;
      actionState = isAction;
      cursor.dataset.action = String(isAction);
      const nextPolygon = isAction ? dotPolygon : arrowPolygon;
      if (nextPolygon) {
        shape.style.setProperty("--custom-cursor-clip", nextPolygon);
      }
    };

    const hideCursor = () => {
      lastTarget = null;
      if (lastPointerState) lastPointerState.visible = false;
      cursor.dataset.visible = "false";
      cursor.dataset.pressed = "false";
    };

    // Restore cursor immediately after [lang] layout remounts without waiting
    // for a fresh pointermove event.
    if (lastPointerState?.visible) {
      const { x, y } = lastPointerState;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      cursor.dataset.visible = "true";
      updateTarget(document.elementFromPoint(x, y));
    }

    const handleMove = (event: PointerEvent) => {
      const isAtViewportEdge =
        event.clientX <= 0 ||
        event.clientY <= 0 ||
        event.clientX >= window.innerWidth - 1 ||
        event.clientY >= window.innerHeight - 1;
      if (isAtViewportEdge) {
        hideCursor();
        return;
      }

      lastPointerState = { x: event.clientX, y: event.clientY, visible: true };
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursor.dataset.visible = "true";
      updateTarget(event.target);
    };

    const handleOver = (event: PointerEvent) => updateTarget(event.target);
    const handleViewportExit = (event: PointerEvent | MouseEvent) => {
      if (event.relatedTarget === null) hideCursor();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") hideCursor();
    };
    const handleDown = (event: PointerEvent) => {
      lastPointerState = { x: event.clientX, y: event.clientY, visible: true };
      cursor.dataset.pressed = "true";
      const target = event.target;
      if (
        !(target instanceof Element) ||
        target.closest(ARROW_SELECTOR) ||
        !target.closest(ACTION_SELECTOR)
      ) {
        return;
      }

      window.clearTimeout(pulseTimer);
      window.cancelAnimationFrame(pulseFrame);
      cursor.classList.remove("custom-cursor--pulsing");
      pulseFrame = window.requestAnimationFrame(() => {
        cursor.classList.add("custom-cursor--pulsing");
        pulseTimer = window.setTimeout(() => {
          cursor.classList.remove("custom-cursor--pulsing");
        }, 420);
      });
    };
    const handleUp = () => {
      cursor.dataset.pressed = "false";
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerover", handleOver, { passive: true });
    document.addEventListener("pointerleave", hideCursor);
    document.addEventListener("pointerout", handleViewportExit);
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    window.addEventListener("blur", hideCursor);
    window.addEventListener("pagehide", hideCursor);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearTimeout(pulseTimer);
      window.cancelAnimationFrame(pulseFrame);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerover", handleOver);
      document.removeEventListener("pointerleave", hideCursor);
      document.removeEventListener("pointerout", handleViewportExit);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("blur", hideCursor);
      window.removeEventListener("pagehide", hideCursor);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      root.classList.remove("custom-cursor-enabled", "safari-engine");
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="custom-cursor"
      data-action="false"
      data-hidden="false"
      data-pressed="false"
      data-safari="false"
      data-visible="false"
      aria-hidden="true"
    >
      <span ref={shapeRef} className="custom-cursor__shape">
        <span className="custom-cursor__rim" />
        <span className="custom-cursor__face" />
      </span>
    </div>
  );
}
