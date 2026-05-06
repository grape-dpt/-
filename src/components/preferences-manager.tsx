"use client";

import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { sourceCatalog } from "@/lib/source-catalog";
import type { PreferenceProfile, TrackedEntity } from "@/lib/types";

async function postPreference(payload: Record<string, unknown>) {
  await fetch("/api/preferences", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
}

export function PreferencesManager({
  preferences,
  presets
}: {
  preferences: PreferenceProfile;
  presets: TrackedEntity[];
}) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [isPending, startTransition] = useTransition();

  return (
    <div className="preferences-grid">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>已关注对象</h2>
            <p>这些关注会直接影响首页排序、简报优先级与推荐理由。</p>
          </div>
        </div>
        <div className="chip-grid">
          {preferences.trackedEntities.map((item) => (
            <button
              key={item.id}
              className="tag-button"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  await postPreference({ action: "remove-entity", id: item.id });
                  router.refresh();
                })
              }
              type="button"
            >
              <span>{item.label}</span>
              <X size={14} />
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>快速添加关注</h2>
            <p>先从常见公司、模型与主题开始，后续再逐步扩展。</p>
          </div>
        </div>
        <div className="chip-grid">
          {presets.map((item) => (
            <button
              key={item.id}
              className="ghost-chip"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  await postPreference({ action: "add-entity", label: item.label });
                  router.refresh();
                })
              }
              type="button"
            >
              <Plus size={14} />
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>关键词</h2>
            <p>适合追踪发布会、API 价格变化、开源计划等主题。</p>
          </div>
        </div>
        <form
          className="keyword-form"
          onSubmit={(event) => {
            event.preventDefault();
            startTransition(async () => {
              await postPreference({ action: "add-keyword", keyword });
              setKeyword("");
              router.refresh();
            });
          }}
        >
          <input
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="输入关键词，例如 benchmark"
            value={keyword}
          />
          <button type="submit">添加关键词</button>
        </form>
        <div className="chip-grid">
          {preferences.trackedKeywords.map((item) => (
            <button
              key={item.id}
              className="tag-button"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  await postPreference({ action: "remove-keyword", id: item.id });
                  router.refresh();
                })
              }
              type="button"
            >
              <span>{item.keyword}</span>
              <X size={14} />
            </button>
          ))}
        </div>
      </section>

      <section className="panel" id="sources">
        <div className="panel-heading">
          <div>
            <h2>来源管理</h2>
            <p>第一版只支持系统内置来源，你可以按需启用或停用。</p>
          </div>
        </div>
        <div className="source-list">
          {preferences.sourceToggles.map((toggle) => (
            <label key={toggle.platform} className="source-row">
              <div>
                <strong>{sourceCatalog[toggle.platform]}</strong>
                <span>{toggle.enabled ? "当前已纳入采集" : "当前已停用"}</span>
              </div>
              <input
                checked={toggle.enabled}
                disabled={isPending}
                onChange={(event) =>
                  startTransition(async () => {
                    await postPreference({
                      action: "toggle-source",
                      platform: toggle.platform,
                      enabled: event.target.checked
                    });
                    router.refresh();
                  })
                }
                type="checkbox"
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
