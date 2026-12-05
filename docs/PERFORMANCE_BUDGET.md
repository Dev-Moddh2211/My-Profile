# Performance Budget

## Targets

| Metric               | Budget                  | Enforcement                                               |
| :------------------- | :---------------------- | :-------------------------------------------------------- |
| Home HTML (gzip)     | `<= 60 KB`              | Static build, minimal DOM                                 |
| First-load JS (gzip) | `<= 10 KB`              | Zero framework runtime; tiny vanilla TS only              |
| CSS (gzip)           | `<= 20 KB`              | Plain layered CSS, no utility framework                   |
| CLS                  | `0`                     | Preloaded body font, `font-display: swap`, explicit sizes |
| LCP                  | `< 1.2s` (throttled 4G) | Self-hosted WOFF2, zero render-blocking external scripts  |

## Rules

1. Never add third-party font CDNs or blocking analytics scripts.
2. Preload only the primary latin body font (`geist-latin-wght-normal.woff2`).
3. Optimize all future raster images with `astro:assets` (AVIF/WebP, explicit `width` and `height`, `loading="lazy"` below the fold).
4. Verify gzipped output sizes in `dist/` after `pnpm build`.
