---
name: performance-tuning
description: "Keep animation smooth on integrated graphics and low-power phones. Use when: page animation is slow; optimize WebGL background; reduce bundle size for animations; pause animations offscreen. Profile and tune pages built with React Bits: lazy routes and previews, adaptive DPR, WebGL detection and fallbacks, offscreen/background pausing, cleanup and disposal, dependency dedup and reduced-motion paths. Use before shipping or when a page drops frames."
---

# Performance Tuning

> Keep animation smooth on integrated graphics and low-power phones.

Profile and tune pages built with React Bits: lazy routes and previews, adaptive DPR, WebGL detection and fallbacks, offscreen/background pausing, cleanup and disposal, dependency dedup and reduced-motion paths. Use before shipping or when a page drops frames.

## When to use this skill

- page animation is slow
- optimize WebGL background
- reduce bundle size for animations
- pause animations offscreen

**Skip when:** When no animation is involved, or before a baseline/measurement exists — measure first.

## Inputs

- Target hardware and browsers
- List of animated routes/components
- Current bundle and runtime measurements
- Acceptance FPS or interaction budget

## Outputs

- Measured baseline vs after metrics
- List of applied optimisations with tradeoffs
- WebGL fallback and offscreen pause behaviour
- Remaining bottlenecks stated honestly

## Procedure

1. Measure first: run the production build, record bundle sizes, route load, interaction timings and frame behaviour on target hardware or a throttled profile. Label headless/synthetic numbers as such.
2. Route-split pages with React.lazy and lazy-load the sections renderer; never let the home page import the whole component library.
3. Mount heavy previews only when near the viewport (IntersectionObserver) and unmount WebGL/canvas previews when they leave. Show a lightweight placeholder while loading.
4. Cap DPR (1.2–1.5), reduce particle counts, layers, line counts and resolution on mobile or low-power devices. Prefer Medium/Light components when a Heavy one is not essential.
5. Detect WebGL support and render a CSS gradient fallback if unavailable or context creation fails. Wrap previews in an error boundary.
6. Pause animations when the tab is hidden (visibilitychange), when prefers-reduced-motion is set, or when the component exposes paused. Clear all RAF loops, timeouts and observers; dispose WebGL geometries/materials/textures and GSAP contexts on unmount.
7. Deduplicate dependencies (one gsap, one motion, one @gsap/react version) and check the lockfile for duplicates. Do not add a second animation runtime for one effect.
8. Re-measure with the same method and report before/after. Do not invent benchmarks.

## Verification checks

- [ ] Baseline and after measurements both recorded with method
- [ ] No more than one WebGL/canvas animation per viewport
- [ ] Offscreen heavy previews unmount
- [ ] Listeners, RAF and GSAP/ScrollTrigger instances clean up on unmount

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| Aurora | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Aurora-JS-CSS` | `/react-bits/aurora` |
| Silk | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Silk-JS-CSS` | `/react-bits/silk` |
| LightRays | Heavy | webgl | — | `npx shadcn@latest add @react-bits/LightRays-JS-CSS` | `/react-bits/light-rays` |
| DotGrid | Medium | webgl | — | `npx shadcn@latest add @react-bits/DotGrid-JS-CSS` | `/react-bits/dot-grid` |
| GridMotion | Medium | css | — | `npx shadcn@latest add @react-bits/GridMotion-JS-CSS` | `/react-bits/grid-motion` |
| PixelBlast | Heavy | webgl | — | `npx shadcn@latest add @react-bits/PixelBlast-JS-CSS` | `/react-bits/pixel-blast` |
| Particles | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Particles-JS-CSS` | `/react-bits/particles` |
| Threads | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Threads-JS-CSS` | `/react-bits/threads` |
| CircularGallery | Medium | css | — | `npx shadcn@latest add @react-bits/CircularGallery-JS-CSS` | `/react-bits/circular-gallery` |
| ChromaGrid | Medium | css | — | `npx shadcn@latest add @react-bits/ChromaGrid-JS-CSS` | `/react-bits/chroma-grid` |
| GlowCursor | Heavy | webgl | — | `npx shadcn@latest add @react-bits/GlowCursor-JS-CSS` | `/react-bits/glow-cursor` |

### Supported props (verified against installed JS-CSS source)

- **Aurora** — `dpr, paused, layers, mouseInteraction`
- **DotGrid** — `dpr, paused, glow, bounce`
- **Particles** — `paused, pixelRatio, particleCount, connections`
- **CircularGallery** — `dpr, autoScroll, scrollSpeed, itemSize`
- **ChromaGrid** — `columns, reveal, glow (DOM/CSS, no canvas)`
- **GlowCursor** — `quality ("low" | "medium" | "high"), maxDevicePixelRatio, enabled`

## Motion Playground sections that already compose these

- **Aurora Cinematic** (`hero-aurora`, Cinematic hero, Heavy) — live preview `/sections/hero-aurora`, add to composition `/compose?section=hero-aurora`
- **Silk Monolith** (`hero-silk`, Cinematic hero, Heavy) — live preview `/sections/hero-silk`, add to composition `/compose?section=hero-silk`
- **Circular Gallery** (`gallery-circular`, Image gallery, Medium) — live preview `/sections/gallery-circular`, add to composition `/compose?section=gallery-circular`
- **Chroma Grid Portfolio** (`portfolio-chroma`, Interactive portfolio, Medium) — live preview `/sections/portfolio-chroma`, add to composition `/compose?section=portfolio-chroma`
- **Creative Studio Page** (`landing-studio`, Business landing page, Light) — live preview `/sections/landing-studio`, add to composition `/compose?section=landing-studio`

## Combinations that work

- Heavy backgrounds: Aurora/Silk only in hero, never in every section
- Library: lazy live previews with unmount for WebGL cards
- Studio: pause control + viewport switching + frame-rate friendly defaults

## Prompt template

```text
Profile the animations on this page and optimise for integrated graphics and mobile. Lazy-load heavy previews, cap DPR at 1.5, pause offscreen and in background tabs, clean up all loops/listeners, and report measured before/after numbers with the method used.
```

## Worked examples

### Slow hero on integrated GPU

Aurora, Particles and a GlowCursor all run on the homepage. Identify the competing layers, keep one background, cap DPR, pause when offscreen or tab hidden, and re-measure.

### Library page weight

The component library mounts every preview at once. Lazy-mount near the viewport, unmount WebGL cards when they leave, and report the reduction in mounted canvas contexts.

## Related full-page workflows

- **Business Landing Page** (`business-landing`) — Turn a service business brief into a credible, lead-generating page with a clear offer and proof.
- **Creative Portfolio** (`creative-portfolio`) — Showcase selected work with a bold editorial hero, filterable project grid and a distinctive closing CTA.
- **Gaming Launch Page** (`gaming`) — Create a high-energy game or esports page with kinetic type, neon atmosphere and clickable reward moments.
- **Product Launch Page** (`product-launch`) — Build anticipation for a new product with a cinematic reveal, feature narrative and pre-order path.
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
