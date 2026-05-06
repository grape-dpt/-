import type { SourceItem } from "@/lib/types";

import { fetchChineseMediaSourceItems } from "@/lib/sources/chinese-media-source-items";
import { parseAtomFeed, parseRssFeed, type FeedEntry } from "@/lib/sources/feed-parser";
import {
  inferContentType,
  inferEntities,
  inferImportanceHint,
  inferTopics,
  parsePublishedAt,
  slugify
} from "@/lib/sources/source-item-utils";
import { fetchXSourceItems } from "@/lib/sources/x-source-items";

type SourceKind = "rss" | "atom";

type LiveSourceDefinition = {
  id: string;
  platform: SourceItem["source_platform"];
  sourceName: string;
  url: string;
  kind: SourceKind;
  limit: number;
  isOriginal: boolean;
  normalize: (entry: FeedEntry, index: number) => SourceItem | null;
};

interface FetchLiveSourceItemsOptions {
  fallbackItems?: SourceItem[];
  githubRepos?: string[];
}

const OPENAI_NEWS_RSS_URL = process.env.OPENAI_NEWS_RSS_URL ?? "https://openai.com/news/rss.xml";
const HUGGING_FACE_BLOG_RSS_URL =
  process.env.HUGGING_FACE_BLOG_RSS_URL ?? "https://huggingface.co/blog/feed.xml";
const ARXIV_ATOM_URL =
  process.env.ARXIV_ATOM_URL ??
  "https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL&start=0&max_results=10&sortBy=submittedDate&sortOrder=descending";

const ownerDisplayNames: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  huggingface: "Hugging Face",
  microsoft: "Microsoft",
  google: "Google",
  meta: "Meta"
};

function toDisplayOwner(owner: string) {
  return ownerDisplayNames[owner.toLowerCase()] ?? `${owner[0].toUpperCase()}${owner.slice(1)}`;
}

function createSourceItem(
  entry: FeedEntry,
  source: Pick<LiveSourceDefinition, "platform" | "sourceName" | "isOriginal">,
  index: number
) {
  const title = entry.title.trim();
  const summary = entry.summary.trim() || title;
  const entities = inferEntities(title, summary, source.sourceName);
  const topics = inferTopics(title, summary, source.platform);
  const contentType = inferContentType(title, summary, source.platform);
  const eventKey = slugify(`${entities[0] ?? source.sourceName}-${title}`);

  return {
    id: `${source.platform}-${slugify(entry.id || entry.link || title)}-${index}`,
    source_platform: source.platform,
    source_name: source.sourceName,
    url: entry.link,
    title,
    raw_summary: summary,
    published_at: parsePublishedAt(entry.publishedAt),
    language: "en",
    author_or_org: entry.author || source.sourceName,
    content_type: contentType,
    event_key: eventKey,
    entities,
    topics,
    importance_hint: inferImportanceHint(title, summary, source.platform),
    is_original: source.isOriginal
  } satisfies SourceItem;
}

async function fetchFeed(url: string, kind: SourceKind) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "ai-intel-briefing-app/1.0"
    },
    next: {
      revalidate: 900
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  const xml = await response.text();
  return kind === "rss" ? parseRssFeed(xml) : parseAtomFeed(xml);
}

function createLiveSources(githubRepos: string[]): LiveSourceDefinition[] {
  const githubSources = githubRepos.map((repo) => {
    const [owner] = repo.split("/");
    const sourceName = `${toDisplayOwner(owner)} Releases`;

    return {
      id: `github-${repo}`,
      platform: "github",
      sourceName,
      url: `https://github.com/${repo}/releases.atom`,
      kind: "atom",
      limit: 5,
      isOriginal: true,
      normalize: (entry: FeedEntry, index: number) =>
        createSourceItem(
          entry,
          {
            platform: "github",
            sourceName,
            isOriginal: true
          },
          index
        )
    };
  }) satisfies LiveSourceDefinition[];

  return [
    {
      id: "openai-news",
      platform: "official_blog",
      sourceName: "OpenAI Blog",
      url: OPENAI_NEWS_RSS_URL,
      kind: "rss",
      limit: 5,
      isOriginal: true,
      normalize: (entry, index) =>
        createSourceItem(
          entry,
          {
            platform: "official_blog",
            sourceName: "OpenAI Blog",
            isOriginal: true
          },
          index
        )
    },
    {
      id: "hugging-face-blog",
      platform: "huggingface",
      sourceName: "Hugging Face",
      url: HUGGING_FACE_BLOG_RSS_URL,
      kind: "rss",
      limit: 5,
      isOriginal: true,
      normalize: (entry, index) =>
        createSourceItem(
          entry,
          {
            platform: "huggingface",
            sourceName: "Hugging Face",
            isOriginal: true
          },
          index
        )
    },
    ...githubSources,
    {
      id: "arxiv-ai",
      platform: "arxiv",
      sourceName: "arXiv",
      url: ARXIV_ATOM_URL,
      kind: "atom",
      limit: 5,
      isOriginal: true,
      normalize: (entry, index) =>
        createSourceItem(
          entry,
          {
            platform: "arxiv",
            sourceName: "arXiv",
            isOriginal: true
          },
          index
        )
    }
  ];
}

export async function fetchLiveSourceItems({
  fallbackItems = [],
  githubRepos = (process.env.GITHUB_RELEASE_REPOS ??
    "anthropic/model-context-protocol,openai/openai-node").split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}: FetchLiveSourceItemsOptions = {}) {
  const sources = createLiveSources(githubRepos);
  const feedSettled = await Promise.allSettled(
    sources.map(async (source) => {
      const entries = await fetchFeed(source.url, source.kind);
      return entries
        .slice(0, source.limit)
        .map((entry, index) => source.normalize(entry, index))
        .filter((item): item is SourceItem => Boolean(item));
    })
  );

  const settled = await Promise.allSettled([
    Promise.resolve(
      feedSettled.flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    ),
    fetchXSourceItems(),
    fetchChineseMediaSourceItems()
  ]);

  const liveItems = settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));

  if (!liveItems.length) {
    return fallbackItems;
  }

  return liveItems.sort((left, right) => right.published_at.localeCompare(left.published_at));
}
