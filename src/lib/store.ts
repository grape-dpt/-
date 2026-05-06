import { generateBrief } from "@/lib/briefs/generate";
import { aggregateSourceItems } from "@/lib/intelligence/aggregate";
import { rankEvents } from "@/lib/intelligence/rank";
import { getSessionEmail } from "@/lib/session";
import { availableEntities, demoEmail, seedSourceItems } from "@/lib/seed-data";
import { fetchLiveSourceItems } from "@/lib/sources/live-source-items";
import {
  ensureDemoUserState,
  getAppClock,
  getAuthService,
  getContentSchedulerService,
  getUserStateService
} from "@/lib/server/app-services";
import { deriveSnapshotAt, formatSnapshotDate } from "@/lib/time";
import type { SourcePlatform } from "@/lib/types";

function getActiveEmail() {
  return getSessionEmail() ?? demoEmail;
}

export async function getDashboardData() {
  await ensureDemoUserState();

  const clock = getAppClock();
  const email = getActiveEmail();
  const stateService = getUserStateService();
  await stateService.ensureUserContext(email);
  const userState = await stateService.getUserState(email);
  const enabledPlatforms = new Set(
    userState.preferences.sourceToggles
      .filter((toggle) => toggle.enabled)
      .map((toggle) => toggle.platform)
  );

  const latestSnapshot = await getContentSchedulerService().getLatestSnapshot();
  const sourceItems =
    latestSnapshot?.sourceItems.length
      ? latestSnapshot.sourceItems
      : await fetchLiveSourceItems({
          fallbackItems: seedSourceItems
        });

  const filteredItems = sourceItems.filter((item) => enabledPlatforms.has(item.source_platform));
  const snapshotAt = deriveSnapshotAt(
    filteredItems.map((item) => item.published_at),
    latestSnapshot?.snapshotAt ?? clock.nowIso()
  );
  const events = aggregateSourceItems(filteredItems);
  const rankedEvents = rankEvents(events, userState.preferences, userState.feedback, snapshotAt);
  const snapshotDate = formatSnapshotDate(snapshotAt);

  const dailyBrief =
    latestSnapshot?.snapshotDate === snapshotDate
      ? latestSnapshot.dailyBrief
      : await generateBrief({
          cadence: "daily",
          date: snapshotDate,
          events: rankedEvents.map((item) => item.event),
          summarize: async (items) =>
            `先看结论：${items
              .slice(0, 2)
              .map((item) => item.canonical_title)
              .join("；")}。`
        });

  const weeklyBrief =
    latestSnapshot?.snapshotDate === snapshotDate
      ? latestSnapshot.weeklyBrief
      : await generateBrief({
          cadence: "weekly",
          date: snapshotDate,
          events: rankedEvents.map((item) => item.event),
          summarize: async (items) =>
            `本周最值得持续跟踪的是 ${items
              .slice(0, 2)
              .map((item) => item.entities[0] ?? item.canonical_title)
              .join("、")}。`
        });

  return {
    rankedEvents,
    dailyBrief,
    weeklyBrief,
    snapshotAt,
    snapshotDate,
    preferences: userState.preferences,
    feedback: userState.feedback,
    activeEmail: email
  };
}

export async function getEventDetail(eventId: string) {
  const data = await getDashboardData();
  return data.rankedEvents.find((item) => item.event.event_id === eventId) ?? null;
}

export function listAvailableEntities() {
  return availableEntities;
}

export async function addTrackedEntity(label: string) {
  await getUserStateService().addTrackedEntity(getActiveEmail(), label);
}

export async function removeTrackedEntity(id: string) {
  await getUserStateService().removeTrackedEntity(getActiveEmail(), id);
}

export async function addTrackedKeyword(keyword: string) {
  return getUserStateService().addTrackedKeyword(getActiveEmail(), keyword);
}

export async function removeTrackedKeyword(id: string) {
  await getUserStateService().removeTrackedKeyword(getActiveEmail(), id);
}

export async function setSourceEnabled(platform: SourcePlatform, enabled: boolean) {
  await getUserStateService().setSourceEnabled(getActiveEmail(), platform, enabled);
}

export async function addFeedback(eventId: string, type: "click" | "save" | "hide") {
  await getUserStateService().addFeedback(getActiveEmail(), eventId, type);
}

export async function createLoginPreview(email: string, origin: string) {
  return getAuthService().requestMagicLink({ email, origin });
}

export async function consumeMagicLink(token: string) {
  return getAuthService().consumeMagicLink(token);
}

export function getPreferredEmail() {
  return demoEmail;
}
