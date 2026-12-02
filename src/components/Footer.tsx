export function Footer() {
  return (
    <footer className="mt-20 border-t border-neutral-200 py-8 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between">
        <p>Bijily processes all videos locally on your device.</p>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-4">
          <a href="/whatsapp-sticker-maker" className="hover:underline">
            WhatsApp Sticker Maker
          </a>
          <a href="/video-to-sticker" className="hover:underline">
            Video to Sticker
          </a>
          <a href="/gif-to-sticker" className="hover:underline">
            GIF to Sticker
          </a>
          <a href="/privacy" className="hover:underline">
            Privacy
          </a>
        </nav>
      </div>
    </footer>
  );
}
