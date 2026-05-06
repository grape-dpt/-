import { afterEach, describe, expect, test, vi } from "vitest";

import { fetchChineseMediaSourceItems } from "@/lib/sources/chinese-media-source-items";

describe("fetchChineseMediaSourceItems", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("fetches official Chinese media RSS feeds and normalizes them into source items", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => {
        if (input.includes("36kr.com")) {
          return new Response(
            `<?xml version="1.0" encoding="UTF-8"?>
             <rss version="2.0"><channel><item>
               <title>OpenAI 默认 AI 模型升至 GPT-5.5 Instant</title>
               <link>https://36kr.com/p/123456</link>
               <description>36氪报道 OpenAI 新模型动态。</description>
               <pubDate>Tue, 05 May 2026 09:10:00 GMT</pubDate>
               <guid>https://36kr.com/p/123456</guid>
             </item></channel></rss>`,
            { status: 200 }
          );
        }

        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>
           <rss version="2.0"><channel><item>
             <title>Anthropic 承诺 5 年内斥资 2000 亿美元购买谷歌云服务和芯片</title>
             <link>https://www.ithome.com/0/123/456.htm</link>
             <description>IT之家 AI 栏目文章。</description>
             <pubDate>Tue, 05 May 2026 09:20:00 GMT</pubDate>
             <guid>https://www.ithome.com/0/123/456.htm</guid>
           </item></channel></rss>`,
          { status: 200 }
        );
      })
    );

    const items = await fetchChineseMediaSourceItems();

    expect(items).toHaveLength(2);
    expect(items.map((item) => item.source_name).sort()).toEqual(["36氪", "IT之家"]);
    expect(items.every((item) => item.source_platform === "cn_media")).toBe(true);
    expect(items.every((item) => item.language === "zh")).toBe(true);
  });
});
