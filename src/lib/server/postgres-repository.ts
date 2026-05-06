import { Pool, type PoolClient } from "pg";

import type { FeedbackAction, TrackedEntity, TrackedKeyword } from "@/lib/types";

import {
  allSourcePlatforms,
  type AppRepository,
  type GeneratedSnapshotRecord,
  type MagicLinkSessionRecord,
  type UserRecord,
  type UserStateRecord
} from "@/lib/server/repository";
import { PostgresSchemaInitializer } from "@/lib/server/postgres-init";

export class PostgresAppRepository implements AppRepository {
  private readonly initializer: PostgresSchemaInitializer;

  constructor(private readonly pool: Pool) {
    this.initializer = new PostgresSchemaInitializer(pool);
  }

  private async withClient<T>(run: (client: PoolClient) => Promise<T>) {
    await this.initializer.ensureInitialized();
    const client = await this.pool.connect();
    try {
      return await run(client);
    } finally {
      client.release();
    }
  }

  async ensureUser(email: string, now = new Date().toISOString()) {
    return this.withClient(async (client) => {
      await client.query("BEGIN");
      try {
        const existing = await client.query<UserRecord>(
          "SELECT id, email, created_at AS \"createdAt\" FROM app_users WHERE email = $1",
          [email]
        );
        const user =
          existing.rows[0] ??
          (
            await client.query<UserRecord>(
              "INSERT INTO app_users (id, email, created_at) VALUES ($1, $2, $3) RETURNING id, email, created_at AS \"createdAt\"",
              [`user-${email}`, email, now]
            )
          ).rows[0];

        for (const platform of allSourcePlatforms) {
          await client.query(
            `INSERT INTO user_source_toggles (user_email, platform, enabled)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_email, platform) DO NOTHING`,
            [email, platform, true]
          );
        }

        await client.query("COMMIT");
        return user;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    });
  }

  async listUsers() {
    await this.initializer.ensureInitialized();
    const result = await this.pool.query<UserRecord>(
      "SELECT id, email, created_at AS \"createdAt\" FROM app_users ORDER BY created_at ASC"
    );
    return result.rows;
  }

  async saveMagicLinkSession(session: MagicLinkSessionRecord) {
    await this.initializer.ensureInitialized();
    await this.pool.query(
      `INSERT INTO magic_link_sessions (id, email, token_hash, created_at, expires_at, consumed_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        session.id,
        session.email,
        session.tokenHash,
        session.createdAt,
        session.expiresAt,
        session.consumedAt
      ]
    );
  }

  async findMagicLinkSessionByTokenHash(tokenHash: string) {
    await this.initializer.ensureInitialized();
    const result = await this.pool.query<MagicLinkSessionRecord>(
      `SELECT id, email, token_hash AS "tokenHash", created_at AS "createdAt",
              expires_at AS "expiresAt", consumed_at AS "consumedAt"
       FROM magic_link_sessions
       WHERE token_hash = $1`,
      [tokenHash]
    );
    return result.rows[0] ?? null;
  }

  async markMagicLinkConsumed(id: string, consumedAt: string) {
    await this.initializer.ensureInitialized();
    await this.pool.query("UPDATE magic_link_sessions SET consumed_at = $2 WHERE id = $1", [
      id,
      consumedAt
    ]);
  }

  async listMagicLinkSessions() {
    await this.initializer.ensureInitialized();
    const result = await this.pool.query<MagicLinkSessionRecord>(
      `SELECT id, email, token_hash AS "tokenHash", created_at AS "createdAt",
              expires_at AS "expiresAt", consumed_at AS "consumedAt"
       FROM magic_link_sessions
       ORDER BY created_at ASC`
    );
    return result.rows;
  }

  async getUserState(email: string) {
    await this.ensureUser(email);
    await this.initializer.ensureInitialized();

    const [trackedEntities, trackedKeywords, sourceToggles, feedback] = await Promise.all([
      this.pool.query<TrackedEntity>(
        `SELECT entity_id AS id, label, kind
         FROM user_tracked_entities
         WHERE user_email = $1
         ORDER BY label ASC`,
        [email]
      ),
      this.pool.query<TrackedKeyword>(
        `SELECT keyword_id AS id, keyword
         FROM user_tracked_keywords
         WHERE user_email = $1
         ORDER BY keyword ASC`,
        [email]
      ),
      this.pool.query<{ platform: string; enabled: boolean }>(
        `SELECT platform, enabled
         FROM user_source_toggles
         WHERE user_email = $1
         ORDER BY platform ASC`,
        [email]
      ),
      this.pool.query<FeedbackAction>(
        `SELECT id, event_id AS "eventId", type, created_at AS "createdAt"
         FROM user_feedback_actions
         WHERE user_email = $1
         ORDER BY created_at DESC`,
        [email]
      )
    ]);

    return {
      preferences: {
        trackedEntities: trackedEntities.rows,
        trackedKeywords: trackedKeywords.rows,
        sourceToggles: sourceToggles.rows.map((row) => ({
          platform: row.platform as (typeof allSourcePlatforms)[number],
          enabled: row.enabled
        }))
      },
      feedback: feedback.rows
    } satisfies UserStateRecord;
  }

  async saveUserState(email: string, state: UserStateRecord) {
    return this.withClient(async (client) => {
      await client.query("BEGIN");
      try {
        await client.query("DELETE FROM user_tracked_entities WHERE user_email = $1", [email]);
        await client.query("DELETE FROM user_tracked_keywords WHERE user_email = $1", [email]);
        await client.query("DELETE FROM user_feedback_actions WHERE user_email = $1", [email]);

        for (const entity of state.preferences.trackedEntities) {
          await client.query(
            `INSERT INTO user_tracked_entities (user_email, entity_id, label, kind)
             VALUES ($1, $2, $3, $4)`,
            [email, entity.id, entity.label, entity.kind]
          );
        }

        for (const keyword of state.preferences.trackedKeywords) {
          await client.query(
            `INSERT INTO user_tracked_keywords (user_email, keyword_id, keyword)
             VALUES ($1, $2, $3)`,
            [email, keyword.id, keyword.keyword]
          );
        }

        for (const toggle of state.preferences.sourceToggles) {
          await client.query(
            `INSERT INTO user_source_toggles (user_email, platform, enabled)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_email, platform)
             DO UPDATE SET enabled = EXCLUDED.enabled`,
            [email, toggle.platform, toggle.enabled]
          );
        }

        for (const action of state.feedback) {
          await client.query(
            `INSERT INTO user_feedback_actions (id, user_email, event_id, type, created_at)
             VALUES ($1, $2, $3, $4, $5)`,
            [action.id, email, action.eventId, action.type, action.createdAt]
          );
        }

        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    });
  }

  async getLatestGeneratedSnapshot() {
    await this.initializer.ensureInitialized();
    const result = await this.pool.query<GeneratedSnapshotRecord>(
      `SELECT id,
              generated_at AS "generatedAt",
              snapshot_at AS "snapshotAt",
              snapshot_date AS "snapshotDate",
              source_items AS "sourceItems",
              daily_brief AS "dailyBrief",
              weekly_brief AS "weeklyBrief"
       FROM generated_snapshots
       ORDER BY generated_at DESC
       LIMIT 1`
    );
    return result.rows[0] ?? null;
  }

  async saveGeneratedSnapshot(snapshot: GeneratedSnapshotRecord) {
    await this.initializer.ensureInitialized();
    await this.pool.query(
      `INSERT INTO generated_snapshots (
         id, generated_at, snapshot_at, snapshot_date, source_items, daily_brief, weekly_brief
       ) VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7::jsonb)`,
      [
        snapshot.id,
        snapshot.generatedAt,
        snapshot.snapshotAt,
        snapshot.snapshotDate,
        JSON.stringify(snapshot.sourceItems),
        JSON.stringify(snapshot.dailyBrief),
        JSON.stringify(snapshot.weeklyBrief)
      ]
    );
  }
}
