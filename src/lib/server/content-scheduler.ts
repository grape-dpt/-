import { randomUUID } from "crypto";

import { type Clock, systemClock } from "@/lib/clock";
import { generateBrief } from "@/lib/briefs/generate";
import { aggregateSourceItems } from "@/lib/intelligence/aggregate";
import { rankEvents } from "@/lib/intelligence/rank";
import { demoEmail, seedSourceItems } from "@/lib/seed-data";
import { fetchLiveSourceItems } from "@/lib/sources/live-source-items";
import { deriveSnapshotAt, formatSnapshotDate } from "@/lib/time";
import type { GeneratedSnapshot, SourceItem } from "@/lib/types";
import type { AppRepository } from "@/lib/server/repository";

interface ContentSchedulerOptions {
  clock?: Clock;
  fetchSourceItems?: () => Promise<SourceItem[]>;
}

export class ContentSchedulerService {
  private readonly clock: Clock;
  private readonly fetchSourceItems: () => Promise<SourceItem[]>;

  constructor(
    private readonly repository: AppRepository,
    options: ContentSchedulerOptions = {}
  ) {
    this.clock = options.clock ?? systemClock;
    this.fetchSourceItems =
      options.fetchSourceItems ?? (() => fetchLiveSourceItems({ fallbackItems: seedSourceItems }));
  }

  async refresh(): Promise<GeneratedSnapshot> {
    await this.repository.ensureUser(demoEmail, this.clock.nowIso());
    const sourceItems = await this.fetchSourceItems();
    const snapshotAt = deriveSnapshotAt(
      sourceItems.map((item) => item.published_at),
      this.clock.nowIso()
    );
    const snapshotDate = formatSnapshotDate(snapshotAt);
    const userState = await this.repository.getUserState(demoEmail);
    const rankedEvents = rankEvents(
      aggregateSourceItems(sourceItems),
      userState.preferences,
      userState.feedback,
      snapshotAt
    );

    const dailyBrief = (await generateBrief({
      cadence: "daily",
      date: snapshotDate,
      events: rankedEvents.map((item) => item.event),
      summarize: async (items) =>
        `先看结论：${items
          .slice(0, 2)
          .map((item) => item.canonical_title)
          .join("；")}。`
    })) as GeneratedSnapshot["dailyBrief"];

    const weeklyBrief = (await generateBrief({
      cadence: "weekly",
      date: snapshotDate,
      events: rankedEvents.map((item) => item.event),
      summarize: async (items) =>
        `本周最值得持续跟踪的是 ${items
          .slice(0, 2)
          .map((item) => item.entities[0] ?? item.canonical_title)
          .join("、")}。`
    })) as GeneratedSnapshot["weeklyBrief"];

    const snapshot: GeneratedSnapshot = {
      id: `snapshot-${randomUUID()}`,
      generatedAt: this.clock.nowIso(),
      snapshotAt,
      snapshotDate,
      sourceItems,
      dailyBrief,
      weeklyBrief
    };

    await this.repository.saveGeneratedSnapshot(snapshot);
    return snapshot;
  }

  async getLatestSnapshot() {
    return this.repository.getLatestGeneratedSnapshot();
  }
}
