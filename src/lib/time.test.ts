import { describe, expect, test } from "vitest";

import { deriveSnapshotAt, isWithinWindow, formatSnapshotDate } from "@/lib/time";

describe("time helpers", () => {
  test("derives snapshot time from the latest available item timestamp", () => {
    const snapshotAt = deriveSnapshotAt(
      [
        "2026-05-05T08:00:00.000Z",
        "2026-05-05T10:40:00.000Z",
        "2026-05-05T06:20:00.000Z"
      ],
      "2026-05-06T12:00:00.000Z"
    );

    expect(snapshotAt).toBe("2026-05-05T10:40:00.000Z");
  });

  test("falls back to the provided clock time when no item timestamp exists", () => {
    expect(deriveSnapshotAt([], "2026-05-06T12:00:00.000Z")).toBe("2026-05-06T12:00:00.000Z");
  });

  test("evaluates rolling windows relative to the snapshot time", () => {
    const snapshotAt = "2026-05-05T10:40:00.000Z";

    expect(isWithinWindow("2026-05-05T09:00:00.000Z", "24h", snapshotAt)).toBe(true);
    expect(isWithinWindow("2026-05-04T09:00:00.000Z", "24h", snapshotAt)).toBe(false);
    expect(isWithinWindow("2026-04-30T10:40:00.000Z", "7d", snapshotAt)).toBe(true);
    expect(isWithinWindow("2026-04-27T10:39:59.000Z", "7d", snapshotAt)).toBe(false);
    expect(isWithinWindow("2026-04-01T00:00:00.000Z", undefined, snapshotAt)).toBe(true);
  });

  test("formats snapshot date for the dashboard toolbar", () => {
    expect(formatSnapshotDate("2026-05-05T10:40:00.000Z")).toBe("2026-05-05");
  });
});
