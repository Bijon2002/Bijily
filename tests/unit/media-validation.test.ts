import { describe, expect, it } from "vitest";
import {
  MAX_FILE_BYTES,
  validateMediaFile,
  validateVideoDuration,
} from "../../src/services/media-validation";

function makeFile(bytes: number[], name: string, type: string): File {
  return new File([new Uint8Array(bytes)], name, { type });
}

describe("media-validation", () => {
  it("accepts valid MP4 signature", async () => {
    const mp4 = makeFile([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d], "clip.mp4", "video/mp4");
    const res = await validateMediaFile(mp4);
    expect(res.valid).toBe(true);
  });

  it("rejects unsupported MIME type", async () => {
    const txt = makeFile([0x47, 0x49, 0x46, 0x38], "notes.txt", "text/plain");
    const res = await validateMediaFile(txt);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("MP4, MOV, WebM, or GIF");
  });

  it("rejects spoofed extension with invalid magic bytes", async () => {
    const fakeMp4 = makeFile([1, 2, 3, 4, 5, 6, 7, 8], "fake.mp4", "video/mp4");
    const res = await validateMediaFile(fakeMp4);
    expect(res.valid).toBe(false);
  });

  it("rejects files over 50 MB", async () => {
    const big = new File([new Uint8Array(10)], "big.mp4", { type: "video/mp4" });
    Object.defineProperty(big, "size", { value: MAX_FILE_BYTES + 1 });
    const res = await validateMediaFile(big);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("50 MB");
  });

  it("rejects video duration over 5 minutes", () => {
    expect(validateVideoDuration(301).valid).toBe(false);
    expect(validateVideoDuration(0).valid).toBe(false);
    expect(validateVideoDuration(12).valid).toBe(true);
  });
});
