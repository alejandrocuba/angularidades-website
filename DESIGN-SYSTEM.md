# Angularidades Design System Specification

> [!IMPORTANT]
> Inherits [AGENTS.core.md](AGENTS.core.md) and [DESIGN-SYSTEM.core.md](DESIGN-SYSTEM.core.md).
> **Single Executable Source of Truth:** All concrete design tokens (colors, typography stacks, spacing, radii, easing curves, layout widths) are defined exclusively in [tokens.css](src/styles/tokens.css). Never duplicate hex values, font stacks, or timing literals in documentation or component stylesheets.

---

## 1. Brand Personality & Anti-Slop Anchor

- **Archetype:** Interactive podcast discovery web application (static SSG in AnalogJS + Angular).
- **Personality:** Solar-cosmic, technical-approachable, kinetic-agile.
- **Anti-Attributes:**
  - Not a long AI-generated marketing landing page with filler sections or cliché copy.
  - Not a cold corporate portal or heavy glassmorphic overlay stack.
  - Never sacrifices mobile responsiveness or battery efficiency for unthrottled 3D effects.

---

## 2. Visual Principles & Surface Architecture

- **Single Solar-Nebula Theme:** Full-viewport warm burnt-umber and solar-orange nebula backdrop paired with an interactive Three.js starfield matching the official Angularidades visual identity.
- **High-Contrast Obsidian App Surfaces:** Interactive panels (native popovers and terminal showcase) sit on crisp, high-opacity warm-obsidian surfaces (`--surface-shell`, `--surface-elevated`) with subtle amber hairlines (`--border-subtle`) to guarantee WCAG 2.2 AA contrast (`>= 4.5:1`) over luminous stars.
- **Audience-Tailored Interior Layouts (About, Sponsorship, CLI, Episode Detail):** Avoid repetitive centered landing-page heroes or floating uppercase eyebrows on interior pages. Give each view an architecture suited to its reader: a single readable editorial column with story/portrait figures for About, a left-aligned media-kit brief with scannable metrics and format columns for Sponsorship, and a compact developer-docs header with terminal setup and command reference for CLI. Separate sections with generous negative space (`gap-16 sm:gap-20`), clear typographic hierarchy (`--ink-pure` headings, `--ink-secondary` body, `--ink-muted` metadata), and no boxed cards or repetitive horizontal divider lines.
- **Brand Assets:** Official vector isotipo (`public/favicon.svg`, `public/assets/brand/icon-mark-orange.svg`) and white lockup (`public/assets/brand/logo-lockup-white.svg`) derived from the master brand SVG.
- **Forbidden Patterns:**
  - Hardcoded hex color literals outside [tokens.css](src/styles/tokens.css).
  - `backdrop-filter: blur()` over `<canvas>` animations.
  - Emojis used as UI icons or decorative badges (use accessible inline SVGs).
  - Em dashes (`—` / `&mdash;`) anywhere in user-facing copy or documentation.
  - Russian nesting doll / card-inside-card-inside-card layouts.
  - Bracketed pseudo-robotic tags (`[ ... ]`).

---

## 3. Semantic Token Roles (`src/styles/tokens.css`)

| Category             | Semantic Tokens                                                                               | Intended Usage                                                                                                                  |
| :------------------- | :-------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| **Nebula & Canvas**  | `--bg-cosmos`, `--bg-nebula-core`, `--bg-nebula-ember`, `--bg-nebula-glow`                    | Fixed solar nebula gradient stops behind the Three.js starfield.                                                                |
| **App Surfaces**     | `--surface-shell`, `--surface-elevated`, `--surface-hover`, `--surface-code`                  | High-contrast obsidian containers, popovers, and CLI code blocks.                                                               |
| **Inks**             | `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--ink-on-brand`                           | WCAG 2.2 AA text hierarchy across dark obsidian and brand-orange buttons.                                                       |
| **Brand & Accents**  | `--brand-orange`, `--brand-orange-hover`, `--accent-gold`, `--accent-ember`                   | Primary CTAs, active route indicators, starfield highlights, and focus rings.                                                   |
| **Borders & States** | `--border-subtle`, `--border-strong`, `--focus-ring`, `--status-live`                         | Panel dividers, interactive hover borders, `:focus-visible` outlines, and active indicators.                                    |
| **Typography**       | `--font-sans`, `--font-mono`                                                                  | `Hanken Grotesk` for all UI/display copy and `JetBrains Mono` strictly for `angularidades-cli` commands and technical snippets. |
| **Motion & Layout**  | `--indicator-thickness`, `--ease-out-expo`, `--duration-fast`, `--duration-normal`, `--max-w` | Unified active/hover indicator thickness (`4px`), compositor-only transitions, and shell max width.                             |

