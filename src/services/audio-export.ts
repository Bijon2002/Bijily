import type { FFmpeg } from "@ffmpeg/ffmpeg";

/**
 * Extracts the audio track for the selected time range as an MP3 file.
 * Returns null if the clip has no audio stream.
 */
export async function exportAudioClip(
  ffmpeg: FFmpeg,
  inputName: string,
  outputName: string,
  startTime: number,
  duration: number
): Promise<Uint8Array | null> {
  const exitCode = await ffmpeg.exec([
    "-ss",
    startTime.toFixed(3),
    "-t",
    duration.toFixed(3),
    "-i",
    inputName,
    "-vn",
    "-c:a",
    "libmp3lame",
    "-q:a",
    "4",
    "-y",
    outputName,
  ]);

  if (exitCode !== 0) {
    return null;
  }

  try {
    const fileData = await ffmpeg.readFile(outputName);
    if (typeof fileData === "string" || fileData.byteLength === 0) {
      return null;
    }
    return fileData;
  } catch {
    return null;
  }
}
