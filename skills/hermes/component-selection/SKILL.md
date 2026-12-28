---
name: component-selection
description: "Pick genuine React Bits components by purpose, budget and licence. Use when: which component should I use; compare animation options; find a React Bits component; is this component free to ship. Choose the right installed React Bits component for a need, verify its real props and dependencies, compare close alternatives and respect the MIT + Commons Clause licence. Use whenever a task asks for an animated background, text effect, card, navigation or gallery."
---

# React Bits Component Selection

> Pick genuine React Bits components by purpose, budget and licence.

Choose the right installed React Bits component for a need, verify its real props and dependencies, compare close alternatives and respect the MIT + Commons Clause licence. Use whenever a task asks for an animated background, text effect, card, navigation or gallery.

## When to use this skill

- which component should I use
- compare animation options
- find a React Bits component
- is this component free to ship

**Skip when:** The component is already chosen and the task is only styling or bug-fixing it.

## Inputs

- Visitor goal for the region
- Target devices and performance budget
- Existing components and design tokens
- Licence constraints

## Outputs

- Chosen component(s) with official registry name and install command
- Why alternatives were rejected
- Real prop list and dependencies
- Known restrictions or licence notes

## Procedure

1. Search COMPONENT_REGISTRY.json first, then the live catalogue and the upstream registry (https://reactbits.dev/r/registry.json). Never invent a component or prop.
2. Check the installed copy under src/reactbits/ or fetch the upstream JS-CSS registry item to confirm exports, props, units, defaults and dependencies.
3. Compare close alternatives on job fit, cost (Light/Medium/Heavy tier), bundle dependencies (GSAP, Motion or none) and interaction model.
4. Prefer the lightest component that does the job. Keep a native element or CSS where an effect adds nothing.
5. Record the licence: React Bits is MIT + Commons Clause v1.0. Use in an app is allowed with notice; selling or redistributing components is not.
6. Install only the chosen components with npx shadcn@latest add @react-bits/<Name>-JS-CSS after confirming the registry mapping.

## Verification checks

- [ ] Component exists in the installed catalogue or official registry
- [ ] Every prop shown exists in the installed source
- [ ] Dependencies are installed and listed
- [ ] Licence notice travels with the export

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| SplitText | Medium | gsap | gsap, @gsap/react | `npx shadcn@latest add @react-bits/SplitText-JS-CSS` | `/react-bits/split-text` |
| BlurText | Light | motion | motion | `npx shadcn@latest add @react-bits/BlurText-JS-CSS` | `/react-bits/blur-text` |
| ShinyText | Light | css | — | `npx shadcn@latest add @react-bits/ShinyText-JS-CSS` | `/react-bits/shiny-text` |
| AnimatedContent | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/AnimatedContent-JS-CSS` | `/react-bits/animated-content` |
| Aurora | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Aurora-JS-CSS` | `/react-bits/aurora` |
| Silk | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Silk-JS-CSS` | `/react-bits/silk` |
| LightRays | Heavy | webgl | — | `npx shadcn@latest add @react-bits/LightRays-JS-CSS` | `/react-bits/light-rays` |
| DotGrid | Medium | webgl | — | `npx shadcn@latest add @react-bits/DotGrid-JS-CSS` | `/react-bits/dot-grid` |
| SpotlightCard | Medium | css | — | `npx shadcn@latest add @react-bits/SpotlightCard-JS-CSS` | `/react-bits/spotlight-card` |
| TiltedCard | Medium | css | — | `npx shadcn@latest add @react-bits/TiltedCard-JS-CSS` | `/react-bits/tilted-card` |
| ChromaGrid | Medium | css | — | `npx shadcn@latest add @react-bits/ChromaGrid-JS-CSS` | `/react-bits/chroma-grid` |
| CircularGallery | Medium | css | — | `npx shadcn@latest add @react-bits/CircularGallery-JS-CSS` | `/react-bits/circular-gallery` |
| PillNav | Light | css | — | `npx shadcn@latest add @react-bits/PillNav-JS-CSS` | `/react-bits/pill-nav` |
| StaggeredMenu | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/StaggeredMenu-JS-CSS` | `/react-bits/staggered-menu` |
| GooeyNav | Light | css | — | `npx shadcn@latest add @react-bits/GooeyNav-JS-CSS` | `/react-bits/gooey-nav` |
| StarBorder | Light | css | — | `npx shadcn@latest add @react-bits/StarBorder-JS-CSS` | `/react-bits/star-border` |
| Magnet | Light | css | — | `npx shadcn@latest add @react-bits/Magnet-JS-CSS` | `/react-bits/magnet` |
| CountUp | Light | motion | motion | `npx shadcn@latest add @react-bits/CountUp-JS-CSS` | `/react-bits/count-up` |
| LogoLoop | Light | css | — | `npx shadcn@latest add @react-bits/LogoLoop-JS-CSS` | `/react-bits/logo-loop` |

### Supported props (verified against installed JS-CSS source)

- **Aurora** — `colorStops, amplitude, speed, blend, glow, layers, mouseInteraction, paused, dpr`
- **Silk** — `speed, scale, color, sheenColor, noiseIntensity, sheen, depth, glow, paused`
- **TiltedCard** — `imageSrc, altText, captionText, rotateAmplitude, scaleOnHover, glare, radius, shadow, flipOnClick`
- **ChromaGrid** — `items, columns, minCardWidth, gap, glow, borderGlow, reveal, aspectRatio, cardRadius, showInfo`

## Motion Playground sections that already compose these

- **Aurora Cinematic** (`hero-aurora`, Cinematic hero, Heavy) — live preview `/sections/hero-aurora`, add to composition `/compose?section=hero-aurora`
- **Tilted Product** (`showcase-tilted`, Product showcase, Medium) — live preview `/sections/showcase-tilted`, add to composition `/compose?section=showcase-tilted`
- **Pill Navbar** (`nav-pill`, Animated navigation, Light) — live preview `/sections/nav-pill`, add to composition `/compose?section=nav-pill`
- **Circular Gallery** (`gallery-circular`, Image gallery, Medium) — live preview `/sections/gallery-circular`, add to composition `/compose?section=gallery-circular`

## Combinations that work

- Background + type: Aurora with SplitText, never two shaders in one viewport
- Cards: SpotlightCard for features, TiltedCard for one hero object, ChromaGrid for browsing
- Navigation: PillNav for desktop bars, StaggeredMenu for overlay menus

## Prompt template

```text
Given the goal for this region, search COMPONENT_REGISTRY.json, compare at least two genuine React Bits components on job fit, tier, dependencies and interaction, then recommend one with its exact install command, real prop list and licence note.
```

## Worked examples

### Hero backdrop choice

We need a dark hero backdrop with a headline and one CTA on integrated graphics. Compare Aurora, Silk, LightRays and DotGrid and recommend one. Explain DPR caps and reduced-motion handling.

### Gallery for six projects

We have six portfolio pieces and want visitors to browse them without a heavy 3D engine. Compare CircularGallery and ChromaGrid and pick one for a case-study index.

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
