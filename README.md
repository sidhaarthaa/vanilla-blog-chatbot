# Acctual Blog Replica (Next.js 15 + Markdown)

Replica of the `acctual.com/blog` style with:

- Next.js 15 App Router
- Markdown post content in `content/posts/*.md`
- Category filters (`software`, `tech`, `how-to`, `product-updates`)
- SEO metadata, sitemap, robots, and RSS feed
- Unit/integration tests (Vitest) and E2E coverage scaffolding (Playwright)

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/blog`.

## Content authoring (`.md` files)

Create a new file in `content/posts` with extension `.md`:

```md
---
title: "Your title"
slug: "your-title"
excerpt: "One sentence summary."
date: "2026-03-02"
category: "software"
coverImage: "/assets/covers/your-cover.svg"
author: "Your Team"
published: true
---

## Your content
```

Allowed `category` values:

- `software`
- `tech`
- `how-to`
- `product-updates`

`slug` must match the filename.

## Scripts

- `npm run dev` - local dev server
- `npm run build` - production build
- `npm run start` - run production server
- `npm run lint` - lint checks
- `npm run typecheck` - TypeScript checks
- `npm run test:unit` - unit + integration tests
- `npm run test:e2e` - Playwright E2E tests
- `npm run test:e2e:update` - refresh visual snapshots

