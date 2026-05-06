import type {
  FeedbackAction,
  PreferenceProfile,
  SourcePlatform,
  TrackedEntity,
  TrackedKeyword
} from "@/lib/types";

import {
  addUniqueEntity,
  addUniqueKeyword,
  type AppRepository,
  createDefaultUserState
} from "@/lib/server/repository";
import type { Clock } from "@/lib/clock";
import { systemClock } from "@/lib/clock";
import { availableEntities } from "@/lib/seed-data";

export class UserStateService {
  constructor(
    private readonly repository: AppRepository,
    private readonly clock: Clock = systemClock
  ) {}

  async ensureUserContext(email: string) {
    await this.repository.ensureUser(email);
    const state = await this.repository.getUserState(email);
    if (!state.preferences.sourceToggles.length) {
      await this.repository.saveUserState(email, createDefaultUserState());
    }
  }

  async getUserState(email: string) {
    await this.ensureUserContext(email);
    return this.repository.getUserState(email);
  }

  async addTrackedEntity(email: string, label: string) {
    const state = await this.getUserState(email);
    const preset = availableEntities.find((item) => item.label === label);
    const tracked: TrackedEntity =
      preset ??
      ({
        id: `entity-${label.toLowerCase()}`,
        label,
        kind: "topic"
      } satisfies TrackedEntity);

    const next = {
      ...state,
      preferences: {
        ...state.preferences,
        trackedEntities: addUniqueEntity(state.preferences.trackedEntities, tracked)
      }
    };
    await this.repository.saveUserState(email, next);
  }

  async removeTrackedEntity(email: string, id: string) {
    const state = await this.getUserState(email);
    await this.repository.saveUserState(email, {
      ...state,
      preferences: {
        ...state.preferences,
        trackedEntities: state.preferences.trackedEntities.filter((item) => item.id !== id)
      }
    });
  }

  async addTrackedKeyword(email: string, keyword: string) {
    const normalized = keyword.trim();
    if (!normalized) {
      return;
    }
    const state = await this.getUserState(email);
    const tracked: TrackedKeyword = {
      id: `keyword-${normalized.toLowerCase()}`,
      keyword: normalized
    };

    await this.repository.saveUserState(email, {
      ...state,
      preferences: {
        ...state.preferences,
        trackedKeywords: addUniqueKeyword(state.preferences.trackedKeywords, tracked)
      }
    });
  }

  async removeTrackedKeyword(email: string, id: string) {
    const state = await this.getUserState(email);
    await this.repository.saveUserState(email, {
      ...state,
      preferences: {
        ...state.preferences,
        trackedKeywords: state.preferences.trackedKeywords.filter((item) => item.id !== id)
      }
    });
  }

  async setSourceEnabled(email: string, platform: SourcePlatform, enabled: boolean) {
    const state = await this.getUserState(email);
    await this.repository.saveUserState(email, {
      ...state,
      preferences: {
        ...state.preferences,
        sourceToggles: state.preferences.sourceToggles.map((item) =>
          item.platform === platform ? { ...item, enabled } : item
        )
      }
    });
  }

  async addFeedback(email: string, eventId: string, type: FeedbackAction["type"]) {
    const state = await this.getUserState(email);
    const feedback: FeedbackAction = {
      id: `${type}-${eventId}-${this.clock.nowMs()}`,
      eventId,
      type,
      createdAt: this.clock.nowIso()
    };

    await this.repository.saveUserState(email, {
      ...state,
      feedback: [
        feedback,
        ...state.feedback.filter((item) => !(item.eventId === eventId && item.type === type))
      ]
    });
  }

  async getPreferenceProfile(email: string): Promise<PreferenceProfile> {
    return (await this.getUserState(email)).preferences;
  }
}
