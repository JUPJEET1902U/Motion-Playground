---
name: navigation-menus
description: "Animated navs that remain predictable for keyboard, touch and screen readers. Use when: build an animated navbar; add a pill navigation; create a fullscreen staggered menu; make a gooey nav. Choose and implement PillNav, StaggeredMenu, BubbleMenu or GooeyNav for site headers and overlay menus. Use for landing pages, portfolios and mobile nav systems that need polished motion with accessible states."
---

# Navigation & Overlay Menus

> Animated navs that remain predictable for keyboard, touch and screen readers.

Choose and implement PillNav, StaggeredMenu, BubbleMenu or GooeyNav for site headers and overlay menus. Use for landing pages, portfolios and mobile nav systems that need polished motion with accessible states.

## When to use this skill

- build an animated navbar
- add a pill navigation
- create a fullscreen staggered menu
- make a gooey nav

**Skip when:** Tiny in-page anchor lists where a plain nav is clearer, or when existing site nav contract must stay untouched.

## Inputs

- Destination labels and hrefs
- Brand logo/wordmark
- Accent colour and theme (dark/light)
- Mobile behaviour and breakpoint

## Outputs

- Interactive nav using a genuine React Bits navigation component
- Current-page indicator, focus and Escape handling
- Mobile fallback with a touch-friendly drawer/overlay
- Reduced-motion behaviour

## Procedure

1. Map destinations to real routes first. In hash-routed apps use href="#/route" and intercept clicks; never leave href="#" in production.
2. Desktop bar: PillNav with items [{ label, href }], logo, theme, highlightColor, hoverEffect, indicator. Use StaggeredMenu for a compact top-right button that opens a full-height overlay.
3. Pass onItemClick correctly: PillNav calls onItemClick(item, index, event), so use (item, index, event) => event?.preventDefault?.() when handling navigation yourself.
4. StaggeredMenu needs a valid logoUrl image. For offline demos use a data URI. Set isFixed to false inside previews so the menu button stays within the section; close on click-away and Escape.
5. GooeyNav renders anchors when href is given; keep href real and let the router handle navigation. Do not use it for very long link lists.
6. Give the nav a clear active state, focus-visible rings, aria-label on nav/header, and a mobile toggle with aria-expanded. Lock background scroll only while the overlay is open; restore focus on close.
7. Reduced motion: skip intro animation, shorten transitions, and keep the menu operable.

## Verification checks

- [ ] Every link goes somewhere real and can be opened in a new tab
- [ ] Escape closes overlays; focus returns to the trigger
- [ ] aria-expanded/current states are correct
- [ ] No horizontal overflow at 320px and 390px

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| PillNav | Light | css | — | `npx shadcn@latest add @react-bits/PillNav-JS-CSS` | `/react-bits/pill-nav` |
| StaggeredMenu | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/StaggeredMenu-JS-CSS` | `/react-bits/staggered-menu` |
| BubbleMenu | Light | gsap | gsap | `npx shadcn@latest add @react-bits/BubbleMenu-JS-CSS` | `/react-bits/bubble-menu` |
| GooeyNav | Light | css | — | `npx shadcn@latest add @react-bits/GooeyNav-JS-CSS` | `/react-bits/gooey-nav` |

### Supported props (verified against installed JS-CSS source)

- **PillNav** — `logo, logoAlt, logoHref, items, defaultActiveIndex, activeHref, onItemClick, theme, layout, size, surface, itemStyle, hoverEffect, indicator, highlightColor, bounce, stretch, intro`
- **StaggeredMenu** — `position, colors, accentColor, menuButtonColor, openMenuButtonColor, items, socialItems, displaySocials, displayItemNumbering, closeOnClickAway, isFixed, logoUrl, changeMenuColorOnOpen`
- **BubbleMenu** — `logo, items, menuBg, menuContentColor, useFixedPosition, animationEase, animationDuration, staggerDelay`
- **GooeyNav** — `items, initialActiveIndex, activeIndex, onChange, theme, color, size, frame, animationTime, particleCount, spread, gooeyness, wobble, hoverEffect`

## Motion Playground sections that already compose these

- **Pill Navbar** (`nav-pill`, Animated navigation, Light) — live preview `/sections/nav-pill`, add to composition `/compose?section=nav-pill`
- **Staggered Overlay Menu** (`nav-staggered`, Animated navigation, Medium) — live preview `/sections/nav-staggered`, add to composition `/compose?section=nav-staggered`
- **Gooey Navbar** (`nav-gooey`, Animated navigation, Light) — live preview `/sections/nav-gooey`, add to composition `/compose?section=nav-gooey`
- **SaaS Launch Page** (`landing-saas`, Business landing page, Medium) — live preview `/sections/landing-saas`, add to composition `/compose?section=landing-saas`
- **Creative Studio Page** (`landing-studio`, Business landing page, Light) — live preview `/sections/landing-studio`, add to composition `/compose?section=landing-studio`

## Combinations that work

- nav-pill for SaaS marketing headers
- nav-staggered for portfolio and studio overlays
- nav-gooey for playful product sites with 4–6 links

## Prompt template

```text
Replace the navigation with an installed React Bits nav. Map every item to a real route, support the active route, close overlays on Escape and click-away, return focus to the trigger, hide desktop links below the breakpoint and disable intro animation under reduced motion.
```

## Worked examples

### Studio overlay menu

Use StaggeredMenu with four numbered items, two social links and an inline SVG data-URI logo. The menu button stays absolute inside the section preview, not fixed to the viewport.

### SaaS header

Use PillNav with logo, four links, lime highlight and a StarBorder CTA. Ensure the active link matches the current hash route and the mobile fallback exposes all destinations.

## Related full-page workflows

- **E-commerce Product Page** (`ecommerce`) — Launch a single product with a cinematic product stage, interactive detail cards and a friction-free purchase path.
- **Gaming Launch Page** (`gaming`) — Create a high-energy game or esports page with kinetic type, neon atmosphere and clickable reward moments.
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
