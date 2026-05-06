import { createHash } from "crypto";

import type {
  FeedbackAction,
  PreferenceProfile,
  SourcePlatform,
  TrackedEntity,
  TrackedKeyword,
  GeneratedSnapshot
} from "@/lib/types";

export interface UserRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface MagicLinkSessionRecord {
  id: string;
  email: string;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
  consumedAt: string | null;
}

export interface UserStateRecord {
  preferences: PreferenceProfile;
  feedback: FeedbackAction[];
}

export type GeneratedSnapshotRecord = GeneratedSnapshot;

export interface AppRepository {
  ensureUser(email: string, now?: string): Promise<UserRecord>;
  listUsers(): Promise<UserRecord[]>;
  saveMagicLinkSession(session: MagicLinkSessionRecord): Promise<void>;
  findMagicLinkSessionByTokenHash(tokenHash: string): Promise<MagicLinkSessionRecord | null>;
  markMagicLinkConsumed(id: string, consumedAt: string): Promise<void>;
  listMagicLinkSessions(): Promise<MagicLinkSessionRecord[]>;
  getUserState(email: string): Promise<UserStateRecord>;
  saveUserState(email: string, state: UserStateRecord): Promise<void>;
  getLatestGeneratedSnapshot(): Promise<GeneratedSnapshotRecord | null>;
  saveGeneratedSnapshot(snapshot: GeneratedSnapshotRecord): Promise<void>;
}

export const allSourcePlatforms: SourcePlatform[] = [
  "x",
  "official_blog",
  "github",
  "huggingface",
  "arxiv",
  "cn_media"
];

export function createDefaultUserState(): UserStateRecord {
  return {
    preferences: {
      trackedEntities: [],
      trackedKeywords: [],
      sourceToggles: allSourcePlatforms.map((platform) => ({
        platform,
        enabled: true
      }))
    },
    feedback: []
  };
}

export function hashMagicLinkToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function addUniqueEntity(entities: TrackedEntity[], incoming: TrackedEntity) {
  return entities.some((item) => item.label === incoming.label)
    ? entities
    : [...entities, incoming];
}

export function addUniqueKeyword(keywords: TrackedKeyword[], incoming: TrackedKeyword) {
  return keywords.some(
    (item) => item.keyword.toLowerCase() === incoming.keyword.toLowerCase()
  )
    ? keywords
    : [...keywords, incoming];
}
