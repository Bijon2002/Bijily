import { describe, expect, it, vi } from "vitest";
import {
  buildVideoFilter,
  encodeWithSizeLoop,
  MAX_STICKER_BYTES,
  STICKER_ATTEMPTS,
} from "../../src/services/sticker-export";

describe("sticker-export", () => {
  it("returns the first attempt that fits under 500 KB", async () => {
    const encodeFn = vi
      .fn()
      .mockResolvedValueOnce(new Uint8Array(600_000))
      .mockResolvedValueOnce(new Uint8Array(450_000));

    const result = await encodeWithSizeLoop(encodeFn);

    expect(result.byteLength).toBe(450_000);
    expect(encodeFn).toHaveBeenCalledTimes(2);
    expect(encodeFn).toHaveBeenNthCalledWith(1, STICKER_ATTEMPTS[0]);
    expect(encodeFn).toHaveBeenNthCalledWith(2, STICKER_ATTEMPTS[1]);
  });

  it("throws a clear error if all attempts exceed 500 KB", async () => {
    const encodeFn = vi
      .fn()
      .mockResolvedValue(new Uint8Array(MAX_STICKER_BYTES + 1));

    await expect(encodeWithSizeLoop(encodeFn)).rejects.toThrow(
      "This clip is too detailed to fit WhatsApp's 500 KB limit. Try a shorter clip."
    );
    expect(encodeFn).toHaveBeenCalledTimes(STICKER_ATTEMPTS.length);
  });

  it("builds contain and cover video filters for 512x512", () => {
    const contain = buildVideoFilter("contain", 15);
    expect(contain).toContain("scale=512:512:force_original_aspect_ratio=decrease");
    expect(contain).toContain("pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000");

    const cover = buildVideoFilter("cover", 12);
    expect(cover).toContain("fps=12");
    expect(cover).toContain("scale=512:512:force_original_aspect_ratio=increase");
    expect(cover).toContain("crop=512:512");
  });
});
