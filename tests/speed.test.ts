import { describe, expect, it } from "vitest";
import { MAX_SPEED, MIN_SPEED, SPEED_PRESETS, formatPreset, formatSpeed, snapSpeed, speedToDelay } from "@/lib/speed";

describe("speed", () => {
  it("ranges from 0.5x to 3x", () => {
    expect(MIN_SPEED).toBe(0.5);
    expect(MAX_SPEED).toBe(3);
    expect(SPEED_PRESETS.every((p) => snapSpeed(p) === p)).toBe(true);
  });

  it("rounds to the 0.05 grid and clamps the ends", () => {
    expect(snapSpeed(1.27)).toBe(1.25);
    expect(snapSpeed(1 + 0.05)).toBe(1.05);
    expect(snapSpeed(0.1)).toBe(0.5);
    expect(snapSpeed(9)).toBe(3);
    expect(snapSpeed(Number.NaN)).toBe(1);
  });

  it("plays faster as the rate goes up", () => {
    expect(speedToDelay(1)).toBe(1000);
    expect(speedToDelay(0.5)).toBe(2000);
    expect(speedToDelay(3)).toBeLessThan(speedToDelay(2));
  });

  it("formats like a video player", () => {
    expect(formatSpeed(1)).toBe("1.00x");
    expect(formatSpeed(1.25)).toBe("1.25x");
    expect(formatPreset(1)).toBe("1.0");
    expect(formatPreset(1.25)).toBe("1.25");
  });
});
