# Design System

## Direction

Editorial, minimal, sophisticated, technical, and high-contrast. A monochrome publication foundation paired with a single restrained blue accent.

## Colour Tokens (`src/styles/tokens.css`)

| Token              | Light                 | Dark                     | Usage                          |
| :----------------- | :-------------------- | :----------------------- | :----------------------------- |
| `--bg`             | `#FAFAF8`             | `#101010`                | Page background                |
| `--bg-elevated`    | `#FFFFFF`             | `#171717`                | Cards, popovers, header mark   |
| `--bg-subtle`      | `#F2F2EE`             | `#1C1C1C`                | Badges, `kbd`, hover surfaces  |
| `--text`           | `#171717`             | `#F5F5F5`                | Primary ink                    |
| `--text-secondary` | `#777777`             | `#A3A3A3`                | Muted metadata & eyebrows      |
| `--accent`         | `#2563EB`             | `#60A5FA`                | Primary accent & active states |
| `--border`         | `rgba(23,23,23,0.10)` | `rgba(245,245,245,0.10)` | 1px hairline dividers          |

## Theme Strategy

- Defaults to **light** theme (`data-theme="light"`).
- Respects `prefers-color-scheme: dark` when no manual choice is stored in `localStorage`.
- An inline `<script is:inline>` in `<head>` applies `data-theme` and `<meta name="theme-color">` before first paint to prevent FOUC.

## Typography

- **Primary**: `Geist Variable` (`@fontsource-variable/geist`)
- **Monospace**: `Geist Mono Variable` (`@fontsource-variable/geist-mono`)
- **Fluid Scale**: `clamp()` tokens from `--text-xs` (`0.75rem`) to `--text-3xl` (`clamp(2rem, 1.55rem + 2vw, 2.85rem)`).
- **Measure**: `68ch` max paragraph width (`--measure`).

## Spacing, Radius & Motion

- **Spacing**: 4px base scale (`--space-1` = `4px` through `--space-24` = `96px`).
- **Container**: Centered `920px` max content width (`--container-max`) with fluid gutters.
- **Section Header Pattern**: Monospace eyebrow (`01`) + `h2` + `1px` bottom hairline (`SectionHeader.astro`).
- **Motion**: Durations `120ms` / `200ms` / `320ms`; `--ease-standard` and `--ease-spring`. Only `transform` and `opacity` are animated. Both `prefers-reduced-motion: reduce` and `[data-motion="reduced"]` disable transitions/animations.
