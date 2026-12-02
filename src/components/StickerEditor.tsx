import { useEditorStore } from "../stores/editor-store";
import { cleanupVirtualFiles, getFFmpeg, terminateFFmpeg } from "../services/ffmpeg";
import { exportAnimatedSticker } from "../services/sticker-export";
import { exportAudioClip } from "../services/audio-export";
import { VideoPreview } from "./VideoPreview";
import { TrimControls } from "./TrimControls";
import { CropSelector } from "./CropSelector";
import { ProcessingStatus } from "./ProcessingStatus";
import { ResultPanel } from "./ResultPanel";

export function StickerEditor() {
  const {
    file,
    videoUrl,
    duration,
    startTime,
    endTime,
    cropMode,
    status,
    progress,
    stickerUrl,
    stickerSize,
    audioUrl,
    audioSize,
    error,
    setTrim,
    setCropMode,
    setStatus,
    setProgress,
    setResult,
    setError,
    reset,
  } = useEditorStore();

  const handleCreateSticker = async () => {
    if (!file) return;
    setStatus("processing");
    setProgress(0.05);

    const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
    const inputName = `input.${ext}`;
    const stickerName = "output.webp";
    const audioName = "output.mp3";

    try {
      const [{ fetchFile }, ffmpeg] = await Promise.all([
        import("@ffmpeg/util"),
        getFFmpeg((ratio) => setProgress(0.15 + ratio * 0.7)),
      ]);

      setProgress(0.15);
      await ffmpeg.writeFile(inputName, await fetchFile(file));

      const clipDuration = Math.max(0.1, endTime - startTime);
      const stickerBytes = await exportAnimatedSticker(
        ffmpeg,
        inputName,
        stickerName,
        startTime,
        clipDuration,
        cropMode
      );

      setProgress(0.85);
      const audioBytes = await exportAudioClip(
        ffmpeg,
        inputName,
        audioName,
        startTime,
        clipDuration
      );

      await cleanupVirtualFiles(ffmpeg, [inputName, stickerName, audioName]);

      const stickerBlob = new Blob([new Uint8Array(stickerBytes)], { type: "image/webp" });
      const nextStickerUrl = URL.createObjectURL(stickerBlob);

      let nextAudioUrl: string | null = null;
      let nextAudioSize = 0;
      if (audioBytes && audioBytes.byteLength > 0) {
        const audioBlob = new Blob([new Uint8Array(audioBytes)], { type: "audio/mpeg" });
        nextAudioUrl = URL.createObjectURL(audioBlob);
        nextAudioSize = audioBytes.byteLength;
      }

      setResult(nextStickerUrl, stickerBytes.byteLength, nextAudioUrl, nextAudioSize);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while creating your sticker.";
      setError(message);
    }
  };

  const handleCancel = () => {
    terminateFFmpeg();
    setStatus("loaded");
    setProgress(0);
  };

  if (status === "processing") {
    return <ProcessingStatus progress={progress} onCancel={handleCancel} />;
  }

  if (status === "done" && stickerUrl) {
    return (
      <ResultPanel
        stickerUrl={stickerUrl}
        stickerSize={stickerSize}
        audioUrl={audioUrl}
        audioSize={audioSize}
        onStartOver={reset}
      />
    );
  }

  if (!videoUrl) return null;

  return (
    <div className="space-y-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 dark:border-neutral-800 dark:bg-neutral-900/50">
      <VideoPreview
        src={videoUrl}
        startTime={startTime}
        endTime={endTime}
        cropMode={cropMode}
      />

      <TrimControls
        duration={duration}
        startTime={startTime}
        endTime={endTime}
        onChange={setTrim}
      />

      <CropSelector value={cropMode} onChange={setCropMode} />

      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="text-sm font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          Choose another
        </button>

        <button
          type="button"
          onClick={() => void handleCreateSticker()}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-emerald-700 sm:flex-none"
        >
          Create sticker
        </button>
      </div>
    </div>
  );
}
