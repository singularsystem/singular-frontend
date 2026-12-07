export const FOCUS_REFETCH_MIN_INTERVAL_MS = 30_000;

export function shouldFetchOnFocus(
  lastFetchTimestampMs: number,
  nowTimestampMs: number,
  minIntervalMs: number = FOCUS_REFETCH_MIN_INTERVAL_MS
): boolean {
  if (
    !Number.isFinite(lastFetchTimestampMs) ||
    !Number.isFinite(nowTimestampMs) ||
    !Number.isFinite(minIntervalMs)
  ) {
    return false;
  }

  return nowTimestampMs - lastFetchTimestampMs >= minIntervalMs;
}
