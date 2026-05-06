export function FiltersBar({
  topic,
  source,
  importance,
  language,
  window
}: {
  topic?: string;
  source?: string;
  importance?: string;
  language?: string;
  window?: string;
}) {
  return (
    <form className="filters-bar">
      <select defaultValue={window} name="window">
        <option value="">全部时间</option>
        <option value="24h">过去 24 小时</option>
        <option value="7d">过去 7 天</option>
      </select>
      <select defaultValue={topic} name="topic">
        <option value="">全部主题</option>
        <option value="模型">模型</option>
        <option value="Agent">Agent</option>
        <option value="编程">编程</option>
        <option value="开源模型">开源模型</option>
      </select>
      <select defaultValue={source} name="source">
        <option value="">全部来源</option>
        <option value="official_blog">官方博客</option>
        <option value="github">GitHub Releases</option>
        <option value="cn_media">中文媒体</option>
      </select>
      <select defaultValue={importance} name="importance">
        <option value="">全部优先级</option>
        <option value="high">高优先级</option>
        <option value="normal">正常</option>
      </select>
      <select defaultValue={language} name="language">
        <option value="">全部语言</option>
        <option value="zh">中文解读优先</option>
        <option value="en">英文原始源优先</option>
      </select>
      <button type="submit">应用筛选</button>
    </form>
  );
}
