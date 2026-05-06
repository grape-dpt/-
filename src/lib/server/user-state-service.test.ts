import { describe, expect, test } from "vitest";

import { InMemoryAppRepository } from "@/lib/server/in-memory-repository";
import { UserStateService } from "@/lib/server/user-state-service";

describe("UserStateService", () => {
  test("keeps tracked entities, keywords, source toggles, and feedback scoped to one user", async () => {
    const repository = new InMemoryAppRepository();
    const service = new UserStateService(repository);

    await service.ensureUserContext("a@example.com");
    await service.ensureUserContext("b@example.com");

    await service.addTrackedEntity("a@example.com", "OpenAI");
    await service.addTrackedKeyword("a@example.com", "benchmark");
    await service.setSourceEnabled("a@example.com", "github", false);
    await service.addFeedback("a@example.com", "gpt5-launch", "save");

    const userA = await service.getUserState("a@example.com");
    const userB = await service.getUserState("b@example.com");

    expect(userA.preferences.trackedEntities.map((item) => item.label)).toContain("OpenAI");
    expect(userA.preferences.trackedKeywords.map((item) => item.keyword)).toContain("benchmark");
    expect(userA.preferences.sourceToggles.find((item) => item.platform === "github")?.enabled).toBe(
      false
    );
    expect(userA.feedback).toHaveLength(1);

    expect(userB.preferences.trackedEntities).toHaveLength(0);
    expect(userB.preferences.trackedKeywords).toHaveLength(0);
    expect(userB.preferences.sourceToggles.every((item) => item.enabled)).toBe(true);
    expect(userB.feedback).toHaveLength(0);
  });
});
