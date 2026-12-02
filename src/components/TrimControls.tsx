import { formatTime } from "../utils/format-time";
import { MAX_CLIP_DURATION_SECONDS } from "../services/media-validation";

interface TrimControlsProps {
  duration: number;
  startTime: number;
  endTime: number;
  onChange: (startTime: number, endTime: number) => void;
}

export function TrimControls({
  duration,
  startTime,
  endTime,
  onChange,
}: TrimControlsProps) {
  const clipLength = Math.max(0, endTime - startTime);

  const handleStartChange = (nextStart: number) => {
    const clampedStart = Math.max(0, Math.min(nextStart, duration - 0.1));
    const nextEnd = Math.min(
      duration,
      Math.max(clampedStart + 0.1, endTime),
      clampedStart + MAX_CLIP_DURATION_SECONDS
    );
    onChange(clampedStart, nextEnd);
  };

  const handleEndChange = (nextEnd: number) => {
    const clampedEnd = Math.min(duration, Math.max(nextEnd, 0.1));
    const nextStart = Math.max(
      0,
      Math.min(startTime, clampedEnd - 0.1),
      clampedEnd - MAX_CLIP_DURATION_SECONDS
    );
    onChange(nextStart, clampedEnd);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-neutral-900 dark:text-neutral-100">
          Trim clip (max 6 seconds)
        </span>
        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
          Length: {clipLength.toFixed(1)}s
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="flex justify-between text-neutral-600 dark:text-neutral-400">
            <span>Start</span>
            <span>{formatTime(startTime)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(0, duration - 0.1)}
            step={0.1}
            value={startTime}
            onChange={(e) => handleStartChange(Number(e.target.value))}
            className="mt-2 h-6 w-full accent-emerald-600"
          />
        </label>

        <label className="block text-sm">
          <span className="flex justify-between text-neutral-600 dark:text-neutral-400">
            <span>End</span>
            <span>{formatTime(endTime)}</span>
          </span>
          <input
            type="range"
            min={0.1}
            max={duration}
            step={0.1}
            value={endTime}
            onChange={(e) => handleEndChange(Number(e.target.value))}
            className="mt-2 h-6 w-full accent-emerald-600"
          />
        </label>
      </div>
    </div>
  );
}
