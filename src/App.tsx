import { lazy, Suspense } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { UploadZone } from "./components/UploadZone";
import { HowItWorks } from "./components/HowItWorks";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { useEditorStore } from "./stores/editor-store";
import {
  validateMediaFile,
  validateVideoDuration,
} from "./services/media-validation";

const StickerEditor = lazy(() =>
  import("./components/StickerEditor").then((m) => ({
    default: m.StickerEditor,
  }))
);

function readVideoMetadata(
  url: string
): Promise<{ duration: number; hasAudio: boolean }> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      resolve({ duration: video.duration, hasAudio: true });
    };
    video.onerror = () => {
      reject(new Error("Could not load this video file."));
    };
    video.src = url;
  });
}

export function App() {
  const { status, error, setFileLoaded, setError } = useEditorStore();

  const handleFileSelect = async (file: File) => {
    setError(null);
    const fileCheck = await validateMediaFile(file);
    if (!fileCheck.valid) {
      setError(fileCheck.error ?? "Invalid file.");
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const { duration, hasAudio } = await readVideoMetadata(url);
      const durationCheck = validateVideoDuration(duration);
      if (!durationCheck.valid) {
        URL.revokeObjectURL(url);
        setError(durationCheck.error ?? "Video is too long.");
        return;
      }
      setFileLoaded(file, url, duration, hasAudio);
    } catch (err) {
      URL.revokeObjectURL(url);
      setError(
        err instanceof Error ? err.message : "Could not read this video."
      );
    }
  };

  const handleWarmup = () => {
    void import("./services/ffmpeg").then((m) => m.getFFmpeg()).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <Hero />
        <section aria-label="Sticker maker tool" className="mt-8">
          {status === "idle" ? (
            <UploadZone
              onFileSelect={(f) => void handleFileSelect(f)}
              onWarmup={handleWarmup}
              error={error}
            />
          ) : (
            <Suspense
              fallback={
                <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-400">
                  Loading editor...
                </div>
              }
            >
              <StickerEditor />
            </Suspense>
          )}
        </section>
        <HowItWorks />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
