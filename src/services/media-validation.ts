export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_VIDEO_DURATION_SECONDS = 300; // 5 minutes
export const MAX_CLIP_DURATION_SECONDS = 6; // 6 seconds max sticker length

const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "image/gif",
]);

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates file signature (magic bytes) for MP4, MOV, WebM, and GIF.
 */
export async function hasValidMediaSignature(file: File): Promise<boolean> {
  const slice = file.slice(0, 12);
  const headerBuffer =
    typeof slice.arrayBuffer === "function"
      ? await slice.arrayBuffer()
      : await new Promise<ArrayBuffer>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as ArrayBuffer);
          reader.onerror = () => reject(reader.error);
          reader.readAsArrayBuffer(slice);
        });
  const bytes = new Uint8Array(headerBuffer);
  if (bytes.length < 4) {
    return false;
  }

  // GIF: "GIF87a" or "GIF89a"
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return true;
  }

  // WebM / Matroska: 0x1A 0x45 0xDF 0xA3
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return true;
  }

  // MP4 / MOV: "ftyp" at offset 4, or "moov"/"mdat"/"wide"/"free" for older MOV
  if (bytes.length >= 8) {
    const boxType = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
    if (
      boxType === "ftyp" ||
      boxType === "moov" ||
      boxType === "mdat" ||
      boxType === "wide" ||
      boxType === "free"
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Validates a user-selected file's size, MIME type, and magic bytes.
 */
export async function validateMediaFile(file: File): Promise<ValidationResult> {
  if (file.size === 0) {
    return { valid: false, error: "This file is empty. Please choose another video." };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      valid: false,
      error: "This file is over 50 MB. Please choose a smaller video.",
    };
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "Please choose an MP4, MOV, WebM, or GIF file.",
    };
  }

  const validSignature = await hasValidMediaSignature(file);
  if (!validSignature) {
    return {
      valid: false,
      error: "This file does not look like a valid MP4, MOV, WebM, or GIF.",
    };
  }

  return { valid: true };
}

/**
 * Validates video duration (max 5 minutes).
 */
export function validateVideoDuration(duration: number): ValidationResult {
  if (!Number.isFinite(duration) || duration <= 0) {
    return { valid: false, error: "Could not read this video's length." };
  }
  if (duration > MAX_VIDEO_DURATION_SECONDS) {
    return {
      valid: false,
      error: "This video is over 5 minutes long. Please choose a shorter video.",
    };
  }
  return { valid: true };
}
