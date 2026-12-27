# Project Protocols

> [!IMPORTANT]
> Inherits [AGENTS.core.md](AGENTS.core.md). Evergreen rules for `angularidades-website`. Check `package.json` for active versions and scripts.

## 0. Architecture

- **Stack**: AnalogJS + Angular + Tailwind CSS + Three.js static SSG (see `package.json`).
- **Language**: Code, filenames, symbols, types, and comments in **English**. UI copy and routes are bilingual **ES / EN**.
- **Structure (Intent over Role)**:
  - `src/app/pages/`: File-based localized routes.
  - `src/app/features/`: Domain views and interactive modules.
  - `src/app/ui/`: Reusable presentation primitives.
  - `src/app/layout/`: Shell, header, and SEO helpers.
  - `src/app/data/`: Contracts (`.model.ts`), selectors, and catalog metadata.
  - `src/app/i18n/` & `src/i18n/`: AnalogJS `$localize` loader (`src/i18n.ts`), English translation JSON (`src/i18n/en.json`), extracted Spanish catalog (`src/i18n/messages.es.json`), and locale routing helpers (`src/app/i18n/locale-routes.ts`).
  - `src/content/episodes.yaml`: Single editable episode database.
  - `src/styles/`: Single CSS source of truth (see [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)).

## 1. Web Quality & Constraints

- **SEO & SSG**: Prerender localized routes and episode detail pages into flat static output with syndication and `404` fallback. Keep analytics external and cookie-light. Exactly one `<h1>` per page.
- **i18n & CLS**: Resolve initial locale synchronously from the URL before hydration to avoid layout/language flashes.
- **A11y**: Skip-link in app shell, semantic landmarks (`<search>`, `<nav>`, `<main>`), native `popover="auto"`, min `44x44` touch targets on mobile, visible `:focus-visible` outlines.
- **Performance**: Preconnect web fonts (`display=swap`), lazy-load off-screen media, use click-to-load media facades with graceful thumbnail fallback, and throttle canvas/WebGL rendering under reduced motion, battery saver, or low-end devices.

## 2. Development & Conventions

- **Angular**: Signals-first reactive state and forms; avoid `.component.ts`, `.service.ts`, and `.directive.ts` suffixes (keep `.model.ts` for data contracts).
- **Sizing & Styles**: Keep TS modules focused and under ~300 lines; keep shared styling in `src/styles/` rather than large inline `styles` strings.
- **Tooling**: Use `pnpm` / `pnpx` (`npm` is unavailable).
- **Browser Subagent**: NEVER invoke or launch `browser` unless explicitly asked in the current turn.
