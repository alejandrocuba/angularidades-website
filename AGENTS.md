# Project Protocols

> [!IMPORTANT]
> Inherits [AGENTS.core.md](AGENTS.core.md). This defines project-specific rules and workflows for `angularidades-website`.

## 0. Architecture

- **Meta-framework**: **AnalogJS (`@analogjs/platform`)** with Angular v22+, Tailwind CSS v4 (`@tailwindcss/vite`), `@angular/cdk`, and `three`.
- **Code Language**: All source code, filenames, symbols, types, and inline comments must be written in **English**. User-facing UI copy and routes are bilingual **ES / EN**.
- **Directory Structure (Intent over Role)**:
  - `src/app/pages/`: AnalogJS file-based route endpoints (`index.page.ts`, `es/*.page.ts`, `en/*.page.ts`).
  - `src/app/features/`: Domain feature views (`archive/`, `globe/`, `episode-detail/`, `cli/`, `sponsorship/`, `about/`).
  - `src/app/ui/`: Reusable presentation primitives (`starfield/`, `youtube-facade/`, `icons/`).
  - `src/app/layout/`: Root navigation header (`site-header.ts`) and shared shell helpers.
  - `src/app/data/`: Episode contracts (`.model.ts`) and data selectors (`episodes.ts`).
  - `src/app/i18n/`: Bilingual ES/EN dictionaries and locale router store (`language.ts`).
  - `src/content/episodes.yaml`: Single bulk-editable episode database populated from YouTube.
  - `src/styles/`: Design tokens (`tokens.css`), nebula, overlay, and episode stylesheets.
- **Design System**: See [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## 1. Web Quality & Constraints

- **SEO & Static Prerendering**: AnalogJS prerenders all localized ES/EN routes and `/es/episodios/:slug` + `/en/episodes/:slug` routes into a flat `dist/` for GitHub Pages (`angularidades.com`), including `sitemap.xml`, `CNAME`, and `404.html`. Enforce exactly one `<h1>` per page.
- **A11y**: Maintain skip-link in `app.ts`, semantic `<search>`, `<nav>`, `<main>`, native `popover="auto"`, `44px x 44px` minimum touch targets on mobile, and visible `:focus-visible` outlines.
- **Performance**: `preconnect` Google Fonts with `&display=swap`, `loading="lazy"` on off-screen thumbnails, click-to-load YouTube iframe facade, adaptive DPR/FPS Three.js starfield with power/battery/reduced-motion governor.

## 2. Development & Token-Efficiency Rules

- **Conventions**: Follow Angular v20+ "Intent over Role" guidelines. Avoid `.component.ts`, `.service.ts`, `.directive.ts` suffixes; keep `.model.ts` for data contracts.
- **File Sizing**: Keep every TypeScript file under 300 lines. Keep global/component CSS in `src/styles/` rather than large inline component `styles` strings.
- **Package Manager**: Always use `pnpm` / `pnpx` (`npm` is not installed in this environment).
- **Browser Subagent**: NEVER invoke or launch the `browser` subagent unless the user explicitly asks for it in the current turn.
