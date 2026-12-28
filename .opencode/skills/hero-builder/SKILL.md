---
name: hero-builder
description: "Build a first viewport that survives with every effect switched off. Use when: build a hero section; make the first viewport cinematic; add an animated hero background; design a landing page header. Compose a cinematic hero using genuine React Bits backgrounds, headline motion and magnetic actions, with a clear still frame, a single focal effect, responsive type and reduced-motion fallbacks. Use for landing pages, launches and portfolio homepages."
---

# Cinematic Hero Builder

> Build a first viewport that survives with every effect switched off.

Compose a cinematic hero using genuine React Bits backgrounds, headline motion and magnetic actions, with a clear still frame, a single focal effect, responsive type and reduced-motion fallbacks. Use for landing pages, launches and portfolio homepages.

## When to use this skill

- build a hero section
- make the first viewport cinematic
- add an animated hero background
- design a landing page header

**Skip when:** The task is an interior section, pricing table or footer. Use the matching section skill/workflow instead.

## Inputs

- Headline, subhead and primary CTA labels
- Brand palette and fonts
- Hero artwork or shader preference
- Target viewport widths

## Outputs

- Hero section using installed React Bits
- Responsive headline sizing and safe text contrast
- Paused/reduced-motion variant
- Install commands and export notes

## Procedure

1. Start from hero-aurora, hero-silk or hero-editorial in the Sections library, or compose the same parts directly.
2. Place the background in an absolutely positioned layer inside the hero section, never fixed to the viewport, with a contrasting scrim behind text.
3. Use one headline reveal (SplitText effect="rise" or BlurText) plus at most one supporting effect (ShinyText eyebrow, RotatingText line).
4. Primary action: a real button or link. Optional Magnet wrapper with padding around 60–80 and disabled when reduced motion is on. Secondary action can use StarBorder.
5. Check contrast in the brightest frame; adjust scrim opacity rather than removing the scrim.
6. Verify container widths 390, 768, 1440: headline wraps without overflow, actions stack, minimum 44px touch targets.
7. Confirm reduced motion disables shaders, magnet and rotating text; confirm offscreen pause for WebGL layers.

## Verification checks

- [ ] Still frame has readable headline, subhead and primary CTA
- [ ] One focal effect only
- [ ] No horizontal overflow at 390px and 320px
- [ ] Shader DPR capped (≤1.5) and paused when reduced motion is requested

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| Aurora | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Aurora-JS-CSS` | `/react-bits/aurora` |
| Silk | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Silk-JS-CSS` | `/react-bits/silk` |
| LightRays | Heavy | webgl | — | `npx shadcn@latest add @react-bits/LightRays-JS-CSS` | `/react-bits/light-rays` |
| SplitText | Medium | gsap | gsap, @gsap/react | `npx shadcn@latest add @react-bits/SplitText-JS-CSS` | `/react-bits/split-text` |
| ShinyText | Light | css | — | `npx shadcn@latest add @react-bits/ShinyText-JS-CSS` | `/react-bits/shiny-text` |
| RotatingText | Medium | motion | motion | `npx shadcn@latest add @react-bits/RotatingText-JS-CSS` | `/react-bits/rotating-text` |
| Magnet | Light | css | — | `npx shadcn@latest add @react-bits/Magnet-JS-CSS` | `/react-bits/magnet` |
| StarBorder | Light | css | — | `npx shadcn@latest add @react-bits/StarBorder-JS-CSS` | `/react-bits/star-border` |
| TiltedCard | Medium | css | — | `npx shadcn@latest add @react-bits/TiltedCard-JS-CSS` | `/react-bits/tilted-card` |
| AnimatedContent | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/AnimatedContent-JS-CSS` | `/react-bits/animated-content` |

### Supported props (verified against installed JS-CSS source)

- **Aurora** — `colorStops, amplitude, speed, blend, glow, layers, mouseInteraction, paused, dpr`
- **Silk** — `speed, scale, color, sheenColor, noiseIntensity, sheen, depth, glow, paused`
- **SplitText** — `text, effect, splitType, trigger ("view" | "hover" | "click" | "load"), delay, duration, loop`
- **Magnet** — `magnetStrength, padding, tilt, scale, axis, disabled`
- **StarBorder** — `as, color, trailColor, duration, thickness, radius, hover, sparkle`

## Motion Playground sections that already compose these

- **Aurora Cinematic** (`hero-aurora`, Cinematic hero, Heavy) — live preview `/sections/hero-aurora`, add to composition `/compose?section=hero-aurora`
- **Silk Monolith** (`hero-silk`, Cinematic hero, Heavy) — live preview `/sections/hero-silk`, add to composition `/compose?section=hero-silk`
- **Editorial Split** (`hero-editorial`, Cinematic hero, Medium) — live preview `/sections/hero-editorial`, add to composition `/compose?section=hero-editorial`

## Combinations that work

- hero-aurora: Aurora + SplitText + ShinyText + Magnet + StarBorder
- hero-silk: Silk + oversized serif title + AnimatedContent
- hero-editorial: RotatingText + ShinyText + TiltedCard on ivory

## Prompt template

```text
Build a cinematic hero section for this product using our installed React Bits. Keep one focal effect, cap shader DPR, keep text readable in the brightest frame, make both actions accessible, and disable motion under prefers-reduced-motion.
```

## Worked examples

### Dark launch hero

Use Aurora with lime and cyan stops behind a two-line SplitText headline. Primary CTA is a Magnet-wrapped button; secondary is StarBorder. Add a 3-stat row and cap the hero at one viewport.

### Ivory editorial hero

Use ivory background, serif title, coral accent. Left column has RotatingText under the body; right column shows one TiltedCard artwork that flips on click. Ensure the card image has alt text.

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
