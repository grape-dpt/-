import { describe, expect, test } from "vitest";

import { parseAtomFeed, parseRssFeed } from "@/lib/sources/feed-parser";

describe("feed-parser", () => {
  test("parses rss items with title, link, description and pubDate", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <item>
            <title><![CDATA[OpenAI 发布 GPT-5]]></title>
            <link>https://openai.com/news/gpt-5</link>
            <description><![CDATA[OpenAI 正式发布 GPT-5。]]></description>
            <pubDate>Tue, 05 May 2026 08:00:00 GMT</pubDate>
            <guid>https://openai.com/news/gpt-5</guid>
          </item>
        </channel>
      </rss>`;

    const entries = parseRssFeed(xml);

    expect(entries).toEqual([
      {
        id: "https://openai.com/news/gpt-5",
        title: "OpenAI 发布 GPT-5",
        link: "https://openai.com/news/gpt-5",
        summary: "OpenAI 正式发布 GPT-5。",
        publishedAt: "Tue, 05 May 2026 08:00:00 GMT",
        author: ""
      }
    ]);
  });

  test("parses atom entries with alternate link and updated timestamp", () => {
    const xml = `<?xml version="1.0" encoding="utf-8"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry>
          <id>tag:github.com,2008:Repository/12345/v1.2.0</id>
          <title>MCP 2.0</title>
          <updated>2026-05-05T10:00:00Z</updated>
          <author><name>Anthropic</name></author>
          <summary type="html">Release notes</summary>
          <link rel="alternate" type="text/html" href="https://github.com/anthropic/model-context-protocol/releases/tag/v2.0.0" />
        </entry>
      </feed>`;

    const entries = parseAtomFeed(xml);

    expect(entries).toEqual([
      {
        id: "tag:github.com,2008:Repository/12345/v1.2.0",
        title: "MCP 2.0",
        link: "https://github.com/anthropic/model-context-protocol/releases/tag/v2.0.0",
        summary: "Release notes",
        publishedAt: "2026-05-05T10:00:00Z",
        author: "Anthropic"
      }
    ]);
  });
});
