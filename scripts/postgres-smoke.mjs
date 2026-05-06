import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

import pg from "pg";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required to run the Postgres smoke check.");
  process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
const schemaSql = await readFile(schemaPath, "utf8");

const email = `smoke-${Date.now()}@aiintel.local`;
const tokenHash = randomUUID().replace(/-/g, "");
const now = new Date().toISOString();
const userId = randomUUID();
const sessionId = randomUUID();
const entityId = randomUUID();
const keywordId = randomUUID();
const feedbackId = randomUUID();
const snapshotId = randomUUID();

const pool = new Pool({
  connectionString: databaseUrl
});

try {
  await pool.query(schemaSql);

  await pool.query("BEGIN");
  try {
    await pool.query(
      "INSERT INTO app_users (id, email, created_at) VALUES ($1, $2, $3)",
      [userId, email, now]
    );
    await pool.query(
      `INSERT INTO magic_link_sessions (id, email, token_hash, created_at, expires_at, consumed_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [sessionId, email, tokenHash, now, new Date(Date.now() + 30 * 60 * 1000).toISOString(), null]
    );
    await pool.query(
      `INSERT INTO user_tracked_entities (user_email, entity_id, label, kind)
       VALUES ($1, $2, $3, $4)`,
      [email, entityId, "OpenAI", "company"]
    );
    await pool.query(
      `INSERT INTO user_tracked_keywords (user_email, keyword_id, keyword)
       VALUES ($1, $2, $3)`,
      [email, keywordId, "benchmark"]
    );
    await pool.query(
      `INSERT INTO user_source_toggles (user_email, platform, enabled)
       VALUES ($1, $2, $3)`,
      [email, "x", true]
    );
    await pool.query(
      `INSERT INTO user_feedback_actions (id, user_email, event_id, type, created_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [feedbackId, email, "smoke-event", "save", now]
    );
    await pool.query("COMMIT");
  } catch (error) {
    await pool.query("ROLLBACK");
    throw error;
  }

  const [users, sessions, entities, keywords, feedback] = await Promise.all([
    pool.query("SELECT email FROM app_users WHERE email = $1", [email]),
    pool.query("SELECT email FROM magic_link_sessions WHERE email = $1", [email]),
    pool.query("SELECT label FROM user_tracked_entities WHERE user_email = $1", [email]),
    pool.query("SELECT keyword FROM user_tracked_keywords WHERE user_email = $1", [email]),
    pool.query("SELECT event_id FROM user_feedback_actions WHERE user_email = $1", [email])
  ]);

  await pool.query(
    `INSERT INTO generated_snapshots (
       id, generated_at, snapshot_at, snapshot_date, source_items, daily_brief, weekly_brief
     ) VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7::jsonb)`,
    [
      snapshotId,
      now,
      now,
      now.slice(0, 10),
      JSON.stringify([]),
      JSON.stringify({
        id: "daily-smoke",
        date: now.slice(0, 10),
        title: "Smoke Daily",
        lead: "smoke",
        sections: [],
        followUps: []
      }),
      JSON.stringify({
        id: "weekly-smoke",
        weekOf: now.slice(0, 10),
        title: "Smoke Weekly",
        lead: "smoke",
        sections: [],
        watchlist: []
      })
    ]
  );

  const snapshots = await pool.query("SELECT id FROM generated_snapshots WHERE id = $1", [snapshotId]);

  if (
    !users.rowCount ||
    !sessions.rowCount ||
    !entities.rowCount ||
    !keywords.rowCount ||
    !feedback.rowCount ||
    !snapshots.rowCount
  ) {
    throw new Error("Smoke check failed to read back persisted rows.");
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        email,
        trackedEntities: entities.rowCount,
        trackedKeywords: keywords.rowCount,
        feedbackActions: feedback.rowCount,
        sessions: sessions.rowCount,
        snapshots: snapshots.rowCount
      },
      null,
      2
    )
  );
} finally {
  await pool.query("DELETE FROM user_feedback_actions WHERE user_email = $1", [email]).catch(() => {});
  await pool.query("DELETE FROM user_source_toggles WHERE user_email = $1", [email]).catch(() => {});
  await pool.query("DELETE FROM user_tracked_keywords WHERE user_email = $1", [email]).catch(() => {});
  await pool.query("DELETE FROM user_tracked_entities WHERE user_email = $1", [email]).catch(() => {});
  await pool.query("DELETE FROM magic_link_sessions WHERE email = $1", [email]).catch(() => {});
  await pool.query("DELETE FROM generated_snapshots WHERE id = $1", [snapshotId]).catch(() => {});
  await pool.query("DELETE FROM app_users WHERE email = $1", [email]).catch(() => {});
  await pool.end();
}
