# Motion Playground

A premium, interactive animation playground built with **React 19**, **Vite 8**, and six leading animation libraries. Every experiment runs live in the browser — no recorded videos, no static screenshots. Move a slider, drag a cursor, scroll through a scene, and watch the animation change in the same frame.

## 📦 Installation

```bash
# Clone and install
git clone --branch development/v2 https://github.com/JUPJEET1902U/Motion-Playground.git
cd Motion-Playground
npm ci
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server at `http://localhost:5173` |
| `npm run build` | Produce production build in `dist/` |
| `npm run lint` | Check with oxlint (zero warnings) |
| `npm run preview -- --port 5173` | Run the production preview at `http://localhost:5173` |

## ✨ Features

- **11 fully interactive experiments** covering the six animation libraries
- **Copyable source code** — each experiment ships with a standalone, documented snippet you can copy into your own project
- **Adaptive graphics quality** — automatically downgrades WebGL tier on integrated GPUs (Intel UHD 630) for smooth performance
- **Reduced-motion accessibility** — all animations respect `prefers-reduced-motion: reduce` and freeze gracefully
- **Responsive design** — works from 390×844 mobile to 1440×900 desktop, with horizontal index navigation on tablet
- **GSAP page transition** on route change: dark columns cover, label from target, hash committed at t=0.7, uncover
- **Lenis smooth scrolling** driven by `gsap.ticker`, with Lenis stopped/resumed during overlay transitions
- **Lottie marks** ship embedded JSON — no network requests needed
- **Hash routing** with fallbacks: `#/`, `#/lab`, `#/lab/<slug>`; unknown slugs fall back to magnetic-buttons; bare URL normalises to `#/`

## 🧪 Six Animation Libraries

| # | Experiment | Library | Key Focus |
|---|-----------|---------|-----------|
| 01 | **Magnetic Buttons** | Motion | Dual pointer springs — buttons lean toward cursor, pulse on click |
| 02 | **Orbital Object** | Three.js | Interactive 3D sculpture — drag to rotate, double-click to reset |
| 03 | **Cinematic Scroll** | GSAP | Four-act scroll narrative — scroll inside the stage, page around it stays still |
| 04 | **Cursor Field** | Motion | Mouse follower with trail, ripple, chip blend, X-Ray mode, autopilot |
| 05 | **Kinetic Type** | Anime.js | Animated type with replay, play/pause, speed control, Wave, Flip and Rise styles |
| 06 | **Card Deck** | GSAP | 3D card transitions — Stack, Fan, Tunnel layouts; prev/next controls; transport speed |
| 07 | **Particle Field** | Three.js | 1,800 shader points that morph; formations, glow, drag-to-spin, DPR-aware quality |
| 08 | **Slow Scroll** | Lenis | Editorial article with smooth scrolling, progress bar, jump-to buttons, native/lenis toggle |
| 09 | **Page Wipe** | GSAP | Column/Sweep/Iris transitions between studio/journal/index panels |
| 10 | **Paper Turn** | GSAP | Realistic page turn with drag, arrows, spreads 01–06 of 06, perspective 2400 |
| 11 | **Timeline Console** | Motion | Keyframe scrubber with play/pause, ENDED replay remount, transport controls, speed selector |

## 📦 Reusable Source Snippets

Every experiment includes a **standalone, documented** source snippet you can copy into any React project that has the respective library installed. Snippets are in `src/data/sources.js` and cover:

- **MagneticButton** — minimal motion button with useRef, useMotionValue, useSpring
- **OrbitalObject** — Three.js interactive sculpture with orbit controls, geometry switching, DPR-aware rendering
- **CinematicScroll** — GSAP nested scroller with four acts, vignette, parallax depth
- **CursorField** — motion mouse follower with trail, ripple, chip, X-Ray blend, autopilot
- **KineticType** — Anime.js animated type with replay, play/pause, speed control, Wave, Flip and Rise styles, reduced-motion handling
- **CardDeck** — GSAP 3D card transitions with Stack/Fan/Tunnel, prev/next, speed control, reduced-motion
- **ParticleField** — Three.js 1,800-point field with formations, glow, drag, formation changes, quality tiers
- **SlowScroll** — Lenis-driven editorial scroll with progress bar, jump-to, native/lenis toggle
- **PageWipe** — GSAP column/sweep/iris page transitions between studio/journal/index
- **PageTurn** — GSAP realistic page turn with drag, arrow keys, spreads 01–06 of 06
- **TimelineConsole** — Motion keyframe scrubber with play/pause, ENDED replay remount via runKey, speed, easing

