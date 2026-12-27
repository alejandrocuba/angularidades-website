# Angularidades Website

<p align="center">
  <a href="https://github.com/alejandrocuba/angularidades-website/actions/workflows/deploy.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/alejandrocuba/angularidades-website/deploy.yml?branch=main&style=for-the-badge&logo=githubpages&label=GitHub%20Pages" alt="GitHub Pages Deployment Status" />
  </a>
  <a href="https://angular.dev/">
    <img src="https://img.shields.io/badge/Angular-v22-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular v22" />
  </a>
  <a href="https://analogjs.org/">
    <img src="https://img.shields.io/badge/AnalogJS-v3.2-DD0031?style=for-the-badge&logo=analog&logoColor=white" alt="AnalogJS v3.2" />
  </a>
</p>

Official web application for the **Angularidades** podcast, hosted by [Alejandro Cuba Ruiz](https://github.com/alejandrocuba). Built with AnalogJS, Angular, Tailwind CSS, and Three.js, and deployed statically to GitHub Pages (behind Cloudflare) at [angularidades.com](https://angularidades.com).

## Features

- **Bilingual i18n (ES / EN):** Built with Angular i18n and full SSR hydration, serving separate Spanish (`/`, `/sponsorship`, `/about`, `/episodes/:slug`) and English (`/en`, `/en/sponsorship`, `/en/about`, `/en/episodes/:slug`) routes with a footer language switcher.
- **Interactive Solar Starfield:** Three.js WebGL starfield with pointer wake, gravity well, meteors, adaptive DPR/FPS, and battery/reduced-motion governor.
- **Searchable Episode Archive:** Accent-insensitive search across episode numbers, titles, descriptions, guests, and locations with horizontal topic chip filters and progressive batch loading.
- **3D Community World Globe:** Lightweight Canvas 2D orthographic dot-matrix globe with touch/pointer rotation, responsive clustering, and native popover location details.
- **Click-to-Load YouTube Facade:** Privacy-enhanced `youtube-nocookie.com` embeds with timestamp seek support from episode notes.
- **Automated Episode Sync:** `scripts/sync-episodes.mjs` syncs YouTube episodes into `src/content/episodes.yaml` while preserving hand-curated guest and location metadata.
- **Contact & Sponsorship Worker:** Cloudflare Worker (`workers/contact/`) with fail-closed Turnstile verification, strict input validation, structured error logs, and native Email Routing delivery.

## Hosting & Security Headers

The static bundle deploys to GitHub Pages via `.github/workflows/deploy.yml` (`public/CNAME`). Note that GitHub Pages ignores `public/_headers`; mirror the CSP, security headers, and `Cache-Control` rules defined in `public/_headers` via Cloudflare Transform Rules / Cache Rules (and configure a WAF Rate Limiting rule on `angularidades.com/api/contact`) unless migrating static hosting to Cloudflare Pages.

## Prerequisites

- Node.js `>= 22.22.3`
- `pnpm`

## Development

```bash
pnpm install
pnpm dev
```

## Scripts

- `pnpm dev`: Start local Vite dev server
- `pnpm build`: Build and prerender static output into `dist/` and generate syndication files (`sitemap.xml`, `feed.xml`, `llms.txt`, `llms-full.txt`)
- `pnpm budget`: Verify gzipped JS/CSS bundle size budgets against `dist/assets/`
- `pnpm test`: Run Vitest unit tests
- `pnpm test:e2e`: Run Playwright accessibility, CWV, SEO, and user journey tests
- `pnpm lint`: Run ESLint across TypeScript and HTML templates
- `pnpm format:check`: Verify Prettier formatting
- `pnpm sync:episodes`: Sync latest episodes from YouTube into `src/content/episodes.yaml` (requires `yt-dlp`)

## License

See [SECURITY.md](SECURITY.md) for security reporting and [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.
