import { describe, expect, test } from "vitest";

import { InMemoryAppRepository } from "@/lib/server/in-memory-repository";
import { AuthService } from "@/lib/server/auth-service";

describe("AuthService", () => {
  test("creates a user and a persistent magic-link session", async () => {
    const repository = new InMemoryAppRepository();
    const auth = new AuthService(repository);

    const issued = await auth.requestMagicLink({
      email: "demo@example.com",
      origin: "http://localhost:3000",
      now: "2026-05-05T09:00:00.000Z"
    });

    expect(issued.email).toBe("demo@example.com");
    expect(issued.previewUrl).toContain("/api/auth/verify?token=");

    const users = await repository.listUsers();
    const sessions = await repository.listMagicLinkSessions();

    expect(users).toHaveLength(1);
    expect(users[0].email).toBe("demo@example.com");
    expect(sessions).toHaveLength(1);
    expect(sessions[0].email).toBe("demo@example.com");
  });

  test("consumes a magic-link token only once", async () => {
    const repository = new InMemoryAppRepository();
    const auth = new AuthService(repository);
    const issued = await auth.requestMagicLink({
      email: "demo@example.com",
      origin: "http://localhost:3000",
      now: "2026-05-05T09:00:00.000Z"
    });
    expect(issued.previewUrl).toBeTruthy();
    const token = new URL(issued.previewUrl!).searchParams.get("token");

    expect(token).toBeTruthy();

    const first = await auth.consumeMagicLink(token!, "2026-05-05T09:10:00.000Z");
    const second = await auth.consumeMagicLink(token!, "2026-05-05T09:11:00.000Z");

    expect(first.ok).toBe(true);
    expect(first.email).toBe("demo@example.com");
    expect(second.ok).toBe(false);
    expect(second.reason).toBe("already_used");
  });
});
