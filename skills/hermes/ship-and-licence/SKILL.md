---
name: ship-and-licence
description: "Export usage — never upstream source — with notices and real install commands. Use when: export this section; hand off the code; can I redistribute this component; prepare for production. Prepare a Motion Playground build for handoff: export section or studio usage examples, configs and our glue files; install React Bits via the official shadcn registry; verify license obligations; run build, lint and browser checks. Use before delivery or release."
---

# Ship, Export & Licensing

> Export usage — never upstream source — with notices and real install commands.

Prepare a Motion Playground build for handoff: export section or studio usage examples, configs and our glue files; install React Bits via the official shadcn registry; verify license obligations; run build, lint and browser checks. Use before delivery or release.

## When to use this skill

- export this section
- hand off the code
- can I redistribute this component
- prepare for production

**Skip when:** Mid-implementation tasks where no export or release is being prepared.

## Inputs

- Final section/studio config and design tokens
- Target project setup (JS/TS, CSS)
- Licence requirements
- Verification environment

## Outputs

- Usage JSX/TSX, tokens CSS, config JSON and notices
- Official install commands for each React Bits component
- Verification evidence on dev and production build
- Clear list of limitations

## Procedure

1. Use the site exporters (Animation Studio, Section detail, Composition Studio) instead of copying files from src/reactbits/. Upstream React Bits source is not part of any export.
2. Review the licence: React Bits is MIT + Commons Clause v1.0, Copyright 2026 David Haz. Using components inside an application is allowed with notice; selling, sublicensing or redistributing the components themselves is prohibited. Keep LICENSE_NOTICES.md and export notices.
3. In the receiving project, configure the official registry mapping "@react-bits": "https://reactbits.dev/r/{name}.json" and run npx shadcn@latest add @react-bits/<Name>-JS-CSS (or -TS-CSS for TypeScript). Install listed runtime dependencies such as gsap, @gsap/react and motion.
4. Copy the eligible glue files (SectionRenderer.jsx, sections.css, usage example) into the same relative layout. Never hand-edit vendored React Bits source unless fixing a documented bug.
5. Run lint, production build and a production preview. Verify routes, refresh, controls, exports, reduced motion and console errors in a browser — build success alone is not proof of function.
6. Test exported examples in an isolated fixture and record the result. State anything untested, skipped or failed.
7. Commit with a clear message, push to the working branch, and attach evidence. Do not merge release PRs or force-push shared branches.

## Verification checks

- [ ] No React Bits source appears in any export or download
- [ ] Every export includes install commands, dependencies and licence notice
- [ ] Production preview and exported fixture were actually run
- [ ] Limitations and unverified items are listed honestly

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| Aurora | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Aurora-JS-CSS` | `/react-bits/aurora` |
| SplitText | Medium | gsap | gsap, @gsap/react | `npx shadcn@latest add @react-bits/SplitText-JS-CSS` | `/react-bits/split-text` |
| SpotlightCard | Medium | css | — | `npx shadcn@latest add @react-bits/SpotlightCard-JS-CSS` | `/react-bits/spotlight-card` |
| ChromaGrid | Medium | css | — | `npx shadcn@latest add @react-bits/ChromaGrid-JS-CSS` | `/react-bits/chroma-grid` |
| CircularGallery | Medium | css | — | `npx shadcn@latest add @react-bits/CircularGallery-JS-CSS` | `/react-bits/circular-gallery` |
| StaggeredMenu | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/StaggeredMenu-JS-CSS` | `/react-bits/staggered-menu` |
| StarBorder | Light | css | — | `npx shadcn@latest add @react-bits/StarBorder-JS-CSS` | `/react-bits/star-border` |
| CountUp | Light | motion | motion | `npx shadcn@latest add @react-bits/CountUp-JS-CSS` | `/react-bits/count-up` |
| LogoLoop | Light | css | — | `npx shadcn@latest add @react-bits/LogoLoop-JS-CSS` | `/react-bits/logo-loop` |

### Supported props (verified against installed JS-CSS source)

