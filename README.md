# Motion Playground V2

A complete animation and website development platform built with React Bits components, featuring an animation studio, component library, code export, premium sections, and an AI toolkit.

## Quick Start

```bash
npm install
npm run dev    # starts Vite dev server at localhost:5173
npm run build  # produces production build
npm run lint   # runs oxlint
npm run preview # serves the production build
```

## Philosophy

- **Genuine React Bits**: All components installed via the official shadcn CLI (`npx shadcn@latest add @react-bits/<Name>-JS-CSS`). We never recreate upstream animations — we use genuine upstream source via official installation methods.
- **MIT + Commons Clause v1.0**: Use inside your application/website/product with attribution. Selling, sublicensing or redistributing the components themselves is prohibited. Code export contains usage snippets, install commands, config and license notices — never upstream source.
- **Performance-first**: Route/component lazy loading, code splitting, adaptive quality/DPR, WebGL detection/fallbacks, offscreen/background pausing, dependency deduplication, reduced motion.
- **Accessibility**: Keyboard navigation, focus management, ARIA labels, contrast ratios (verified at 320/375/390/768/1024/1280/1440/1920 widths), reduced motion support.
- **No paid services**: Zero paid APIs, hosting, or AI generation. All skills and workflows are machine-generated from local source.

## Directory Overview

```
src/
  reactbits/     # 33 genuine React Bits components (JS-CSS variants)
  sections/      # 23 section components across 10 categories
  reactbits/     # Render wrapper + catalog
  pages/         # Lazy-loaded routes: home, lab, react-bits, studio, sections, compose, ai-toolkit, docs
  data/          # aiSkills, aiWorkflows, aiToolkit, docs, sections, sectionUsage
  lib/           # codeExport, stored state, in-viewport hooks
  components/    # Ui icons, Nav, sections controls
styles/          # v2.css, v2-pages.css, v2-tools.css, section CSS
scripts/         # browser test harness, generators
AI_SKILLS_REGISTRY.json  # machine-readable registry (38 generated files)
COMPONENT_REGISTRY.json  # 33 component entries with metadata
```

## Key Pages

| Route | Description |
|------|-----------|
| `#/` | Home — hero with tagline, quick overview |
| `#/react-bits` | Library of 33 genuine React Bits components with search, filter, category chips, favorites, recently viewed |
| `#/react-bits/:id` | Component detail — provenance, install commands, usage code export, license notice |
| `#/studio/:id` | Animation Studio — live properties, desktop/tablet/mobile presets, play/pause/replay, fullscreen, save/load presets, export JSX/TSX/config/install |
| `#/sections` | Section library — 23 sections across 10 categories with live thumbnails, search, category/tier/sort filters, reduced-motion toggle |
| `#/sections/:id` | Section detail — content/design/code/export/docs tabs, import/export config, related sections |
| `#/compose` | Composition Studio — arrange sections, save/restore named presets, export composition JSX/config, desktop/tablet/mobile preview |
| `#/ai-toolkit` | AI Toolkit — 12 agent-specific skills, 7 workflows, search/kind filter/chips, detail pages with props, components, sections, related workflows |
| `#/ai-toolkit/:id` | Skill/Workflow detail — triggers, procedure, props, components, sections, performance/accessibility guardrails, prompt, combinations, deliverables |
| `#/docs` | Documentation — 12 chapters across 4 groups (start/build/quality/reference), search, generated component/section/skill/workflow tables |
| `#/docs/:slug` | Chapter detail — sticky sidebar nav, article with tables/code/steps, prev/next pager |

## Verification

All routes pass the V2 smoke test (30/30 checks: mounts expected elements, no console errors). Build succeeds with zero lint errors. Performance and accessibility evidence captured across all viewport widths.

## License

Motion Playground V2 — Copyright 2026. React Bits is MIT + Commons Clause v1.0 (Copyright 2026 David Haz). Use inside applications permitted with notice. Selling or redistributing React Bits components themselves is prohibited.

---\nGenerated from source at `development/v2` commit. See `AI_SKILLS_REGISTRY.json` and `COMPONENT_REGISTRY.json` for machine-readable metadata.