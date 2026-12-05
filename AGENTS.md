# AGENTS.md

Guidelines for AI agents and contributors working on this repository.

## 1. Stack Decisions (Fixed)

- **Framework**: Astro (`output: 'static'`) deployed on Vercel.
- **Language**: TypeScript with `astro/tsconfigs/strict`.
- **Package Manager**: `pnpm`.
- **Styling**: Plain CSS using custom properties, native CSS nesting, and `@layer (reset, tokens, base, components, utilities)`. **No Tailwind, no CSS-in-JS, no UI component libraries.**
- **Interactivity**: Zero client-side JS by default. Interactive enhancements use small vanilla TypeScript modules (`src/scripts/`) or Astro islands (`client:idle` / `client:visible`). No React unless explicitly justified.
- **Content**: Astro Content Collections (`src/content.config.ts` with `zod`) + MDX (`src/content/blog/`). Structured portfolio data lives in `src/data/`.
- **Fonts**: Self-hosted WOFF2 via `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`. Preload only the primary latin body font.
- **Third-Party Requests**: None at runtime (no CDN fonts, no analytics scripts).

## 2. No-Invented-Facts Rule

**NEVER invent personal information.**
Do not fabricate:

- Work experience, internships, or job titles
- Projects, metrics, or live URLs
- Competitive programming ratings or ranks
- Custom domains, work emails, or photographs
- Dates, GPAs, or awards not explicitly provided

Use clearly marked `TODO:` placeholders for any missing details.

## 3. Performance Budget

- **Home HTML**: <= 60 KB gzipped
- **First-load JS**: <= 10 KB gzipped
- **CSS**: <= 20 KB gzipped
- **CLS**: `0` (explicit dimensions, preloaded body font, no layout-shifting animations)
- **LCP target**: `< 1.2s` on throttled 4G
- **Motion**: Animate only `transform` and `opacity`; always honor `prefers-reduced-motion` and `[data-motion="reduced"]`.

## 4. Folder Structure

```text
src/
  assets/          # Optimizable images (astro:assets)
  components/
    interactions/  # Future micro-interaction modules/components
    layout/        # Footer and structural wrappers
    navigation/    # Header, desktop/mobile nav, settings popover
    sections/      # Homepage & page sections
    ui/            # Reusable primitives (SectionHeader, etc.)
  content/
    blog/          # MDX blog posts
  data/            # Typed site & portfolio data (site.ts, portfolio.ts)
  layouts/         # BaseLayout.astro
  pages/           # Route pages (/, /projects, /blog, /resume, /privacy, 404)
  scripts/         # Vanilla TS client modules (shortcuts.ts, preferences.ts)
  styles/          # Layered CSS (global, reset, tokens, base, components, utilities)
public/
  fonts/           # Static font overrides if needed
  icons/           # Static icons
  images/          # Static unoptimized images if needed
  resume/          # Résumé PDF destination
docs/              # Architecture, Design System, Performance Budget, Content Guide
```

## 5. How to Add Content

- **Add a Role / Experience or Project**: Add typed entries in `src/data/portfolio.ts` and render them in `src/pages/index.astro` (and `src/pages/projects.astro` / `src/pages/resume.astro`).
- **Add a Blog Post**: Create a `.mdx` file in `src/content/blog/` with frontmatter matching `src/content.config.ts` (`title`, `description`, `publishedAt`, optional `updatedAt`, `tags`, `draft`).
- **Verify Before Finishing**: Always run `pnpm check` and `pnpm build`.
