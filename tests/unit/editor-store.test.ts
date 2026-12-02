import { describe, expect, it } from "vitest";
import { useEditorStore } from "../../src/stores/editor-store";

describe("editor-store", () => {
  it("clamps trim range to max 6 seconds and resets cleanly", () => {
    const store = useEditorStore.getState();
    const file = new File([new Uint8Array([1, 2, 3])], "test.mp4", { type: "video/mp4" });

    store.setFileLoaded(file, "blob:video", 20, true);
    expect(useEditorStore.getState().endTime).toBe(6);

    store.setTrim(2, 15);
    expect(useEditorStore.getState().startTime).toBe(2);
    expect(useEditorStore.getState().endTime).toBe(8);

    store.reset();
    expect(useEditorStore.getState().status).toBe("idle");
    expect(useEditorStore.getState().file).toBeNull();
    expect(useEditorStore.getState().videoUrl).toBeNull();
  });
});
