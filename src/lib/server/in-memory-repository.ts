import { randomUUID } from "crypto";

import {
  type AppRepository,
  createDefaultUserState,
  type GeneratedSnapshotRecord,
  type MagicLinkSessionRecord,
  type UserRecord,
  type UserStateRecord
} from "@/lib/server/repository";

export class InMemoryAppRepository implements AppRepository {
  private readonly users = new Map<string, UserRecord>();
  private readonly sessions = new Map<string, MagicLinkSessionRecord>();
  private readonly userStates = new Map<string, UserStateRecord>();
  private latestGeneratedSnapshot: GeneratedSnapshotRecord | null = null;

  async ensureUser(email: string, now = new Date().toISOString()) {
    const existing = this.users.get(email);
    if (existing) {
      return existing;
    }

    const user: UserRecord = {
      id: randomUUID(),
      email,
      createdAt: now
    };
    this.users.set(email, user);
    this.userStates.set(email, createDefaultUserState());
    return user;
  }

  async listUsers() {
    return [...this.users.values()];
  }

  async saveMagicLinkSession(session: MagicLinkSessionRecord) {
    this.sessions.set(session.id, session);
  }

  async findMagicLinkSessionByTokenHash(tokenHash: string) {
    return (
      [...this.sessions.values()].find((session) => session.tokenHash === tokenHash) ?? null
    );
  }

  async markMagicLinkConsumed(id: string, consumedAt: string) {
    const session = this.sessions.get(id);
    if (!session) {
      return;
    }

    this.sessions.set(id, {
      ...session,
      consumedAt
    });
  }

  async listMagicLinkSessions() {
    return [...this.sessions.values()];
  }

  async getUserState(email: string) {
    const current = this.userStates.get(email);
    if (current) {
      return current;
    }

    const created = createDefaultUserState();
    this.userStates.set(email, created);
    return created;
  }

  async saveUserState(email: string, state: UserStateRecord) {
    this.userStates.set(email, state);
  }

  async getLatestGeneratedSnapshot() {
    return this.latestGeneratedSnapshot;
  }

  async saveGeneratedSnapshot(snapshot: GeneratedSnapshotRecord) {
    this.latestGeneratedSnapshot = snapshot;
  }
}
