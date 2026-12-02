import type { FFmpeg } from "@ffmpeg/ffmpeg";
import type { CropMode } from "../types/media";

export const MAX_STICKER_BYTES = 500 * 1000; // 500 KB strict limit

export interface StickerEncodeAttempt {
  fps: number;
  quality: number;
}

export const STICKER_ATTEMPTS: StickerEncodeAttempt[] = [
  { fps: 15, quality: 75 },
  { fps: 15, quality: 65 },
  { fps: 15, quality: 55 },
  { fps: 15, quality: 45 },
  { fps: 15, quality: 35 },
  { fps: 12, quality: 35 },
  { fps: 10, quality: 30 },
  { fps: 8, quality: 25 },
];

export function buildVideoFilter(cropMode: CropMode, fps: number): string {
  if (cropMode === "contain") {
    return `fps=${fps},scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p`;
  }
  return `fps=${fps},scale=512:512:force_original_aspect_ratio=increase,crop=512:512`;
}

export type EncodeAttemptFn = (attempt: StickerEncodeAttempt) => Promise<Uint8Array>;

/**
 * Runs the size-loop: tries progressively lower quality and fps until the
 * animated WebP fits under MAX_STICKER_BYTES (500 KB).
 */
export async function encodeWithSizeLoop(
  encodeFn: EncodeAttemptFn,
  attempts: StickerEncodeAttempt[] = STICKER_ATTEMPTS
): Promise<Uint8Array> {
  for (const attempt of attempts) {
    const data = await encodeFn(attempt);
    if (data.byteLength <= MAX_STICKER_BYTES) {
      return data;
    }
  }
  throw new Error(
    "This clip is too detailed to fit WhatsApp's 500 KB limit. Try a shorter clip."
  );
}

/**
 * Exports an animated 512x512 WebP sticker from an input file in FFmpeg's virtual FS.
 */
export async function exportAnimatedSticker(
  ffmpeg: FFmpeg,
  inputName: string,
  outputName: string,
  startTime: number,
  duration: number,
  cropMode: CropMode
): Promise<Uint8Array> {
  return encodeWithSizeLoop(async ({ fps, quality }) => {
    const vf = buildVideoFilter(cropMode, fps);
    const exitCode = await ffmpeg.exec([
      "-ss",
      startTime.toFixed(3),
      "-t",
      duration.toFixed(3),
      "-i",
      inputName,
      "-an",
      "-vf",
      vf,
      "-c:v",
      "libwebp",
      "-lossless",
      "0",
      "-compression_level",
      "2",
      "-q:v",
      String(quality),
      "-loop",
      "0",
      "-preset",
      "default",
      "-y",
      outputName,
    ]);

    if (exitCode !== 0) {
      throw new Error("Could not convert this video into an animated sticker.");
    }

    const fileData = await ffmpeg.readFile(outputName);
    if (typeof fileData === "string") {
      throw new Error("Unexpected text output from FFmpeg.");
    }
    return fileData;
  });
}
