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
  SITE_URL,
} from "@/lib/constants";

const SPECIAL_PAGES = {
  en: [
    { path: "/en/resume", title: "Resume" },
    { path: "/en/atlas", title: "My Atlas" },
  ],
  zh: [
    { path: "/zh/resume", title: "简历" },
    { path: "/zh/atlas", title: "我的地图集" },
  ],
} as const;

export const EXTERNAL_GUIDES = [
  {
    url: "https://ppt.xux.ai/",
    titleEn: "PPT Presentation Guide",
    titleZh: "PPT 呈现指南",
    summaryEn: "A 7-step readable presentation guide with examples and a pre-talk checklist.",
    summaryZh: "七步做出清楚好读的演讲 PPT，每步附正反示例与行前检查清单。",
  },
] as const;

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
    "creation",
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
  for (const guide of EXTERNAL_GUIDES) {
    enLines.push(`- ${guide.url} → ${guide.titleEn}`);
    zhLines.push(`- ${guide.url} → ${guide.titleZh}`);
  }
  mapLines.push(
    `Standalone Pages: resume (${SITE_URL}/en/resume or ${SITE_URL}/zh/resume), atlas (${SITE_URL}/en/atlas or ${SITE_URL}/zh/atlas), PPT guide (${EXTERNAL_GUIDES[0].url})`,
  );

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
  const projects = sortCollection("project", "en");
  const experiences = sortCollection("experience", "en");
  const writings = sortCollection("writing", "en");
  const creations = sortCollection("creation", "en");

  const formatItem = (
    collection: ContentCollection,
    item: ReturnType<typeof getAllItemSummaries>[number],
  ) => {
    const summary = item.intro || item.excerpt || item.type || "";
    const suffix = summary ? `: ${summary}` : "";
    return `- [${item.title}](${SITE_URL}/en/${collection}/${item.slug})${suffix}`;
  };

  return [
    `# ${CMS_NAME} (许嘉昭) — AI Product Designer & Builder`,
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
    `- [Resume (EN)](${SITE_URL}/en/resume) | [简历 (ZH)](${SITE_URL}/zh/resume)`,
    `- [My Atlas (Interactive Travel & Story Globe)](${SITE_URL}/en/atlas)`,
    `- [${EXTERNAL_GUIDES[0].titleEn} / ${EXTERNAL_GUIDES[0].titleZh}](${EXTERNAL_GUIDES[0].url}): ${EXTERNAL_GUIDES[0].summaryEn}`,
    `- [RSS Feed](${SITE_URL}/feed.xml)`,
    "",
    "## Projects",
    ...projects.map((item) => formatItem("project", item)),
    "",
    "## Experience",
    ...experiences.map((item) => formatItem("experience", item)),
    "",
    "## Writing",
    ...writings.map((item) => formatItem("writing", item)),
    "",
    "## Creations",
    ...creations.map((item) => formatItem("creation", item)),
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
      const pubDate = new Date(post.date).toUTCString();
      const description = post.intro || post.excerpt || post.title;
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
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
