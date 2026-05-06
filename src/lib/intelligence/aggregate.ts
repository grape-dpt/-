import type { EventRecord, EventSourceLink, SourceItem } from "@/lib/types";

function uniqueValues(values: string[]) {
  return [...new Set(values)];
}

function toSourceLink(item: SourceItem): EventSourceLink {
  return {
    id: item.id,
    title: item.title,
    sourceName: item.source_name,
    sourcePlatform: item.source_platform,
    url: item.url,
    publishedAt: item.published_at,
    language: item.language,
    summary: item.raw_summary
  };
}

export function aggregateSourceItems(items: SourceItem[]): EventRecord[] {
  const grouped = new Map<string, SourceItem[]>();

  for (const item of items) {
    const group = grouped.get(item.event_key) ?? [];
    group.push(item);
    grouped.set(item.event_key, group);
  }

  return [...grouped.entries()]
    .map(([eventId, group]) => {
      const sorted = [...group].sort((a, b) => a.published_at.localeCompare(b.published_at));
      const originals = sorted.filter((item) => item.is_original);
      const commentary = sorted.filter((item) => !item.is_original);
      const topics = uniqueValues(sorted.flatMap((item) => item.topics));
      const entities = uniqueValues(sorted.flatMap((item) => item.entities));
      const firstItem = sorted[0];
      const lastItem = sorted[sorted.length - 1];
      const canonicalTitle = originals[0]?.title ?? firstItem.title;
      const canonicalSummary =
        commentary.find((item) => item.language === "zh")?.raw_summary ??
        originals[0]?.raw_summary ??
        firstItem.raw_summary;
      const baseImportance = Math.max(...sorted.map((item) => item.importance_hint));
      const importanceScore =
        baseImportance + originals.length * 2 + commentary.length + uniqueValues(topics).length;

      return {
        event_id: eventId,
        canonical_title: canonicalTitle,
        canonical_summary_zh: canonicalSummary,
        event_type: firstItem.content_type,
        topics,
        entities,
        importance_score: importanceScore,
        first_seen_at: firstItem.published_at,
        latest_seen_at: lastItem.published_at,
        origin_items: originals.map(toSourceLink),
        commentary_items: commentary.map(toSourceLink)
      } satisfies EventRecord;
    })
    .sort((a, b) => b.importance_score - a.importance_score);
}
