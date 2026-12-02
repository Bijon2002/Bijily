import { useEffect, useState } from "react";
import { formatFileSize } from "../utils/file-size";

interface ResultPanelProps {
  stickerUrl: string;
  stickerSize: number;
  audioUrl: string | null;
  audioSize: number;
  onStartOver: () => void;
}

export function ResultPanel({
  stickerUrl,
  stickerSize,
  audioUrl,
  audioSize,
  onStartOver,
}: ResultPanelProps) {
  const [canShareFile, setCanShareFile] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.canShare === "function") {
      try {
        const testFile = new File([new Uint8Array([1])], "bijily-sticker.webp", {
          type: "image/webp",
        });
        setCanShareFile(navigator.canShare({ files: [testFile] }));
      } catch {
        setCanShareFile(false);
      }
    }
  }, []);

  const handleShare = async () => {
    try {
      const res = await fetch(stickerUrl);
      const blob = await res.blob();
      const file = new File([blob], "bijily-sticker.webp", { type: "image/webp" });
      await navigator.share({
        files: [file],
        title: "Bijily Sticker",
      });
    } catch {
      // User cancelled share or share failed
    }
  };
  return (
    <div className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-center dark:border-neutral-800 dark:bg-neutral-900/50">
      <div className="aspect-square w-48 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        <img
          src={stickerUrl}
          alt="Animated WebP sticker preview"
          width={512}
          height={512}
          className="h-full w-full object-contain"
        />
      </div>

      <p className="mt-4 text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Sticker size: {formatFileSize(stickerSize)} (512 x 512 WebP)
      </p>

      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <a
          href={stickerUrl}
          download="bijily-sticker.webp"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          Download sticker
        </a>

        {canShareFile ? (
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-600 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:bg-neutral-900 dark:text-emerald-400 dark:hover:bg-neutral-800"
          >
            Share sticker
          </button>
        ) : null}

        {audioUrl ? (
          <a
            href={audioUrl}
            download="bijily-audio.mp3"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
          >
            Download audio ({formatFileSize(audioSize)})
          </a>
        ) : (
          <span className="inline-flex min-h-[44px] items-center px-3 text-sm text-neutral-500 dark:text-neutral-400">
            No audio in this clip
          </span>
        )}
      </div>

      {audioUrl ? (
        <div className="mt-4 w-full max-w-xs">
          <audio
            controls
            src={audioUrl}
            aria-label="Extracted audio preview"
            className="w-full"
          />
        </div>
      ) : null}

      <button
        type="button"
        onClick={onStartOver}
        className="mt-6 inline-flex min-h-[44px] items-center justify-center text-sm font-medium text-neutral-600 underline hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        Start over
      </button>
    </div>
  );
}
