import { useRef, useState } from "react";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  onWarmup?: () => void;
  error: string | null;
}

export function UploadZone({ onFileSelect, onWarmup, error }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  return (
    <div
      onMouseEnter={onWarmup}
      onFocus={onWarmup}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex min-h-[260px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
        isDragging
          ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30"
          : "border-neutral-300 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900/50"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="mb-3 h-10 w-10 text-emerald-600 dark:text-emerald-400"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
        />
      </svg>

      <p className="text-base font-medium text-neutral-900 dark:text-neutral-100">
        Drop a video here, or choose a file
      </p>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        MP4, MOV, WebM, or GIF. Max 50 MB and 5 minutes.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/webm,image/gif"
        aria-label="Choose video file"
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        Choose video
      </button>

      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="mt-4 text-sm font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
