export type SourcePlatform =
  | "x"
  | "official_blog"
  | "github"
  | "huggingface"
  | "arxiv"
  | "cn_media";

export type ContentType =
  | "model"
  | "company"
  | "product"
  | "paper"
  | "funding"
  | "policy";

export type FeedbackType = "click" | "save" | "hide";

export interface SourceItem {
  id: string;
  source_platform: SourcePlatform;
  source_name: string;
  url: string;
  title: string;
  raw_summary: string;
  published_at: string;
  language: "zh" | "en";
  author_or_org: string;
  content_type: ContentType;
  event_key: string;
  entities: string[];
  topics: string[];
  importance_hint: number;
  is_original: boolean;
}

export interface EventSourceLink {
  id: string;
  title: string;
  sourceName: string;
  sourcePlatform: SourcePlatform;
  url: string;
  publishedAt: string;
  language: "zh" | "en";
  summary: string;
}

export interface EventRecord {
  event_id: string;
  canonical_title: string;
  canonical_summary_zh: string;
  event_type: ContentType;
  topics: string[];
  entities: string[];
  importance_score: number;
  first_seen_at: string;
  latest_seen_at: string;
  origin_items: EventSourceLink[];
  commentary_items: EventSourceLink[];
}

export interface TrackedEntity {
  id: string;
  label: string;
  kind: "company" | "model" | "topic" | "product";
}

export interface TrackedKeyword {
  id: string;
  keyword: string;
}

export interface SourceToggle {
  platform: SourcePlatform;
  enabled: boolean;
}

export interface FeedbackAction {
  id: string;
  eventId: string;
  type: FeedbackType;
  createdAt: string;
}

export interface PreferenceProfile {
  trackedEntities: TrackedEntity[];
  trackedKeywords: TrackedKeyword[];
  sourceToggles: SourceToggle[];
}

export interface BriefSection {
  title: string;
  summary: string;
  eventIds: string[];
}

export interface DailyBrief {
  id: string;
  date: string;
  title: string;
  lead: string;
  sections: BriefSection[];
  followUps: string[];
}

export interface WeeklyBrief {
  id: string;
  weekOf: string;
  title: string;
  lead: string;
  sections: BriefSection[];
  watchlist: string[];
}

export interface GeneratedSnapshot {
  id: string;
  generatedAt: string;
  snapshotAt: string;
  snapshotDate: string;
  sourceItems: SourceItem[];
  dailyBrief: DailyBrief;
  weeklyBrief: WeeklyBrief;
}
