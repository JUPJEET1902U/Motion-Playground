# NEXORA — The Creative Development Engine

**Build Beyond Limits.** NEXORA is a dark, cinematic development engine for motion and interface work: a live Animation Studio for 33 genuine React Bits components, a 23-section website library with a full customiser, a Composition Studio, a zero-cost AI Toolkit, and an in-app field manual — all running locally with no paid services.

## Quick Start

```bash
npm install
npm run dev      # Vite dev server at http://localhost:5173
npm run build    # production bundle
npm run lint     # oxlint (zero issues)
npm run preview  # serve the production build
```

## What's Inside

| Route | What it does |
| --- | --- |
| `#/` | Full-viewport NEXORA hero with the live Three.js NEXORA Core, animated logo, count-up stats, holographic feature grid and live experiment bento |
| `#/react-bits` | Library of 33 genuinely installed React Bits components with search, category filters, favourites and recently viewed |
| `#/react-bits/:id` | Component detail — provenance, install commands, usage export, license notice |
| `#/studio/:id` | Animation Studio — component rail, live preview canvas and properties inspector; desktop/tablet/mobile presets, play/pause/replay, fullscreen, presets, import/config export and JSX/TSX/config/install downloads |
| `#/sections` | Section library — 23 sections across 10 categories with live thumbnails, search, filters and reduced-motion toggle |
| `#/sections/:id` | Section workbench — left tab rail, live preview canvas, right properties inspector (Content, Design, Code, Export, Docs), config import/export and related sections |
| `#/compose` | Composition Studio — composition rail with save/load and steps, live combined preview, right builder panel; export JSX/TSX/config/install and glue files |
| `#/ai-toolkit` | AI Toolkit — 12 skills, 7 workflows, search and kind filters (also available as OpenCode, `.agents` and `.hermes` skill files) |
| `#/ai-toolkit/:id` | Skill/workflow detail — triggers, procedure, props, components, guardrails, prompt, combinations, deliverables |
| `#/docs` | Documentation — 12 chapters across 4 groups, search and generated reference tables |
| `#/docs/:slug` | Chapter detail — sticky sidebar, tables/code/steps, prev/next pager |
| `#/lab` | Motion laboratory — 11 original experiments retained from the V1 registry |

## Design System

- **Brand**: geometric N logo (two bars + diagonal, violet → cyan gradient) in `/public/nexora-logo.svg`, `/public/nexora-logo-mono.svg` and `/public/favicon.svg`; the in-app `LogoMark` assembles from fragments, fires a cyan pulse and settles into a soft violet glow (skippable on static and reduced-motion paths).
- **Palette**: near-black `#05060a`–`#0a0c10` with a subtle grid, electric violet `#7c3aed`–`#a855f7` and cyan `#22d3ee`; tokens live in `src/styles/nexora.css`.
- **Type**: Manrope for body copy, JetBrains Mono for labels and code, Instrument Serif for display accents.
- **Components**: glass panels with gradient borders, glowing gradient pill buttons with magnetic hover, cyan focus rings and WCAG AA text contrast.

## Signature Effects (`src/fx/`)

1. **NEXORA Core** — adaptive Three.js particle sphere with orbiting particles and mouse-reactive cyan/violet lighting.
2. **Liquid Background** — WebGL fragment shader with cursor ripples and a swirl, used as a subtle backdrop on Home and Docs.
3. **Holographic Cards** — 3D tilt, cursor-following border light, scan lines and magnetic buttons on the home feature grid.
4. **Portal Transitions** — cinematic radial transitions between top-level pages plus a skippable first-visit boot sequence (`sessionStorage` key `nexora.boot-seen`).
5. **Cursor Glow** — soft violet/cyan glow that follows a fine pointer and is disabled on touch devices.
6. **Scroll Reveals** — GSAP ScrollTrigger staggered text and card reveals.

All six live in `src/fx/` so the 11-experiment `src/experiments/` registry stays untouched. Three.js and shader code are lazy-loaded; WebGL failures fall back to static gradients.

## Quality & Accessibility

- **Quality modes**: Eco, Balanced, Ultra and Auto, selectable on the home page and persisted in `localStorage` (`nexora.quality-mode`). Resolution, DPR and particle counts adapt to the tier and to Intel UHD 630 / mobile budgets via `src/graphics/quality.js`.
- **Reduced motion**: `prefers-reduced-motion` disables particles, shaders and portal transitions and swaps in static equivalents.
- **Offscreen / hidden tabs**: WebGL and animation loops pause via `useInViewport`, `visibilitychange` and `useGraphicsQuality`.
- **Keyboard**: visible cyan `:focus-visible` rings and a skip link on every route.
- **Responsive**: verified at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 px. Workbenches collapse from three columns to stacked rails below 920 px.

## Project Layout

```text
src/
  fx/          # Six NEXORA signature effects + shared hooks + QualitySwitch
  graphics/    # quality tiers, Eco/Balanced/Ultra/Auto mode store
  reactbits/   # 33 genuine upstream React Bits components (never exported)
  sections/    # 23 website sections across 10 categories
  pages/       # Lazy routes: Home, Studio, Sections, Compose, AI Toolkit, Docs, Lab
  data/        # catalogues, AI skills/workflows, docs, sections, usage
  lib/         # code export, stored state, in-viewport, config parsing
  components/  # Nav, Footer, LogoMark, icons, LogoMark animation
  styles/      # nexora.css (theme + workbenches) + legacy V2 layer
public/        # logos, favicon, static fallback gradients
scripts/       # CDP browser test suites and screenshot capture
```

## Verification

Browser suites run against the live dev server over Chrome DevTools Protocol (`scripts/v2-smoke.mjs`, `scripts/v2-library-studio.mjs`, `scripts/v2-sections-compose.mjs`, `scripts/responsive.mjs`, `scripts/quality.mjs`, `scripts/lab-controls.mjs`, `scripts/behavior-*.mjs`, `scripts/exports.mjs`). `npm run lint` exits 0 with no issues and `npm run build` succeeds. See `PROGRESS.md` for the latest recorded results and known limits.

## Licenses & Attribution

- **React Bits**: MIT + Commons Clause v1.0, Copyright 2026 David Haz. Genuine upstream source lives only under `src/reactbits/` and is never included in exports; exports contain usage code, official install commands, config and attribution notices.
- **NEXORA application code**: MIT — see `LICENSE`.
- Full third-party notices: `LICENSE_NOTICES.md`.
