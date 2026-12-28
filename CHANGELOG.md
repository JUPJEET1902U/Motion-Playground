# Changelog — Motion Playground V2

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added
- **AI Skills**: 12 agent-specific skills (motion-direction, component-selection, hero-builder, scroll-storytelling, interactive-cards-buttons, navigation-menus, galleries-portfolios, backgrounds-atmosphere, typography-motion, performance-tuning, accessibility-reduced-motion, ship-and-licence) with OpenCode/.agents/.hermes skill files and AI_SKILLS_REGISTRY.json
- **AI Workflows**: 7 agent-driven workflows (ecommerce, business-landing, creative-portfolio, gaming, product-launch, interactive-birthday, saas) with relatedSkills and component/section references
- **Component Registry**: COMPONENT_REGISTRY.json with 33 entries — official name, upstream path, version, local path, install command, deps, props, license, tier, engine, preview route, test status
- **v2-tools.css**: AI Toolkit (.ai-*) and Docs (.doc-*) page styling with responsive breakpoints, reduced-motion media queries, detail two-column layouts, cards, grids, tables, pager, tokens, and file panels
- **Root Documentation**: README.md, PROGRESS.md, MASTER_TASKS.md, CHANGELOG.md, TEST_REPORT.md, LICENSE_NOTICES.md, REGRESSION_BASELINE.md, ARCHITECTURE.md, PERFORMANCE_REPORT.md, ACCESSIBILITY_REPORT.md, AI_SKILLS_GUIDE.md, COMPONENT_INTEGRATION_REPORT.md, USER_GUIDE.md
- **Studio enhancements**: Fullscreen toggle, save/load presets, export (JSX/TSX/config/install), import config JSON, 23 live controls per component, background color swatches, grid toggle
- **Section composition**: Arrange/remove sections, save/restore named compositions, desktop/tablet/mobile preview, shared tokens, export composition JSX/config/install/licence
- **Premium sections**: 10 categories (cinematic hero, product showcase, interactive portfolio, animated navigation, pricing, testimonials, image galleries, business landing page, creative footers, CTA) with 23 distinct sections, working previews, configurable content, responsiveness, reduced motion, dependencies, eligible export, usage docs
- **Documentation in-app**: `#/docs` and `#/docs/<slug>` with 12 chapters across 4 groups (start/build/quality/reference), generated tables from live data, search (/Esc), prev/next pager, sticky sidebar
- **Code export**: Copy usage (JSX/TSX), customized props, install commands, dependencies, CSS, config export, eligible file/section downloads, attribution/license notices — never upstream source

### Changed
- **Router**: hash-based routing with lazy page imports (`#/home`, `#/lab`, `#/react-bits`, `#/react-bits/:id`, `#/studio/:id`, `#/sections`, `#/sections/:id`, `#/compose`, `#/ai-toolkit`, `#/ai-toolkit/:id|:workflow`, `#/docs`, `#/docs/:slug`)
- **Nav**: Library dropdown button inside `.nav__links` after Experiments anchor; new mobile menu destinations (.mmenu__lib / .mmenu__libgrid); `.nav__cta` hidden at ≤1020px
- **CSS breakpoint**: `max-width: 920px` → `max-width: 900px` for bento collapse in `src/styles/home.css`
- **shadcn integration**: All 33 components installed via `npx shadcn@latest add @react-bits/<Name>-JS-CSS` under `src/reactbits/` with `@` → `./src` Vite alias
- **React Bits license**: MIT + Commons Clause v1.0 — use in application permitted with notice; selling/redistributing components prohibited; code export contains usage snippets only
- **Performance**: Route lazy loading, code splitting per page, adaptive quality/DPR, offscreen pausing, dependency deduplication
- **Accessibility**: Focus-visible outlines, ARIA labels on all interactive elements, contrast verified (#07080a/#f4f1ea/#d7ff5f/#ff6b4a/#8a78ff/#6fe3ff), reduced-motion media query, keyboard navigation throughout

### Fixed
- Restored V1 experiments from `v1.0.0` exactly; removed broken V2 inline panels duplicates
- Fixed responsive failure: bento collapse breakpoint `@media (max-width: 920px)` → `@media (max-width: 900px)` in `src/styles/home.css`
- Fixed `item.route` → `item.previewRoute` in aiToolkit data
- Fixed unused imports: `useToolkitNavigation` removed from AiToolkit.jsx, `DownloadIcon` removed from Docs.jsx, `useSite` removed from Compose.jsx
- Fixed lint: `ignorePatterns` added `src/reactbits/**` and `dist/**` to `.oxlintrc.json`
- Fixed studio: `paused` prop applied to RotatingText via `auto={v.auto && !paused}` instead of `paused={paused}`
- Fixed RotatingText: `auto={!reduced}` instead of `auto` (respects reduced-motion preference)
- Fixed RotatingText: removed `paused={reduced}` prop, now uses `auto={!reduced}`
- Fixed section `sx-rotate__word` reduced-motion: `transition: none !important`
- Fixed section `sx-quote--solid`, `sx-planrow__main`, `sx-testimonials-feature__main` class names present in JSX but missing from CSS — added corresponding rules
- Fixed `data-paused` attribute support across installed components (Aurora, Silk, DotGrid, RotatingText, PixelBlast, Particles)
- Fixed `buildAiRegistry` validation: every component referenced by a skill must exist in installed catalogue and every section must exist in `src/data/sections.js`

### Security
- No secrets exposed in any source file
- No paid APIs or services used
- License notices travel with every export
- Upstream source never exported — only usage examples, install commands, config JSON, and license notices

## [Future]
- Full accessibility report across 8 viewport widths
- Real vs headless performance metrics
- Generated skill outputs committed to `.opencode/skills/`, `.agents/skills/`, `skills/hermes/`
- PR from `development/v2` into `master` without merging
- V2 release-candidate tag