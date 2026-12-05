# Deployment Guide (Vercel + GitHub)

## 1. Prepare Your Repository

1. Ensure `.env` and `.privacy-patterns` are **never** committed (`.gitignore` already excludes them).
2. Run `pnpm privacy` and `pnpm check` locally before pushing.
3. Create a **private** GitHub repository first, then push your `main` branch.

## 2. Import to Vercel

1. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import your GitHub repository.
3. Verify build settings:
   - **Framework Preset**: `Astro`
   - **Build Command**: `pnpm build`
   - **Output Directory**: `dist`
   - **Node.js Version**: `22.x` (matches `.nvmrc`)
4. Under **Environment Variables**, add:
   - `PUBLIC_SITE_URL`: your `*.vercel.app` URL (or custom domain later)
   - `PUBLIC_FORM_KEY`: your Web3Forms access key (create at [web3forms.com](https://web3forms.com) for `devmodi2211@gmail.com`)
   - `GITHUB_TOKEN`: optional personal access token for higher GitHub API rate limits during `fetch-stats.mjs`
5. Click **Deploy** and verify the preview URL.

## 3. Daily Rebuild Hook (Optional)

1. In Vercel Project **Settings → Git → Deploy Hooks**, create a hook named `daily-rebuild` targeting `main`.
2. Copy the generated URL and add it as a GitHub repository secret named `VERCEL_DEPLOY_HOOK_URL` (**Settings → Secrets and variables → Actions**).
3. `.github/workflows/rebuild.yml` will trigger a daily static rebuild at 03:00 UTC.

## 4. Custom Domain (Later)

1. In Vercel Project **Settings → Domains**, add your custom domain.
2. Configure the DNS `A` / `CNAME` records shown by Vercel and wait for automatic HTTPS provisioning.
3. Update `PUBLIC_SITE_URL` in Vercel Environment Variables to `https://yourdomain.com` and redeploy.

## 5. Google Search Console

1. Verify your domain in [Google Search Console](https://search.google.com/search-console).
2. Submit `https://yourdomain.com/sitemap-index.xml`.
