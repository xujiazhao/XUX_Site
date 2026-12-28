---
title: "Copilot 播客"
date: "2026-02-21"
skill: ["Vibe Coding"]
coverImage: "/assets/cover-image/copilot-podcast.webp"
sorting: 13
intro: "作为 DRI 从 0 到 1 主导微软 Copilot 播客能力落地"
featuredIn: ["ai"]
displayIn: ["consumer"]
personaIntros:
  ai: "带队从零上线 Copilot 播客，把新闻变成个性化的音频节目"
  consumer: "把个性化新闻做成通勤时能连续收听的播客"
---

<div class="side-by-side">
  <div class="side-preview">
    <div class="mobile-preview" data-autoplay="true" style="height: 80vh; max-height: 844px; aspect-ratio: 390 / 844; border-radius: 40px; overflow: hidden; border: 1px solid rgba(0,0,0,0.1); position: relative;">
      <iframe
        src="https://xujiazhao.github.io/copilot-podcast-ux/podcast-mobile.html"
        style="border: none;"
        title="Copilot Podcast UX"
      ></iframe>
    </div>
  </div>
  <div class="side-content">

通勤路上，能不能把自己关心的新闻当播客听？2025 年下半年，我在微软发起了 **Copilot 播客**项目。作为项目负责人（DRI），我制定产品路线图、确定功能优先级，搭建了能把 RSS 新闻转成对话式播客的原型，并带队交付了首个可用版本（MVP）。

### 运作方式

通过播客生成技术，我们将合作伙伴的文字新闻内容转化为引人入胜的对话式音频流。在 Copilot 内部，一个专属播客页面提供**无尽的个性化播客流**。

- 每个话题都链接到原始文章，方便深入阅读
- 用户可以跳过不感兴趣的话题——Copilot 会根据偏好更新播放列表
- 播客流无限制——通勤、健身或任何空闲时刻都可以收听

我们希望连续播放能让用户听得更久，也考虑过在节目之间插入与话题相关的广告。

### 技术核心

核心是播客生成 AI，它不仅仅是将文字转为语音——而是创造真实的播客体验：

- **多种形式** — 单主持人独白、双人对话或三人轻松闲聊
- **声音定制** — 合作伙伴可以克隆和定制主持人音色，匹配品牌调性
- **动态播放列表** — Copilot 根据每位用户的兴趣生成个性化推送

这鼓励合作伙伴将更多内容带入播客形式，在扩大内容生态的同时，重新定义用户通过 Copilot 获取信息的方式。

### 愿景

Copilot Podcast 不仅是一种全新的收听体验——它是一个由生成式 AI 驱动的可扩展平台，弥合了文字内容生产与音频优先消费之间的鸿沟。

  </div>
</div>

## 技术论证

这是一个完全可用的 Demo，能够将任意 RSS 新闻源实时转化为自然的对话式播客。它使用了 TTS 模型和定制克隆音色来生成有机对话——对话听起来真实自然，内容直接来源于真实的新闻文章。

<div style="padding: 2rem 0;">
  <div style="width: 100%; height: 80vh; max-height: 900px; border-radius: 16px; overflow: hidden; border: 1px solid rgba(0,0,0,0.1);">
    <iframe
      src="https://podcast-a3gecpdsdwb4hhfh.canadacentral-01.azurewebsites.net/"
      style="width: 100%; height: 100%; border: none;"
      title="Copilot Podcast Web App"
    ></iframe>
  </div>
</div>
