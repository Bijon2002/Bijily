export function Header() {
  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white"
          >
            B
          </span>
          <span>Bijily</span>
        </a>
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          100% in your browser
        </span>
      </div>
    </header>
  );
}
