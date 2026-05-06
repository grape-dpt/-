import type { SourceItem } from "@/lib/types";

import { parseRssFeed, type FeedEntry } from "@/lib/sources/feed-parser";
import {
  inferContentType,
  inferEntities,
  inferImportanceHint,
  inferTopics,
  isAiRelevant,
  parsePublishedAt,
  slugify
} from "@/lib/sources/source-item-utils";

type ChineseMediaFeed = {
  id: string;
  name: string;
  url: string;
  limit: number;
};

interface FetchChineseMediaSourceItemsOptions {
  feeds?: ChineseMediaFeed[];
}

export function getDefaultChineseMediaFeeds(): ChineseMediaFeed[] {
  return [
    {
      id: "36kr",
      name: "36氪",
      url: process.env.CN_MEDIA_36KR_RSS_URL ?? "https://36kr.com/feed",
      limit: 8
    },
    {
      id: "ithome",
      name: "IT之家",
      url: process.env.CN_MEDIA_ITHOME_RSS_URL ?? "https://www.ithome.com/rss/",
      limit: 8
    }
  ];
}

function toSourceItem(entry: FeedEntry, feed: ChineseMediaFeed, index: number): SourceItem {
  const title = entry.title.trim();
  const summary = entry.summary.trim() || title;
  const entities = inferEntities(title, summary, feed.name);
  const eventBase = entities[0] ?? feed.name;

  return {
    id: `cn-${feed.id}-${slugify(entry.id || entry.link || title)}-${index}`,
    source_platform: "cn_media",
    source_name: feed.name,
    url: entry.link,
    title,
    raw_summary: summary,
    published_at: parsePublishedAt(entry.publishedAt),
    language: "zh",
    author_or_org: feed.name,
    content_type: inferContentType(title, summary, "cn_media"),
    event_key: slugify(`${eventBase}-${title}`),
    entities,
    topics: inferTopics(title, summary, "cn_media"),
    importance_hint: inferImportanceHint(title, summary, "cn_media"),
    is_original: false
  };
}

async function fetchFeed(feed: ChineseMediaFeed) {
  const response = await fetch(feed.url, {
    headers: {
      "User-Agent": "ai-intel-briefing-app/1.0"
    },
    next: {
      revalidate: 900
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${feed.name} feed: ${response.status}`);
  }

  const xml = await response.text();
  return parseRssFeed(xml);
}

export async function fetchChineseMediaSourceItems({
  feeds = getDefaultChineseMediaFeeds()
}: FetchChineseMediaSourceItemsOptions = {}) {
  const settled = await Promise.allSettled(
    feeds.map(async (feed) => {
      const entries = await fetchFeed(feed);
      return entries
        .filter((entry) => isAiRelevant(entry.title, entry.summary))
        .slice(0, feed.limit)
        .map((entry, index) => toSourceItem(entry, feed, index));
    })
  );

  return settled
    .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    .sort((left, right) => right.published_at.localeCompare(left.published_at));
}
