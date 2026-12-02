import { describe, expect, it } from "vitest";
import { formatTime } from "../../src/utils/format-time";
import { formatFileSize } from "../../src/utils/file-size";

describe("formatTime", () => {
  it("formats seconds as M:SS.d", () => {
    expect(formatTime(0)).toBe("0:00.0");
    expect(formatTime(4.5)).toBe("0:04.5");
    expect(formatTime(65.2)).toBe("1:05.2");
  });

  it("handles negative or NaN values safely", () => {
    expect(formatTime(-1)).toBe("0:00.0");
    expect(formatTime(Number.NaN)).toBe("0:00.0");
  });
});

describe("formatFileSize", () => {
  it("formats bytes, KB, and MB", () => {
    expect(formatFileSize(500)).toBe("500 B");
    expect(formatFileSize(450_000)).toBe("450.0 KB");
    expect(formatFileSize(2_500_000)).toBe("2.5 MB");
  });
});
