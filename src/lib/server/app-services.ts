import { Pool } from "pg";

import { demoEmail, demoTrackedEntities, demoTrackedKeywords } from "@/lib/seed-data";
import { AuthService } from "@/lib/server/auth-service";
import { InMemoryAppRepository } from "@/lib/server/in-memory-repository";
import { PostgresAppRepository } from "@/lib/server/postgres-repository";
import type { AppRepository } from "@/lib/server/repository";
import { UserStateService } from "@/lib/server/user-state-service";

declare global {
  var __aiIntelRepository__: AppRepository | undefined;
}

function createRepository() {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    return new PostgresAppRepository(
      new Pool({
        connectionString: databaseUrl
      })
    );
  }

  return new InMemoryAppRepository();
}

export function getAppRepository() {
  if (!global.__aiIntelRepository__) {
    global.__aiIntelRepository__ = createRepository();
  }

  return global.__aiIntelRepository__;
}

export function getAuthService() {
  return new AuthService(getAppRepository());
}

export function getUserStateService() {
  return new UserStateService(getAppRepository());
}

export async function ensureDemoUserState() {
  const service = getUserStateService();
  await service.ensureUserContext(demoEmail);
  const state = await service.getUserState(demoEmail);

  if (!state.preferences.trackedEntities.length) {
    for (const entity of demoTrackedEntities) {
      await service.addTrackedEntity(demoEmail, entity.label);
    }
  }

  if (!state.preferences.trackedKeywords.length) {
    for (const keyword of demoTrackedKeywords) {
      await service.addTrackedKeyword(demoEmail, keyword.keyword);
    }
  }
}
