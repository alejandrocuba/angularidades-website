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

Official web application for the **Angularidades** podcast, hosted by [Alejandro Cuba Ruiz](https://github.com/alejandrocuba). Built with AnalogJS, Angular, Tailwind CSS, Angular CDK, and Three.js, and deployed statically to GitHub Pages at [angularidades.com](https://angularidades.com).

## Features

- **Bilingual ES / EN Routes:** Automatic browser locale detection with persisted manual switching (`/es` and `/en`, `/es/episodios/:slug` and `/en/episodes/:slug`).
- **Interactive Solar Starfield:** Three.js WebGL starfield with pointer wake, gravity well, meteors, adaptive DPR/FPS, and battery/reduced-motion governor.
- **CDK Infinite Scroll & Search:** Accent-insensitive search across episode numbers, titles, descriptions, guests, and locations with progressive loading via `@angular/cdk/scrolling`.
- **3D Community World Globe:** Lightweight Canvas 2D orthographic dot-matrix globe with touch/pointer rotation and location filtering.
- **Shuffle Popover & YouTube Facade:** Native `popover="auto"` random episode picker and click-to-load `youtube-nocookie.com` embeds.
- **Automated Episode Sync:** `scripts/sync-episodes.mjs` syncs YouTube episodes into `src/content/episodes.yaml` while preserving hand-curated guest and location metadata.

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
- `pnpm build`: Build and prerender static output into `dist/`
- `pnpm test`: Run Vitest unit tests
- `pnpm lint`: Run ESLint across TypeScript and HTML templates
- `pnpm format:check`: Verify Prettier formatting
- `pnpm sync:episodes`: Sync latest episodes from YouTube into `src/content/episodes.yaml` (requires `yt-dlp`)

## License

See [SECURITY.md](SECURITY.md) for security reporting and [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.
