import { describe, expect, test } from "vitest";

import { generateBrief } from "@/lib/briefs/generate";
import type { EventRecord } from "@/lib/types";

const events: EventRecord[] = [
  {
    event_id: "gpt5-launch",
    canonical_title: "OpenAI 发布 GPT-5",
    canonical_summary_zh: "OpenAI 正式发布 GPT-5，并强化了多模态与编程能力。",
    event_type: "model",
    topics: ["模型", "编程"],
    entities: ["OpenAI", "GPT-5"],
    importance_score: 95,
    first_seen_at: "2026-05-05T08:00:00.000Z",
    latest_seen_at: "2026-05-05T09:00:00.000Z",
    origin_items: [],
    commentary_items: []
  },
  {
    event_id: "qwen-agent",
    canonical_title: "阿里发布新一代 Agent 框架",
    canonical_summary_zh: "阿里推出面向企业工作流的新 Agent 框架。",
    event_type: "product",
    topics: ["Agent", "企业应用"],
    entities: ["阿里"],
    importance_score: 82,
    first_seen_at: "2026-05-05T04:00:00.000Z",
    latest_seen_at: "2026-05-05T04:20:00.000Z",
    origin_items: [],
    commentary_items: []
  }
];

describe("generateBrief", () => {
  test("creates an editorial Chinese daily brief with fixed sections", async () => {
    const brief = await generateBrief({
      cadence: "daily",
      date: "2026-05-05",
      events,
      summarize: async (input) => `结论：${input[0].canonical_title}`
    });

    expect(brief.title).toContain("AI 日报");
    expect(brief.lead).toContain("结论");
    expect(brief.sections.map((section) => section.title)).toEqual([
      "今日最重要",
      "重点主题追踪",
      "值得继续跟进"
    ]);
    expect(brief.sections[0].eventIds).toContain("gpt5-launch");
  });

  test("falls back to a structured summary when summarization throws", async () => {
    const brief = await generateBrief({
      cadence: "weekly",
      date: "2026-05-05",
      events,
      summarize: async () => {
        throw new Error("LLM unavailable");
      }
    });

    expect(brief.lead).toContain("本期聚焦");
    expect(brief.sections[1].summary).toContain("Agent");
  });
});
