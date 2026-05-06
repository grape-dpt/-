import type { ReactNode } from "react";
import Link from "next/link";
import { Bell, BookText, Newspaper, Settings2 } from "lucide-react";

import { getSessionEmail } from "@/lib/session";

const navItems = [
  { href: "/", label: "情报流", icon: Newspaper },
  { href: "/briefs", label: "简报", icon: BookText },
  { href: "/preferences", label: "关注偏好", icon: Settings2 },
  { href: "/preferences#sources", label: "来源管理", icon: Bell }
];

export function AppShell({
  children,
  title,
  subtitle
}: {
  children: ReactNode;
  title: string;
  subtitle: string;
}) {
  const sessionEmail = getSessionEmail();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <span className="brand-mark">AI</span>
          <div>
            <p className="brand-title">AI 情报台</p>
            <p className="brand-subtitle">个人 AI 中文简报工作台</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} className="sidebar-link" href={item.href}>
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-label">当前状态</p>
          <div className="sidebar-card">
            <strong>{sessionEmail ?? "预览模式"}</strong>
            <span>{sessionEmail ? "魔法链接已验证" : "正在使用演示账户查看默认个性化结果"}</span>
          </div>
          <Link className="secondary-link" href="/login">
            {sessionEmail ? "切换登录邮箱" : "登录并保存个人偏好"}
          </Link>
        </div>
      </aside>

      <main className="main-panel">
        <header className="page-header">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="header-status">
            <span className="status-pill">准实时更新</span>
            <span className="status-pill muted">日报 / 周报</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
