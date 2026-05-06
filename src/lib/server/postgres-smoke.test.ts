import { describe, expect, test } from "vitest";

import { InMemoryAppRepository } from "@/lib/server/in-memory-repository";
import { UserStateService } from "@/lib/server/user-state-service";

describe("postgres smoke flow contract", () => {
  test("persists a minimal user state through the repository contract", async () => {
    const repository = new InMemoryAppRepository();
    const service = new UserStateService(repository, {
      nowIso: () => "2026-05-05T12:00:00.000Z",
      nowMs: () => 1_777_777_777_000
    });

    await service.ensureUserContext("smoke@example.com");
    await service.addTrackedEntity("smoke@example.com", "OpenAI");
    await service.addTrackedKeyword("smoke@example.com", "benchmark");
    await service.addFeedback("smoke@example.com", "gpt5-launch", "save");

    const state = await repository.getUserState("smoke@example.com");

    expect(state.preferences.trackedEntities.map((item) => item.label)).toContain("OpenAI");
    expect(state.preferences.trackedKeywords.map((item) => item.keyword)).toContain("benchmark");
    expect(state.feedback[0]?.eventId).toBe("gpt5-launch");
  });
});
