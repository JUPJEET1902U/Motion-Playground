---
name: galleries-portfolios
description: "Let the work lead — browsable, filterable and fast. Use when: build a portfolio grid; create an image gallery; add a filterable project index; make a circular 3D gallery. Build portfolio indexes, case-study grids and image galleries with ChromaGrid, CircularGallery, TiltedCard and BounceCards. Use when showcasing projects, products, photography or art with pointer-rich browsing."
---

# Galleries & Portfolios

> Let the work lead — browsable, filterable and fast.

Build portfolio indexes, case-study grids and image galleries with ChromaGrid, CircularGallery, TiltedCard and BounceCards. Use when showcasing projects, products, photography or art with pointer-rich browsing.

## When to use this skill

- build a portfolio grid
- create an image gallery
- add a filterable project index
- make a circular 3D gallery

**Skip when:** A single hero image (use TiltedCard directly) or large unoptimised media sets with no performance budget.

## Inputs

- Project list with title, category, image, link and alt text
- Filter categories
- Accent colour and grid density
- Art direction (editorial mosaic vs circular showreel)

## Outputs

- Responsive gallery with real images and accessible controls
- Filter state and live result count
- Keyboard path and lightbox/close behaviour
- Reduced-motion static alternative

## Procedure

1. Prepare media first: consistent aspect ratios, compressed images (AVIF/WebP or small SVG art), descriptive alt text and no layout shift.
2. Filterable index: ChromaGrid with items [{ image, title, subtitle, accent }], columns 3, minCardWidth ~200, reveal="spotlight", grayscale 0.85. Keep filter state in the page and announce the result count with role="status".
3. Showreel: CircularGallery for canvas-based browsing with bend 3, itemSize ~0.9, gap 0.2, showTitles, snap and openOnClick. Provide a list fallback for keyboard/screen-reader users, because the canvas items are not individually focusable.
4. Featured case studies: a small number of TiltedCard covers with flipOnClick and backContent. Civic 3D tilt on pointer, click/tap for more, no hover-only hidden info.
5. Mosaic: CSS grid plus a real lightbox dialog with Escape close, backdrop close and focus moved to the close button. Pause auto-scroll of CircularGallery under reduced motion.
6. Validate alt text, tab order, touch targets and no horizontal overflow at 320–390px. Lazy-load offscreen artwork and unmount canvas previews when they leave the viewport.

## Verification checks

- [ ] Every image has meaningful alt text or is marked decorative
- [ ] Filtering updates visible items and announces count
- [ ] Keyboard users can reach all projects or an equivalent list
- [ ] Canvas gallery pauses under reduced motion and does not block scroll

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| ChromaGrid | Medium | css | — | `npx shadcn@latest add @react-bits/ChromaGrid-JS-CSS` | `/react-bits/chroma-grid` |
| CircularGallery | Medium | css | — | `npx shadcn@latest add @react-bits/CircularGallery-JS-CSS` | `/react-bits/circular-gallery` |
| TiltedCard | Medium | css | — | `npx shadcn@latest add @react-bits/TiltedCard-JS-CSS` | `/react-bits/tilted-card` |
| BounceCards | Medium | css | — | `npx shadcn@latest add @react-bits/BounceCards-JS-CSS` | `/react-bits/bounce-cards` |
| SpotlightCard | Medium | css | — | `npx shadcn@latest add @react-bits/SpotlightCard-JS-CSS` | `/react-bits/spotlight-card` |

### Supported props (verified against installed JS-CSS source)

- **ChromaGrid** — `items [{image,title,subtitle,accent}], columns, minCardWidth, gap, radius, grayscale, dim, glow, borderGlow, reveal, aspectRatio, cardRadius, showInfo, frame, theme`
- **CircularGallery** — `items [{image,text}], bend, itemSize, itemAspect, gap, scrollSpeed, scrollEase, wave, fadeEdges, shadow, autoScroll, borderRadius, grayscale, showTitles, snap, openOnClick, dpr`
- **TiltedCard** — `imageSrc, altText, captionText, containerWidth, containerHeight, imageWidth, imageHeight, rotateAmplitude, scaleOnHover, glare, radius, shadow, showTooltip, floating, backContent, flipOnClick`
- **BounceCards** — `containerWidth, containerHeight, cardSize, images, spread, rotation, arc, pushDistance, hoverScale, bounciness, borderWidth, borderColor, radius, shadow, enableHover`

## Motion Playground sections that already compose these

- **Chroma Grid Portfolio** (`portfolio-chroma`, Interactive portfolio, Medium) — live preview `/sections/portfolio-chroma`, add to composition `/compose?section=portfolio-chroma`
- **Tilted Case Studies** (`portfolio-glass`, Interactive portfolio, Medium) — live preview `/sections/portfolio-glass`, add to composition `/compose?section=portfolio-glass`
- **Circular Gallery** (`gallery-circular`, Image gallery, Medium) — live preview `/sections/gallery-circular`, add to composition `/compose?section=gallery-circular`
- **Editorial Mosaic** (`gallery-mosaic`, Image gallery, Light) — live preview `/sections/gallery-mosaic`, add to composition `/compose?section=gallery-mosaic`

## Combinations that work

- portfolio-chroma: category chips + ChromaGrid
- portfolio-glass: three TiltedCard case studies
- gallery-mosaic: accessible CSS mosaic + lightbox when canvas is too heavy

## Prompt template

```text
Build a portfolio/library gallery with our installed React Bits. Use ChromaGrid for the filterable index or CircularGallery for a showreel, add an accessible fallback list, real alt text, result count announcements, reduced-motion behaviour and no overflow at 390px.
```

## Worked examples

### Filterable identity portfolio

Six projects across Identity, Web and Motion. Use ChromaGrid with spotlight reveal and chips that filter the grid. Announce "Showing 2 of 6 projects in Web".

### Photography showreel

Create a CircularGallery with six frames, bent layout, auto-scroll that stops under reduced motion, and a visible hint that arrows/drag browse the canvas.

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