Each snippet is minimal, dependency-explicit, and documented with a `how it works` section.

## 🌐 Browser Support

The V2 release checks run in Chromium with software WebGL and emulated device sizes. Physical devices and other browser engines need separate testing.

## 📱 Responsive Breakpoints

| Device | Viewport |
|--------|----------|
| Mobile (portrait) | 390×844 |
| Tablet | 920×1200 (landscape) |
| Desktop | 1440×900 |

## 🛠️ Architecture

- **React 19** with `React.lazy` + `Suspense` for code splitting per experiment
- **Vite 8** dev server with HMR; `npm run build` produces production bundle via Rolldown
- **oxlint** for linting — all `react(refs)`, `react-hooks/exhaustive-deps`, and `react(set-state-in-effect)` warnings resolved
- **Lenis 1.3.32** for smooth scrolling, driven by `gsap.ticker`; `autoRaf: false`
- **GSAP 3.15.1** with `ScrollTrigger`, `ScrollToPlugin`, timeline animation
- **Three.js 0.188.0** with custom `ShaderMaterial`; adaptive quality tier from GPU heuristics
- **Motion 15.0.3** — animation primitives, reduced-motion support, `useReducedMotion`
- **Anime.js 5.1.0** — keyframe-based character animation with repeat/loop/escapes
- **Lottie-web 5.13.0** — embedded SVG renderer, no network requests
- **Font tokens**: Manrope Variable (sans), Instrument Serif (serif), JetBrains Mono Variable (mono)
- **CSS tokens**: base `#07080a`, ivory `#f4f1ea`, chartreuse `#d7ff5f`, coral `#ff6b4a`, violet `#8a78ff`, cyan `#6fe3ff`

## 📦 Project Structure

```
motion-playground/
├── src/
│   ├── App.jsx              # Hash routing, Lenis, GSAP overlay transition, lazy loading
│   ├── pages/
│   │   ├── Home.jsx         # Hero, bento previews, lazy-loaded experiments
│   │   └── Lab.jsx          # Workbench with keyed Workbench, index, transport, controls
│   ├── experiments/
│   │   ├── registry.js      # Experiment order, controls, notes; dynamic imports
│   │   ├── OrbitalCanvas.jsx     # Three.js adaptive quality + reduced-motion
│   │   ├── ParticleCanvas.jsx    # Three.js 1800 particles + quality + reduced-motion
│   │   ├── OrbitalObject.jsx     # HUD wrapper with useGraphicsQuality
│   │   ├── ParticleField.jsx     # HUD wrapper with tier display
│   │   ├── KineticType.jsx       # Anime.js + useReducedMotion + runKey replay fix
│   │   ├── CursorField.jsx       # Motion mouse follower + liveRef effect sync
│   │   ├── CardDeck.jsx          # GSAP 3D cards + reduced-motion + settingsRef effect
│   │   ├── TimelineConsole.jsx   # Motion scrubber + runKey ENDED fix + reduced-motion
│   │   ├── PageTurn.jsx          # GSAP page turn + settingsRef + reduced-motion
│   │   ├── CinematicScroll.jsx   # GSAP four-act scroll + useReducedMotion
│   │   ├── SlowScroll.jsx        # Lenis + ScrollTrigger + jumpTo + reduced-motion
│   │   ├── PageWipe.jsx          # GSAP column/sweep/iris + useReducedMotion
│   │   ├── MagneticButtons.jsx   # Motion magnetic pull + useReducedMotion
│   │   └── registry.js           # 11 experiments + controls + notes
│   ├── context/
│   │   └── SiteContext.jsx      # route, slug, lastSlug, navigate, setLastSlug
│   ├── hooks/
│   │   └── useGraphicsQuality.js  # Adaptive tier store, subscribe/getQuality
│   │   └── useIsVisible.js      # IntersectionObserver-based visibility
│   └── components/
│       ├── Icons.jsx            # Spark, Play, Pause, Replay, Arrow icons
│       ├── LottieMark.jsx       # Embedded Lottie looping mark
│       ├── Magnetic.jsx         # Magnetic pointer pull component
│       ├── CodeBlock.jsx        # Syntax-highlighted source code with copy
│       ├── Nav.jsx              # Top nav, mobile menu, CTA, lastSlug memory
│       └── Footer.jsx           # Footer with back-to-top and experiment links
│   └── data/
│       └── sources.js           # 11 reusable source snippets
│       └── lottieMark.js        # Embedded Lottie JSON
│   └── styles/
│       ├── home.css
│       ├── lab.css
│       ├── experiments.css
│       ├── shell.css
│       └── index.css            # Root tokens, reduced-motion keyframes, loading spinners
├── scripts/
│   ├── behavior-labs.mjs      # 58/58 CDP experiment suite
│   ├── behavior-nav.mjs       # 33/33 CDP navigation/transition suite
│   ├── quality.mjs            # Adaptive quality tier detection + monitor
│   ├── responsive.mjs           # Mobile + tablet layout verification
│   └── lib.mjs                # CDP helpers (check, summary, stageIntoView, shotStage, etc.)
├── vite.config.js             # Code-splitting groups for vendor chunks
├── package.json
└── PROGRESS.md                # This progress report
```

