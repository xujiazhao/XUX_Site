import { isMonthOnly } from "@/lib/writing-date";
import {
  CONTENT_COLLECTIONS,
  getAllItemSummaries,
  type ContentCollection,
} from "@/lib/api";
import {
  CMS_NAME,
  COLLABORATION_NOTE_EN,
  COLLABORATION_NOTE_ZH,
  SITE_DESCRIPTION_EN,
  SITE_DESCRIPTION_ZH,
  SITE_NAME_EN,
  SITE_URL,
} from "@/lib/constants";

const SPECIAL_PAGES = {
  en: [
    { path: "/en/resume", title: "Resume" },
    { path: "/en/atlas", title: "My Atlas" },
    { path: "/en/life", title: "Life & Photography" },
    { path: "/en/visual", title: "Design Archive" },
  ],
  zh: [
    { path: "/zh/resume", title: "简历" },
    { path: "/zh/atlas", title: "我的地图集" },
    { path: "/zh/life", title: "生活与摄影" },
    { path: "/zh/visual", title: "设计档案" },
  ],
} as const;

function sortCollection(collection: ContentCollection, lang: "en" | "zh") {
  const items = getAllItemSummaries(collection, lang);
  if (collection === "experience" || collection === "project") {
    return [...items].sort((a, b) => (b.sorting || 0) - (a.sorting || 0));
  }
  return items;
}

export function buildChatKnowledgeDirectory(): string {
  const collections: ContentCollection[] = [
    "project",
    "visual",
    "experience",
    "writing",
  ];

  const enLines: string[] = [];
  const zhLines: string[] = [];
  const mapLines: string[] = [];

  for (const collection of collections) {
    const enItems = sortCollection(collection, "en");
    const zhItems = sortCollection(collection, "zh");

    for (const item of enItems) {
      enLines.push(`- ${collection}/${item.slug} → ${item.title}`);
    }
    for (const item of zhItems) {
      zhLines.push(`- ${collection}/${item.slug} → ${item.title}`);
    }

    const label = collection.charAt(0).toUpperCase() + collection.slice(1) + "s";
    const slugs = Array.from(
      new Set([...enItems.map((i) => i.slug), ...zhItems.map((i) => i.slug)]),
    );
    mapLines.push(`${label}: ${slugs.map((slug) => `${collection}/${slug}`).join(", ")}`);
  }

  for (const page of SPECIAL_PAGES.en) {
    enLines.push(`- ${page.path.replace(/^\/en\//, "")} → ${page.title}`);
  }
  for (const page of SPECIAL_PAGES.zh) {
    zhLines.push(`- ${page.path.replace(/^\/zh\//, "")} → ${page.title}`);
  }
  const pages = SPECIAL_PAGES.en.map(({ path }) => {
    const slug = path.slice("/en/".length);
    return `${slug} (${SITE_URL}/en/${slug} or ${SITE_URL}/zh/${slug})`;
  });
  mapLines.push(`Standalone Pages: ${pages.join(", ")}`);

  return [
    "ENGLISH TITLE REFERENCE (use these when responding in English):",
    ...enLines,
    "",
    "CHINESE TITLE REFERENCE (use these when responding in Chinese):",
    ...zhLines,
    "",
    "URL REFERENCE MAP (category/slug):",
    ...mapLines,
  ].join("\n");
}

export function buildLlmsTxt(): string {
  function formatCollection(collection: ContentCollection) {
    return (["en", "zh"] as const).flatMap((lang) =>
      sortCollection(collection, lang).map((item) => {
        const summary = item.intro || item.excerpt || item.type || "";
        const suffix = summary ? ` — ${summary}` : "";
        return `- [${item.title} (${lang})](${SITE_URL}/${lang}/${collection}/${item.slug})${suffix}`;
      }),
    );
  }

  return [
    `# ${SITE_NAME_EN} (许嘉昭)`,
    "",
    `> ${SITE_DESCRIPTION_EN}`,
    `> ${SITE_DESCRIPTION_ZH}`,
    "",
    "## Key Facts",
    "- **Name**: Jiazhao Xu (许嘉昭)",
    "- **Current Role**: Product Manager for Medeo at ONE2X (Beijing, since Sep 2026)",
    "- **Previous Experience**: Product Designer at Microsoft (Studio 8, Copilot Content / Bing News / MSN Partner Hub / Copilot Podcast, 2023–Jun 2026); UX Designer at Ant International (Alipay+, Apple × Alipay, 2020–2022); Design Coach at INSEAD (2020–2023)",
    "- **Education**: Global MBA Candidate at Tsinghua University SEM (2024–Present); B.S. in Product Design with Minor in Business (with Honors) at ArtCenter College of Design (2016–2021)",
    `- **Collaboration**: ${COLLABORATION_NOTE_EN}`,
    `- **合作意向**: ${COLLABORATION_NOTE_ZH}`,
    "- **Contact**: hello@xujiazhao.com | LinkedIn: https://www.linkedin.com/in/xujiazhao/ | WeChat: xux-ai",
    `- **Languages**: English (${SITE_URL}/en) and Simplified Chinese (${SITE_URL}/zh)`,
    "",
    "## Core Pages",
    `- [English Portfolio](${SITE_URL}/en)`,
    `- [Chinese Portfolio (中文主页)](${SITE_URL}/zh)`,
    ...[...SPECIAL_PAGES.en, ...SPECIAL_PAGES.zh].map(
      ({ path, title }) => `- [${title}](${SITE_URL}${path})`,
    ),
    `- [Projects](${SITE_URL}/en#project) | [Experience](${SITE_URL}/en#experience) | [Writing](${SITE_URL}/en#writing)`,
    `- [项目](${SITE_URL}/zh#project) | [经历](${SITE_URL}/zh#experience) | [写作](${SITE_URL}/zh#writing)`,
    `- [RSS Feed](${SITE_URL}/feed.xml)`,
    "",
    "## Projects",
    ...formatCollection("project"),
    "",
    "## Experience",
    ...formatCollection("experience"),
    "",
    "## Writing",
    ...formatCollection("writing"),
    "",
    "## Visual & Craft",
    ...formatCollection("visual"),
    "",
    `<!-- Auto-generated from ${CONTENT_COLLECTIONS.join(", ")} collections (SSOT) -->`,
  ].join("\n");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildRssFeed(): string {
  const enWritings = getAllItemSummaries("writing", "en");
  const zhWritings = getAllItemSummaries("writing", "zh");
  const items = [
    ...enWritings.map((post) => ({ post, lang: "en" as const })),
    ...zhWritings.map((post) => ({ post, lang: "zh" as const })),
  ].sort((a, b) => Date.parse(b.post.date) - Date.parse(a.post.date));

  const itemXml = items
    .map(({ post, lang }) => {
      const link = `${SITE_URL}/${lang}/writing/${post.slug}`;
      // RSS needs a complete date. A month-only entry has no known day.
      const pubDate = isMonthOnly(post.date) ? null : new Date(post.date).toUTCString();
      const description = post.intro || post.excerpt || post.title;
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        pubDate ? `      <pubDate>${escapeXml(pubDate)}</pubDate>` : "",
        `      <description>${escapeXml(description)}</description>`,
        post.type ? `      <category>${escapeXml(post.type)}</category>` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(CMS_NAME)} — Writing</title>`,
    `    <link>${SITE_URL}/en</link>`,
    `    <description>${escapeXml(SITE_DESCRIPTION_EN)}</description>`,
    `    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />`,
    itemXml,
    "  </channel>",
    "</rss>",
  ].join("\n");
}
