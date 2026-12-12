# AGENTS.md

Guidelines for AI coding agents working on **xux.ai** (Jiazhao Xu / 许嘉昭's personal portfolio site).

## Core Principle: Preserve the Existing Design Language

This site has a deliberate, cohesive visual and interaction system. **Every UI edit, new component, or new page must follow the existing design language as closely as possible.**

- **Reuse before inventing**: Use the existing CSS primitives (`liquid-glass-*`, `.animated-weight-link`, `.homepage-media-breakout`, `.markdown`), shared classes (`CONTACT_ACTION_CLASS`), and components (`Container`, `CoverImage`, `ProjectCard`, `Tooltip`, `ExpandableToggleButton`) rather than introducing ad-hoc styles or new component libraries.
- **No stylistic drift**: Do not add new accent colors, extra webfont families, heavy drop shadows, neon glows, generic SaaS cards, or additional icon packs.
- **Match both themes and both languages**: Every UI change must look intentional in both **light and dark mode** and in both **English (`/en`) and Chinese (`/zh`)**.

---

## Design Language Specification

### 1. Visual Direction
Minimalist, typography-led editorial portfolio built on neutral surfaces, an ambient low-contrast color backdrop, Apple-inspired **Liquid Glass** controls and media frames, a single warm amber accent (`#EE9933`), and calm, tactile motion.

### 2. Color System & Dark Mode
- **Canvas & Ink**:
  - Light: `bg-white text-neutral-900` (`theme-color: #ffffff`)
  - Dark: `dark:bg-neutral-950 dark:text-neutral-100` (`theme-color: #0a0a0a`)
- **Neutrals Only for Structure**: Use Tailwind's `neutral-*` palette (`neutral-50` through `neutral-950`) exclusively for text hierarchy, dividers, subtle backgrounds, and hover states:
  - Secondary text: `text-neutral-500 dark:text-neutral-400`
  - Hairline borders: `border-neutral-200 dark:border-neutral-800` (or `border-neutral-100 dark:border-neutral-800` for list rows)
  - Subtle hover fill: `hover:bg-neutral-100 dark:hover:bg-neutral-900` (or translucent `bg-neutral-100/75 dark:bg-neutral-800/70`)
  - Tags / badges: `bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300`
  - Inverted tooltips / toasts: `bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900`
- **Single Brand Accent**: `#EE9933`
  - Reserved for Markdown links, `.animated-weight-link` hover/focus states, active persona highlights & checkmarks, the custom cursor, the page-loader spinner tip, and focus rings (`focus-visible:ring-[#EE9933]` / `focus-visible:ring-orange-400`).
  - Do **not** introduce secondary brand colors (no blue links, purple badges, green CTAs, etc.).
- **Dark Mode Rules**:
  - Class-based (`darkMode: "class"` in `tailwind.config.ts`, persisted in `localStorage["site-theme"]`).
  - CSS variables live in `:root` and `.dark` inside `src/app/[lang]/globals.css`. Prefer extending those variables over hardcoding mode-specific colors.
  - Monochrome dark marks/favicons (site logo, `appleicon`, `one2x.svg`) use `dark:invert`.
  - Never override `html.theme-switching * { transition: none !important; }` — theme switches animate at the page level.

### 3. Liquid Glass & Surface Primitives (`src/app/[lang]/globals.css`)
Always use the established surface classes instead of custom `backdrop-blur` / border hacks:

| Class | Use For | Key Behavior / Gotchas |
| --- | --- | --- |
| `.liquid-glass-header` | Fixed top navigation bar (`h-14`) | Frosted bar with soft bottom border and top highlight. |
| `.liquid-glass-control` | Buttons, pills, icon buttons, segmented toggles | Refractive conic-gradient rim (`::after`), inner haze (`::before`), hover/active sheen. Sets `position: relative` when not `fixed`/`absolute`/`sticky`. |
| `.liquid-glass-control--strong` | Primary floating or modal CTA controls | Stronger blur and elevation variant of `.liquid-glass-control`. |
| `.liquid-glass-panel` | Dropdowns, modals, chat panel, floating sheets | Solid `--glass-panel-fill` with refractive edge ring. **Sets `position: relative`** — wrap in a separate `absolute`/`fixed` container when positioning popovers or dropdowns. |
| `.liquid-glass-media` | Project & creation cover cards (`CoverImage`) | Masked rounded media with refractive rim + subtle specular sheen on hover. Respects `html.safari-engine` zoom guard. |
| `.ambient-backdrop` | Page-level background (already mounted in `DocumentShell`) | Slow drifting radial color fields (`z-0`). All page content renders inside `.site-content-layer` (`z-1`). |

For primary action buttons (like Resume / Email / LinkedIn / WeChat or welcome persona choices), reuse `CONTACT_ACTION_CLASS` exported from `src/app/_components/self-intro.tsx`.

### 4. Typography
- **Font Stack** (`tailwind.config.ts` & `document-shell.tsx`):
  - `Geist Sans Variable` (`--font-geist-sans`) for Latin, falling back to system CJK (`PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `Segoe UI`, `sans-serif`). Do not add other font families.
- **Type Scale**:
  - Hero H1: `text-5xl md:text-8xl font-bold tracking-tighter leading-tight`
  - Section H2: `text-4xl md:text-5xl font-bold tracking-tighter leading-tight`
  - Subheading / Accent subtitle: `text-[clamp(1.125rem,4.8vw,1.75rem)] md:text-3xl tracking-tight`
  - Card / Row H3: `text-base font-semibold leading-snug` (`group-hover:underline`)
  - Editorial body (`.markdown` / bio): `text-lg leading-relaxed`
  - Controls & compact UI: `text-sm` (or `text-base` for expandable pill toggles)
  - Captions & metadata: `text-sm text-neutral-500 dark:text-neutral-400` (`text-xs` for tooltips and secondary menu taglines)
- **Inline Links**:
  - Use `.animated-weight-link` (plus `underline` when appropriate) for inline text links. It transitions `font-weight: 400 → 600` and color to `#EE9933`, with CJK discrete-weight stepping already handled for `html[lang="zh"]`.

### 5. Layout, Spacing & Corner Radius
- **Reading Column**: Wrap page sections in `<Container>` (`mx-auto max-w-[1200px] px-5`). The fixed header is `h-14` (`3.5rem`); the root layout adds `pt-14`.
- **Media Breakout**: Visual card grids on the homepage use `.homepage-media-breakout` (up to `48px` horizontal overhang on wide screens) paired with `.homepage-media-caption` so card text stays aligned with the reading column.
- **Section Rhythm**: Hero `mt-16 mb-16 md:mb-12`; major homepage sections `mb-20`.
- **Corner Radius Hierarchy** (keep consistent):
  - Media cover cards: `rounded-[24px] sm:rounded-[48px]`
  - Modals / dialogs: `rounded-[32px]`
  - Floating panels / dropdowns: `rounded-2xl`
  - Standard controls / buttons / segmented switches: `rounded-xl`
  - Pill toggles / toasts / circular buttons: `rounded-full`
  - Small tags / tooltips / Markdown images / callouts (`aside`): `rounded-lg`

### 6. Icons & Media
- **Icons**: Use **Remix Icon** via `react-icons/ri` exclusively (e.g., `RiCloseLine`, `RiArrowDownSLine`, `RiCheckLine`, `RiLinkM`). Always add `aria-hidden="true"` to decorative icons. Do not install other icon libraries.
- **Images**:
  - Export as `.webp` under `public/assets/images/{slug}/` or `public/assets/cover-image/`.
  - Bake UI screenshot frames using `node scripts/frame-screenshot.mjs <input> <output> --radius 32` (`16` | `32` | `48`). See `README.md` for full frame and cover specs.
  - Use `CoverImage` (which includes `.cover-skeleton` shimmer) for card covers.

### 7. Motion, Interaction & Accessibility
- **Timing & Easing**: Keep transitions crisp and restrained — `duration-200` / `duration-300`, `cubic-bezier(0.4, 0, 0.2, 1)`, subtle `active:scale-[0.98]` press feedback on buttons, and existing keyframes (`.animate-fade-in`, `.animate-letter-bounce`, `.animate-lightbox-in`).
- **Reduced Motion**: Always honor `prefers-reduced-motion: reduce` (e.g., `motion-reduce:transition-none` or CSS `@media (prefers-reduced-motion: reduce)`).
- **Pointer vs Touch**: Gate hover-only visual effects behind `@media (hover: hover) and (pointer: fine)` and provide `:active` feedback for touch devices (`@media (hover: none), (pointer: coarse)`), matching the liquid-glass rules.
- **Custom Cursor**: Use native `<button>`, `<a>`, or `cursor-pointer` on interactive targets so `CustomCursor` morphs properly into its action dot. Never hardcode `cursor: default` over clickable controls.
- **Language Transitions**: Keep `data-page-language={lang}` on `<main>` in route pages, and tag fixed/floating UI overlays with `data-language-transition-floating` when they should fade with language switches.
- **Modals & Overlays**: Render portals into `document.body` (`createPortal`), support `Escape` key and backdrop click to close, and include `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`/`aria-label`.

---

## Project Architecture & Conventions

- **Stack**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3, Markdown (`gray-matter` + `remark` + `remark-gfm`).
- **Key Routes**:
  - `src/app/[lang]/page.tsx` — Personalized homepage (`PersonalizedHome` + 4 personas in `src/lib/personas.ts`)
  - `src/app/[lang]/{experience,project,writing,creation}/` — Collection index and detail pages (`CollectionIndexPage`, `ContentDetailPage`)
  - `src/app/[lang]/atlas/` — Interactive 3D Personal Atlas (`cobe` + `content/personal-globe.md`, styles in `atlas.css`)
  - `src/app/[lang]/resume/` — Interactive HTML resume + server-side PDF export (`resume/` + `/api/resume-pdf`)
  - `src/app/api/chat/route.ts` — DeepSeek chatbot (uses `src/lib/site-knowledge.ts`)
  - `src/app/{llms.txt,feed.xml,sitemap.ts,robots.ts}` — SEO & GEO endpoints
  - `sites/ppt/` — Standalone static site deployed separately (`ppt.xux.ai`)
- **Bilingual Parity**:
  - Maintain matching files in `content/en/` and `content/zh/` (except shared non-localized items in `content/creation/`) and `resume/content/en/` and `resume/content/zh/`.
  - Keep frontmatter metadata (`sorting`, `coverImage`, `favicon`, `date`) synchronized across `en` and `zh`.
  - All UI labels, tooltips, `aria-label`s, and toast messages must provide both English and Chinese copy (`isEn ? "..." : "..."`).
- **Content Ordering**:
  - `project` & `experience`: sorted by `sorting` descending.
  - `writing` & `creation`: sorted by `date` descending.
- **Chatbot Knowledge**: When adding/updating major projects or experiences, verify `src/app/api/chat/route.ts` (`getSystemPrompt`) and `src/lib/site-knowledge.ts` stay accurate.

---

## Verification

Before finishing non-trivial code changes, run:

```bash
npm run typecheck
npm run build
```

When modifying visual components, verify both **light & dark modes**, **desktop & mobile viewports**, and **EN & ZH routes**.
