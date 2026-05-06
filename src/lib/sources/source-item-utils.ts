import type { ContentType, SourceItem } from "@/lib/types";

const knownEntities = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Meta",
  "Microsoft",
  "ByteDance",
  "字节",
  "阿里",
  "腾讯",
  "Hugging Face",
  "GitHub",
  "Stanford",
  "DeepMind",
  "xAI",
  "Claude",
  "Gemini",
  "Llama",
  "GPT-5",
  "GPT-4.1",
  "MCP"
];

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parsePublishedAt(value: string, fallbackIso = new Date().toISOString()) {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? fallbackIso : new Date(timestamp).toISOString();
}

export function detectLanguage(text: string): SourceItem["language"] {
  return /[\u4e00-\u9fa5]/.test(text) ? "zh" : "en";
}

export function inferContentType(
  title: string,
  summary: string,
  platform: SourceItem["source_platform"]
): ContentType {
  const text = `${title} ${summary}`.toLowerCase();

  if (platform === "arxiv" || /paper|arxiv|study|research|论文/.test(text)) {
    return "paper";
  }
  if (/融资|funding|raised|valuation|invest/.test(text)) {
    return "funding";
  }
  if (/监管|policy|法案|政府|compliance/.test(text)) {
    return "policy";
  }
  if (/release|sdk|protocol|framework|tool|api|产品|发布/.test(text)) {
    return "product";
  }
  if (/gpt|claude|gemini|llama|model|模型|大模型/.test(text)) {
    return "model";
  }
  if (/company|startup|公司/.test(text)) {
    return "company";
  }
  return "product";
}

export function inferTopics(
  title: string,
  summary: string,
  platform: SourceItem["source_platform"],
  initialTopics: string[] = []
) {
  const text = `${title} ${summary}`.toLowerCase();
  const topics = new Set(initialTopics);

  if (/agent|智能体/.test(text)) topics.add("Agent");
  if (/code|coding|developer|sdk|api|编程|开发者/.test(text)) topics.add("编程");
  if (/multimodal|vision|image|video|audio|多模态/.test(text)) topics.add("多模态");
  if (/open[- ]?source|hugging face|开源/.test(text) || platform === "huggingface") {
    topics.add("开源模型");
  }
  if (/paper|research|arxiv|study|论文/.test(text) || platform === "arxiv") topics.add("论文");
  if (/enterprise|workflow|protocol|企业/.test(text)) topics.add("企业应用");
  if (/release|tool|framework|product|产品/.test(text)) topics.add("开发工具");
  if (/model|gpt|claude|gemini|llama|模型|大模型/.test(text)) topics.add("模型");
  if (/chip|gpu|芯片|算力/.test(text)) topics.add("算力");
  if (/policy|regulation|监管|法案/.test(text)) topics.add("政策");

  return [...topics].slice(0, 4);
}

export function inferEntities(
  title: string,
  summary: string,
  sourceName: string,
  initial: string[] = []
) {
  const text = `${title} ${summary} ${sourceName}`;
  const entities = new Set(initial);

  for (const entity of knownEntities) {
    if (new RegExp(entity.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(text)) {
      entities.add(entity);
    }
  }

  if (!entities.size && sourceName) {
    entities.add(sourceName.replace(/\s+Releases$/, ""));
  }

  return [...entities].slice(0, 4);
}

export function inferImportanceHint(
  title: string,
  summary: string,
  platform: SourceItem["source_platform"]
) {
  const text = `${title} ${summary}`.toLowerCase();
  let score = 5;

  if (platform === "official_blog") score += 2;
  if (platform === "github") score += 1;
  if (platform === "x") score += 1;
  if (platform === "arxiv") score -= 1;
  if (platform === "cn_media") score -= 1;
  if (/gpt|claude|gemini|llama|模型|大模型/.test(text)) score += 2;
  if (/agent|protocol|api|智能体/.test(text)) score += 1;
  if (/breaking|发布|上线|开源/.test(text)) score += 1;

  return Math.max(1, Math.min(score, 10));
}

export function isAiRelevant(title: string, summary: string) {
  return /ai|人工智能|大模型|模型|openai|anthropic|gemini|gpt|claude|llama|hugging face|aigc|agent|智能体|算力|芯片/i.test(
    `${title} ${summary}`
  );
}
