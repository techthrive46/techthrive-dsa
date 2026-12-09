/** Playback rate limits for the speed panel, video-player style. */
export const MIN_SPEED = 0.5;
export const MAX_SPEED = 3;
export const SPEED_STEP = 0.05;
export const DEFAULT_SPEED = 1;

/** One-tap rates shown under the slider. */
export const SPEED_PRESETS = [0.5, 1, 1.25, 1.5, 2, 3] as const;

/** How long one step stays on screen at 1x. */
const BASE_DELAY_MS = 1000;

/** Clamp to 0.5x–3x and round to the slider's 0.05 grid. */
export function snapSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return DEFAULT_SPEED;
  const clamped = Math.min(MAX_SPEED, Math.max(MIN_SPEED, speed));
  return Number((Math.round(clamped / SPEED_STEP) * SPEED_STEP).toFixed(2));
}

export function speedToDelay(speed: number): number {
  return Math.round(BASE_DELAY_MS / snapSpeed(speed));
}

/** "1.00x", as shown on the speed button and panel. */
export function formatSpeed(speed: number): string {
  return `${speed.toFixed(2)}x`;
}

/** Chip label: "1.0", "1.25", "3.0". */
export function formatPreset(speed: number): string {
  return Number.isInteger(speed) ? speed.toFixed(1) : String(speed);
}
