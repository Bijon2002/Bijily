export type CropMode = "contain" | "cover";

export type EditorStatus = "idle" | "loaded" | "processing" | "done" | "error";

export interface EditorState {
  file: File | null;
  videoUrl: string | null;
  duration: number;
  hasAudio: boolean;
  startTime: number;
  endTime: number;
  cropMode: CropMode;
  status: EditorStatus;
  progress: number;
  stickerUrl: string | null;
  stickerSize: number;
  audioUrl: string | null;
  audioSize: number;
  error: string | null;
}
