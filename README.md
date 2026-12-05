# Dev Ashishkumar Moddh — Personal Portfolio

Static-first, editorial personal portfolio built with **Astro**, **TypeScript (strict)**, **layered CSS**, and **self-hosted Geist fonts**.

## Commands

| Command        | Action                                                                                             |
| :------------- | :------------------------------------------------------------------------------------------------- |
| `pnpm install` | Install dependencies                                                                               |
| `pnpm dev`     | Start local development server                                                                     |
| `pnpm build`   | Run prebuild (`pixelate`, `fetch-stats`, `generate-og`), build to `dist/`, and generate CSP hashes |
| `pnpm preview` | Preview the production build locally                                                               |
| `pnpm check`   | Run `astro check`, ESLint, and Prettier check                                                      |
| `pnpm privacy` | Scan `src/` and `dist/` for forbidden patterns                                                     |
| `pnpm links`   | Verify all internal routes and `#anchor` links in `dist/`                                          |
| `pnpm todo`    | List pending facts and unpublished sections                                                        |
| `pnpm format`  | Format all files with Prettier                                                                     |

## Keyboard Shortcuts

- `h` — Home (`/`)
- `p` — Projects (`/projects`)
- `b` — Blog (`/blog`)
- `l` — Lab (`/lab`)
- `r` — Résumé (`/resume`)
- `s` — Socials menu
- `t` — Toggle light/dark theme
- `,` — Settings
- `?` — Shortcuts dialog

## Share Tags (`?s=<tag>`)

Append `?s=resume`, `?s=linkedin`, or `?s=github` when sharing your URL. The client strips `?s=` from the address bar via `history.replaceState` without storing cookies or personal data.

## Documentation

- [Design System](docs/DESIGN_SYSTEM.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Performance Budget](docs/PERFORMANCE_BUDGET.md)
- [Content Guide](docs/CONTENT_GUIDE.md)
- [Deployment Guide](DEPLOY.md)
- [Launch Checklist](LAUNCH_CHECKLIST.md)
