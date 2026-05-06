import { describe, expect, test } from "vitest";

import { generateBrief } from "@/lib/briefs/generate";
import { contentTypeLabels } from "@/lib/labels";
import { availableEntities, seedSourceItems } from "@/lib/seed-data";
import { sourceCatalog } from "@/lib/source-catalog";

describe("Chinese copy quality", () => {
  test("uses correct Chinese labels for core content types and sources", () => {
    expect(contentTypeLabels).toEqual({
      model: "模型",
      company: "公司",
      product: "产品",
      paper: "论文",
      funding: "融资",
      policy: "政策"
    });

    expect(sourceCatalog).toMatchObject({
      x: "X / 推文",
      official_blog: "官方博客",
      github: "GitHub Releases",
      huggingface: "Hugging Face",
      arxiv: "arXiv",
      cn_media: "中文媒体"
    });
  });

  test("keeps seed content and presets readable in Chinese", () => {
    expect(seedSourceItems[0].title).toBe("OpenAI 发布 GPT-5 与新一代多模态工作流");
    expect(seedSourceItems[0].topics).toEqual(["模型", "编程", "多模态"]);
    expect(seedSourceItems[2].source_name).toBe("机器之心");
    expect(seedSourceItems[4].title).toBe("MCP 2.0 发布后，Agent 工具接入门槛再降低");

    expect(availableEntities).toContainEqual({
      id: "preset-multimodal",
      label: "多模态",
      kind: "topic"
    });
    expect(availableEntities).toContainEqual({
      id: "preset-coding",
      label: "编程",
      kind: "topic"
    });
  });

  test("generates Chinese briefing section titles and fallback lead", async () => {
    const brief = await generateBrief({
      cadence: "daily",
      date: "2026-05-05",
      events: [
        {
          event_id: "gpt5-launch",
          canonical_title: "OpenAI 发布 GPT-5",
          canonical_summary_zh: "OpenAI 发布了新一代多模态模型。",
          event_type: "model",
          topics: ["模型", "多模态"],
          entities: ["OpenAI", "GPT-5"],
          importance_score: 10,
          first_seen_at: "2026-05-05T08:00:00.000Z",
          latest_seen_at: "2026-05-05T09:00:00.000Z",
          origin_items: [],
          commentary_items: []
        }
      ],
      summarize: async () => {
        throw new Error("force fallback");
      }
    });

    expect(brief.title).toBe("2026-05-05 AI 日报");
    expect(brief.lead).toContain("本期聚焦");
    expect(brief.sections.map((section) => section.title)).toEqual([
      "今日最重要",
      "重点主题追踪",
      "值得继续跟进"
    ]);
  });
});
