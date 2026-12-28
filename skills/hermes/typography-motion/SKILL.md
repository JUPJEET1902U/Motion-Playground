---
name: typography-motion
description: "Text motion should make hierarchy clearer, not harder to read. Use when: animate a headline; add a typewriter effect; rotate words in a heading; highlight counting numbers. Use SplitText, BlurText, ShinyText, TextType, RotatingText, CountUp and TrueFocus for headlines, eyebrows, stats and emphasis. Use when type is the main visual or when a section needs a distinctive typographic moment."
---

# Typography & Text Effects

> Text motion should make hierarchy clearer, not harder to read.

Use SplitText, BlurText, ShinyText, TextType, RotatingText, CountUp and TrueFocus for headlines, eyebrows, stats and emphasis. Use when type is the main visual or when a section needs a distinctive typographic moment.

## When to use this skill

- animate a headline
- add a typewriter effect
- rotate words in a heading
- highlight counting numbers

**Skip when:** Body paragraphs, legal copy or long text that visitors need to scan quickly; do not animate every heading on the page.

## Inputs

- Final copy and emphasis words
- Font pairing and colour tokens
- Entrance trigger (load, view, hover, click)
- Reading order and accessible name

## Outputs

- Animated type block with correct semantic element
- Accessible full-text fallback for screen readers
- Trigger and loop settings suitable for the section
- Reduced-motion behaviour

## Procedure

1. Choose one typographic effect per view. Headline reveal: SplitText with effect="rise", splitType="words", trigger="load" or "view", duration 0.8–1.0. For long headings split by words and keep lines short.
2. BlurText suits quieter intros (effect="blur", animateBy="words", trigger="view"). ShinyText is for short eyebrows or taglines only, not paragraphs.
3. RotatingText: texts array 3–5 short words, rotationInterval ~2200ms, pauseOnHover where supported, highlightColor for accent. Disable auto rotation under reduced motion and when offscreen.
4. TextType for terminal/hero lines. Keep typingSpeed 40–70ms and pauseDuration ~1500ms; provide the full text for assistive tech.
5. CountUp: numeric values with prefix/suffix, duration 1.5–2s, trigger load/view. Use the real final number in the accessible text.
6. TrueFocus for a short 4–7 word sentence. Avoid on mobile if focus animation causes layout shift; keep font sizes fluid.
7. Check reduced motion: show the final text immediately. Check semantic element: heading stays a heading, SplitText renders a paragraph by default, so set the right tag/className where needed.

## Verification checks

- [ ] Animated text has the correct semantic tag or accessible name
- [ ] No invisible text if animation fails
- [ ] Only one rotating/typing loop per viewport
- [ ] Reduced motion shows complete copy immediately

## Genuine React Bits components

Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.

| Component | Tier | Engine | Runtime deps | Official install command | Preview |
| --- | --- | --- | --- | --- | --- |
| SplitText | Medium | gsap | gsap, @gsap/react | `npx shadcn@latest add @react-bits/SplitText-JS-CSS` | `/react-bits/split-text` |
| BlurText | Light | motion | motion | `npx shadcn@latest add @react-bits/BlurText-JS-CSS` | `/react-bits/blur-text` |
| ShinyText | Light | css | — | `npx shadcn@latest add @react-bits/ShinyText-JS-CSS` | `/react-bits/shiny-text` |
| TextType | Light | gsap | gsap | `npx shadcn@latest add @react-bits/TextType-JS-CSS` | `/react-bits/text-type` |
| RotatingText | Medium | motion | motion | `npx shadcn@latest add @react-bits/RotatingText-JS-CSS` | `/react-bits/rotating-text` |
| CountUp | Light | motion | motion | `npx shadcn@latest add @react-bits/CountUp-JS-CSS` | `/react-bits/count-up` |
| TrueFocus | Light | motion | motion | `npx shadcn@latest add @react-bits/TrueFocus-JS-CSS` | `/react-bits/true-focus` |
| ScrollReveal | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/ScrollReveal-JS-CSS` | `/react-bits/scroll-reveal` |
| ScrollFloat | Medium | gsap | gsap | `npx shadcn@latest add @react-bits/ScrollFloat-JS-CSS` | `/react-bits/scroll-float` |

### Supported props (verified against installed JS-CSS source)

- **SplitText** — `text, effect (rise|fade|blur|flip|pop|skew|wave), splitType (chars|words|lines), trigger (view|hover|click|load), hoverEffect, delay, duration, loop`
- **BlurText** — `text, effect, animateBy, trigger, delay, stepDuration, blur, loop`
- **ShinyText** — `text, color, shineColor, speed, shineWidth, glow, angle, trigger`
- **TextType** — `text, typingSpeed, deletingSpeed, pauseDuration, initialDelay, loop, showCursor, cursorStyle`
- **RotatingText** — `texts, effect, direction, rotationInterval, staggerDuration, highlight, highlightColor, auto, loop, paused`
- **CountUp** — `to, from, direction, duration, delay, prefix, suffix, separator, decimals, replayOnHover, trigger`
- **TrueFocus** — `sentence, focusStyle, order, blurAmount, focusScale, borderColor, animationDuration, pauseBetweenAnimations`

## Motion Playground sections that already compose these

- **Aurora Cinematic** (`hero-aurora`, Cinematic hero, Heavy) — live preview `/sections/hero-aurora`, add to composition `/compose?section=hero-aurora`
- **Silk Monolith** (`hero-silk`, Cinematic hero, Heavy) — live preview `/sections/hero-silk`, add to composition `/compose?section=hero-silk`
- **Editorial Split** (`hero-editorial`, Cinematic hero, Medium) — live preview `/sections/hero-editorial`, add to composition `/compose?section=hero-editorial`
- **Featured Story** (`testimonials-feature`, Testimonials, Light) — live preview `/sections/testimonials-feature`, add to composition `/compose?section=testimonials-feature`
- **Creative Studio Page** (`landing-studio`, Business landing page, Light) — live preview `/sections/landing-studio`, add to composition `/compose?section=landing-studio`

## Combinations that work

- hero-aurora: ShinyText eyebrow + SplitText headline + CountUp stats
- hero-editorial: ShinyText + RotatingText word line
- testimonials-feature: CountUp metric + LogoLoop brands

## Prompt template

```text
Improve the typography motion in this section with installed React Bits. Pick one headline effect and one supporting effect at most, keep semantics and screen-reader text intact, and show static final text for prefers-reduced-motion.
```

## Worked examples

### Hero headline choreography

ShinyText eyebrow at 3.4s, SplitText words rising on load, and three CountUp stats. Under reduced motion, render all text and numbers immediately.

### Rotating service line

Use RotatingText for four services after "We make" with coral highlight on ivory. Pause rotation when reduced motion is set and keep the lead-in as plain text.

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
