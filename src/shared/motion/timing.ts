/** Frame-local timing. Duration and start are expressed in integer frames. */
export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function linearProgress(frame: number, start: number, duration: number): number {
  return clamp01((frame - start) / Math.max(1, duration));
}

export function easeOutCubic(t: number): number {
  return 1 - (1 - clamp01(t)) ** 3;
}

export function easeInOutCubic(t: number): number {
  const p = clamp01(t);
  return p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
}

export function revealProgress(frame: number, start: number, duration: number): number {
  return easeOutCubic(linearProgress(frame, start, duration));
}
