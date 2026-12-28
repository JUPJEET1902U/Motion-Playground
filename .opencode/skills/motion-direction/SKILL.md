---
name: motion-direction
description: "Decide where motion earns its place before touching a component. Use when: plan a motion-led page; audit an existing page; motion feels noisy; decide where animation belongs. Audit an existing page or plan a new one: define one job per motion region, pick a visual direction from the real content, and record which effects are essential versus decorative. Use before choosing React Bits components or when a page feels busy."
---

# Motion Direction & Audit

> Decide where motion earns its place before touching a component.

Audit an existing page or plan a new one: define one job per motion region, pick a visual direction from the real content, and record which effects are essential versus decorative. Use before choosing React Bits components or when a page feels busy.

## When to use this skill

- plan a motion-led page
- audit an existing page
- motion feels noisy
- decide where animation belongs

**Skip when:** Pure backend tasks, bug fixes with no visual change, or when the user has already supplied an approved motion spec.

## Inputs

- Product or brand brief
- Primary action and target audience
- Existing routes/screens to audit
- Brand tokens or palette

## Outputs

- Motion direction brief: hierarchy, palette, type pairing and motion jobs
- Per-section motion budget (0–2 focal effects)
- Component shortlist with reasons
- Reduced-motion and performance notes

## Procedure

1. Open the real screens and read the brand tokens and primary action. Do not start from component names.
2. Write the still frame first: headline, supporting copy, media and one primary action must read clearly with all motion off.
3. For each region assign one motion job: orient, reveal hierarchy, show state, reward interaction, or transition context. Cut any effect without a job.
4. Choose the visual temperature from the subject (cinematic dark shaders, editorial ivory type, playful cards) and commit to one focal effect per viewport.
5. Shortlist 2–4 React Bits components per region using the component-selection skill; prefer Light/Medium tiers unless the effect is the product.
6. Define the fallback for each effect: static frame, reduced-motion variant, and a rule for pausing offscreen.
7. Hand off a short brief with section order, tokens, effects and acceptance checks.

## Verification checks

- [ ] Primary action is obvious in the still frame
- [ ] At most two simultaneous focal animations above the fold
- [ ] Reduced-motion behaviour is specified per effect
- [ ] Every chosen component has a job written next to it

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| SplitText | Medium | gsap | gsap, @gsap/react | `npx shadcn@latest add @react-bits/SplitText-JS-CSS` | `/react-bits/split-text` |
| BlurText | Light | motion | motion | `npx shadcn@latest add @react-bits/BlurText-JS-CSS` | `/react-bits/blur-text` |
| ShinyText | Light | css | — | `npx shadcn@latest add @react-bits/ShinyText-JS-CSS` | `/react-bits/shiny-text` |
| AnimatedContent | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/AnimatedContent-JS-CSS` | `/react-bits/animated-content` |
| ScrollReveal | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/ScrollReveal-JS-CSS` | `/react-bits/scroll-reveal` |
| CountUp | Light | motion | motion | `npx shadcn@latest add @react-bits/CountUp-JS-CSS` | `/react-bits/count-up` |
| SpotlightCard | Medium | css | — | `npx shadcn@latest add @react-bits/SpotlightCard-JS-CSS` | `/react-bits/spotlight-card` |
| Aurora | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Aurora-JS-CSS` | `/react-bits/aurora` |

### Supported props (verified against installed JS-CSS source)

- **SplitText** — `effect, splitType, trigger, delay, duration, loop`
- **AnimatedContent** — `direction, distance, duration, delay, trigger`
- **ShinyText** — `text, color, shineColor, speed, shineWidth`
- **SpotlightCard** — `spotlightColor, intensity, proximity, borderGlow, theme`

## Motion Playground sections that already compose these

- **Editorial Split** (`hero-editorial`, Cinematic hero, Medium) — live preview `/sections/hero-editorial`, add to composition `/compose?section=hero-editorial`
- **Spotlight Features** (`showcase-spotlight`, Product showcase, Medium) — live preview `/sections/showcase-spotlight`, add to composition `/compose?section=showcase-spotlight`
- **Chroma Grid Portfolio** (`portfolio-chroma`, Interactive portfolio, Medium) — live preview `/sections/portfolio-chroma`, add to composition `/compose?section=portfolio-chroma`
- **StarBorder Invitation** (`cta-starborder`, CTA, Heavy) — live preview `/sections/cta-starborder`, add to composition `/compose?section=cta-starborder`

## Combinations that work

- Editorial ivory hero: hero-editorial plus RotatingText
- Calm SaaS launch: AnimatedContent reveals with CountUp metrics only
- Portfolio index: ChromaGrid spotlight with a static headline

## Prompt template

```text
Read our landing page and brand tokens. Write a motion direction brief: one job per region, zero more than two focal animations above the fold, a reduced-motion fallback for each, and a shortlist of installed React Bits components with the reason each one is there.
```

## Worked examples

### Audit a busy homepage

Find every moving element on the page, mark each one essential or decorative, remove or pause decorative loops that compete with the primary CTA, and return a table of region → job → component → fallback.

### Plan an editorial portfolio

Use an ivory canvas, serif display type and coral accent. Plan three regions: type-led hero, filterable work grid, and a quiet contact CTA. Give each one motion job and a component shortlist.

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
