// Shared by buttons and links so navigation keeps its native semantics.
export const GLASS_BUTTON =
  "liquid-glass-control inline-flex cursor-pointer touch-manipulation select-none items-center justify-center gap-1.5 rounded-xl transition-[color,background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:focus-visible:ring-offset-neutral-950";

export const GLASS_ICON_BUTTON =
  `${GLASS_BUTTON} relative h-9 w-9 shrink-0 overflow-hidden text-neutral-900 dark:text-neutral-100 [&>svg]:h-[18px] [&>svg]:w-[18px]`;

export const GLASS_ACTION_BUTTON =
  `${GLASS_BUTTON} liquid-glass-control--strong min-h-11 px-6 text-sm font-medium text-neutral-900 dark:text-neutral-100`;
