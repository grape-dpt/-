import { describe, expect, test } from "vitest";

import { InMemoryAppRepository } from "@/lib/server/in-memory-repository";
import { ContentSchedulerService } from "@/lib/server/content-scheduler";

describe("ContentSchedulerService", () => {
  test("builds and stores the latest generated snapshot", async () => {
    const repository = new InMemoryAppRepository();
    const service = new ContentSchedulerService(repository, {
      fetchSourceItems: async () => [
        {
          id: "src-1",
          source_platform: "official_blog",
          source_name: "OpenAI Blog",
          url: "https://openai.com/news/gpt-5",
          title: "OpenAI 发布 GPT-5",
          raw_summary: "OpenAI 正式发布 GPT-5。",
          published_at: "2026-05-05T08:00:00.000Z",
          language: "en",
          author_or_org: "OpenAI",
          content_type: "model",
          event_key: "gpt5-launch",
          entities: ["OpenAI", "GPT-5"],
          topics: ["模型"],
          importance_hint: 10,
          is_original: true
        }
      ],
      clock: {
        nowIso: () => "2026-05-05T09:00:00.000Z",
        nowMs: () => Date.parse("2026-05-05T09:00:00.000Z")
      }
    });

    const snapshot = await service.refresh();
    const saved = await repository.getLatestGeneratedSnapshot();

    expect(snapshot.snapshotDate).toBe("2026-05-05");
    expect(snapshot.dailyBrief.title).toContain("AI 日报");
    expect(snapshot.weeklyBrief.title).toContain("AI 周报");
    expect(saved?.snapshotDate).toBe("2026-05-05");
    expect(saved?.sourceItems).toHaveLength(1);
  });
});
