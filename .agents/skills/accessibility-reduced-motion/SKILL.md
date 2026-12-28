---
name: accessibility-reduced-motion
description: "Motion is optional; content, focus and controls never are. Use when: check accessibility; add reduced motion support; keyboard focus is broken; ARIA states for animated controls. Audit and fix keyboard access, focus order, semantics, labels, ARIA states, contrast, touch targets, overflow and prefers-reduced-motion behaviour for pages built with React Bits. Use before release or when an accessibility check fails."
---

# Accessibility & Reduced Motion

> Motion is optional; content, focus and controls never are.

Audit and fix keyboard access, focus order, semantics, labels, ARIA states, contrast, touch targets, overflow and prefers-reduced-motion behaviour for pages built with React Bits. Use before release or when an accessibility check fails.

## When to use this skill

- check accessibility
- add reduced motion support
- keyboard focus is broken
- ARIA states for animated controls

**Skip when:** Purely visual experiments that are not shipped to users, though reduced motion still applies.

## Inputs

- Routes and interactive components to audit
- Target widths (320–1920) and browsers
- Existing automated findings or manual observations
- Motion preferences to test

## Outputs

- Prioritised accessibility findings with evidence
- Code fixes for real issues
- Reduced-motion matrix per effect
- Verified vs skipped checks stated clearly

## Procedure

1. Test with keyboard only: Tab through every interactive element, confirm visible focus-visible rings, logical order, no traps, Enter/Space activation, Escape closes overlays and returns focus.
2. Check semantics: one h1 per page, heading order, landmarks, button vs link usage, alt text for images, aria-label on icon-only controls, aria-pressed on toggles, aria-selected on tabs, role="status"/"alert" for live results.
3. Verify contrast in brightest frames of animated backgrounds. Add or strengthen scrims. Do not rely on colour alone for active/selected states.
4. Honour prefers-reduced-motion: pause shaders/canvas loops, stop marquees and auto-scrolling galleries, disable Magnet/tilt/parallax, skip intro animations, show final text and counters immediately. Do not remove content or disable controls.
5. Check responsive widths 320, 375, 390, 768, 1024, 1280, 1440, 1920: no horizontal overflow, sticky/fixed elements do not obscure content, previews resize, fullscreen works or fails gracefully, modals remain usable on small screens.
6. Check touch: targets at least 44px, hover-only content also reachable by focus/tap, pointer effects do not block scrolling.
7. Record what passed, what was fixed, and what was skipped — never mark an untested case as passed.

## Verification checks

- [ ] Keyboard-only path works for all controls
- [ ] Visible focus indicators on every interactive element
- [ ] Reduced motion stops/limits every non-essential animation
- [ ] No overflow at 320px and 1920px

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| Magnet | Light | css | — | `npx shadcn@latest add @react-bits/Magnet-JS-CSS` | `/react-bits/magnet` |
| TiltedCard | Medium | css | — | `npx shadcn@latest add @react-bits/TiltedCard-JS-CSS` | `/react-bits/tilted-card` |
| RotatingText | Medium | motion | motion | `npx shadcn@latest add @react-bits/RotatingText-JS-CSS` | `/react-bits/rotating-text` |
| SplitText | Medium | gsap | gsap, @gsap/react | `npx shadcn@latest add @react-bits/SplitText-JS-CSS` | `/react-bits/split-text` |
| Particles | Heavy | webgl | — | `npx shadcn@latest add @react-bits/Particles-JS-CSS` | `/react-bits/particles` |
| CircularGallery | Medium | css | — | `npx shadcn@latest add @react-bits/CircularGallery-JS-CSS` | `/react-bits/circular-gallery` |
| StaggeredMenu | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/StaggeredMenu-JS-CSS` | `/react-bits/staggered-menu` |
| PillNav | Light | css | — | `npx shadcn@latest add @react-bits/PillNav-JS-CSS` | `/react-bits/pill-nav` |
| GlowCursor | Heavy | webgl | — | `npx shadcn@latest add @react-bits/GlowCursor-JS-CSS` | `/react-bits/glow-cursor` |
| ClickSpark | Light | css | — | `npx shadcn@latest add @react-bits/ClickSpark-JS-CSS` | `/react-bits/click-spark` |

### Supported props (verified against installed JS-CSS source)

- **Magnet** — `disabled (set true under reduced motion)`
- **RotatingText** — `paused, auto, loop`
- **Aurora** — `paused`
- **Silk** — `paused`
- **DotGrid** — `paused`
- **Particles** — `paused`
- **CircularGallery** — `autoScroll, scrollSpeed (0 under reduced motion)`
- **GlowCursor** — `enabled`

## Motion Playground sections that already compose these

- **Aurora Cinematic** (`hero-aurora`, Cinematic hero, Heavy) — live preview `/sections/hero-aurora`, add to composition `/compose?section=hero-aurora`
- **Staggered Overlay Menu** (`nav-staggered`, Animated navigation, Medium) — live preview `/sections/nav-staggered`, add to composition `/compose?section=nav-staggered`
- **Editorial Mosaic** (`gallery-mosaic`, Image gallery, Light) — live preview `/sections/gallery-mosaic`, add to composition `/compose?section=gallery-mosaic`
- **Spotlight Pricing** (`pricing-spotlight`, Pricing, Medium) — live preview `/sections/pricing-spotlight`, add to composition `/compose?section=pricing-spotlight`
- **Newsletter Band** (`cta-newsletter`, CTA, Medium) — live preview `/sections/cta-newsletter`, add to composition `/compose?section=cta-newsletter`

## Combinations that work

- Reduced motion: pass paused to shaders, disabled to Magnet, pause RotatingText, set gallery autoScroll 0, add is-reduced CSS class
- Menus: Escape + focus return + aria-expanded
- Forms: visible labels (or sr-only), aria-invalid, role="alert" errors, role="status" success

## Prompt template

```text
Audit this page for keyboard access, semantics, ARIA state, contrast, reduced motion, touch and overflow from 320px to 1920px. Fix genuine issues, keep a reduced-motion fallback for every effect, and report passes, fixes, skips and failures separately.
```

## Worked examples

### Reduced-motion pass

Add prefers-reduced-motion support to the hero and gallery: pause Aurora, disable Magnet, stop RotatingText, set CircularGallery autoScroll to 0, and keep all buttons working.

### Menu keyboard audit

Open the StaggeredMenu with keyboard, check that focus is visible inside the panel, Escape closes it and returns focus to the trigger, and clicking outside also closes it.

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
