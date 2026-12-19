import type { PostSummary } from "./api";

export const LENS_IDS = ["ai", "consumer", "fintech", "life"] as const;

export type LensId = (typeof LENS_IDS)[number];
export type ViewId = LensId;
export type ContentTier = "featured" | "display" | "hide";
export type ResumeVariantId = "product-manager" | "product-designer";

export const DEFAULT_VIEW_ID: ViewId = "ai";
export const VIEW_QUERY_PARAM = "view";
export const VIEW_STORAGE_KEY = "xux-view-v2";

export type LensDefinition = {
  id: LensId;
  kind: "professional" | "life";
  label: {
    zh: string;
    en: string;
  };
  tagline: {
    zh: string;
    en: string;
  };
  resumeVariant: ResumeVariantId;
};

export const LENSES: Record<LensId, LensDefinition> = {
  ai: {
    id: "ai",
    kind: "professional",
    label: { zh: "AI 产品经理", en: "AI PM" },
    tagline: {
      zh: "生成式 AI 产品方向、从 0 到 1 落地与全栈设计工程实践",
      en: "Generative AI product direction, 0→1 execution & full-stack design craft",
    },
    resumeVariant: "product-manager",
  },
  consumer: {
    id: "consumer",
    kind: "professional",
    label: { zh: "消费品专家", en: "Consumer Goods Expert" },
    tagline: {
      zh: "消费品体验、C 端增长、潮玩与消费品牌视觉叙事",
      en: "Consumer goods, high-DAU retail UX, collectibles & brand storytelling",
    },
    resumeVariant: "product-designer",
  },
  fintech: {
    id: "fintech",
    kind: "professional",
    label: { zh: "Fintech 玩家", en: "Fintech Player" },
    tagline: {
      zh: "跨境支付网络、Web3 衍生品交易与收银体验架构",
      en: "Cross-border payments, Web3 derivatives & checkout UX architecture",
    },
    resumeVariant: "product-manager",
  },
  life: {
    id: "life",
    kind: "life",
    label: { zh: "猫奴", en: "Cat Lover" },
    tagline: {
      zh: "工作之外的松弛时刻：生活随记、宠物日常、摄影与造型基本功",
      en: "Off-duty moments: notes, pets, photography, and foundational craft",
    },
    resumeVariant: "product-designer",
  },
};

export const LENS_LIST: LensDefinition[] = LENS_IDS.map((id) => LENSES[id]);

const VIEW_ALIASES: Record<string, ViewId> = {
  all: "ai",
  default: "ai",
  ai: "ai",
  "ai-pm": "ai",
  pm: "ai",
  "product-manager": "ai",
  design: "ai",
  designer: "ai",
  "fullstack-designer": "ai",
  fullstack: "ai",
  fintech: "fintech",
  finance: "fintech",
  payment: "fintech",
  payments: "fintech",
  consumer: "consumer",
  life: "life",
  pets: "life",
  pet: "life",
  photo: "life",
  photography: "life",
  photographer: "life",
  visual: "life",
};

export function resolveViewParam(raw: string | null | undefined): ViewId | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  return Object.hasOwn(VIEW_ALIASES, normalized) ? VIEW_ALIASES[normalized] : null;
}

export function getItemTier(item: PostSummary, lensId: LensId): ContentTier {
  if (item.featuredIn?.includes(lensId)) return "featured";
  if (item.displayIn?.includes(lensId)) return "display";
  return "hide";
}

export type TieredPartition = {
  featured: PostSummary[];
  display: PostSummary[];
  hidden: PostSummary[];
};

/**
 * Tag-driven 3-tier partitioning (`featured` -> `display` -> `hide`).
 * When `minVisibleCount` is set (e.g. 6 for homepage Projects), the visible
 * set (`featured` + `display`) is guaranteed to have at least `minVisibleCount`
 * cards and fill complete 3-column desktop rows (zero orphan gaps), while
 * keeping `featured` count purely driven by `featuredIn` tags.
 */
export function partitionByTier(
  items: PostSummary[],
  viewId: ViewId,
  fallbackVisibleLimit?: number,
  minVisibleCount?: number,
): TieredPartition {
  const featured: PostSummary[] = [];
  const display: PostSummary[] = [];
  const hidden: PostSummary[] = [];

  for (const item of items) {
    const tier = getItemTier(item, viewId);
    if (tier === "featured") {
      featured.push(item);
    } else if (tier === "display") {
      display.push(item);
    } else {
      hidden.push(item);
    }
  }

  if (typeof minVisibleCount === "number") {
    const taggedCount = featured.length + display.length;
    const rawTarget = Math.max(minVisibleCount, taggedCount);
    const gridAligned =
      rawTarget % 3 === 0 ? rawTarget : rawTarget + (3 - (rawTarget % 3));
    const target = Math.min(gridAligned, items.length);
    const remainingSlots = Math.max(0, target - featured.length);
    const pool = [...display, ...hidden];
    return {
      featured,
      display: pool.slice(0, remainingSlots),
      hidden: pool.slice(remainingSlots),
    };
  }

  if (featured.length === 0 && display.length === 0) {
    return {
      featured: [],
      display: items.slice(0, fallbackVisibleLimit ?? items.length),
      hidden:
        typeof fallbackVisibleLimit === "number"
          ? items.slice(fallbackVisibleLimit)
          : [],
    };
  }

  return { featured, display, hidden };
}

export function getViewIntro(item: PostSummary, viewId: ViewId): string {
  return item.personaIntros?.[viewId] || item.intro || item.excerpt || "";
}
