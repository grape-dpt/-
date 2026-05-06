import { describe, expect, test } from "vitest";

import type { SourceItem } from "@/lib/types";
import { aggregateSourceItems } from "@/lib/intelligence/aggregate";

const items: SourceItem[] = [
  {
    id: "1",
    source_platform: "official_blog",
    source_name: "OpenAI Blog",
    url: "https://openai.com/blog/gpt-5",
    title: "OpenAI 发布 GPT-5",
    raw_summary: "OpenAI 正式发布 GPT-5。",
    published_at: "2026-05-05T08:00:00.000Z",
    language: "en",
    author_or_org: "OpenAI",
    content_type: "model",
    event_key: "gpt5-launch",
    entities: ["OpenAI", "GPT-5"],
    topics: ["模型", "多模态"],
    importance_hint: 10,
    is_original: true
  },
  {
    id: "2",
    source_platform: "cn_media",
    source_name: "机器之心",
    url: "https://jiqizhixin.com/articles/gpt-5",
    title: "GPT-5 来了，能力全面升级",
    raw_summary: "中文媒体对 GPT-5 发布进行了解读。",
    published_at: "2026-05-05T09:00:00.000Z",
    language: "zh",
    author_or_org: "机器之心",
    content_type: "model",
    event_key: "gpt5-launch",
    entities: ["OpenAI", "GPT-5"],
    topics: ["模型", "多模态"],
    importance_hint: 8,
    is_original: false
  },
  {
    id: "3",
    source_platform: "github",
    source_name: "Anthropic Releases",
    url: "https://github.com/anthropic/model-context-protocol/releases/tag/2.0",
    title: "Model Context Protocol 2.0 发布",
    raw_summary: "Anthropic 发布 MCP 2.0。",
    published_at: "2026-05-05T10:00:00.000Z",
    language: "en",
    author_or_org: "Anthropic",
    content_type: "product",
    event_key: "mcp-2-release",
    entities: ["Anthropic", "MCP"],
    topics: ["Agent", "开发工具"],
    importance_hint: 7,
    is_original: true
  }
];

describe("aggregateSourceItems", () => {
  test("groups source items into events and separates original and commentary sources", () => {
    const events = aggregateSourceItems(items);

    expect(events).toHaveLength(2);
    expect(events[0].event_id).toBe("gpt5-launch");
    expect(events[0].origin_items).toHaveLength(1);
    expect(events[0].origin_items[0].sourceName).toBe("OpenAI Blog");
    expect(events[0].commentary_items).toHaveLength(1);
    expect(events[0].commentary_items[0].sourceName).toBe("机器之心");
    expect(events[0].canonical_summary_zh).toContain("GPT-5");
  });

  test("computes first seen, latest seen, and importance score from grouped items", () => {
    const [firstEvent] = aggregateSourceItems(items);

    expect(firstEvent.first_seen_at).toBe("2026-05-05T08:00:00.000Z");
    expect(firstEvent.latest_seen_at).toBe("2026-05-05T09:00:00.000Z");
    expect(firstEvent.importance_score).toBeGreaterThan(10);
  });
});
