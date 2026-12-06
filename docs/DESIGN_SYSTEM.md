# Design System

## Direction

Editorial, minimal, sophisticated, technical, and high-contrast. A narrow `640px` monochrome publication column framed by dual vertical rails, paired with a restrained blue accent (`#2563EB` / `#60A5FA`) and a tactile pale-wood corkboard.

## Colour Tokens (`src/styles/tokens.css`)

| Token              | Light                 | Dark                     | Usage                            |
| :----------------- | :-------------------- | :----------------------- | :------------------------------- |
| `--bg`             | `#FAFAF8`             | `#101010`                | Page background                  |
| `--bg-elevated`    | `#FFFFFF`             | `#181818`                | Cards, popovers, active nav chip |
| `--bg-subtle`      | `#F2F2EE`             | `#1C1C1C`                | Badges, `kbd`, hover surfaces    |
| `--text`           | `#171717`             | `#F5F5F5`                | Primary ink                      |
| `--text-secondary` | `#777777`             | `#A3A3A3`                | Muted metadata & role text       |
| `--accent`         | `#2563EB`             | `#60A5FA`                | Primary accent & active ticks    |
| `--border`         | `rgba(23,23,23,0.08)` | `rgba(245,245,245,0.08)` | Full-bleed hairlines & dividers  |
| `--rail-color`     | `rgba(23,23,23,0.07)` | `rgba(245,245,245,0.07)` | Dual vertical rails              |

## Typography

- **Primary**: `Geist Variable` (`@fontsource-variable/geist`)
- **Monospace**: `Geist Mono Variable` (`@fontsource-variable/geist-mono`)
- **Handwritten (Corkboard)**: `Caveat` (`@fontsource/caveat`, deferred)
- **Scale**:
  - `body`: `15.5px / 1.6`
  - `bio`: `16px`
  - `highlights`: `15px`
  - `name line`: `clamp(1.5rem, 2.4vw + 0.6rem, 1.95rem)`, weight `600`, tracking `-0.025em`
  - `section h2`: `22px`, weight `600`
  - `mono labels`: `11px`

## Stage, Spacing & Proportions

- **Content Column**: `640px` max (`20px` page gutters below `700px`).
- **Vertical Rails**: Two pairs (`640px` column edges and `680px` outer pair, hidden below `800px`).
- **Portrait**: `136px` wide at `1440px`, sitting flush on the upper full-bleed hairline.
- **Name Band**: `16px` vertical padding between two `100vw` 1px 8%-opacity horizontal hairlines.
- **Rhythm**: Bio to highlights `28px`; highlights to corkboard `56px`; between sections `96px`.
- **Nav Pill**: Centered floating pill (`36px` height, `13px` items, `10.5px` kbd, `3px` inner padding).
- **Announcement Bar**: `34px` full-width vivid red (`#dc2626`), `13px` text.

## Motion

- **Durations**: `120ms` (`fast`), `200ms` (`base`), `320ms` (`slow`), `600ms` (`draw`).
- **Easings**: `--ease-standard`, `--ease-out-expo`, `--ease-spring` (`linear(...)`).
- **Rules**: Animate only `transform` and `opacity` (plus `clip-path` on the View Transition theme reveal). Respect `prefers-reduced-motion` and `[data-motion="reduced"]`.

## Effects

- Keep effects restrained and attached to useful interactions: project selection, search, focus feedback, and image navigation.
- Load the command palette and project switcher only when invoked or near the viewport; load secondary effects during idle time.
- Use CSS scroll timelines only when supported. Unsupported browsers get a hidden progress line.
- Keep project previews static without JavaScript; preserve links and readable content when scripting is disabled.
- Pause scroll-driven image movement offscreen and honor both reduced-motion controls.
- Avoid animation that changes layout dimensions. Use explicit image sizes and transition `transform` or `opacity` only.

## Intro and fan

- The home hero reserves a bottom band for the Moments photo fan. Portrait, name, highlights, and the first bio paragraph remain in normal flow above that band.
- A CSS first-load timeline animates the announcement, navigation, portrait, name rules, highlights, and existing Moments photos. The inline head preference check skips it after the first session visit, on history restoration, or when reduced motion/effects are enabled.
- `src/data/fan.ts` derives the fan ordering, positions, and motion values from `src/data/polaroids.ts`; no captions are duplicated. `scripts/prepare-photo-fan.mjs` produces compressed WebP fan copies and inlined low-resolution previews.
- Fan movement is limited to transform and opacity, pauses when the hero is offscreen or the document is hidden, and has static behavior for reduced motion.
