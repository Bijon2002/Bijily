import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { UploadZone } from "../../src/components/UploadZone";
import { CropSelector } from "../../src/components/CropSelector";
import { TrimControls } from "../../src/components/TrimControls";

describe("UI components", () => {
  it("renders UploadZone and shows error message", () => {
    render(<UploadZone onFileSelect={vi.fn()} error="File too large" />);
    expect(screen.getByText("Choose video")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("File too large");
  });

  it("toggles CropSelector between Show all and Fill square", () => {
    const onChange = vi.fn();
    render(<CropSelector value="contain" onChange={onChange} />);
    fireEvent.click(screen.getByText("Fill square"));
    expect(onChange).toHaveBeenCalledWith("cover");
  });

  it("displays live clip length in TrimControls", () => {
    render(
      <TrimControls duration={15} startTime={1} endTime={5.5} onChange={vi.fn()} />
    );
    expect(screen.getByText("Length: 4.5s")).toBeInTheDocument();
  });
});
