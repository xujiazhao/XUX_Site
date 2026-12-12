# xux.ai

Personal portfolio site for Jiazhao Xu (许嘉昭) — Product Manager for Medeo at ONE2X.

## Tech Stack

- **Framework**: Next.js 15 (App Router) & React 19
- **Styling**: Tailwind CSS 3 + custom Liquid Glass CSS system
- **Typography**: Geist Sans Variable (Latin), system CJK fallback (`PingFang SC` / `Hiragino Sans GB` / `Microsoft YaHei`)
- **Icons**: Remix Icon (`react-icons/ri`)
- **Content**: Markdown with `gray-matter` frontmatter + `remark` / `remark-gfm`
- **CMS**: [Pages CMS](https://pagescms.org) for visual content management
- **i18n**: Bilingual English (`/en`) and Chinese (`/zh`) with synchronized route transitions
- **Personalization**: Multi-persona homepage perspectives (`?persona=ai-pm|fullstack-designer|fintech|consumer-design`)
- **Personal Atlas**: Interactive 3D travel globe (`/[lang]/atlas`) powered by `cobe`
- **Chat**: DeepSeek-powered first-person chatbot (`/api/chat`) backed by live site knowledge (`src/lib/site-knowledge.ts`)
- **Resume PDF**: Server-side PDF generation via Puppeteer & `@sparticuz/chromium` (`/api/resume-pdf`)
- **SEO / GEO**: Structured JSON-LD, `/sitemap.xml`, `/robots.txt`, `/feed.xml`, and `/llms.txt`

## Design Language

This site follows a minimalist, typography-led editorial design language with:

- **Neutral palette + single brand accent**: Pure `neutral-*` surfaces and ink across light (`#ffffff`) and dark (`#0a0a0a`) themes, paired with a single warm amber accent (`#EE9933`).
- **Liquid Glass surfaces**: Shared `.liquid-glass-header`, `.liquid-glass-control`, `.liquid-glass-panel`, and `.liquid-glass-media` primitives over a subtle drifting `.ambient-backdrop`.
- **Signature interactions**: Custom morphing `#EE9933` cursor, animated font-weight links (`.animated-weight-link`), view-transition theme switching, and smooth EN/ZH content fades.

> **For contributors & AI coding agents**: See [AGENTS.md](./AGENTS.md) for the complete design language specification (color tokens, typography scale, corner radius hierarchy, Liquid Glass usage rules, motion/accessibility standards, and architectural conventions). All edits should strictly follow the existing design language.

## Structure

```
content/
  en/               # English content (experience, project, writing, creation)
  zh/               # Chinese content
  creation/         # Shared across languages (non-localized)
  personal-globe.md # Data for the interactive Personal Atlas
docs/               # Architecture, SEO/GEO audit, and deployment notes
public/
  assets/
    cover-image/    # Cover images for content cards
    favicon/        # Favicons and per-project icons
    images/         # All media assets (organized by project)
resume/
  content/
    en/             # English resumes (product-manager.md, product-designer.md)
    zh/             # Chinese resumes
  components/       # Resume viewer component
  lib/              # Resume data API
  resume.css        # Resume-specific styles
scripts/            # Asset framing (frame-screenshot.mjs) and dependency patches (patch-cobe.mjs)
sites/
  ppt/              # Standalone static site for ppt.xux.ai
src/
  app/
    [lang]/         # Language-routed pages (home, collections, atlas, resume)
    _components/    # Shared UI components, Liquid Glass runtime, custom cursor, chat widget
    api/chat/       # AI chatbot endpoint
    api/resume-pdf/ # PDF generation endpoint
    feed.xml/       # RSS feed
    llms.txt/       # LLM-friendly site index
  lib/              # Content API, personas, markdown processing, SEO, site knowledge, constants
  interfaces/       # TypeScript type definitions
```

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run build      # Production build
npm run start      # Start production server
```

The chat feature requires `DEEPSEEK_API_KEY` in `.env.local`. It uses
`deepseek-v4-flash` by default; set `DEEPSEEK_MODEL` only when you need to
override the model. The API keeps the latest 10 conversation rounds as context
and allows 10 model-backed rounds per conversation and per IP per hour before
returning the WeChat and email contact prompt.

## Content Management

Content is managed via Markdown files with frontmatter. Use [Pages CMS](https://pagescms.org) for a visual editing interface, or edit `.md` files directly.

### Adding / Editing Content

1. **Projects, Writings, Experiences, Creations** — Edit or create `.md` files in `content/en/` and `content/zh/`. Each file needs frontmatter with `title`, `date`, `intro`, `coverImage`, `favicon`, and optionally `sorting` (higher = displayed first for projects/experiences).
2. **Resumes** — Edit `resume/content/en/*.md` and `resume/content/zh/*.md`. Resumes use HTML within markdown for precise layout control (icons, meta spans, etc.).
3. **Personal Atlas** — Edit `content/personal-globe.md` to update visited locations and notes (see [docs/personal-globe.md](docs/personal-globe.md)).
4. **Images** — Place images in `public/assets/images/{project-name}/`. Use `.webp` format for optimized loading. Convert from PNG if needed: `cwebp input.png -o output.webp -q 85`.
5. **Chatbot prompt** — Update `getSystemPrompt()` in `src/app/api/chat/route.ts` when bio, experience, or role information changes (project/writing links are automatically synced via `src/lib/site-knowledge.ts`).

### Image Production Guidelines

Bake framing directly into the exported `.webp` assets (rather than styling via CSS) to keep visual presentation consistent across the site and external previews:

- **Article UI Screenshots (Figma Frame Spec)**:
  - **Canvas width**: `2280px` standard (`2160px` inner screenshot width + `60px` padding on all four sides)
  - **Background**: `#E0E0E0`
  - **Inner corner radius**: 3 standard tiers — `16px` (compact/dense desktop windows), `32px` (standard desktop/web UI demos), `48px` (mobile app screenshots)
  - **Drop shadow**: `#000000` at `15%` opacity, `X: 0`, `Y: 0`, `Blur: 20px` (equivalent to SVG `feGaussianBlur stdDeviation="10"`)
  - **Format**: `.webp`
  - **Helper script**: `node scripts/frame-screenshot.mjs <input> <output> --radius 32` (supports `--radius 16|32|48`)
- **Project Cover Cards (`public/assets/cover-image/`)**:
  - **Canvas**: `2048×1371`, warm-tinted background `#EFEDE9` (`#EEEEEE` with subtle `#EE9933` brand tint, matching `rgb(239, 237, 233)` across all project cards), centered horizontal brand lockup, exported as `.webp`

### Content Ordering

- **Projects & Experiences**: Ordered by the `sorting` field in frontmatter (descending — higher number appears first).
- **Writings & Creations**: Ordered by `date` field (newest first).

### Bilingual Content

All content must be maintained in both `en/` and `zh/` directories. Keep frontmatter fields (`sorting`, `coverImage`, `favicon`, `date`) in sync across languages.

## Deployment

Push to `main` branch to trigger automatic deployment.

### PPT guide — ppt.xux.ai

The standalone presentation guide lives in `sites/ppt/public`. Deploy it as a
separate Vercel project with **Root Directory** set to `sites/ppt`; its
`vercel.json` publishes the static `public` directory without installing or
building dependencies. The personal site's Next.js deployment remains at the
repository root.

See [PPT deployment and DNS setup](docs/ppt-deployment.md) for Cloudflare records,
Vercel settings, and local preview instructions.

## License

All rights reserved. © Jiazhao Xu
