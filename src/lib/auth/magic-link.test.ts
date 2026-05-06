import { describe, expect, test } from "vitest";

import { createMagicLinkSession, verifyMagicLinkToken } from "@/lib/auth/magic-link";

describe("magic link auth", () => {
  test("issues a token that can be redeemed once before expiration", () => {
    const session = createMagicLinkSession("hello@example.com", "2026-05-05T09:00:00.000Z");

    const firstUse = verifyMagicLinkToken(session.token, "2026-05-05T09:10:00.000Z");
    const secondUse = verifyMagicLinkToken(session.token, "2026-05-05T09:11:00.000Z");

    expect(firstUse.ok).toBe(true);
    expect(firstUse.email).toBe("hello@example.com");
    expect(secondUse.ok).toBe(false);
  });

  test("rejects expired tokens", () => {
    const session = createMagicLinkSession("late@example.com", "2026-05-05T09:00:00.000Z");
    const result = verifyMagicLinkToken(session.token, "2026-05-05T09:31:00.000Z");

    expect(result.ok).toBe(false);
    expect(result.reason).toBe("expired");
  });
});
