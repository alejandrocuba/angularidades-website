# Angularidades Design System

> [!IMPORTANT]
> Inherits [AGENTS.core.md](AGENTS.core.md) and [DESIGN-SYSTEM.core.md](DESIGN-SYSTEM.core.md).
> **Executable source of truth:** All tokens, surfaces, CTAs, links, overlays, and motion live in CSS (`src/styles.css`, [tokens.css](src/styles/tokens.css), [nebula.css](src/styles/nebula.css), [overlays.css](src/styles/overlays.css), [episodes.css](src/styles/episodes.css)). Do not duplicate CSS values, hex codes, font stacks, or timing literals in docs or components.

## 1. Identity & Anti-Slop

- **Archetype / tone:** Interactive podcast discovery SSG (AnalogJS + Angular). Solar-cosmic, technical-approachable, kinetic-agile.
- **Avoid:** Marketing landing-page filler, cold corporate portals, heavy glassmorphism, unthrottled 3D over battery/mobile UX.
- **Brand assets:** `public/favicon.svg`, `public/assets/brand/icon-mark-orange.svg`, `public/assets/brand/logo-lockup-white.svg`.
- **Forbidden:** Hex literals outside [tokens.css](src/styles/tokens.css); `backdrop-filter: blur()` over `<canvas>`; emojis as UI icons; em dashes in copy/docs; nested cards; bracketed robotic tags (`[ ... ]`).

## 2. CSS Map

- [tokens.css](src/styles/tokens.css): Single source for colors (`--bg-*`, `--surface-*`, `--ink-*`, `--brand-*`, `--accent-*`, `--border-*`, `--focus-ring`, `--status-live`, `--globe-*`), fonts (`--font-sans`, `--font-mono`), and motion/layout (`--indicator-thickness`, `--ease-out-expo`, `--duration-*`, `--max-w`).
- `src/styles.css`: Tailwind `@theme inline` bridge, base typography/focus/skip-link, `.obsidian-panel`, `.reveal-on-scroll`.
- [nebula.css](src/styles/nebula.css): Fixed nebula backdrop, starfield canvas fade, `.notification-stack` / `.notification-toast`.
- [overlays.css](src/styles/overlays.css): `.site-header`, `.nav-link`, `.indicator-action`, `.sliding-indicator`, `.btn-primary`, `.btn-secondary`, `[popover]`, `.app-popover`, `.mobile-menu-popover`, globe expand keyframes.
- [episodes.css](src/styles/episodes.css): `.episode-feed-viewport` scroll mask, `.episode-row` reveal, `.tabular-meta`, `.youtube-facade`.

## 3. Layout & Component Contracts

- **Interior pages (About, Sponsorship, CLI, Episode Detail):** No centered landing heroes or floating uppercase eyebrows. Match the reader: editorial column + story/portrait figures (About), media-kit brief + metrics/formats/inquiry form (Sponsorship), compact developer docs header + terminal setup + command reference (CLI). Separate sections with space (`gap-16 sm:gap-20`), not stacked cards or repetitive dividers.
- **Spec containers:** Put structured data (stack, metrics, formats, commands, forms) inside one flat `.obsidian-panel` (static `--border-subtle` + `divide-y` hairlines). Never change container border color on hover; reserve `--brand-orange` for active/selected states and focused inputs.
- **Type scale:** `<h1>` `text-4xl sm:text-5xl font-extrabold`; section `<h2>` `text-2xl sm:text-3xl font-bold`; item/episode titles `text-lg sm:text-xl`; prose `text-base sm:text-lg leading-[1.7] max-w-[65ch]`; structured descriptions min `text-base leading-[1.6]`; captions, disclaimers, metadata, and controls `text-sm` (readable floor; never use `text-xs` for body/disclosure copy). Use `.tabular-meta` on episode numbers and dates.
- **CTAs:** Reuse `.btn-primary` (main action) and `.btn-secondary` (supporting action, hollow at rest and `--brand-orange-hover` on hover/focus). Do not redefine button styles per component.
- **Links & indicator actions:** Reuse `.nav-link` or `.indicator-action` (`--indicator-thickness` bar on hover/focus/active). Use `.indicator-action--inline` inside prose and never override its ink color. Add trailing `arrow-up-right` icons strictly on external links, never internal routes.
- **Motion, overlays & media:** Animate only `transform` and `opacity`; guard scroll/expand animations with `prefers-reduced-motion: no-preference`; keep above-the-fold static on load. Use native `[popover="auto"]` for location card and mobile nav drawer (with `@oddbird/popover-polyfill`). YouTube uses click-to-load `youtube-nocookie.com` facade.
