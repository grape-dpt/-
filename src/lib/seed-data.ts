import type { SourceItem, TrackedEntity, TrackedKeyword } from "@/lib/types";

export const demoEmail = "demo@aiintel.local";

export const seedSourceItems: SourceItem[] = [
  {
    id: "src-1",
    source_platform: "official_blog",
    source_name: "OpenAI Blog",
    url: "https://openai.com/blog/gpt-5",
    title: "OpenAI 发布 GPT-5 与新一代多模态工作流",
    raw_summary: "OpenAI 正式发布 GPT-5，并强化了多模态推理与编程能力。",
    published_at: "2026-05-05T08:00:00.000Z",
    language: "en",
    author_or_org: "OpenAI",
    content_type: "model",
    event_key: "gpt5-launch",
    entities: ["OpenAI", "GPT-5"],
    topics: ["模型", "编程", "多模态"],
    importance_hint: 10,
    is_original: true
  },
  {
    id: "src-2",
    source_platform: "x",
    source_name: "Sam Altman",
    url: "https://x.com/sama/status/1",
    title: "GPT-5 已向更多开发者开放",
    raw_summary: "Sam Altman 宣布 GPT-5 API 将分阶段开放。",
    published_at: "2026-05-05T08:30:00.000Z",
    language: "en",
    author_or_org: "Sam Altman",
    content_type: "model",
    event_key: "gpt5-launch",
    entities: ["OpenAI", "GPT-5"],
    topics: ["模型", "开发者生态"],
    importance_hint: 8,
    is_original: false
  },
  {
    id: "src-3",
    source_platform: "cn_media",
    source_name: "机器之心",
    url: "https://jiqizhixin.com/articles/gpt-5",
    title: "GPT-5 来了：从模型升级到工作流改变",
    raw_summary: "中文媒体从开发体验和多模态能力两个角度解读 GPT-5。",
    published_at: "2026-05-05T09:00:00.000Z",
    language: "zh",
    author_or_org: "机器之心",
    content_type: "model",
    event_key: "gpt5-launch",
    entities: ["OpenAI", "GPT-5"],
    topics: ["模型", "开发者生态"],
    importance_hint: 7,
    is_original: false
  },
  {
    id: "src-4",
    source_platform: "github",
    source_name: "Anthropic Releases",
    url: "https://github.com/anthropics/mcp/releases/tag/v2",
    title: "MCP 2.0 发布",
    raw_summary: "Anthropic 发布 MCP 2.0，增强了工具调用与上下文协议。",
    published_at: "2026-05-05T10:00:00.000Z",
    language: "en",
    author_or_org: "Anthropic",
    content_type: "product",
    event_key: "mcp-2-release",
    entities: ["Anthropic", "MCP"],
    topics: ["Agent", "开发工具"],
    importance_hint: 9,
    is_original: true
  },
  {
    id: "src-5",
    source_platform: "cn_media",
    source_name: "量子位",
    url: "https://qbitai.com/articles/mcp2",
    title: "MCP 2.0 发布后，Agent 工具接入门槛再降低",
    raw_summary: "中文解读聚焦企业 Agent 生态和工具协议落地。",
    published_at: "2026-05-05T10:40:00.000Z",
    language: "zh",
    author_or_org: "量子位",
    content_type: "product",
    event_key: "mcp-2-release",
    entities: ["Anthropic", "MCP"],
    topics: ["Agent", "企业应用"],
    importance_hint: 7,
    is_original: false
  },
  {
    id: "src-6",
    source_platform: "huggingface",
    source_name: "Hugging Face",
    url: "https://huggingface.co/blog/open-r1-vision",
    title: "Open-R1 Vision 发布",
    raw_summary: "Hugging Face 发布新的开放视觉推理模型 Open-R1 Vision。",
    published_at: "2026-05-05T06:20:00.000Z",
    language: "en",
    author_or_org: "Hugging Face",
    content_type: "model",
    event_key: "open-r1-vision",
    entities: ["Hugging Face", "Open-R1 Vision"],
    topics: ["开源模型", "视觉"],
    importance_hint: 8,
    is_original: true
  },
  {
    id: "src-7",
    source_platform: "arxiv",
    source_name: "arXiv",
    url: "https://arxiv.org/abs/2605.00001",
    title: "Agent Memory Compression for Long-Horizon Tasks",
    raw_summary: "一篇关于长任务 Agent 记忆压缩的新论文进入视野。",
    published_at: "2026-05-05T02:10:00.000Z",
    language: "en",
    author_or_org: "Stanford",
    content_type: "paper",
    event_key: "agent-memory-paper",
    entities: ["Stanford"],
    topics: ["Agent", "论文"],
    importance_hint: 6,
    is_original: true
  },
  {
    id: "src-8",
    source_platform: "cn_media",
    source_name: "36氪 AI",
    url: "https://36kr.com/p/agent-memory",
    title: "Agent 长任务记忆问题有了新解法",
    raw_summary: "中文媒体总结了记忆压缩论文的工程意义。",
    published_at: "2026-05-05T07:30:00.000Z",
    language: "zh",
    author_or_org: "36氪",
    content_type: "paper",
    event_key: "agent-memory-paper",
    entities: ["Stanford"],
    topics: ["Agent", "论文"],
    importance_hint: 5,
    is_original: false
  }
];

export const availableEntities: TrackedEntity[] = [
  { id: "preset-openai", label: "OpenAI", kind: "company" },
  { id: "preset-anthropic", label: "Anthropic", kind: "company" },
  { id: "preset-google", label: "Google", kind: "company" },
  { id: "preset-gpt5", label: "GPT-5", kind: "model" },
  { id: "preset-claude", label: "Claude", kind: "model" },
  { id: "preset-agent", label: "Agent", kind: "topic" },
  { id: "preset-multimodal", label: "多模态", kind: "topic" },
  { id: "preset-coding", label: "编程", kind: "topic" }
];

export const demoTrackedEntities: TrackedEntity[] = [
  { id: "entity-openai", label: "OpenAI", kind: "company" },
  { id: "entity-anthropic", label: "Anthropic", kind: "company" },
  { id: "entity-agent", label: "Agent", kind: "topic" },
  { id: "entity-gpt5", label: "GPT-5", kind: "model" }
];

export const demoTrackedKeywords: TrackedKeyword[] = [
  { id: "kw-api", keyword: "API" },
  { id: "kw-open-source", keyword: "开源" }
];
