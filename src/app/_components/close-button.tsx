import { RiCloseLine } from "react-icons/ri";

type Props = {
  label: string;
  onClose: () => void;
  overlay?: boolean;
};

export function CloseButton({ label, onClose, overlay = false }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onClose();
      }}
      className={`inline-flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center transition-colors focus-visible:outline-orange-400 motion-reduce:transition-none ${
        overlay
          ? "absolute right-4 top-4 z-10 rounded-full bg-black/40 text-white/90 hover:bg-black/60 hover:text-white"
          : "rounded-xl text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 [@media(pointer:fine)]:h-9 [@media(pointer:fine)]:w-9"
      }`}
    >
      <RiCloseLine aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}
