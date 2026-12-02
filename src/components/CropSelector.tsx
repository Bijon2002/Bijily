import type { CropMode } from "../types/media";

interface CropSelectorProps {
  value: CropMode;
  onChange: (mode: CropMode) => void;
}

export function CropSelector({ value, onChange }: CropSelectorProps) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
        Crop mode
      </legend>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-pressed={value === "contain"}
          onClick={() => onChange("contain")}
          className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
            value === "contain"
              ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
              : "border-neutral-300 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          }`}
        >
          Show all
        </button>
        <button
          type="button"
          aria-pressed={value === "cover"}
          onClick={() => onChange("cover")}
          className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
            value === "cover"
              ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
              : "border-neutral-300 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          }`}
        >
          Fill square
        </button>
      </div>
    </fieldset>
  );
}
