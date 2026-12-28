---
name: interactive-cards-buttons
description: "Micro-interactions that respond to pointer, keyboard and touch. Use when: make cards interactive; add hover spotlight to cards; build a magnetic button; create a 3D tilt card. Build responsive feature cards, 3D tilted media cards, spotlight grids and magnetic or sparkling actions with genuine React Bits. Use for pricing, features, portfolios, calls to action and any UI that should reward pointer attention."
---

# Interactive Cards & Buttons

> Micro-interactions that respond to pointer, keyboard and touch.

Build responsive feature cards, 3D tilted media cards, spotlight grids and magnetic or sparkling actions with genuine React Bits. Use for pricing, features, portfolios, calls to action and any UI that should reward pointer attention.

## When to use this skill

- make cards interactive
- add hover spotlight to cards
- build a magnetic button
- create a 3D tilt card

**Skip when:** Non-interactive static cards or when pointer-only effects would hide essential content on touch devices.

## Inputs

- Card content and actions
- Accent colour for spotlight/glare
- Number of cards and layout
- Touch and keyboard requirements

## Outputs

- Accessible card/button composition
- Pointer effects disabled or simplified for reduced motion
- Clear focus-visible states and real action links
- Prop reference and install commands

## Procedure

1. Every card still needs a real heading, body and action. Effects sit on a wrapper; they never replace the action.
2. Feature grids: SpotlightCard with spotlightColor in rgba, intensity 0.12–0.22, proximity 70–100. Pricing cards use the same with theme="dark".
3. Hero object: TiltedCard with imageSrc, altText, captionText, rotateAmplitude 10–14 and flipOnClick only when backContent is provided.
4. Actions: StarBorder as a button for secondary CTAs; Magnet padding 50–80 for one primary action; ClickSpark wraps a panel for a reward animation.
5. Make hover-only feedback also visible with :focus-visible. Ensure pointer-events do not block clicks and touch targets are at least 44px.
6. Turn off tilt, magnet and glow under reduced motion or disabled hardware; SpotlightCard and StarBorder remain legible without motion.

## Verification checks

- [ ] Cards are keyboard reachable and actions work without hover
- [ ] Flip cards expose content accessibly and have a click/tap path
- [ ] Touch targets meet 44px
- [ ] Magnetic and tilt effects are disabled under reduced motion

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| SpotlightCard | Medium | css | — | `npx shadcn@latest add @react-bits/SpotlightCard-JS-CSS` | `/react-bits/spotlight-card` |
| TiltedCard | Medium | css | — | `npx shadcn@latest add @react-bits/TiltedCard-JS-CSS` | `/react-bits/tilted-card` |
| BounceCards | Medium | css | — | `npx shadcn@latest add @react-bits/BounceCards-JS-CSS` | `/react-bits/bounce-cards` |
| ChromaGrid | Medium | css | — | `npx shadcn@latest add @react-bits/ChromaGrid-JS-CSS` | `/react-bits/chroma-grid` |
| GlareHover | Light | css | — | `npx shadcn@latest add @react-bits/GlareHover-JS-CSS` | `/react-bits/glare-hover` |
| Magnet | Light | css | — | `npx shadcn@latest add @react-bits/Magnet-JS-CSS` | `/react-bits/magnet` |
| StarBorder | Light | css | — | `npx shadcn@latest add @react-bits/StarBorder-JS-CSS` | `/react-bits/star-border` |
| ClickSpark | Light | css | — | `npx shadcn@latest add @react-bits/ClickSpark-JS-CSS` | `/react-bits/click-spark` |
| GlowCursor | Heavy | webgl | — | `npx shadcn@latest add @react-bits/GlowCursor-JS-CSS` | `/react-bits/glow-cursor` |

### Supported props (verified against installed JS-CSS source)

- **SpotlightCard** — `children, spotlightColor, intensity, spotlightSize, softness, borderGlow, proximity, shape, theme, ambient, flare`
- **TiltedCard** — `imageSrc, altText, captionText, containerWidth, containerHeight, imageWidth, imageHeight, rotateAmplitude, scaleOnHover, glare, radius, shadow, showTooltip, floating, backContent, flipOnClick`
- **StarBorder** — `as, children, color, trailColor, duration, thickness, radius, stars, glow, hover, sparkle`
- **Magnet** — `children, magnetStrength, padding, tilt, scale, axis, disabled`
- **ClickSpark** — `children, sparkColor, sparkSize, sparkRadius, sparkCount, sparkWidth, duration, shape, glow, ring, disabled`

## Motion Playground sections that already compose these

- **Spotlight Features** (`showcase-spotlight`, Product showcase, Medium) — live preview `/sections/showcase-spotlight`, add to composition `/compose?section=showcase-spotlight`
- **Tilted Product** (`showcase-tilted`, Product showcase, Medium) — live preview `/sections/showcase-tilted`, add to composition `/compose?section=showcase-tilted`
- **Spotlight Pricing** (`pricing-spotlight`, Pricing, Medium) — live preview `/sections/pricing-spotlight`, add to composition `/compose?section=pricing-spotlight`
- **StarBorder Pricing** (`pricing-starborder`, Pricing, Medium) — live preview `/sections/pricing-starborder`, add to composition `/compose?section=pricing-starborder`
- **Magnet Split CTA** (`cta-magnet`, CTA, Light) — live preview `/sections/cta-magnet`, add to composition `/compose?section=cta-magnet`
- **StarBorder Invitation** (`cta-starborder`, CTA, Heavy) — live preview `/sections/cta-starborder`, add to composition `/compose?section=cta-starborder`

## Combinations that work

- Pricing: SpotlightCard for rows + StarBorder for the featured action
- Product launch: TiltedCard media + StarBorder pre-order + AnimatedContent spec rows
- CTA: Magnet button + ClickSpark panel + StarBorder secondary

## Prompt template

```text
Refine these cards and buttons with our installed React Bits. Keep SpotlightCard subtle, wrap only one primary action in Magnet, make StarBorder the secondary action, and disable pointer motion under reduced motion. Do not break keyboard focus.
```

## Worked examples

### Pricing tier highlight

Make the middle plan stand out with SpotlightCard, a StarBorder action and a billing toggle. The toggle must update monthly/yearly prices and expose aria-pressed.

### Product card flip

Use TiltedCard for the product image. Front shows image and caption; back shows three specs. Flip on click, not hover, so touch users can reach the back.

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
