export function deriveSnapshotAt(timestamps: string[], fallbackNow: string) {
  if (!timestamps.length) {
    return fallbackNow;
  }

  return [...timestamps].sort((left, right) => Date.parse(right) - Date.parse(left))[0];
}

export function isWithinWindow(
  timestamp: string,
  window: "24h" | "7d" | undefined,
  snapshotAt: string
) {
  if (!window) {
    return true;
  }

  const durationMs = window === "24h" ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  return Date.parse(timestamp) >= Date.parse(snapshotAt) - durationMs;
}

export function formatSnapshotDate(snapshotAt: string) {
  return snapshotAt.slice(0, 10);
}
