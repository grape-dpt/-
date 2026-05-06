export interface FeedEntry {
  id: string;
  title: string;
  link: string;
  summary: string;
  publishedAt: string;
  author: string;
}

function decodeXmlEntities(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return decodeXmlEntities(match?.[1] ?? "");
}

function extractAtomLink(block: string) {
  const alternate = block.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"[^>]*\/?>/i);
  if (alternate) {
    return alternate[1];
  }

  const first = block.match(/<link[^>]*href="([^"]+)"[^>]*\/?>/i);
  return first?.[1] ?? "";
}

export function parseRssFeed(xml: string): FeedEntry[] {
  return [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].map((match) => {
    const block = match[0];
    const rawLink = extractTag(block, "link");
    const guid = extractTag(block, "guid");
    const link = rawLink || guid;

    return {
      id: guid || link,
      title: extractTag(block, "title"),
      link,
      summary: extractTag(block, "description"),
      publishedAt: extractTag(block, "pubDate"),
      author:
        extractTag(block, "dc:creator") ||
        extractTag(block, "creator") ||
        extractTag(block, "author")
    };
  });
}

export function parseAtomFeed(xml: string): FeedEntry[] {
  return [...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi)].map((match) => {
    const block = match[0];

    return {
      id: extractTag(block, "id"),
      title: extractTag(block, "title"),
      link: extractAtomLink(block),
      summary: extractTag(block, "summary") || extractTag(block, "content"),
      publishedAt: extractTag(block, "updated") || extractTag(block, "published"),
      author: extractTag(block, "name") || extractTag(block, "author")
    };
  });
}
