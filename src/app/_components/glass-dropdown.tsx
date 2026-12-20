"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { RiArrowDownSLine, RiCheckLine } from "react-icons/ri";
import { GLASS_BUTTON } from "./control-styles";

type Props<T extends string | number> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  onReselect?: (value: T) => void;
  prefix?: ReactNode;
};

export function GlassDropdown<T extends string | number>({
  label,
  options,
  value,
  onChange,
  onReselect,
  prefix,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
    const dismiss = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (open && event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (!open) {
      setOpen(true);
      return;
    }
    const items = Array.from(list.current?.querySelectorAll("button") ?? []);
    const index = items.indexOf(event.target as HTMLButtonElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    let next = (index + step + items.length) % items.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = items.length - 1;
    items[next]?.focus();
  }

  return (
    <div
      ref={root}
      onKeyDown={handleKeyDown}
      className="relative flex w-fit max-w-full flex-wrap items-center gap-x-1.5 gap-y-1"
    >
      {prefix}
      <button
        ref={trigger}
        type="button"
        aria-label={`${label} · ${current?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={`${GLASS_BUTTON} max-w-full px-3 text-left ${
          prefix
            ? "min-h-11 max-md:min-h-[34px] max-md:gap-1 max-md:px-2"
            : "min-h-9 text-sm font-medium text-neutral-900 dark:text-neutral-100"
        }`}
      >
        {/* Extend the compact bubble's touch target to 44px without enlarging the glass. */}
        {prefix && <span aria-hidden="true" className="absolute inset-x-0 -inset-y-1.5 md:hidden" />}
        {current?.label}
        <RiArrowDownSLine
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 motion-safe:transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          ref={list}
          id={listId}
          role="listbox"
          aria-label={label}
          className={`liquid-glass-control glass-dropdown-list absolute top-full z-50 mt-1 w-max min-w-[140px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-xl p-1 text-sm tracking-normal ${
            prefix ? "right-0" : "left-0"
          }`}
        >
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                tabIndex={-1}
                onClick={() => {
                  close();
                  if (selected) onReselect?.(option.value);
                  else onChange(option.value);
                }}
                className="flex min-h-11 w-full cursor-pointer touch-manipulation select-none items-center gap-2 rounded-lg px-2 py-1.5 text-left text-neutral-600 hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 aria-selected:bg-neutral-200 aria-selected:font-medium aria-selected:text-neutral-900 motion-safe:transition-colors dark:text-neutral-300 dark:hover:bg-neutral-800 dark:aria-selected:bg-neutral-700 dark:aria-selected:text-neutral-100 [@media(pointer:fine)]:min-h-8"
              >
                <RiCheckLine aria-hidden="true" className={`h-4 w-4 shrink-0 ${selected ? "" : "invisible"}`} />
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
