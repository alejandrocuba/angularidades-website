# Project Protocols

> [!IMPORTANT]
> Inherits [AGENTS.core.md](AGENTS.core.md). Evergreen rules for `angularidades-website`. Check `package.json` for active versions and scripts.

## 0. Architecture

- **Stack**: AnalogJS + Angular + Tailwind CSS + Three.js static SSG (see `package.json`).
- **Language**: Code, filenames, symbols, types, and comments in **English**. UI copy and routes are Spanish (`es`, `<html lang="es">`).
- **Structure (Intent over Role)**:
  - `src/app/pages/`: File-based routes (`/`, `/patrocinio`, `/acerca`, `/episodios/:slug`).
  - `src/app/features/`: Reusable domain modules and route-supporting helpers (e.g., globe, episode list, linkify).
  - `src/app/ui/`: Reusable presentation primitives.
  - `src/app/layout/`: Shell, header, and SEO helpers.
  - `src/app/data/`: Contracts (`.model.ts`), selectors, and catalog metadata.
  - `src/content/episodes.yaml`: YouTube-synced episode database (`sync-episodes.yml`) with manual metadata preserved and editable via Pages CMS (`.pages.yml`).
  - `src/content/pages/`: Spanish editorial copy (`home.yaml`, `sponsorship.yaml`, `about.yaml`) managed via Pages CMS (`.pages.yml`).
  - `src/styles/`: Single CSS source of truth (see [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)).

## 1. Web Quality & Constraints

- **SEO & SSG**: Prerender routes and episode detail pages into flat static output with syndication and `404` fallback. Keep analytics external and cookie-light. Exactly one `<h1>` per page.
- **CLS**: Keep `<html lang="es">` static and resolve shell layout before hydration to avoid layout flashes.
- **A11y**: Skip-link in app shell, semantic landmarks (`<search>`, `<nav>`, `<main>`), native `popover="auto"`, min `44x44` touch targets on mobile, visible `:focus-visible` outlines.
- **Performance**: Preconnect web fonts (`display=swap`), lazy-load off-screen media, use click-to-load media facades with graceful thumbnail fallback, and throttle canvas/WebGL rendering under reduced motion, battery saver, or low-end devices.

## 2. Development & Conventions

- **Angular**: Signals-first reactive state and forms; avoid `.component.ts`, `.service.ts`, and `.directive.ts` suffixes (keep `.model.ts` for data contracts).
- **Sizing & Styles**: Keep TS modules focused and under ~300 lines; keep shared styling in `src/styles/` rather than large inline `styles` strings.
- **Tooling**: Use `pnpm` / `pnpx` (`npm` is unavailable).
- **Browser Subagent**: NEVER invoke or launch `browser` unless explicitly asked in the current turn.
