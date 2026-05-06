import { createHash, randomUUID } from "crypto";

interface MagicLinkSession {
  token: string;
  email: string;
  createdAt: string;
  expiresAt: string;
  consumedAt?: string;
}

const MAGIC_LINK_TTL_MS = 30 * 60 * 1000;
const sessions = new Map<string, MagicLinkSession>();

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export function createMagicLinkSession(email: string, now = new Date().toISOString()) {
  const token = randomUUID();
  const createdAt = new Date(now);
  const expiresAt = new Date(createdAt.getTime() + MAGIC_LINK_TTL_MS).toISOString();
  const session: MagicLinkSession = {
    token,
    email,
    createdAt: createdAt.toISOString(),
    expiresAt
  };

  sessions.set(hashToken(token), session);

  return session;
}

export function verifyMagicLinkToken(token: string, now = new Date().toISOString()) {
  const session = sessions.get(hashToken(token));
  if (!session) {
    return { ok: false as const, reason: "not_found" as const };
  }

  if (session.consumedAt) {
    return { ok: false as const, reason: "already_used" as const };
  }

  if (new Date(now).getTime() > new Date(session.expiresAt).getTime()) {
    return { ok: false as const, reason: "expired" as const };
  }

  session.consumedAt = now;
  sessions.set(hashToken(token), session);

  return { ok: true as const, email: session.email };
}
