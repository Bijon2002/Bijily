interface ProcessingStatusProps {
  progress: number;
  onCancel: () => void;
}

export function ProcessingStatus({ progress, onCancel }: ProcessingStatusProps) {
  const percent = Math.round(progress * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-center dark:border-neutral-800 dark:bg-neutral-900/50"
    >
      <p className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
        {percent <= 15
          ? `Loading video engine (first time only)... ${percent}%`
          : `Creating your sticker... ${percent}%`}
      </p>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Everything runs locally in your browser.
      </p>

      <div className="mt-5 h-3 w-full max-w-xs overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="h-full bg-emerald-600 transition-all duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>

      <button
        type="button"
        onClick={onCancel}
        className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-neutral-300 px-5 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
      >
        Cancel
      </button>
    </div>
  );
}
