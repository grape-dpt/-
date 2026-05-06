import type { BriefSection, DailyBrief, EventRecord, WeeklyBrief } from "@/lib/types";

interface GenerateBriefInput {
  cadence: "daily" | "weekly";
  date: string;
  events: EventRecord[];
  summarize: (events: EventRecord[]) => Promise<string>;
}

function topEvents(events: EventRecord[], count: number) {
  return [...events].sort((a, b) => b.importance_score - a.importance_score).slice(0, count);
}

function buildTopicSection(events: EventRecord[]): BriefSection {
  const topicSummary = events
    .flatMap((event) => event.topics)
    .filter((topic, index, source) => source.indexOf(topic) === index)
    .slice(0, 4)
    .join("、");

  return {
    title: "重点主题追踪",
    summary: `本期值得重点关注的主题包括 ${topicSummary}。`,
    eventIds: events.map((event) => event.event_id)
  };
}

function buildFallbackLead(events: EventRecord[], cadence: "daily" | "weekly") {
  const titles = topEvents(events, 2)
    .map((event) => event.canonical_title)
    .join("；");

  return `本期聚焦 ${titles}。`;
}

export async function generateBrief({
  cadence,
  date,
  events,
  summarize
}: GenerateBriefInput): Promise<DailyBrief | WeeklyBrief> {
  const sortedEvents = topEvents(events, Math.max(events.length, 3));
  const featuredEvents = topEvents(sortedEvents, 3);
  let lead: string;

  try {
    lead = await summarize(featuredEvents);
  } catch {
    lead = buildFallbackLead(featuredEvents, cadence);
  }

  const sections: BriefSection[] = [
    {
      title: "今日最重要",
      summary: featuredEvents
        .map((event) => `${event.canonical_title}：${event.canonical_summary_zh}`)
        .join(" "),
      eventIds: featuredEvents.map((event) => event.event_id)
    },
    buildTopicSection(sortedEvents),
    {
      title: "值得继续跟进",
      summary: sortedEvents
        .slice(0, 3)
        .map((event) => `${event.entities[0] ?? event.canonical_title} 后续仍值得观察。`)
        .join(" "),
      eventIds: sortedEvents.slice(0, 3).map((event) => event.event_id)
    }
  ];

  if (cadence === "daily") {
    return {
      id: `daily-${date}`,
      date,
      title: `${date} AI 日报`,
      lead,
      sections,
      followUps: sections[2].eventIds
    };
  }

  return {
    id: `weekly-${date}`,
    weekOf: date,
    title: `${date} 当周 AI 周报`,
    lead,
    sections,
    watchlist: sections[2].eventIds
  };
}
