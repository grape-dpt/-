import { describe, expect, test } from "vitest";

import { rankEvents } from "@/lib/intelligence/rank";
import type { EventRecord, FeedbackAction, PreferenceProfile } from "@/lib/types";

const baseEvents: EventRecord[] = [
  {
    event_id: "gpt5-launch",
    canonical_title: "OpenAI 发布 GPT-5",
    canonical_summary_zh: "GPT-5 发布并带来多模态升级。",
    event_type: "model",
    topics: ["模型", "多模态"],
    entities: ["OpenAI", "GPT-5"],
    importance_score: 90,
    first_seen_at: "2026-05-05T08:00:00.000Z",
    latest_seen_at: "2026-05-05T09:00:00.000Z",
    origin_items: [],
    commentary_items: []
  },
  {
    event_id: "mcp-2-release",
    canonical_title: "MCP 2.0 发布",
    canonical_summary_zh: "Anthropic 发布 MCP 2.0。",
    event_type: "product",
    topics: ["Agent", "开发工具"],
    entities: ["Anthropic", "MCP"],
    importance_score: 78,
    first_seen_at: "2026-05-05T10:00:00.000Z",
    latest_seen_at: "2026-05-05T10:30:00.000Z",
    origin_items: [],
    commentary_items: []
  }
];

const preferences: PreferenceProfile = {
  trackedEntities: [{ id: "te-1", label: "Anthropic", kind: "company" }],
  trackedKeywords: [{ id: "tk-1", keyword: "Agent" }],
  sourceToggles: [
    { platform: "official_blog", enabled: true },
    { platform: "github", enabled: true }
  ]
};

describe("rankEvents", () => {
  test("boosts tracked entities and keywords over the global importance baseline", () => {
    const ranked = rankEvents(baseEvents, preferences, [], "2026-05-05T11:00:00.000Z");

    expect(ranked[0].event.event_id).toBe("mcp-2-release");
    expect(ranked[0].reasons.join(" ")).toContain("Anthropic");
    expect(ranked[0].reasons.join(" ")).toContain("Agent");
  });

  test("demotes events marked as not interested", () => {
    const feedback: FeedbackAction[] = [
      { id: "fb-1", eventId: "mcp-2-release", type: "hide", createdAt: "2026-05-05T10:45:00.000Z" }
    ];

    const ranked = rankEvents(baseEvents, preferences, feedback, "2026-05-05T11:00:00.000Z");

    expect(ranked[ranked.length - 1].event.event_id).toBe("mcp-2-release");
    expect(ranked[ranked.length - 1].score).toBeLessThan(ranked[0].score);
  });
});
