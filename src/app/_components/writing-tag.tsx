export function WritingTag({ type }: { type: string }) {
  return (
    <span className="inline-block rounded-lg bg-neutral-200 px-2 py-0.5 text-sm font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
      {type}
    </span>
  );
}
