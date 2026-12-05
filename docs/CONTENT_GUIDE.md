# Content Guide

## Structured Data (`src/data/`)

- `src/data/site.ts`: Identity, navigation items, social links, and homepage section index.
- `src/data/portfolio.ts`: Education, competitive programming profiles, and typed placeholders for upcoming sections.

## Blog Posts (`src/content/blog/`)

Create `.md` or `.mdx` files in `src/content/blog/`. Required frontmatter (validated by `src/content.config.ts`):

```yaml
---
title: 'Post Title'
description: 'Concise summary for SEO and post list.'
publishedAt: 2026-12-05
tags: ['engineering', 'ai']
draft: false
---
```

## Pending `TODO` Items

Search the codebase for `TODO:` to see all unverified or missing personal details (custom domain, graduation years, work experience, projects, skills, competitive programming ratings, résumé PDF, and photographs).