## 🎯 Quick Start

```bash
npm run dev
```

Open `http://localhost:5173/` and explore:

1. **Home** — hero sculpture, five live bento previews, scroll manifesto, six-library marquee
2. **Workbench** (`/lab`) — pick an experiment, adjust dials, pause/play, reset, copy source, navigate with index/arrows
3. **Each experiment** — interact live, toggle reduced motion, observe quality tier changes at runtime

## 🛠️ Development

- All 11 experiments verified in real browser via CDP tests in `scripts/`
- Adaptive quality module in `src/graphics/quality.js` with heuristic tier detection and frame-time monitor
- Reduced-motion wired through every component via `useReducedMotion()` from `motion/react`
- Code splitting via `vite.config.js` `rolldownOptions.output.codeSplitting.groups` keeps per-experiment chunks under 500 kB gzip
- Lint clean with oxlint — all refs-in-effects and exhaustive-deps warnings resolved

## 📜 License

MIT — free to use, modify, and learn from. No external APIs required. All animations run entirely in the browser.

## V2 studio

Open #/lab/magnetic-buttons and expand Section gallery. The ten examples share a preview area. Sample pricing and quotations are illustrative. Fullscreen opens a viewport dialog. On a narrow device scroll horizontally to inspect a larger preview. Changing preview context remounts the animation, preserving the workbench controls. Save JSON records the current settings. Download JSX provides the reusable baseline snippet separately.

Use Node 22.13+ or Node 24. Run npm ci, npm run lint and npm run build. Serve dist at the domain root with Vite defaults. Hash navigation requires no server rewrites. No API key is required.

For browser checks start npm run dev at localhost port 5173 and an isolated Chromium with remote debugging on loopback port 9222. Run node scripts/studio.mjs, then the responsive, lab-controls, behavior-labs, behavior-nav, behavior-turn, behavior-wipe and quality scripts in scripts/ with node. Use the development server for quality because its test hooks are stripped in production. See PHASE5_AI_ANIMATION_SKILLS.md for integrations and notices.

### Release checks

Run `node scripts/catalogue.mjs` to validate the component metadata. Regenerate it with `--write` after changing the live registry. The catalogue lists dependencies for the standalone snippets. Some demos also use app-only helpers.

Run the following one at a time with an isolated Chromium debugging session. The first three use the running site at localhost port 5173.

- `node scripts/studio.mjs` checks the gallery and repeated dialog use.
- `node scripts/studio-controls.mjs` checks pulse count, typography, reset and autopilot.
- `node scripts/preview-matrix.mjs` inspects JSON and JSX downloads, reduced-motion notices, three iframe widths and keyboard dismissal across all eleven experiments.
- `node scripts/exports.mjs` builds the exported components in a temporary Vite project, starts a loopback server on port 4184, and mounts them in succession.

The site uses a single upstream React Bits effect in the gallery heading. All eleven exported examples come from local code. Gallery prices and quotes are sample content.
