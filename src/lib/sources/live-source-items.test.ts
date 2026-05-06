import { afterEach, describe, expect, test, vi } from "vitest";

import type { SourceItem } from "@/lib/types";
import { fetchLiveSourceItems } from "@/lib/sources/live-source-items";

const mockFeeds = {
  openai: `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><item>
      <title>OpenAI 发布 GPT-5</title>
      <link>https://openai.com/news/gpt-5</link>
      <description>OpenAI 正式发布 GPT-5，并强化多模态能力。</description>
      <pubDate>Tue, 05 May 2026 08:00:00 GMT</pubDate>
      <guid>https://openai.com/news/gpt-5</guid>
    </item></channel></rss>`,
  huggingface: `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><item>
      <title>Open-R1 Vision 发布</title>
      <guid isPermaLink="true">https://huggingface.co/blog/open-r1-vision</guid>
      <description>Hugging Face 发布新的开放视觉推理模型。</description>
      <pubDate>Tue, 05 May 2026 06:20:00 GMT</pubDate>
    </item></channel></rss>`,
  github: `<?xml version="1.0" encoding="utf-8"?>
    <feed xmlns="http://www.w3.org/2005/Atom">
      <entry>
        <id>tag:github.com,2008:Repository/12345/v2.0.0</id>
        <title>MCP 2.0 发布</title>
        <updated>2026-05-05T10:00:00Z</updated>
        <author><name>Anthropic</name></author>
        <summary>增强工具调用与上下文协议。</summary>
        <link rel="alternate" type="text/html" href="https://github.com/anthropic/model-context-protocol/releases/tag/v2.0.0" />
      </entry>
    </feed>`,
  arxiv: `<?xml version="1.0" encoding="UTF-8"?>
    <feed xmlns="http://www.w3.org/2005/Atom">
      <entry>
        <id>http://arxiv.org/abs/2605.00001v1</id>
        <title>Agent Memory Compression for Long-Horizon Tasks</title>
        <summary>We study memory compression for long-horizon agents.</summary>
        <published>2026-05-05T02:10:00Z</published>
        <author><name>Stanford</name></author>
        <link href="http://arxiv.org/abs/2605.00001v1" rel="alternate" type="text/html" />
      </entry>
    </feed>`
};

describe("fetchLiveSourceItems", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("fetches first-batch live sources and normalizes them into source items", async () => {
    const fetchMock = vi.fn(async (input: string) => {
      if (input.includes("openai.com")) {
        return new Response(mockFeeds.openai, { status: 200 });
      }
      if (input.includes("huggingface.co")) {
        return new Response(mockFeeds.huggingface, { status: 200 });
      }
      if (input.includes("github.com")) {
        return new Response(mockFeeds.github, { status: 200 });
      }
      if (input.includes("arxiv")) {
        return new Response(mockFeeds.arxiv, { status: 200 });
      }
      return new Response("not found", { status: 404 });
    });

    vi.stubGlobal("fetch", fetchMock);

    const items = await fetchLiveSourceItems({
      githubRepos: ["anthropic/model-context-protocol"]
    });

    expect(items).toHaveLength(4);
    expect(items.map((item) => item.source_platform).sort()).toEqual([
      "arxiv",
      "github",
      "huggingface",
      "official_blog"
    ]);
    expect(items.find((item) => item.source_platform === "official_blog")?.title).toBe(
      "OpenAI 发布 GPT-5"
    );
    expect(items.find((item) => item.source_platform === "huggingface")?.topics).toContain(
      "开源模型"
    );
    expect(items.find((item) => item.source_platform === "github")?.source_name).toBe(
      "Anthropic Releases"
    );
    expect(items.find((item) => item.source_platform === "arxiv")?.content_type).toBe("paper");
  });

  test("falls back to provided seed items if every live source fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("boom", { status: 500 }))
    );

    const fallbackItems: SourceItem[] = [
      {
        id: "fallback-1",
        source_platform: "official_blog",
        source_name: "Fallback",
        url: "https://example.com/fallback",
        title: "Fallback Item",
        raw_summary: "Fallback summary",
        published_at: "2026-05-05T00:00:00.000Z",
        language: "en",
        author_or_org: "Fallback",
        content_type: "product",
        event_key: "fallback-item",
        entities: ["Fallback"],
        topics: ["产品"],
        importance_hint: 4,
        is_original: true
      }
    ];

    const items = await fetchLiveSourceItems({
      fallbackItems,
      githubRepos: ["anthropic/model-context-protocol"]
    });

    expect(items).toEqual(fallbackItems);
  });
});
