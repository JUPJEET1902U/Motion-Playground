---
name: backgrounds-atmosphere
description: "Use one atmosphere layer per viewport and keep it behind the content. Use when: add an animated background; make a shader hero; add particles or light rays; the page needs atmosphere. Pick, tune and constrain animated backgrounds — Aurora, Silk, LightRays, DotGrid, GridMotion, PixelBlast, Particles and Threads — so they add atmosphere without wrecking readability or frame rate. Use for heroes, CTA bands, footers and section transitions."
---

# Backgrounds & Atmosphere

> Use one atmosphere layer per viewport and keep it behind the content.

Pick, tune and constrain animated backgrounds — Aurora, Silk, LightRays, DotGrid, GridMotion, PixelBlast, Particles and Threads — so they add atmosphere without wrecking readability or frame rate. Use for heroes, CTA bands, footers and section transitions.

## When to use this skill

- add an animated background
- make a shader hero
- add particles or light rays
- the page needs atmosphere

**Skip when:** When a hero already has a background shader and the new region is not a full-width focal moment, or when the target cannot afford WebGL.

## Inputs

- Mood and palette stops
- Region size and content overlay
- Performance budget (integrated GPU / mobile)
- Fallback colour

## Outputs

- Scoped background layer with scrim and content above
- Quality settings (DPR, density, counts) for the target hardware
- Pause/offscreen/reduced-motion behaviour
- Static fallback gradient

## Procedure

1. Pick the mood, not the effect: Aurora for cinematic colour, Silk for quiet flowing cloth, LightRays for a focused light source, DotGrid for interactive precision, GridMotion for kinetic brand type, PixelBlast for retro texture, Particles/Threads for delicate science/tech atmosphere.
2. Scope every background inside a position: relative section with overflow hidden; the layer is position:absolute inset:0 and pointer-events:none. Never attach it fixed to the viewport.
3. Place a gradient scrim between background and text. Check contrast at the brightest animation frame, not just a paused frame.
4. Budget: one WebGL/canvas background per viewport. Cap dpr at 1.5 (1.2 on low-power), reduce particle counts, layer counts and density on mobile.
5. Pause when offscreen (IntersectionObserver) or when reduced motion is set; pass paused where supported or unmount the layer entirely.
6. Provide a CSS gradient fallback in the same palette if WebGL is unavailable; never leave a blank black box.
7. Measure: check DevTools FPS or Performance panel on the target GPU class and record actual numbers rather than claiming 60fps.

## Verification checks

- [ ] Exactly one canvas/WebGL layer per visible region
- [ ] Background has pointer-events:none and is clipped to its section
- [ ] Text passes contrast against the brightest frame
- [ ] paused/reduced-motion path exists and WebGL failure falls back gracefully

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
| ClickSpark | Light | css | — | `npx shadcn@latest add @react-bits/ClickSpark-JS-CSS` | `/react-bits/click-spark` |
| GlowCursor | Heavy | webgl | — | `npx shadcn@latest add @react-bits/GlowCursor-JS-CSS` | `/react-bits/glow-cursor` |

### Supported props (verified against installed JS-CSS source)

- **Aurora** — `colorStops [a,b,a], amplitude, speed, blend, glow, height, layers, mouseInteraction, paused, dpr`
- **Silk** — `speed, scale, color, sheenColor, noiseIntensity, sheen, depth, glow, ripple, variation, paused`
- **LightRays** — `raysOrigin, raysColor, raysSpeed, lightSpread, rayLength, rayDensity, glow, tilt, pulsating, followMouse, maxDevicePixelRatio`
- **DotGrid** — `dotSize, gap, baseColor, activeColor, proximity, strength, bounce, glow, shape, clickShock, paused, dpr`
- **GridMotion** — `items, rows, angle, speed, direction, gap, radius, parallax, spotlight, dim, grayscale`
- **PixelBlast** — `variant, pixelSize, color, accentColor, patternScale, patternDensity, speed, glow, twinkle, edgeFade, enableRipples`
- **Particles** — `particleColors, particleCount, speed, particleSpread, particleBaseSize, glow, twinkle, connections, connectionDistance, shape, alphaParticles, paused`
- **Threads** — `color, lineCount, amplitude, distance, speed, thickness, softness, fray, angle, enableMouseInteraction, paused`

## Motion Playground sections that already compose these

- **Aurora Cinematic** (`hero-aurora`, Cinematic hero, Heavy) — live preview `/sections/hero-aurora`, add to composition `/compose?section=hero-aurora`
- **Silk Monolith** (`hero-silk`, Cinematic hero, Heavy) — live preview `/sections/hero-silk`, add to composition `/compose?section=hero-silk`
- **StarBorder Invitation** (`cta-starborder`, CTA, Heavy) — live preview `/sections/cta-starborder`, add to composition `/compose?section=cta-starborder`
- **Big Type Footer** (`footer-gradient`, Creative footer, Heavy) — live preview `/sections/footer-gradient`, add to composition `/compose?section=footer-gradient`
- **SaaS Launch Page** (`landing-saas`, Business landing page, Medium) — live preview `/sections/landing-saas`, add to composition `/compose?section=landing-saas`

## Combinations that work

- hero-aurora: Aurora + dark scrim + SplitText
- hero-silk: Silk + serif display title
- footer-gradient: Aurora glow fading into footer content
- Pricing: soft Aurora behind, SpotlightCard on top — no second shader

## Prompt template

```text
Add an atmospheric background using one installed React Bits background component. Scope it to this section, add a scrim behind text, cap DPR at 1.5, pause under reduced motion and when offscreen, and supply a CSS gradient fallback.
```

## Worked examples

### Calm cyan hero

Use Silk with cyan and ivory sheen behind a serif headline. Stop the animation under reduced motion and when the hero scrolls away.

### Interactive SaaS hero

Use DotGrid behind the hero copy with lime active dots, a mask fading edges, and paused under reduced motion. Do not stack Aurora as well.

## Related full-page workflows

- **Business Landing Page** (`business-landing`) — Turn a service business brief into a credible, lead-generating page with a clear offer and proof.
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
