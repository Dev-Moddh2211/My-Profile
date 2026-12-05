# Architecture

## Overview

This project uses Astro's static site generation (`output: 'static'`) targeting Vercel. Every route compiles to static HTML and CSS at build time with minimal vanilla TypeScript for progressive enhancement.

## CSS Layering

`src/styles/global.css` establishes a deterministic cascade order:

```css
@layer reset, tokens, base, components, utilities;
```

1. `reset.css`: Box-sizing, margin resets, accessible media/button defaults.
2. `tokens.css`: Light/dark theme variables, typography, 4px spacing, radii, shadows, motion.
3. `base.css`: Element styles, `@view-transition { navigation: auto; }`, `:focus-visible`, `.skip-link`, reduced-motion rules.
4. `components.css`: `.container`, `.section-header`, `.surface-card`, `.mono-badge`, `.kbd`, `.btn`, `.todo-slot`.
5. `utilities.css`: `.sr-only`, `.mono`, `.measure`, `.stack-*`, `.cluster`.

## Client-Side JavaScript

Client JS is restricted to two small modules loaded via `BaseLayout.astro`:

- `src/scripts/preferences.ts`: Theme toggling, `localStorage` persistence, `<meta name="theme-color">` sync, and reduced-motion override.
- `src/scripts/shortcuts.ts`: Single-key navigation (`h`, `p`, `b`, `r`, `t`) that ignores modifier keys and editable targets.

## SEO & Metadata

`BaseLayout.astro` outputs canonical URLs, Open Graph tags, Twitter Card metadata, SVG favicon, and a `Person` JSON-LD structured data block.
