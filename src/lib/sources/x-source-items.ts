import type { SourceItem } from "@/lib/types";

import {
  detectLanguage,
  inferContentType,
  inferEntities,
  inferImportanceHint,
  inferTopics,
  parsePublishedAt
} from "@/lib/sources/source-item-utils";

type XUser = {
  id: string;
  name?: string;
  username?: string;
};

type XPost = {
  id: string;
  text: string;
  created_at?: string;
  author_id?: string;
  lang?: string;
};

type XRecentSearchResponse = {
  data?: XPost[];
  includes?: {
    users?: XUser[];
  };
};

export type XSourceQuery = {
  query: string;
  eventKeyPrefix: string;
  entities: string[];
  topics: string[];
  isOriginal?: boolean;
};

interface FetchXSourceItemsOptions {
  bearerToken?: string;
  queries?: XSourceQuery[];
}

const RECENT_SEARCH_ENDPOINT = "https://api.x.com/2/tweets/search/recent";

export function getDefaultXQueries(): XSourceQuery[] {
  return [
    {
      query: "(from:OpenAINews OR from:sama) (GPT OR OpenAI OR API) -is:retweet -is:reply",
      eventKeyPrefix: "openai-x",
      entities: ["OpenAI"],
      topics: ["模型", "开发者生态"]
    },
    {
      query: "from:AnthropicAI (Claude OR MCP OR API) -is:retweet -is:reply",
      eventKeyPrefix: "anthropic-x",
      entities: ["Anthropic", "Claude"],
      topics: ["模型", "开发工具"]
    },
    {
      query: "from:GoogleDeepMind (Gemini OR model OR agent) -is:retweet -is:reply",
      eventKeyPrefix: "deepmind-x",
      entities: ["Google", "Gemini"],
      topics: ["模型", "Agent"]
    },
    {
      query: "from:huggingface (model OR open-source OR dataset) -is:retweet -is:reply",
      eventKeyPrefix: "huggingface-x",
      entities: ["Hugging Face"],
      topics: ["开源模型", "开发工具"]
    }
  ];
}

function buildXUrl(query: string) {
  const url = new URL(RECENT_SEARCH_ENDPOINT);
  url.searchParams.set("query", query);
  url.searchParams.set("max_results", "10");
  url.searchParams.set("tweet.fields", "created_at,author_id,lang");
  url.searchParams.set("expansions", "author_id");
  url.searchParams.set("user.fields", "name,username");
  return url.toString();
}

function toSourceItem(post: XPost, user: XUser | undefined, config: XSourceQuery, index: number): SourceItem {
  const authorLabel = user?.name ?? user?.username ?? "X";
  const title = post.text.replace(/\s+/g, " ").trim();
  const summary = title;
  const sourceName = authorLabel;
  const entities = inferEntities(title, summary, sourceName, config.entities);
  const topics = config.topics.length
    ? [...new Set(config.topics)]
    : inferTopics(title, summary, "x");
  const username = user?.username;
  const url = username
    ? `https://x.com/${username}/status/${post.id}`
    : `https://x.com/i/web/status/${post.id}`;

  return {
    id: `x-${post.id}-${index}`,
    source_platform: "x",
    source_name: sourceName,
    url,
    title,
    raw_summary: summary,
    published_at: parsePublishedAt(post.created_at ?? "", new Date().toISOString()),
    language: post.lang?.startsWith("zh") ? "zh" : detectLanguage(title),
    author_or_org: authorLabel,
    content_type: inferContentType(title, summary, "x"),
    event_key: config.eventKeyPrefix,
    entities,
    topics,
    importance_hint: inferImportanceHint(title, summary, "x"),
    is_original: config.isOriginal ?? false
  };
}

export async function fetchXSourceItems({
  bearerToken = process.env.X_BEARER_TOKEN,
  queries = getDefaultXQueries()
}: FetchXSourceItemsOptions = {}) {
  if (!bearerToken || !queries.length) {
    return [] satisfies SourceItem[];
  }

  const settled = await Promise.allSettled(
    queries.map(async (config) => {
      const response = await fetch(buildXUrl(config.query), {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
          "User-Agent": "ai-intel-briefing-app/1.0"
        },
        next: {
          revalidate: 300
        }
      });

      if (!response.ok) {
        throw new Error(`X recent search failed: ${response.status}`);
      }

      const payload = (await response.json()) as XRecentSearchResponse;
      const users = new Map((payload.includes?.users ?? []).map((user) => [user.id, user]));

      return (payload.data ?? []).map((post, index) =>
        toSourceItem(post, post.author_id ? users.get(post.author_id) : undefined, config, index)
      );
    })
  );

  return settled
    .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    .sort((left, right) => right.published_at.localeCompare(left.published_at));
}
