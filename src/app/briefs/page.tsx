import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { getDashboardData } from "@/lib/store";

export default async function BriefsPage() {
  const data = await getDashboardData();
  const briefs = [data.dailyBrief, data.weeklyBrief];

  return (
    <AppShell subtitle="按天与按周归档的中文 AI 简报，适合集中阅读和回看。" title="简报">
      <div className="briefs-grid">
        {briefs.map((brief) => (
          <article key={brief.id} className="panel brief-card">
            <div className="panel-heading">
              <div>
                <h2>{brief.title}</h2>
                <p>{brief.lead}</p>
              </div>
            </div>
            <div className="mini-section-list">
              {brief.sections.map((section) => (
                <div key={section.title} className="mini-section">
                  <strong>{section.title}</strong>
                  <p>{section.summary}</p>
                  <div className="inline-links">
                    {section.eventIds.map((eventId) => (
                      <Link href={`/events/${eventId}`} key={eventId}>
                        查看事件
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
