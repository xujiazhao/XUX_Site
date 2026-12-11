import type { PostSummary } from "./api";

export const PERSONA_IDS = [
  "ai-pm",
  "fullstack-designer",
  "fintech",
  "consumer",
  "life",
] as const;

export type PersonaId = (typeof PERSONA_IDS)[number];

export type HomeSectionId =
  | "life-gallery"
  | "experience"
  | "project"
  | "writing"
  | "creation";

export type ResumeVariantId = "product-manager" | "product-designer";

export const DEFAULT_PERSONA_ID: PersonaId = "ai-pm";
export const PERSONA_STORAGE_KEY = "xux-persona-v1";
export const PERSONA_QUERY_PARAM = "view";

export type PersonaDefinition = {
  id: PersonaId;
  label: {
    zh: string;
    en: string;
  };
  shortLabel: {
    zh: string;
    en: string;
  };
  tagline: {
    zh: string;
    en: string;
  };
  keywords: {
    zh: string[];
    en: string[];
  };
  sectionOrder: HomeSectionId[];
  resumeVariant: ResumeVariantId;
  featuredLimits: Record<HomeSectionId, number>;
};

export const PERSONAS: Record<PersonaId, PersonaDefinition> = {
  "ai-pm": {
    id: "ai-pm",
    label: {
      zh: "AI 产品经理",
      en: "AI Product Manager",
    },
    shortLabel: {
      zh: "AI PM",
      en: "AI PM",
    },
    tagline: {
      zh: "生成式 AI 产品方向、从 0 到 1 落地与跨职能推进",
      en: "Generative AI product direction, 0→1 execution & cross-functional delivery",
    },
    keywords: {
      zh: ["Medeo", "Copilot Podcast", "Vibe Coding"],
      en: ["Medeo", "Copilot Podcast", "Vibe Coding"],
    },
    sectionOrder: ["experience", "project", "writing", "creation"],
    resumeVariant: "product-manager",
    featuredLimits: {
      "life-gallery": 6,
      experience: 4,
      project: 4,
      writing: 5,
      creation: 4,
    },
  },
  "fullstack-designer": {
    id: "fullstack-designer",
    label: {
      zh: "全栈设计师",
      en: "Full-stack Designer",
    },
    shortLabel: {
      zh: "全栈设计",
      en: "Full-stack",
    },
    tagline: {
      zh: "端到端 UX/UI、设计系统构建与前端代码独立实现",
      en: "End-to-end UX/UI, design systems & front-end engineering",
    },
    keywords: {
      zh: ["设计系统", "前端原型", "工业与数字设计"],
      en: ["Design Systems", "Code Prototyping", "Industrial & Digital"],
    },
    sectionOrder: ["experience", "project", "creation", "writing"],
    resumeVariant: "product-designer",
    featuredLimits: {
      "life-gallery": 6,
      experience: 4,
      project: 5,
      writing: 4,
      creation: 6,
    },
  },
  fintech: {
    id: "fintech",
    label: {
      zh: "金融产品专家",
      en: "Fintech Product Expert",
    },
    shortLabel: {
      zh: "金融产品",
      en: "Fintech",
    },
    tagline: {
      zh: "跨境支付网络、Web3 衍生品交易与收银体验架构",
      en: "Cross-border payments, Web3 derivatives & checkout UX architecture",
    },
    keywords: {
      zh: ["Alipay+", "AQUA Exchange", "支付架构"],
      en: ["Alipay+", "AQUA Exchange", "Payment UX"],
    },
    sectionOrder: ["experience", "project", "writing", "creation"],
    resumeVariant: "product-manager",
    featuredLimits: {
      "life-gallery": 6,
      experience: 3,
      project: 3,
      writing: 5,
      creation: 2,
    },
  },
  consumer: {
    id: "consumer",
    label: {
      zh: "消费端设计专家",
      en: "Consumer Design Expert",
    },
    shortLabel: {
      zh: "消费端设计",
      en: "Consumer",
    },
    tagline: {
      zh: "C 端增长体验、潮玩与内容消费及品牌视觉叙事",
      en: "Consumer growth UX, content & collectibles, and brand storytelling",
    },
    keywords: {
      zh: ["Pack Land", "Apple 专区", "品牌与消费品"],
      en: ["Pack Land", "Apple Zone", "Consumer Brands"],
    },
    sectionOrder: ["experience", "project", "creation", "writing"],
    resumeVariant: "product-designer",
    featuredLimits: {
      "life-gallery": 6,
      experience: 4,
      project: 4,
      writing: 4,
      creation: 6,
    },
  },
  life: {
    id: "life",
    label: {
      zh: "猫奴与摄影",
      en: "Pets & Photography",
    },
    shortLabel: {
      zh: "生活摄影",
      en: "Life",
    },
    tagline: {
      zh: "工作之外的松弛时刻：宠物日常、旅途光影与随手记录",
      en: "Off-duty moments: my pets, travel frames, and quiet observations",
    },
    keywords: {
      zh: ["宠物日常", "旅行摄影", "随笔记录"],
      en: ["Pets", "Travel Frames", "Notes"],
    },
    sectionOrder: ["life-gallery", "creation", "writing"],
    resumeVariant: "product-designer",
    featuredLimits: {
      "life-gallery": 6,
      experience: 2,
      project: 2,
      writing: 3,
      creation: 4,
    },
  },
};

