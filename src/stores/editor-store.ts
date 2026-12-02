import { create } from "zustand";
import type { CropMode, EditorState, EditorStatus } from "../types/media";
import { MAX_CLIP_DURATION_SECONDS } from "../services/media-validation";

interface EditorActions {
  setFileLoaded: (file: File, videoUrl: string, duration: number, hasAudio: boolean) => void;
  setTrim: (startTime: number, endTime: number) => void;
  setCropMode: (cropMode: CropMode) => void;
  setStatus: (status: EditorStatus) => void;
  setProgress: (progress: number) => void;
  setResult: (
    stickerUrl: string,
    stickerSize: number,
    audioUrl: string | null,
    audioSize: number
  ) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: EditorState = {
  file: null,
  videoUrl: null,
  duration: 0,
  hasAudio: true,
  startTime: 0,
  endTime: 0,
  cropMode: "contain",
  status: "idle",
  progress: 0,
  stickerUrl: null,
  stickerSize: 0,
  audioUrl: null,
  audioSize: 0,
  error: null,
};

function revokeIfPresent(url: string | null) {
  if (url && typeof URL.revokeObjectURL === "function") {
    URL.revokeObjectURL(url);
  }
}

export const useEditorStore = create<EditorState & EditorActions>((set, get) => ({
  ...initialState,

  setFileLoaded: (file, videoUrl, duration, hasAudio) => {
    const prev = get();
    revokeIfPresent(prev.videoUrl);
    revokeIfPresent(prev.stickerUrl);
    revokeIfPresent(prev.audioUrl);

    const endTime = Math.min(duration, MAX_CLIP_DURATION_SECONDS);
    set({
      ...initialState,
      file,
      videoUrl,
      duration,
      hasAudio,
      startTime: 0,
      endTime,
      cropMode: prev.cropMode,
      status: "loaded",
    });
  },

  setTrim: (startTime, endTime) => {
    const { duration } = get();
    const clampedStart = Math.max(0, Math.min(startTime, duration));
    const clampedEnd = Math.max(
      clampedStart + 0.1,
      Math.min(endTime, clampedStart + MAX_CLIP_DURATION_SECONDS, duration)
    );
    set({ startTime: clampedStart, endTime: clampedEnd });
  },

  setCropMode: (cropMode) => set({ cropMode }),

  setStatus: (status) => set({ status }),

  setProgress: (progress) => set({ progress: Math.max(0, Math.min(1, progress)) }),

  setResult: (stickerUrl, stickerSize, audioUrl, audioSize) =>
    set({
      stickerUrl,
      stickerSize,
      audioUrl,
      audioSize,
      status: "done",
      progress: 1,
      error: null,
    }),

  setError: (error) =>
    set((state) => ({
      error,
      status: state.file ? "loaded" : "idle",
      progress: 0,
    })),

  reset: () => {
    const prev = get();
    revokeIfPresent(prev.videoUrl);
    revokeIfPresent(prev.stickerUrl);
    revokeIfPresent(prev.audioUrl);
    set({ ...initialState });
  },
}));
