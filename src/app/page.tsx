import { Bookmark, Sparkles } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { EventActions } from "@/components/event-actions";
import { FiltersBar } from "@/components/filters-bar";
import { contentTypeLabels } from "@/lib/labels";
import { getDashboardData } from "@/lib/store";
import { sourceCatalog } from "@/lib/source-catalog";

export default async function Home({
  searchParams
}: {
  searchParams?: {
    topic?: string;
    source?: string;
    importance?: string;
    language?: string;
    window?: string;
  };
}) {
  const data = await getDashboardData();
  const filteredEvents = data.rankedEvents.filter((item) => {
    const byTopic = searchParams?.topic ? item.event.topics.includes(searchParams.topic) : true;
    const bySource = searchParams?.source
      ? item.event.origin_items.some((origin) => origin.sourcePlatform === searchParams.source)
      : true;
    const byImportance =
      searchParams?.importance === "high" ? item.event.importance_score >= 9 : true;
    const byLanguage = searchParams?.language
      ? searchParams.language === "zh"
        ? item.event.commentary_items.some((source) => source.language === "zh")
        : item.event.origin_items.some((source) => source.language === "en")
      : true;
    const latestTimestamp = new Date(item.event.latest_seen_at).getTime();
    const byWindow =
      searchParams?.window === "24h"
        ? latestTimestamp >= new Date("2026-05-04T11:00:00.000Z").getTime()
        : searchParams?.window === "7d"
          ? latestTimestamp >= new Date("2026-04-28T11:00:00.000Z").getTime()
          : true;

    return byTopic && bySource && byImportance && byLanguage && byWindow;
  });

  return (
    <AppShell
      subtitle="把原始来源与中文解读并排放在一起，用更少时间掌握今天的 AI 重点。"
      title="情报流"
    >
      <div className="dashboard-grid">
        <section className="content-column">
          <div className="toolbar-strip">
            <div className="toolbar-search">搜索公司、模型、主题或关键词...</div>
            <div className="toolbar-meta">
              <span>2026-05-05</span>
              <span>中文优先</span>
              <span>个人工作台</span>
            </div>
          </div>
          <FiltersBar
            importance={searchParams?.importance}
            language={searchParams?.language}
            source={searchParams?.source}
            topic={searchParams?.topic}
            window={searchParams?.window}
          />

          <div className="events-stack">
            {filteredEvents.map(({ event, reasons, score }) => (
              <article key={event.event_id} className="event-card">
                <div className="event-topline">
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

                <div className="badge-row">
                  {event.topics.map((topic) => (
                    <span key={topic} className="badge">
                      {topic}
                    </span>
                  ))}
                </div>

                <div className="dual-source-grid">
                  <div className="source-panel">
                    <p className="source-panel-label">原始来源</p>
                    {event.origin_items.map((item) => (
                      <a
                        key={item.id}
                        className="source-link"
                        href={item.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <strong>{item.sourceName}</strong>
                        <span>{item.title}</span>
                        <small>{sourceCatalog[item.sourcePlatform]}</small>
                      </a>
                    ))}
                  </div>
                  <div className="source-panel commentary">
                    <p className="source-panel-label">中文解读 / 二次分析</p>
                    {event.commentary_items.length > 0 ? (
                      event.commentary_items.map((item) => (
                        <a
                          key={item.id}
                          className="source-link"
                          href={item.url}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <strong>{item.sourceName}</strong>
                          <span>{item.title}</span>
                          <small>{sourceCatalog[item.sourcePlatform]}</small>
                        </a>
                      ))
                    ) : (
                      <div className="source-link empty">
                        <strong>暂无中文解读</strong>
                        <span>系统会在后续来源进入后补入事件簇。</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="reason-row">
                  <Sparkles size={16} />
                  <span>{reasons[0] ?? "按全局重要度与时效排序。"}</span>
                </div>

                <EventActions eventId={event.event_id} />
              </article>
            ))}
          </div>
        </section>

        <aside className="side-column">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>今日简报</h2>
                <p>{data.dailyBrief.title}</p>
              </div>
              <Bookmark size={18} />
            </div>
            <p className="brief-lead">{data.dailyBrief.lead}</p>
            <div className="mini-section-list">
              {data.dailyBrief.sections.map((section) => (
                <div key={section.title} className="mini-section">
                  <strong>{section.title}</strong>
                  <p>{section.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>本周简报</h2>
                <p>{data.weeklyBrief.title}</p>
              </div>
            </div>
            <p className="brief-lead">{data.weeklyBrief.lead}</p>
            <ul className="watch-list">
              {data.weeklyBrief.sections.map((section) => (
                <li key={section.title}>{section.title}</li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>为你推荐</h2>
                <p>基于你的关注对象与近期行为。</p>
              </div>
            </div>
            <div className="signal-list">
              {data.preferences.trackedEntities.slice(0, 4).map((item) => (
                <div key={item.id} className="signal-row">
                  <div>
                    <span>{item.label}</span>
                    <small>{item.kind}</small>
                  </div>
                  <button className="follow-badge" type="button">
                    已关注
                  </button>
                </div>
              ))}
            </div>
            <div className="coverage-box">
              <strong>偏好覆盖度</strong>
              <div className="coverage-bar">
                <span />
              </div>
              <small>当前系统会优先放大你关注的公司、模型、主题与关键词。</small>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
