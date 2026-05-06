import { AppShell } from "@/components/app-shell";
import { PreferencesManager } from "@/components/preferences-manager";
import { getDashboardData, listAvailableEntities } from "@/lib/store";

export default async function PreferencesPage() {
  const data = await getDashboardData();

  return (
    <AppShell
      subtitle="手动定义你关心的公司、模型、主题与关键词，并让系统根据行为持续微调排序。"
      title="关注偏好"
    >
      <PreferencesManager preferences={data.preferences} presets={listAvailableEntities()} />
    </AppShell>
  );
}