export const PERSONA_LIST: PersonaDefinition[] = PERSONA_IDS.map((id) => PERSONAS[id]);

const PERSONA_ALIASES: Record<string, PersonaId> = {
  "ai-pm": "ai-pm",
  ai: "ai-pm",
  pm: "ai-pm",
  "product-manager": "ai-pm",
  "fullstack-designer": "fullstack-designer",
  fullstack: "fullstack-designer",
  designer: "fullstack-designer",
  design: "fullstack-designer",
  "product-designer": "fullstack-designer",
  fintech: "fintech",
  finance: "fintech",
  payment: "fintech",
  payments: "fintech",
  consumer: "consumer",
  c2c: "consumer",
  retail: "consumer",
  life: "life",
  pet: "life",
  pets: "life",
  cat: "life",
  photo: "life",
  photography: "life",
};

export function isPersonaId(value: string): value is PersonaId {
  return (PERSONA_IDS as readonly string[]).includes(value);
}

export function resolvePersonaParam(raw: string | null | undefined): PersonaId | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (isPersonaId(normalized)) return normalized;
  return PERSONA_ALIASES[normalized] ?? null;
}

export function getPersonaDefinition(id: PersonaId): PersonaDefinition {
  return PERSONAS[id] ?? PERSONAS[DEFAULT_PERSONA_ID];
}

export function partitionItemsForPersona(
  items: PostSummary[],
  personaId: PersonaId,
  section: HomeSectionId,
): { featured: PostSummary[]; rest: PostSummary[] } {
  const limit = PERSONAS[personaId].featuredLimits[section];
  const matched: PostSummary[] = [];
  const unmatched: PostSummary[] = [];

  for (const item of items) {
    const score = item.personas?.[personaId];
    if (typeof score === "number" && score > 0) {
      matched.push(item);
    } else {
      unmatched.push(item);
    }
  }

  matched.sort((a, b) => {
    const scoreDiff = (b.personas?.[personaId] ?? 0) - (a.personas?.[personaId] ?? 0);
    if (scoreDiff !== 0) return scoreDiff;
    const sortingDiff = (b.sorting ?? 0) - (a.sorting ?? 0);
    if (sortingDiff !== 0) return sortingDiff;
    return Date.parse(b.date) - Date.parse(a.date);
  });

  if (matched.length === 0) {
    return {
      featured: items.slice(0, limit),
      rest: items.slice(limit),
    };
  }

  const featured = matched.slice(0, limit);
  const overflow = matched.slice(limit);
  return {
    featured,
    rest: [...overflow, ...unmatched],
  };
}

export function getPersonaIntro(item: PostSummary, personaId: PersonaId): string {
  return item.personaIntros?.[personaId] || item.intro || item.excerpt || "";
}