- **StarBorder** — `as, children, color, trailColor, duration, thickness, radius, stars, glow, hover, sparkle, className`
- **CountUp** — `to, from, direction, duration, delay, prefix, suffix, separator, decimals, replayOnHover, trigger`
- **LogoLoop** — `logos, speed, direction, layout, logoHeight, gap, fadeOut, pauseOnHover, scaleOnHover, muted, ariaLabel`
- **SplitText** — `text, effect, splitType, trigger, hoverEffect, delay, duration, loop, className`
- **ChromaGrid** — `items, columns, minCardWidth, gap, radius, grayscale, dim, glow, borderGlow, reveal, aspectRatio, cardRadius, showInfo, frame, theme`

## Motion Playground sections that already compose these

- **Aurora Cinematic** (`hero-aurora`, Cinematic hero, Heavy) — live preview `/sections/hero-aurora`, add to composition `/compose?section=hero-aurora`
- **Chroma Grid Portfolio** (`portfolio-chroma`, Interactive portfolio, Medium) — live preview `/sections/portfolio-chroma`, add to composition `/compose?section=portfolio-chroma`
- **Circular Gallery** (`gallery-circular`, Image gallery, Medium) — live preview `/sections/gallery-circular`, add to composition `/compose?section=gallery-circular`
- **StarBorder Invitation** (`cta-starborder`, CTA, Heavy) — live preview `/sections/cta-starborder`, add to composition `/compose?section=cta-starborder`
- **Logo Loop Footer** (`footer-orbit`, Creative footer, Light) — live preview `/sections/footer-orbit`, add to composition `/compose?section=footer-orbit`

## Combinations that work

- Studio export: usage snippet + config + install commands + attribution notice
- Section export: example JSX + tokens CSS + SectionRenderer.jsx + sections.css + config
- Composition export: multi-section JSX + config + install commands + notices

## Prompt template

```text
Prepare this Motion Playground work for handoff. Export usage examples, tokens, config and notices without React Bits source; list official install commands and dependencies; verify with lint, build, production preview and a browser check; report limitations honestly.
```

## Worked examples

### Hand off a hero section

Export hero-aurora with our coral accent and custom copy. Include the example JSX, tokens CSS, config, install commands for Aurora/SplitText/ShinyText/Magnet/StarBorder, and the licence notice.

### Licence review for a client site

A client wants to resell the components as a UI kit. Explain what the Commons Clause allows and forbids, and propose shipping the client website with notice while excluding a component resale product.

## Related full-page workflows

- **E-commerce Product Page** (`ecommerce`) — Launch a single product with a cinematic product stage, interactive detail cards and a friction-free purchase path.
- **Business Landing Page** (`business-landing`) — Turn a service business brief into a credible, lead-generating page with a clear offer and proof.
- **Creative Portfolio** (`creative-portfolio`) — Showcase selected work with a bold editorial hero, filterable project grid and a distinctive closing CTA.
- **Gaming Launch Page** (`gaming`) — Create a high-energy game or esports page with kinetic type, neon atmosphere and clickable reward moments.
- **Product Launch Page** (`product-launch`) — Build anticipation for a new product with a cinematic reveal, feature narrative and pre-order path.
- **Interactive Birthday Page** (`interactive-birthday`) — Create a playful, personal celebration page with a sparkling greeting, photo memory wall and a surprise interaction.
- **SaaS Landing Page** (`saas`) — Explain a software product quickly, prove value and drive trial signups with a clean, modern page.

## Guardrails

- Use only components installed in this workspace (`src/reactbits/`) or install new ones with the official command above. Never invent props or component names.
- Respect `prefers-reduced-motion`: every effect needs a static or paused path, and content must stay readable with motion off.
- Budget: at most one WebGL/canvas background per viewport; cap DPR at 1.5 (1.2 on low-power devices); pause or unmount offscreen effects.
- Licence: React Bits is MIT + Commons Clause License Condition v1.0 (Copyright (c) 2026 David Haz). Use inside an application with notice; do not sell, sublicense or redistribute the components themselves. Exports contain usage code, config and Motion Playground glue — never React Bits source.
- Verify in a browser on the real routes: lint, production build and production preview are the minimum before claiming completion.

## Machine-readable references

- `AI_SKILLS_REGISTRY.json` — this skill, its workflows, verified props, install commands and file paths.
- `COMPONENT_REGISTRY.json` — every integrated React Bits component with upstream commit, local path, licence and test status.
- Upstream React Bits commit inspected: `b63089a93961c5466ed1a9eaa6518e51c7586dad` (https://github.com/DavidHDev/react-bits).
