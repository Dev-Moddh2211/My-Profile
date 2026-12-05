# Launch Checklist

- [ ] All facts in `docs/PROFILE.md` confirmed (`pending` items resolved or hidden)
- [ ] `pnpm privacy` passes with 0 forbidden matches (`.privacy-patterns` populated locally)
- [ ] `pnpm check`, `pnpm build`, `pnpm links`, and `pnpm todo` pass
- [ ] OG preview images (`public/og/*.png`) verified on a link-preview tester
- [ ] Thermal-receipt contact form tested end-to-end with `PUBLIC_FORM_KEY`
- [ ] `public/resume/Dev-Moddh-Resume.pdf` (if added) verified to contain no phone number
- [ ] Mobile layout & touch interactions verified on a real phone
- [ ] Custom domain `PUBLIC_SITE_URL` updated in Vercel and `public/robots.txt`
