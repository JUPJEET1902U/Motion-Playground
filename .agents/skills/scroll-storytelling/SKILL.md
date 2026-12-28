---
name: scroll-storytelling
description: "Reveal a narrative as the visitor scrolls — without scroll-jacking. Use when: animate content on scroll; build a scrollytelling section; reveal words while scrolling; add animated counters when visible. Plan and build scroll-driven reveals, floating typography, animated counters and logo loops with GSAP ScrollTrigger. Use for case studies, product narratives and landing page sections that should unfold in sequence."
---

# Scroll Storytelling

> Reveal a narrative as the visitor scrolls — without scroll-jacking.

Plan and build scroll-driven reveals, floating typography, animated counters and logo loops with GSAP ScrollTrigger. Use for case studies, product narratives and landing page sections that should unfold in sequence.

## When to use this skill

- animate content on scroll
- build a scrollytelling section
- reveal words while scrolling
- add animated counters when visible

**Skip when:** Simple fade-in on a single element where CSS or AnimatedContent trigger="scroll" is enough, or when the page must keep native scroll untouched.

## Inputs

- Narrative beats in order
- Container or scroll root
- Copy for reveal/floating text
- Reduced-motion expectations

## Outputs

- Scroll-linked section using ScrollReveal/ScrollFloat or AnimatedContent
- GSAP cleanup and ScrollTrigger refresh points
- Static fallback under reduced motion
- Performance notes

## Procedure

1. Write the beats first: what should the visitor understand after each viewport? Never use scroll effects to hide essential copy forever.
2. Reveal paragraphs with ScrollReveal or ScrollFloat for short display lines; use AnimatedContent trigger="scroll" for whole blocks and cards.
3. ScrollReveal and ScrollFloat require a scroll container ref in this codebase. Pass the scrolling element or let them use the window; do not nest a second Lenis instance.
4. Use CountUp with trigger="load" inside sections that mount when visible, or trigger on view, and keep the final value in the DOM for assistive tech.
5. Keep stutters out: no more than one ScrollTrigger-heavy text block and two content reveals per viewport; avoid pinning more than one section at a time.
6. In the cleanup path, kill ScrollTriggers and GSAP tweens created by the component. Refresh ScrollTrigger after route changes and font loading.
7. Under reduced motion render the final text and numbers immediately with no transforms.

## Verification checks

- [ ] Copy is readable without scrolling animations
- [ ] No scroll-jacking and no blocked wheel/touch
- [ ] ScrollTrigger instances refresh on route/resize and clean up on unmount
- [ ] Reduced motion shows the final state

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| ScrollReveal | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/ScrollReveal-JS-CSS` | `/react-bits/scroll-reveal` |
| ScrollFloat | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/ScrollFloat-JS-CSS` | `/react-bits/scroll-float` |
| AnimatedContent | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/AnimatedContent-JS-CSS` | `/react-bits/animated-content` |
| CountUp | Light | motion | motion | `npx shadcn@latest add @react-bits/CountUp-JS-CSS` | `/react-bits/count-up` |
| LogoLoop | Light | css | — | `npx shadcn@latest add @react-bits/LogoLoop-JS-CSS` | `/react-bits/logo-loop` |
| GridMotion | Medium | css | — | `npx shadcn@latest add @react-bits/GridMotion-JS-CSS` | `/react-bits/grid-motion` |
| LightRays | Heavy | webgl | — | `npx shadcn@latest add @react-bits/LightRays-JS-CSS` | `/react-bits/light-rays` |

### Supported props (verified against installed JS-CSS source)

- **ScrollReveal** — `children, scrollContainerRef, effect, baseOpacity, blurStrength, stagger, duration, splitBy, enableBlur`
- **ScrollFloat** — `children, scrollContainerRef, effect, direction, splitBy, distance, stagger, animationDuration, fromColor`
- **AnimatedContent** — `children, direction, distance, duration, delay, scale, blur, wipe, rotate, trigger ("scroll" | "mount")`
- **CountUp** — `to, from, direction, duration, delay, prefix, suffix, separator, decimals, replayOnHover, trigger`
- **LogoLoop** — `logos, speed, direction, layout, logoHeight, gap, fadeOut, pauseOnHover, scaleOnHover, ariaLabel`

## Motion Playground sections that already compose these

- **Creative Studio Page** (`landing-studio`, Business landing page, Light) — live preview `/sections/landing-studio`, add to composition `/compose?section=landing-studio`
- **Spotlight Features** (`showcase-spotlight`, Product showcase, Medium) — live preview `/sections/showcase-spotlight`, add to composition `/compose?section=showcase-spotlight`
- **Featured Story** (`testimonials-feature`, Testimonials, Light) — live preview `/sections/testimonials-feature`, add to composition `/compose?section=testimonials-feature`
- **SaaS Launch Page** (`landing-saas`, Business landing page, Medium) — live preview `/sections/landing-saas`, add to composition `/compose?section=landing-saas`

## Combinations that work

- Studio narrative: landing-studio with CountUp facts and ScrollReveal paragraphs
- Metric spotlight: testimonials-feature with CountUp + LogoLoop brands
- Scroll reveals + static stills: never pair two split-text scrubbers in one viewport

## Prompt template

```text
Add scroll storytelling to this section using only installed React Bits: one ScrollFloat/ScrollReveal block and one CountUp metric group. Do not hijack scrolling, clean up ScrollTriggers, and show static final states for prefers-reduced-motion.
```

## Worked examples

### Case study open

Reveal the opening paragraph word by word as it scrolls into view, then float the three outcome metrics with CountUp when they enter. Keep native scrolling and test on mobile.

### Studio landing

Compose a studio landing page using landing-studio as the base, add a ScrollReveal paragraph between services and selected work, and make sure CountUp facts are immediate for reduced motion.

## Related full-page workflows

- **E-commerce Product Page** (`ecommerce`) — Launch a single product with a cinematic product stage, interactive detail cards and a friction-free purchase path.
- **Business Landing Page** (`business-landing`) — Turn a service business brief into a credible, lead-generating page with a clear offer and proof.
- **Creative Portfolio** (`creative-portfolio`) — Showcase selected work with a bold editorial hero, filterable project grid and a distinctive closing CTA.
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
