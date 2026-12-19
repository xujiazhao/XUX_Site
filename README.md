# xujiazhao.com

Personal portfolio site for Jiazhao Xu (许嘉昭) — Product Manager for Medeo at ONE2X.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **Content**: Markdown with gray-matter frontmatter
- **CMS**: [Pages CMS](https://pagescms.org) for content management
- **Fonts**: Geist Sans Variable (Latin), system default (Chinese)
- **i18n**: English (`/en`) and Chinese (`/zh`)
- **Chat**: DeepSeek-powered chatbot (`/api/chat`)
- **Resume PDF**: Server-side PDF generation via Puppeteer (`/api/resume-pdf`)

## Structure

```
content/
  en/           # English content (experience, project, writing)
  zh/           # Chinese content
  visual/       # Shared sketches, models, and visual studies
  life-gallery.md  # Pet and photography entries with bilingual captions
public/
  assets/
    cover-image/  # Cover images for content cards
    favicon/      # Favicons and per-project icons
    images/       # All media assets (organized by project)
resume/
  content/
    en/           # English resumes (product-manager.md, product-designer.md)
    zh/           # Chinese resumes
  components/     # Resume viewer component
  lib/            # Resume data API
  resume.css      # Resume-specific styles
src/
  app/
    [lang]/        # Language-routed pages
    api/chat/      # AI chatbot endpoint
    api/resume-pdf/  # PDF generation endpoint
  lib/             # Content API, markdown processing, constants
  interfaces/      # TypeScript type definitions
```

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # Production build
npm run start   # Start production server
```

The chat feature requires `DEEPSEEK_API_KEY` in `.env.local`. It uses
`deepseek-v4-flash` by default; set `DEEPSEEK_MODEL` only when you need to
override the model. The API keeps the latest 10 conversation rounds as context
and allows 10 model-backed rounds per conversation and per IP per hour before
returning the WeChat and email contact prompt.

## Content Management

Content is managed via Markdown files with frontmatter. Use [Pages CMS](https://pagescms.org) for a visual editing interface, or edit `.md` files directly.

### Adding / Editing Content

1. **Projects, writing, and experience** — Use matching filenames under `content/en/` and `content/zh/`. Higher `sorting` values come first within each project tier and across the full experience list. Writing is ordered by date within each tier.
2. **Visual work** — Put shared Markdown in `content/visual/`. The old Creation URLs redirect to the corresponding project or visual page.
3. **Life** — Edit `content/life-gallery.md` or the Pets & Photography Gallery in Pages CMS. Each photo needs a unique ID, an image, a category (`pet` or `photography`) and both titles. The pet section appears when the first pet photo is added.
4. **Resumes** — Edit `resume/content/en/*.md` and `resume/content/zh/*.md`. Resumes use HTML within Markdown for precise layout control.
5. **Images** — Place images in `public/assets/images/{project-name}/`. Use WebP for optimized loading.
6. **Chatbot prompt** — Update `SYSTEM_PROMPT` in `src/app/api/chat/route.ts` when project or experience information changes.

### Homepage lenses

The default lens is `ai`. Link to `/en?view=consumer`, `/en?view=fintech` or `/en/life` for other views. Use `/zh` for Chinese.

Link to `#experience`, `#project` and `#writing` on each language’s homepage. The former list URLs redirect to those sections. Detail pages keep their original URLs. Only the Design Archive (`/en/visual` or `/zh/visual`) adds an intermediate breadcrumb, including when a visitor opens a shared project from that archive.

- All professional lenses show the complete experience list in the same order. Lens tags on experience entries have no effect.
- For each project, assign `ai`, `consumer` or `fintech` in `featuredIn` for a Featured badge or `displayIn` for a regular card. Keep both languages in sync. A lens omits projects missing from both lists, even after expansion.
- Each professional lens shows up to six matching projects initially and nine after expansion. Aim for three Featured cards followed by three to six regular cards. Check both languages when adding projects, since lower-ranked matches beyond the ninth slot stay hidden. The Life page omits projects and experience.
- Use the optional `personaSorting` fields to override `sorting` for individual lenses. Higher numbers come first within each tier. Leave a field blank to keep the default order. Match overrides across languages.
- Set each project's optional `personaIntros` fields in both languages. Cards use the matching introduction, then fall back to `intro` or `excerpt`.
- Writing also accepts `life` for Notes & Travels. Keep at least one article tagged for Life to show a curated list. With no matching tags the current fallback includes all articles.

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
