import { getSessionEmail } from "@/lib/session";
import { availableEntities, demoEmail, seedSourceItems } from "@/lib/seed-data";
import { getAuthService, getUserStateService, ensureDemoUserState } from "@/lib/server/app-services";
import { generateBrief } from "@/lib/briefs/generate";
import { aggregateSourceItems } from "@/lib/intelligence/aggregate";
import { rankEvents } from "@/lib/intelligence/rank";
import type { SourcePlatform } from "@/lib/types";

function getActiveEmail() {
  return getSessionEmail() ?? demoEmail;
}

export async function getDashboardData() {
  await ensureDemoUserState();

  const email = getActiveEmail();
  const stateService = getUserStateService();
  await stateService.ensureUserContext(email);
  const userState = await stateService.getUserState(email);
  const enabledPlatforms = new Set(
    userState.preferences.sourceToggles
      .filter((toggle) => toggle.enabled)
      .map((toggle) => toggle.platform)
  );

  const filteredItems = seedSourceItems.filter((item) =>
    enabledPlatforms.has(item.source_platform)
  );
  const events = aggregateSourceItems(filteredItems);
  const rankedEvents = rankEvents(
    events,
    userState.preferences,
    userState.feedback,
    "2026-05-05T11:00:00.000Z"
  );

  const dailyBrief = await generateBrief({
    cadence: "daily",
    date: "2026-05-05",
    events: rankedEvents.map((item) => item.event),
    summarize: async (items) =>
      `结论先看：${items
        .slice(0, 2)
        .map((item) => item.canonical_title)
        .join("；")}。`
  });
  const weeklyBrief = await generateBrief({
    cadence: "weekly",
    date: "2026-05-05",
    events: rankedEvents.map((item) => item.event),
    summarize: async (items) =>
      `本周最值得持续跟踪的是 ${items
        .slice(0, 2)
        .map((item) => item.entities[0] ?? item.canonical_title)
        .join(" 与 ")}。`
  });

  return {
    rankedEvents,
    dailyBrief,
    weeklyBrief,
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
