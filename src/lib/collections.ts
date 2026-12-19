import type { ContentCollection } from "@/lib/api";

export type CollectionMeta = {
  singularEn: string;
  singularZh: string;
  pluralEn: string;
  pluralZh: string;
  descriptionEn: string;
  descriptionZh: string;
};

export const COLLECTION_META: Record<ContentCollection, CollectionMeta> = {
  project: {
    singularEn: "Project",
    singularZh: "项目",
    pluralEn: "Projects",
    pluralZh: "项目",
    descriptionEn:
      "Selected AI, content platform, fintech, and Web3 product design case studies by Jiazhao Xu.",
    descriptionZh:
      "许嘉昭的 AI、内容生态、金融科技与 Web3 产品设计及开发案例合集。",
  },
  experience: {
    singularEn: "Experience",
    singularZh: "经历",
    pluralEn: "Experience",
    pluralZh: "经历",
    descriptionEn:
      "Work, education, and leadership experience across ONE2X, Microsoft, Ant International, Tsinghua MBA, INSEAD, and ArtCenter.",
    descriptionZh:
      "许嘉昭在 ONE2X、微软、蚂蚁国际、清华全球 MBA、INSEAD 与 ArtCenter 的工作与教育经历。",
  },
  writing: {
    singularEn: "Writing",
    singularZh: "写作",
    pluralEn: "Writing",
    pluralZh: "写作",
    descriptionEn:
      "Essays, product teardowns, and design thinking notes on AI, fintech UX, design tools, and craft by Jiazhao Xu.",
    descriptionZh:
      "许嘉昭关于 AI、支付与金融科技体验、设计工具及产品思考的长文与案例分析合集。",
  },
  visual: {
    singularEn: "Visual & Craft",
    singularZh: "视觉与基本功",
    pluralEn: "Visual & Craft",
    pluralZh: "视觉与基本功",
    descriptionEn:
      "Industrial design sketches, 3D modeling, rendering, ZBrush sculpting, and foundational visual craft by Jiazhao Xu.",
    descriptionZh:
      "许嘉昭的工业设计手绘、3D 建模渲染、ZBrush 雕刻与造型视觉基本功合集。",
  },
};
