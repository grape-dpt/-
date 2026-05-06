import type { EventRecord, FeedbackAction, PreferenceProfile } from "@/lib/types";

export interface RankedEvent {
  event: EventRecord;
  score: number;
  reasons: string[];
}

function hasHideFeedback(eventId: string, feedback: FeedbackAction[]) {
  return feedback.some((item) => item.eventId === eventId && item.type === "hide");
}

export function rankEvents(
  events: EventRecord[],
  preferences: PreferenceProfile,
  feedback: FeedbackAction[],
  now = new Date().toISOString()
): RankedEvent[] {
  const trackedLabels = new Set(preferences.trackedEntities.map((item) => item.label.toLowerCase()));
  const trackedKeywords = new Set(preferences.trackedKeywords.map((item) => item.keyword.toLowerCase()));
  const currentTime = new Date(now).getTime();

  return events
    .map((event) => {
      let score = event.importance_score;
      const reasons: string[] = [];

      for (const entity of event.entities) {
        if (trackedLabels.has(entity.toLowerCase())) {
          score += 18;
          reasons.push(`因为你关注了 ${entity}`);
        }
      }

      for (const topic of event.topics) {
        if (trackedLabels.has(topic.toLowerCase()) || trackedKeywords.has(topic.toLowerCase())) {
          score += 12;
          reasons.push(`命中你的关注主题 ${topic}`);
        }
      }

      const ageInHours =
        (currentTime - new Date(event.latest_seen_at).getTime()) / (1000 * 60 * 60);
      score += Math.max(0, 12 - ageInHours);

      if (hasHideFeedback(event.event_id, feedback)) {
        score -= 120;
        reasons.push("你最近标记过不感兴趣");
      }

      if (feedback.some((item) => item.eventId === event.event_id && item.type === "save")) {
        score += 6;
        reasons.push("你收藏过相似动态");
      }

      return { event, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}
