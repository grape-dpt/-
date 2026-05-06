CREATE TABLE IF NOT EXISTS app_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS magic_link_sessions (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  token_hash TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS user_tracked_entities (
  user_email TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  label TEXT NOT NULL,
  kind TEXT NOT NULL,
  PRIMARY KEY (user_email, entity_id)
);

CREATE TABLE IF NOT EXISTS user_tracked_keywords (
  user_email TEXT NOT NULL,
  keyword_id TEXT NOT NULL,
  keyword TEXT NOT NULL,
  PRIMARY KEY (user_email, keyword_id)
);

CREATE TABLE IF NOT EXISTS user_source_toggles (
  user_email TEXT NOT NULL,
  platform TEXT NOT NULL,
  enabled BOOLEAN NOT NULL,
  PRIMARY KEY (user_email, platform)
);

CREATE TABLE IF NOT EXISTS user_feedback_actions (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL,
  event_id TEXT NOT NULL,
  type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