---

## 4. Typography, Motion & Interactive Rules

- **Typography:** `Hanken Grotesk` (`400..800`) with `font-size-adjust: from-font` and `&display=swap`. Apply `font-variant-numeric: lining-nums tabular-nums` to episode numbers (`#01`, `#89`) and dates.
- **Typographic Reading Scale & Spec Surfaces:** Keep reading sizes consistent and comfortable across all views: page titles (`<h1>`) at `text-4xl sm:text-5xl` (`font-extrabold`), section headings (`<h2>`) at `text-2xl sm:text-3xl` (`font-bold`), item/episode titles (`<h3>` / feed `<h2>`) at `text-lg sm:text-xl`, editorial prose at `text-base sm:text-lg` (`leading-[1.7]`, `max-w-[65ch]`), structured descriptions (tools, CLI commands, sponsorship formats, pipeline steps) at minimum `text-base` (`16px`, `leading-[1.6]`), and metadata/controls at `text-sm` (`14px`). Place structured data (production stack, media-kit metrics/formats, CLI command reference, inquiry forms) inside single flat obsidian spec containers (`--surface-shell` + static `--border-subtle` + subtle `divide-y` hairlines) rather than naked floating text blocks or nested cards. Keep container borders static (`--border-subtle`); use `--brand-orange` strictly for active/selected indicators and focused form controls.
- **Primary & Secondary CTAs (`.btn-primary`, `.btn-secondary`):** Use `.btn-primary` for the main action on a view or form (filled `--brand-orange` background, `--ink-on-brand` bold text, `rounded-xl`, `min-block-size: 2.75rem`, e.g. `Enviar solicitud`). Use `.btn-secondary` for supporting actions: hollow/outlined at rest (`transparent` background, `1px solid var(--border-subtle)`, `--ink-pure` bold text) and filling with `--brand-orange` / `--ink-on-brand` strictly on hover or focus-visible.
- **Unified Hyperlinks & Indicator Actions:** Every navigation link (`.nav-link`), topic filter chip, and text hyperlink or indicator action (`.indicator-action`) shares the same visual contract: `--ink-pure` text, `font-weight: 500` (`600` when active), `text-decoration: none`, and a bottom `4px` (`--indicator-thickness`) `--brand-orange` bar (`border-radius: 2px`) transitioning strictly via `opacity` or `transform` on hover/focus-visible/active. Reserve trailing `arrow-up-right` icons strictly for external links (such as `alejandrocuba.com`); never place external-link arrows on internal routes. Use `.indicator-action--inline` inside prose paragraphs and avoid overriding its ink color with utility classes.
- **Compositor Only & Scroll-Only Reveals:** Animate strictly `transform` and `opacity`. Never animate above-the-fold initial content on load; apply `.reveal-on-scroll` (`animation-timeline: view()`) strictly to below-the-fold sections entering on scroll. Respect `prefers-reduced-motion: reduce`.
- **Native Overlays & Disclosures:** Use native `[popover="auto"]` (with conditional `@oddbird/popover-polyfill`), `@starting-style`, and separate `transition-behavior: allow-discrete` declarations for the Shuffle card and mobile navigation drawer.
- **Media Facades:** YouTube embeds use a click-to-load facade (`youtube-nocookie.com`) so zero third-party player iframes load until explicit user interaction.
