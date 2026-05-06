import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { EventActions } from "@/components/event-actions";
import { contentTypeLabels } from "@/lib/labels";
import { getEventDetail } from "@/lib/store";
import { sourceCatalog } from "@/lib/source-catalog";

export default async function EventDetailPage({
  params
}: {
  params: { eventId: string };
}) {
  const detail = await getEventDetail(params.eventId);

  if (!detail) {
    notFound();
  }

  const { event, reasons, score } = detail;

  return (
    <AppShell subtitle="查看事件聚合结果、时间线与原始来源对照。" title={event.canonical_title}>
      <div className="detail-layout">
        <section className="panel">
          <div className="event-topline detail">
            <div>
              <span className="event-type">{contentTypeLabels[event.event_type]}</span>
              <h2>{event.canonical_title}</h2>
            </div>
            <div className="score-box">
              <span>推荐分</span>
              <strong>{Math.round(score)}</strong>
            </div>
          </div>
          <p className="event-summary">{event.canonical_summary_zh}</p>
          <div className="reason-column">
            {reasons.map((reason) => (
              <span className="info-chip" key={reason}>
                {reason}
              </span>
            ))}
          </div>
          <div className="timeline-grid">
            <div className="timeline-card">
              <strong>首次发现</strong>
              <span>{event.first_seen_at}</span>
            </div>
            <div className="timeline-card">
              <strong>最近更新</strong>
              <span>{event.latest_seen_at}</span>
            </div>
          </div>
          <EventActions eventId={event.event_id} />
        </section>

        <section className="dual-source-grid detail">
          <div className="source-panel">
            <p className="source-panel-label">原始来源</p>
            {event.origin_items.map((item) => (
              <a className="source-link" href={item.url} key={item.id} rel="noreferrer" target="_blank">
                <strong>{item.sourceName}</strong>
                <span>{item.summary}</span>
                <small>{sourceCatalog[item.sourcePlatform]}</small>
              </a>
            ))}
          </div>
          <div className="source-panel commentary">
            <p className="source-panel-label">中文解读 / 延伸分析</p>
            {event.commentary_items.map((item) => (
              <a className="source-link" href={item.url} key={item.id} rel="noreferrer" target="_blank">
                <strong>{item.sourceName}</strong>
                <span>{item.summary}</span>
                <small>{sourceCatalog[item.sourcePlatform]}</small>
              </a>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
