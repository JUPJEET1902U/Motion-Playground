# Master Tasks — Motion Playground V2

| ID | Description | Status | Files | Test Evidence | Commit | Remaining | Blockers |
|---|-----------|--------|-------|--------------|--------|----------|---------|
| T0 | Recovery baseline from `7a6aa1f` → `2a34953`, verify remote match | ✅ Implemented | `git log`, `git status` | `lab-controls.mjs` 84/84, `behavior-labs.mjs` 58/58, `quality.mjs` 15/15 | `2a34953` | — | — |
| T1 | Restore all 11 experiments from `v1.0.0` exactly; retain live controls in `Lab.jsx` | ✅ Implemented | `Lab.jsx`, `src/reactbits/` | `behavior-labs.mjs` 58/58 | `2a34953` | — | — |
| T2 | V2 architecture: router, lazy pages, global CSS, Nav with Library dropdown | ✅ Implemented | `src/App.jsx`, `src/components/Nav.jsx`, `src/styles/v2.css` | smoke test 30/30 | `2a34953` | — | — |
| T3 | React Bits library: 33 genuine components installed via shadcn CLI, catalog, RenderReactBit, code export | ✅ Implemented | `src/reactbits/`, `src/pages/ReactBits.jsx`, `src/lib/codeExport.js` | smoke test 30/30; build succeeds | `2a34953` | — | — |
| T4 | Section library: 23 sections across 10 categories, SectionRenderer, SectionCanvas, SectionFields, SectionDetail, Compose | ✅ Implemented | `src/data/sections.js`, `src/components/sections/`, `src/pages/Sections.jsx`, `src/pages/SectionDetail.jsx`, `src/pages/Compose.jsx` | smoke test 30/30 | `2a34953` | — | — |
| T5 | AI Toolkit: 12 skills, 7 workflows, AI_SKILLS_REGISTRY.json, skill file generation | ✅ Implemented | `src/data/aiSkills.js`, `src/data/aiWorkflows.js`, `src/data/aiToolkit.js`, `src/data/skillFiles.js`, `scripts/generate-ai-skills.mjs` | 38 files written; registry validated | `2a34953` | — | — |
| T6 | Documentation: 12 chapters across 4 groups, search, detail views | ✅ Implemented | `src/data/docs.js`, `src/pages/Docs.jsx`, `src/styles/v2-tools.css` | smoke test 30/30 | `2a34953` | — | — |
| T7 | v2-tools.css: AI Toolkit (.ai-*) and Docs (.doc-*) page styling | ✅ Implemented | `src/styles/v2-tools.css` | build succeeds; routes mount | `2a34953` | — | — |
| T8 | Browser verification: 30/30 smoke checks, rerun behavior-nav/responsive/quality/lab-controls on dev + production preview | ⬜ Pending | `scripts/v2-smoke.mjs`, existing test suites | — | — | Rerun suites; fix genuine CSS gaps | — |
| T9 | Performance: route/component lazy loading, code splitting, adaptive quality/DPR, WebGL detection/fallbacks, offscreen/background pausing, dependency deduplication, reduced motion | ⬜ In progress | `src/styles/v2-pages.css`, `src/data/sections.js` | — | — | Measure real vs headless; capture metrics at viewport widths | — |
| T10 | Accessibility/responsiveness at widths 320/375/390/768/1024/1280/1440/1920: keyboard, focus, semantics, labels, ARIA, contrast, reduced motion, touch, scroll, overflow, nav, fullscreen, modal, preview resize | ⬜ Pending | All page components | — | — | Fix genuine issues; distinguish skips/failures | — |
| T11 | QA: verify all original and new features, routes, refresh, errors, controls, exports, composition, favorites/presets, performance, accessibility | ⬜ Pending | All routes | — | — | Full verification on dev server + production preview | — |
| T12 | Release: fresh full verification, create/push V2 release-candidate tag, open PR from `development/v2` into `master` without merging, deliver final report with evidence and limitations | ⬜ Pending | — | — | — | — | — |

---
*Last updated: 2026-12-25. All work since `2a34953` is uncommitted. Repo private, default branch `master`. `development/v2` tracks remote `origin/development/v2`.*