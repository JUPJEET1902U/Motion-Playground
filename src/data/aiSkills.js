/**
 * The 12 Motion Playground AI skills. This module is the single source of truth
 * for the skill pages, the generated agent skill files (.opencode/skills,
 * .agents/skills, skills/hermes) and AI_SKILLS_REGISTRY.json.
 *
 * Component names referenced here are the genuine React Bits components listed
 * in src/reactbits/catalog.js. Props shown in `supportedProps` are the props
 * those installed JS-CSS components actually accept.
 */

export const SKILL_CATEGORIES = [
  { id: 'strategy', label: 'Strategy & selection' },
  { id: 'build', label: 'Composition & build' },
  { id: 'motion', label: 'Motion & typography' },
  { id: 'quality', label: 'Performance, a11y & release' }
]

export const AGENTS = [
  {
    id: 'opencode',
    name: 'OpenCode',
    status: 'Native',
    format: 'Agent Skills (SKILL.md with YAML name + description, progressive disclosure)',
    projectPath: '.opencode/skills/<skill-id>/SKILL.md',
    userPath: '~/.config/opencode/skills/<skill-id>/SKILL.md',
    install:
      'Project skills are already committed under .opencode/skills/. To reuse globally, copy each skill folder to ~/.config/opencode/skills/ (do not overwrite existing config).',
    docs: 'https://opencode.ai/docs/skills/'
  },
  {
    id: 'codex',
    name: 'Codex',
    status: 'Native',
    format: 'Open Agent Skills standard (SKILL.md with YAML name + description)',
    projectPath: '.agents/skills/<skill-id>/SKILL.md',
    userPath: '~/.agents/skills/<skill-id>/SKILL.md',
    install:
      'Codex scans .agents/skills from the repository root automatically. For personal use, copy a skill folder into ~/.agents/skills/ (the CLI detects changes; restart if needed).',
    docs: 'https://developers.openai.com/codex/skills/'
  },
  {
    id: 'hermes',
    name: 'Hermes',
    status: 'Compatible',
    format: 'Agent Skills standard (SKILL.md, progressive disclosure); location verified from Hermes docs',
    projectPath: 'skills/hermes/<skill-id>/SKILL.md',
    userPath: '~/.hermes/skills/<skill-id>/SKILL.md',
    install:
      'Hermes loads personal skills from ~/.hermes/skills/. This repository ships ready-to-copy folders under skills/hermes/; copy them into ~/.hermes/skills/ when you want them available in Hermes.',
    docs: 'https://agentskills.io/specification'
  }
]

export const SKILLS = [
  {
    id: 'motion-direction',
    name: 'Motion Direction & Audit',
    category: 'strategy',
    tagline: 'Decide where motion earns its place before touching a component.',
    description:
      'Audit an existing page or plan a new one: define one job per motion region, pick a visual direction from the real content, and record which effects are essential versus decorative. Use before choosing React Bits components or when a page feels busy.',
    triggers: ['plan a motion-led page', 'audit an existing page', 'motion feels noisy', 'decide where animation belongs'],
    skip: 'Pure backend tasks, bug fixes with no visual change, or when the user has already supplied an approved motion spec.',
    inputs: ['Product or brand brief', 'Primary action and target audience', 'Existing routes/screens to audit', 'Brand tokens or palette'],
    outputs: ['Motion direction brief: hierarchy, palette, type pairing and motion jobs', 'Per-section motion budget (0–2 focal effects)', 'Component shortlist with reasons', 'Reduced-motion and performance notes'],
    steps: [
      'Open the real screens and read the brand tokens and primary action. Do not start from component names.',
      'Write the still frame first: headline, supporting copy, media and one primary action must read clearly with all motion off.',
      'For each region assign one motion job: orient, reveal hierarchy, show state, reward interaction, or transition context. Cut any effect without a job.',
      'Choose the visual temperature from the subject (cinematic dark shaders, editorial ivory type, playful cards) and commit to one focal effect per viewport.',
      'Shortlist 2–4 React Bits components per region using the component-selection skill; prefer Light/Medium tiers unless the effect is the product.',
      'Define the fallback for each effect: static frame, reduced-motion variant, and a rule for pausing offscreen.',
      'Hand off a short brief with section order, tokens, effects and acceptance checks.'
    ],
    checks: ['Primary action is obvious in the still frame', 'At most two simultaneous focal animations above the fold', 'Reduced-motion behaviour is specified per effect', 'Every chosen component has a job written next to it'],
    reactBits: ['SplitText', 'BlurText', 'ShinyText', 'AnimatedContent', 'ScrollReveal', 'CountUp', 'SpotlightCard', 'Aurora'],
    sections: ['hero-editorial', 'showcase-spotlight', 'portfolio-chroma', 'cta-starborder'],
    supportedProps: {
      SplitText: 'effect, splitType, trigger, delay, duration, loop',
      AnimatedContent: 'direction, distance, duration, delay, trigger',
      ShinyText: 'text, color, shineColor, speed, shineWidth',
      SpotlightCard: 'spotlightColor, intensity, proximity, borderGlow, theme'
    },
    combinations: ['Editorial ivory hero: hero-editorial plus RotatingText', 'Calm SaaS launch: AnimatedContent reveals with CountUp metrics only', 'Portfolio index: ChromaGrid spotlight with a static headline'],
    prompt: 'Read our landing page and brand tokens. Write a motion direction brief: one job per region, zero more than two focal animations above the fold, a reduced-motion fallback for each, and a shortlist of installed React Bits components with the reason each one is there.',
    examples: [
      { title: 'Audit a busy homepage', text: 'Find every moving element on the page, mark each one essential or decorative, remove or pause decorative loops that compete with the primary CTA, and return a table of region → job → component → fallback.' },
      { title: 'Plan an editorial portfolio', text: 'Use an ivory canvas, serif display type and coral accent. Plan three regions: type-led hero, filterable work grid, and a quiet contact CTA. Give each one motion job and a component shortlist.' }
    ]
  },
  {
    id: 'component-selection',
    name: 'React Bits Component Selection',
    category: 'strategy',
    tagline: 'Pick genuine React Bits components by purpose, budget and licence.',
    description:
      'Choose the right installed React Bits component for a need, verify its real props and dependencies, compare close alternatives and respect the MIT + Commons Clause licence. Use whenever a task asks for an animated background, text effect, card, navigation or gallery.',
    triggers: ['which component should I use', 'compare animation options', 'find a React Bits component', 'is this component free to ship'],
    skip: 'The component is already chosen and the task is only styling or bug-fixing it.',
    inputs: ['Visitor goal for the region', 'Target devices and performance budget', 'Existing components and design tokens', 'Licence constraints'],
    outputs: ['Chosen component(s) with official registry name and install command', 'Why alternatives were rejected', 'Real prop list and dependencies', 'Known restrictions or licence notes'],
    steps: [
      'Search COMPONENT_REGISTRY.json first, then the live catalogue and the upstream registry (https://reactbits.dev/r/registry.json). Never invent a component or prop.',
      'Check the installed copy under src/reactbits/ or fetch the upstream JS-CSS registry item to confirm exports, props, units, defaults and dependencies.',
      'Compare close alternatives on job fit, cost (Light/Medium/Heavy tier), bundle dependencies (GSAP, Motion or none) and interaction model.',
      'Prefer the lightest component that does the job. Keep a native element or CSS where an effect adds nothing.',
      'Record the licence: React Bits is MIT + Commons Clause v1.0. Use in an app is allowed with notice; selling or redistributing components is not.',
      'Install only the chosen components with npx shadcn@latest add @react-bits/<Name>-JS-CSS after confirming the registry mapping.'
    ],
    checks: ['Component exists in the installed catalogue or official registry', 'Every prop shown exists in the installed source', 'Dependencies are installed and listed', 'Licence notice travels with the export'],
    reactBits: ['SplitText', 'BlurText', 'ShinyText', 'AnimatedContent', 'Aurora', 'Silk', 'LightRays', 'DotGrid', 'SpotlightCard', 'TiltedCard', 'ChromaGrid', 'CircularGallery', 'PillNav', 'StaggeredMenu', 'GooeyNav', 'StarBorder', 'Magnet', 'CountUp', 'LogoLoop'],
    sections: ['hero-aurora', 'showcase-tilted', 'nav-pill', 'gallery-circular'],
    supportedProps: {
      Aurora: 'colorStops, amplitude, speed, blend, glow, layers, mouseInteraction, paused, dpr',
      Silk: 'speed, scale, color, sheenColor, noiseIntensity, sheen, depth, glow, paused',
      TiltedCard: 'imageSrc, altText, captionText, rotateAmplitude, scaleOnHover, glare, radius, shadow, flipOnClick',
      ChromaGrid: 'items, columns, minCardWidth, gap, glow, borderGlow, reveal, aspectRatio, cardRadius, showInfo'
    },
    combinations: ['Background + type: Aurora with SplitText, never two shaders in one viewport', 'Cards: SpotlightCard for features, TiltedCard for one hero object, ChromaGrid for browsing', 'Navigation: PillNav for desktop bars, StaggeredMenu for overlay menus'],
    prompt: 'Given the goal for this region, search COMPONENT_REGISTRY.json, compare at least two genuine React Bits components on job fit, tier, dependencies and interaction, then recommend one with its exact install command, real prop list and licence note.',
    examples: [
      { title: 'Hero backdrop choice', text: 'We need a dark hero backdrop with a headline and one CTA on integrated graphics. Compare Aurora, Silk, LightRays and DotGrid and recommend one. Explain DPR caps and reduced-motion handling.' },
      { title: 'Gallery for six projects', text: 'We have six portfolio pieces and want visitors to browse them without a heavy 3D engine. Compare CircularGallery and ChromaGrid and pick one for a case-study index.' }
    ]
  },
  {
    id: 'hero-builder',
    name: 'Cinematic Hero Builder',
    category: 'build',
    tagline: 'Build a first viewport that survives with every effect switched off.',
    description:
      'Compose a cinematic hero using genuine React Bits backgrounds, headline motion and magnetic actions, with a clear still frame, a single focal effect, responsive type and reduced-motion fallbacks. Use for landing pages, launches and portfolio homepages.',
    triggers: ['build a hero section', 'make the first viewport cinematic', 'add an animated hero background', 'design a landing page header'],
    skip: 'The task is an interior section, pricing table or footer. Use the matching section skill/workflow instead.',
    inputs: ['Headline, subhead and primary CTA labels', 'Brand palette and fonts', 'Hero artwork or shader preference', 'Target viewport widths'],
    outputs: ['Hero section using installed React Bits', 'Responsive headline sizing and safe text contrast', 'Paused/reduced-motion variant', 'Install commands and export notes'],
    steps: [
      'Start from hero-aurora, hero-silk or hero-editorial in the Sections library, or compose the same parts directly.',
      'Place the background in an absolutely positioned layer inside the hero section, never fixed to the viewport, with a contrasting scrim behind text.',
      'Use one headline reveal (SplitText effect="rise" or BlurText) plus at most one supporting effect (ShinyText eyebrow, RotatingText line).',
      'Primary action: a real button or link. Optional Magnet wrapper with padding around 60–80 and disabled when reduced motion is on. Secondary action can use StarBorder.',
      'Check contrast in the brightest frame; adjust scrim opacity rather than removing the scrim.',
      'Verify container widths 390, 768, 1440: headline wraps without overflow, actions stack, minimum 44px touch targets.',
      'Confirm reduced motion disables shaders, magnet and rotating text; confirm offscreen pause for WebGL layers.'
    ],
    checks: ['Still frame has readable headline, subhead and primary CTA', 'One focal effect only', 'No horizontal overflow at 390px and 320px', 'Shader DPR capped (≤1.5) and paused when reduced motion is requested'],
    reactBits: ['Aurora', 'Silk', 'LightRays', 'SplitText', 'ShinyText', 'RotatingText', 'Magnet', 'StarBorder', 'TiltedCard', 'AnimatedContent'],
    sections: ['hero-aurora', 'hero-silk', 'hero-editorial'],
    supportedProps: {
      Aurora: 'colorStops, amplitude, speed, blend, glow, layers, mouseInteraction, paused, dpr',
      Silk: 'speed, scale, color, sheenColor, noiseIntensity, sheen, depth, glow, paused',
      SplitText: 'text, effect, splitType, trigger ("view" | "hover" | "click" | "load"), delay, duration, loop',
      Magnet: 'magnetStrength, padding, tilt, scale, axis, disabled',
      StarBorder: 'as, color, trailColor, duration, thickness, radius, hover, sparkle'
    },
    combinations: ['hero-aurora: Aurora + SplitText + ShinyText + Magnet + StarBorder', 'hero-silk: Silk + oversized serif title + AnimatedContent', 'hero-editorial: RotatingText + ShinyText + TiltedCard on ivory'],
    prompt: 'Build a cinematic hero section for this product using our installed React Bits. Keep one focal effect, cap shader DPR, keep text readable in the brightest frame, make both actions accessible, and disable motion under prefers-reduced-motion.',
    examples: [
      { title: 'Dark launch hero', text: 'Use Aurora with lime and cyan stops behind a two-line SplitText headline. Primary CTA is a Magnet-wrapped button; secondary is StarBorder. Add a 3-stat row and cap the hero at one viewport.' },
      { title: 'Ivory editorial hero', text: 'Use ivory background, serif title, coral accent. Left column has RotatingText under the body; right column shows one TiltedCard artwork that flips on click. Ensure the card image has alt text.' }
    ]
  },
  {
    id: 'scroll-storytelling',
    name: 'Scroll Storytelling',
    category: 'motion',
    tagline: 'Reveal a narrative as the visitor scrolls — without scroll-jacking.',
    description:
      'Plan and build scroll-driven reveals, floating typography, animated counters and logo loops with GSAP ScrollTrigger. Use for case studies, product narratives and landing page sections that should unfold in sequence.',
    triggers: ['animate content on scroll', 'build a scrollytelling section', 'reveal words while scrolling', 'add animated counters when visible'],
    skip: 'Simple fade-in on a single element where CSS or AnimatedContent trigger="scroll" is enough, or when the page must keep native scroll untouched.',
    inputs: ['Narrative beats in order', 'Container or scroll root', 'Copy for reveal/floating text', 'Reduced-motion expectations'],
    outputs: ['Scroll-linked section using ScrollReveal/ScrollFloat or AnimatedContent', 'GSAP cleanup and ScrollTrigger refresh points', 'Static fallback under reduced motion', 'Performance notes'],
    steps: [
      'Write the beats first: what should the visitor understand after each viewport? Never use scroll effects to hide essential copy forever.',
      'Reveal paragraphs with ScrollReveal or ScrollFloat for short display lines; use AnimatedContent trigger="scroll" for whole blocks and cards.',
      'ScrollReveal and ScrollFloat require a scroll container ref in this codebase. Pass the scrolling element or let them use the window; do not nest a second Lenis instance.',
      'Use CountUp with trigger="load" inside sections that mount when visible, or trigger on view, and keep the final value in the DOM for assistive tech.',
      'Keep stutters out: no more than one ScrollTrigger-heavy text block and two content reveals per viewport; avoid pinning more than one section at a time.',
      'In the cleanup path, kill ScrollTriggers and GSAP tweens created by the component. Refresh ScrollTrigger after route changes and font loading.',
      'Under reduced motion render the final text and numbers immediately with no transforms.'
    ],
    checks: ['Copy is readable without scrolling animations', 'No scroll-jacking and no blocked wheel/touch', 'ScrollTrigger instances refresh on route/resize and clean up on unmount', 'Reduced motion shows the final state'],
    reactBits: ['ScrollReveal', 'ScrollFloat', 'AnimatedContent', 'CountUp', 'LogoLoop', 'GridMotion', 'LightRays'],
    sections: ['landing-studio', 'showcase-spotlight', 'testimonials-feature', 'landing-saas'],
    supportedProps: {
      ScrollReveal: 'children, scrollContainerRef, effect, baseOpacity, blurStrength, stagger, duration, splitBy, enableBlur',
      ScrollFloat: 'children, scrollContainerRef, effect, direction, splitBy, distance, stagger, animationDuration, fromColor',
      AnimatedContent: 'children, direction, distance, duration, delay, scale, blur, wipe, rotate, trigger ("scroll" | "mount")',
      CountUp: 'to, from, direction, duration, delay, prefix, suffix, separator, decimals, replayOnHover, trigger',
      LogoLoop: 'logos, speed, direction, layout, logoHeight, gap, fadeOut, pauseOnHover, scaleOnHover, ariaLabel'
    },
    combinations: ['Studio narrative: landing-studio with CountUp facts and ScrollReveal paragraphs', 'Metric spotlight: testimonials-feature with CountUp + LogoLoop brands', 'Scroll reveals + static stills: never pair two split-text scrubbers in one viewport'],
    prompt: 'Add scroll storytelling to this section using only installed React Bits: one ScrollFloat/ScrollReveal block and one CountUp metric group. Do not hijack scrolling, clean up ScrollTriggers, and show static final states for prefers-reduced-motion.',
    examples: [
      { title: 'Case study open', text: 'Reveal the opening paragraph word by word as it scrolls into view, then float the three outcome metrics with CountUp when they enter. Keep native scrolling and test on mobile.' },
      { title: 'Studio landing', text: 'Compose a studio landing page using landing-studio as the base, add a ScrollReveal paragraph between services and selected work, and make sure CountUp facts are immediate for reduced motion.' }
    ]
  },
  {
    id: 'interactive-cards-buttons',
    name: 'Interactive Cards & Buttons',
    category: 'build',
    tagline: 'Micro-interactions that respond to pointer, keyboard and touch.',
    description:
      'Build responsive feature cards, 3D tilted media cards, spotlight grids and magnetic or sparkling actions with genuine React Bits. Use for pricing, features, portfolios, calls to action and any UI that should reward pointer attention.',
    triggers: ['make cards interactive', 'add hover spotlight to cards', 'build a magnetic button', 'create a 3D tilt card'],
    skip: 'Non-interactive static cards or when pointer-only effects would hide essential content on touch devices.',
    inputs: ['Card content and actions', 'Accent colour for spotlight/glare', 'Number of cards and layout', 'Touch and keyboard requirements'],
    outputs: ['Accessible card/button composition', 'Pointer effects disabled or simplified for reduced motion', 'Clear focus-visible states and real action links', 'Prop reference and install commands'],
    steps: [
      'Every card still needs a real heading, body and action. Effects sit on a wrapper; they never replace the action.',
      'Feature grids: SpotlightCard with spotlightColor in rgba, intensity 0.12–0.22, proximity 70–100. Pricing cards use the same with theme="dark".',
      'Hero object: TiltedCard with imageSrc, altText, captionText, rotateAmplitude 10–14 and flipOnClick only when backContent is provided.',
      'Actions: StarBorder as a button for secondary CTAs; Magnet padding 50–80 for one primary action; ClickSpark wraps a panel for a reward animation.',
      'Make hover-only feedback also visible with :focus-visible. Ensure pointer-events do not block clicks and touch targets are at least 44px.',
      'Turn off tilt, magnet and glow under reduced motion or disabled hardware; SpotlightCard and StarBorder remain legible without motion.'
    ],
    checks: ['Cards are keyboard reachable and actions work without hover', 'Flip cards expose content accessibly and have a click/tap path', 'Touch targets meet 44px', 'Magnetic and tilt effects are disabled under reduced motion'],
    reactBits: ['SpotlightCard', 'TiltedCard', 'BounceCards', 'ChromaGrid', 'GlareHover', 'Magnet', 'StarBorder', 'ClickSpark', 'GlowCursor'],
    sections: ['showcase-spotlight', 'showcase-tilted', 'pricing-spotlight', 'pricing-starborder', 'cta-magnet', 'cta-starborder'],
    supportedProps: {
      SpotlightCard: 'children, spotlightColor, intensity, spotlightSize, softness, borderGlow, proximity, shape, theme, ambient, flare',
      TiltedCard: 'imageSrc, altText, captionText, containerWidth, containerHeight, imageWidth, imageHeight, rotateAmplitude, scaleOnHover, glare, radius, shadow, showTooltip, floating, backContent, flipOnClick',
      StarBorder: 'as, children, color, trailColor, duration, thickness, radius, stars, glow, hover, sparkle',
      Magnet: 'children, magnetStrength, padding, tilt, scale, axis, disabled',
      ClickSpark: 'children, sparkColor, sparkSize, sparkRadius, sparkCount, sparkWidth, duration, shape, glow, ring, disabled'
    },
    combinations: ['Pricing: SpotlightCard for rows + StarBorder for the featured action', 'Product launch: TiltedCard media + StarBorder pre-order + AnimatedContent spec rows', 'CTA: Magnet button + ClickSpark panel + StarBorder secondary'],
    prompt: 'Refine these cards and buttons with our installed React Bits. Keep SpotlightCard subtle, wrap only one primary action in Magnet, make StarBorder the secondary action, and disable pointer motion under reduced motion. Do not break keyboard focus.',
    examples: [
      { title: 'Pricing tier highlight', text: 'Make the middle plan stand out with SpotlightCard, a StarBorder action and a billing toggle. The toggle must update monthly/yearly prices and expose aria-pressed.' },
      { title: 'Product card flip', text: 'Use TiltedCard for the product image. Front shows image and caption; back shows three specs. Flip on click, not hover, so touch users can reach the back.' }
    ]
  },
  {
    id: 'navigation-menus',
    name: 'Navigation & Overlay Menus',
    category: 'build',
    tagline: 'Animated navs that remain predictable for keyboard, touch and screen readers.',
    description:
      'Choose and implement PillNav, StaggeredMenu, BubbleMenu or GooeyNav for site headers and overlay menus. Use for landing pages, portfolios and mobile nav systems that need polished motion with accessible states.',
    triggers: ['build an animated navbar', 'add a pill navigation', 'create a fullscreen staggered menu', 'make a gooey nav'],
    skip: 'Tiny in-page anchor lists where a plain nav is clearer, or when existing site nav contract must stay untouched.',
    inputs: ['Destination labels and hrefs', 'Brand logo/wordmark', 'Accent colour and theme (dark/light)', 'Mobile behaviour and breakpoint'],
    outputs: ['Interactive nav using a genuine React Bits navigation component', 'Current-page indicator, focus and Escape handling', 'Mobile fallback with a touch-friendly drawer/overlay', 'Reduced-motion behaviour'],
    steps: [
      'Map destinations to real routes first. In hash-routed apps use href="#/route" and intercept clicks; never leave href="#" in production.',
      'Desktop bar: PillNav with items [{ label, href }], logo, theme, highlightColor, hoverEffect, indicator. Use StaggeredMenu for a compact top-right button that opens a full-height overlay.',
      'Pass onItemClick correctly: PillNav calls onItemClick(item, index, event), so use (item, index, event) => event?.preventDefault?.() when handling navigation yourself.',
      'StaggeredMenu needs a valid logoUrl image. For offline demos use a data URI. Set isFixed to false inside previews so the menu button stays within the section; close on click-away and Escape.',
      'GooeyNav renders anchors when href is given; keep href real and let the router handle navigation. Do not use it for very long link lists.',
      'Give the nav a clear active state, focus-visible rings, aria-label on nav/header, and a mobile toggle with aria-expanded. Lock background scroll only while the overlay is open; restore focus on close.',
      'Reduced motion: skip intro animation, shorten transitions, and keep the menu operable.'
    ],
    checks: ['Every link goes somewhere real and can be opened in a new tab', 'Escape closes overlays; focus returns to the trigger', 'aria-expanded/current states are correct', 'No horizontal overflow at 320px and 390px'],
    reactBits: ['PillNav', 'StaggeredMenu', 'BubbleMenu', 'GooeyNav'],
    sections: ['nav-pill', 'nav-staggered', 'nav-gooey', 'landing-saas', 'landing-studio'],
    supportedProps: {
      PillNav: 'logo, logoAlt, logoHref, items, defaultActiveIndex, activeHref, onItemClick, theme, layout, size, surface, itemStyle, hoverEffect, indicator, highlightColor, bounce, stretch, intro',
      StaggeredMenu: 'position, colors, accentColor, menuButtonColor, openMenuButtonColor, items, socialItems, displaySocials, displayItemNumbering, closeOnClickAway, isFixed, logoUrl, changeMenuColorOnOpen',
      BubbleMenu: 'logo, items, menuBg, menuContentColor, useFixedPosition, animationEase, animationDuration, staggerDelay',
      GooeyNav: 'items, initialActiveIndex, activeIndex, onChange, theme, color, size, frame, animationTime, particleCount, spread, gooeyness, wobble, hoverEffect'
    },
    combinations: ['nav-pill for SaaS marketing headers', 'nav-staggered for portfolio and studio overlays', 'nav-gooey for playful product sites with 4–6 links'],
    prompt: 'Replace the navigation with an installed React Bits nav. Map every item to a real route, support the active route, close overlays on Escape and click-away, return focus to the trigger, hide desktop links below the breakpoint and disable intro animation under reduced motion.',
    examples: [
      { title: 'Studio overlay menu', text: 'Use StaggeredMenu with four numbered items, two social links and an inline SVG data-URI logo. The menu button stays absolute inside the section preview, not fixed to the viewport.' },
      { title: 'SaaS header', text: 'Use PillNav with logo, four links, lime highlight and a StarBorder CTA. Ensure the active link matches the current hash route and the mobile fallback exposes all destinations.' }
    ]
  },
  {
    id: 'galleries-portfolios',
    name: 'Galleries & Portfolios',
    category: 'build',
    tagline: 'Let the work lead — browsable, filterable and fast.',
    description:
      'Build portfolio indexes, case-study grids and image galleries with ChromaGrid, CircularGallery, TiltedCard and BounceCards. Use when showcasing projects, products, photography or art with pointer-rich browsing.',
    triggers: ['build a portfolio grid', 'create an image gallery', 'add a filterable project index', 'make a circular 3D gallery'],
    skip: 'A single hero image (use TiltedCard directly) or large unoptimised media sets with no performance budget.',
    inputs: ['Project list with title, category, image, link and alt text', 'Filter categories', 'Accent colour and grid density', 'Art direction (editorial mosaic vs circular showreel)'],
    outputs: ['Responsive gallery with real images and accessible controls', 'Filter state and live result count', 'Keyboard path and lightbox/close behaviour', 'Reduced-motion static alternative'],
    steps: [
      'Prepare media first: consistent aspect ratios, compressed images (AVIF/WebP or small SVG art), descriptive alt text and no layout shift.',
      'Filterable index: ChromaGrid with items [{ image, title, subtitle, accent }], columns 3, minCardWidth ~200, reveal="spotlight", grayscale 0.85. Keep filter state in the page and announce the result count with role="status".',
      'Showreel: CircularGallery for canvas-based browsing with bend 3, itemSize ~0.9, gap 0.2, showTitles, snap and openOnClick. Provide a list fallback for keyboard/screen-reader users, because the canvas items are not individually focusable.',
      'Featured case studies: a small number of TiltedCard covers with flipOnClick and backContent. Civic 3D tilt on pointer, click/tap for more, no hover-only hidden info.',
      'Mosaic: CSS grid plus a real lightbox dialog with Escape close, backdrop close and focus moved to the close button. Pause auto-scroll of CircularGallery under reduced motion.',
      'Validate alt text, tab order, touch targets and no horizontal overflow at 320–390px. Lazy-load offscreen artwork and unmount canvas previews when they leave the viewport.'
    ],
    checks: ['Every image has meaningful alt text or is marked decorative', 'Filtering updates visible items and announces count', 'Keyboard users can reach all projects or an equivalent list', 'Canvas gallery pauses under reduced motion and does not block scroll'],
    reactBits: ['ChromaGrid', 'CircularGallery', 'TiltedCard', 'BounceCards', 'SpotlightCard'],
    sections: ['portfolio-chroma', 'portfolio-glass', 'gallery-circular', 'gallery-mosaic'],
    supportedProps: {
      ChromaGrid: 'items [{image,title,subtitle,accent}], columns, minCardWidth, gap, radius, grayscale, dim, glow, borderGlow, reveal, aspectRatio, cardRadius, showInfo, frame, theme',
      CircularGallery: 'items [{image,text}], bend, itemSize, itemAspect, gap, scrollSpeed, scrollEase, wave, fadeEdges, shadow, autoScroll, borderRadius, grayscale, showTitles, snap, openOnClick, dpr',
      TiltedCard: 'imageSrc, altText, captionText, containerWidth, containerHeight, imageWidth, imageHeight, rotateAmplitude, scaleOnHover, glare, radius, shadow, showTooltip, floating, backContent, flipOnClick',
      BounceCards: 'containerWidth, containerHeight, cardSize, images, spread, rotation, arc, pushDistance, hoverScale, bounciness, borderWidth, borderColor, radius, shadow, enableHover'
    },
    combinations: ['portfolio-chroma: category chips + ChromaGrid', 'portfolio-glass: three TiltedCard case studies', 'gallery-mosaic: accessible CSS mosaic + lightbox when canvas is too heavy'],
    prompt: 'Build a portfolio/library gallery with our installed React Bits. Use ChromaGrid for the filterable index or CircularGallery for a showreel, add an accessible fallback list, real alt text, result count announcements, reduced-motion behaviour and no overflow at 390px.',
    examples: [
      { title: 'Filterable identity portfolio', text: 'Six projects across Identity, Web and Motion. Use ChromaGrid with spotlight reveal and chips that filter the grid. Announce "Showing 2 of 6 projects in Web".' },
      { title: 'Photography showreel', text: 'Create a CircularGallery with six frames, bent layout, auto-scroll that stops under reduced motion, and a visible hint that arrows/drag browse the canvas.' }
    ]
  },
  {
    id: 'backgrounds-atmosphere',
    name: 'Backgrounds & Atmosphere',
    category: 'motion',
    tagline: 'Use one atmosphere layer per viewport and keep it behind the content.',
    description:
      'Pick, tune and constrain animated backgrounds — Aurora, Silk, LightRays, DotGrid, GridMotion, PixelBlast, Particles and Threads — so they add atmosphere without wrecking readability or frame rate. Use for heroes, CTA bands, footers and section transitions.',
    triggers: ['add an animated background', 'make a shader hero', 'add particles or light rays', 'the page needs atmosphere'],
    skip: 'When a hero already has a background shader and the new region is not a full-width focal moment, or when the target cannot afford WebGL.',
    inputs: ['Mood and palette stops', 'Region size and content overlay', 'Performance budget (integrated GPU / mobile)', 'Fallback colour'],
    outputs: ['Scoped background layer with scrim and content above', 'Quality settings (DPR, density, counts) for the target hardware', 'Pause/offscreen/reduced-motion behaviour', 'Static fallback gradient'],
    steps: [
      'Pick the mood, not the effect: Aurora for cinematic colour, Silk for quiet flowing cloth, LightRays for a focused light source, DotGrid for interactive precision, GridMotion for kinetic brand type, PixelBlast for retro texture, Particles/Threads for delicate science/tech atmosphere.',
      'Scope every background inside a position: relative section with overflow hidden; the layer is position:absolute inset:0 and pointer-events:none. Never attach it fixed to the viewport.',
      'Place a gradient scrim between background and text. Check contrast at the brightest animation frame, not just a paused frame.',
      'Budget: one WebGL/canvas background per viewport. Cap dpr at 1.5 (1.2 on low-power), reduce particle counts, layer counts and density on mobile.',
      'Pause when offscreen (IntersectionObserver) or when reduced motion is set; pass paused where supported or unmount the layer entirely.',
      'Provide a CSS gradient fallback in the same palette if WebGL is unavailable; never leave a blank black box.',
      'Measure: check DevTools FPS or Performance panel on the target GPU class and record actual numbers rather than claiming 60fps.'
    ],
    checks: ['Exactly one canvas/WebGL layer per visible region', 'Background has pointer-events:none and is clipped to its section', 'Text passes contrast against the brightest frame', 'paused/reduced-motion path exists and WebGL failure falls back gracefully'],
    reactBits: ['Aurora', 'Silk', 'LightRays', 'DotGrid', 'GridMotion', 'PixelBlast', 'Particles', 'Threads', 'ClickSpark', 'GlowCursor'],
    sections: ['hero-aurora', 'hero-silk', 'cta-starborder', 'footer-gradient', 'landing-saas'],
    supportedProps: {
      Aurora: 'colorStops [a,b,a], amplitude, speed, blend, glow, height, layers, mouseInteraction, paused, dpr',
      Silk: 'speed, scale, color, sheenColor, noiseIntensity, sheen, depth, glow, ripple, variation, paused',
      LightRays: 'raysOrigin, raysColor, raysSpeed, lightSpread, rayLength, rayDensity, glow, tilt, pulsating, followMouse, maxDevicePixelRatio',
      DotGrid: 'dotSize, gap, baseColor, activeColor, proximity, strength, bounce, glow, shape, clickShock, paused, dpr',
      GridMotion: 'items, rows, angle, speed, direction, gap, radius, parallax, spotlight, dim, grayscale',
      PixelBlast: 'variant, pixelSize, color, accentColor, patternScale, patternDensity, speed, glow, twinkle, edgeFade, enableRipples',
      Particles: 'particleColors, particleCount, speed, particleSpread, particleBaseSize, glow, twinkle, connections, connectionDistance, shape, alphaParticles, paused',
      Threads: 'color, lineCount, amplitude, distance, speed, thickness, softness, fray, angle, enableMouseInteraction, paused'
    },
    combinations: ['hero-aurora: Aurora + dark scrim + SplitText', 'hero-silk: Silk + serif display title', 'footer-gradient: Aurora glow fading into footer content', 'Pricing: soft Aurora behind, SpotlightCard on top — no second shader'],
    prompt: 'Add an atmospheric background using one installed React Bits background component. Scope it to this section, add a scrim behind text, cap DPR at 1.5, pause under reduced motion and when offscreen, and supply a CSS gradient fallback.',
    examples: [
      { title: 'Calm cyan hero', text: 'Use Silk with cyan and ivory sheen behind a serif headline. Stop the animation under reduced motion and when the hero scrolls away.' },
      { title: 'Interactive SaaS hero', text: 'Use DotGrid behind the hero copy with lime active dots, a mask fading edges, and paused under reduced motion. Do not stack Aurora as well.' }
    ]
  },
  {
    id: 'typography-motion',
    name: 'Typography & Text Effects',
    category: 'motion',
    tagline: 'Text motion should make hierarchy clearer, not harder to read.',
    description:
      'Use SplitText, BlurText, ShinyText, TextType, RotatingText, CountUp and TrueFocus for headlines, eyebrows, stats and emphasis. Use when type is the main visual or when a section needs a distinctive typographic moment.',
    triggers: ['animate a headline', 'add a typewriter effect', 'rotate words in a heading', 'highlight counting numbers'],
    skip: 'Body paragraphs, legal copy or long text that visitors need to scan quickly; do not animate every heading on the page.',
    inputs: ['Final copy and emphasis words', 'Font pairing and colour tokens', 'Entrance trigger (load, view, hover, click)', 'Reading order and accessible name'],
    outputs: ['Animated type block with correct semantic element', 'Accessible full-text fallback for screen readers', 'Trigger and loop settings suitable for the section', 'Reduced-motion behaviour'],
    steps: [
      'Choose one typographic effect per view. Headline reveal: SplitText with effect="rise", splitType="words", trigger="load" or "view", duration 0.8–1.0. For long headings split by words and keep lines short.',
      'BlurText suits quieter intros (effect="blur", animateBy="words", trigger="view"). ShinyText is for short eyebrows or taglines only, not paragraphs.',
      'RotatingText: texts array 3–5 short words, rotationInterval ~2200ms, pauseOnHover where supported, highlightColor for accent. Disable auto rotation under reduced motion and when offscreen.',
      'TextType for terminal/hero lines. Keep typingSpeed 40–70ms and pauseDuration ~1500ms; provide the full text for assistive tech.',
      'CountUp: numeric values with prefix/suffix, duration 1.5–2s, trigger load/view. Use the real final number in the accessible text.',
      'TrueFocus for a short 4–7 word sentence. Avoid on mobile if focus animation causes layout shift; keep font sizes fluid.',
      'Check reduced motion: show the final text immediately. Check semantic element: heading stays a heading, SplitText renders a paragraph by default, so set the right tag/className where needed.'
    ],
    checks: ['Animated text has the correct semantic tag or accessible name', 'No invisible text if animation fails', 'Only one rotating/typing loop per viewport', 'Reduced motion shows complete copy immediately'],
    reactBits: ['SplitText', 'BlurText', 'ShinyText', 'TextType', 'RotatingText', 'CountUp', 'TrueFocus', 'ScrollReveal', 'ScrollFloat'],
    sections: ['hero-aurora', 'hero-silk', 'hero-editorial', 'testimonials-feature', 'landing-studio'],
    supportedProps: {
      SplitText: 'text, effect (rise|fade|blur|flip|pop|skew|wave), splitType (chars|words|lines), trigger (view|hover|click|load), hoverEffect, delay, duration, loop',
      BlurText: 'text, effect, animateBy, trigger, delay, stepDuration, blur, loop',
      ShinyText: 'text, color, shineColor, speed, shineWidth, glow, angle, trigger',
      TextType: 'text, typingSpeed, deletingSpeed, pauseDuration, initialDelay, loop, showCursor, cursorStyle',
      RotatingText: 'texts, effect, direction, rotationInterval, staggerDuration, highlight, highlightColor, auto, loop, paused',
      CountUp: 'to, from, direction, duration, delay, prefix, suffix, separator, decimals, replayOnHover, trigger',
      TrueFocus: 'sentence, focusStyle, order, blurAmount, focusScale, borderColor, animationDuration, pauseBetweenAnimations'
    },
    combinations: ['hero-aurora: ShinyText eyebrow + SplitText headline + CountUp stats', 'hero-editorial: ShinyText + RotatingText word line', 'testimonials-feature: CountUp metric + LogoLoop brands'],
    prompt: 'Improve the typography motion in this section with installed React Bits. Pick one headline effect and one supporting effect at most, keep semantics and screen-reader text intact, and show static final text for prefers-reduced-motion.',
    examples: [
      { title: 'Hero headline choreography', text: 'ShinyText eyebrow at 3.4s, SplitText words rising on load, and three CountUp stats. Under reduced motion, render all text and numbers immediately.' },
      { title: 'Rotating service line', text: 'Use RotatingText for four services after "We make" with coral highlight on ivory. Pause rotation when reduced motion is set and keep the lead-in as plain text.' }
    ]
  },
  {
    id: 'performance-tuning',
    name: 'Performance Tuning',
    category: 'quality',
    tagline: 'Keep animation smooth on integrated graphics and low-power phones.',
    description:
      'Profile and tune pages built with React Bits: lazy routes and previews, adaptive DPR, WebGL detection and fallbacks, offscreen/background pausing, cleanup and disposal, dependency dedup and reduced-motion paths. Use before shipping or when a page drops frames.',
    triggers: ['page animation is slow', 'optimize WebGL background', 'reduce bundle size for animations', 'pause animations offscreen'],
    skip: 'When no animation is involved, or before a baseline/measurement exists — measure first.',
    inputs: ['Target hardware and browsers', 'List of animated routes/components', 'Current bundle and runtime measurements', 'Acceptance FPS or interaction budget'],
    outputs: ['Measured baseline vs after metrics', 'List of applied optimisations with tradeoffs', 'WebGL fallback and offscreen pause behaviour', 'Remaining bottlenecks stated honestly'],
    steps: [
      'Measure first: run the production build, record bundle sizes, route load, interaction timings and frame behaviour on target hardware or a throttled profile. Label headless/synthetic numbers as such.',
      'Route-split pages with React.lazy and lazy-load the sections renderer; never let the home page import the whole component library.',
      'Mount heavy previews only when near the viewport (IntersectionObserver) and unmount WebGL/canvas previews when they leave. Show a lightweight placeholder while loading.',
      'Cap DPR (1.2–1.5), reduce particle counts, layers, line counts and resolution on mobile or low-power devices. Prefer Medium/Light components when a Heavy one is not essential.',
      'Detect WebGL support and render a CSS gradient fallback if unavailable or context creation fails. Wrap previews in an error boundary.',
      'Pause animations when the tab is hidden (visibilitychange), when prefers-reduced-motion is set, or when the component exposes paused. Clear all RAF loops, timeouts and observers; dispose WebGL geometries/materials/textures and GSAP contexts on unmount.',
      'Deduplicate dependencies (one gsap, one motion, one @gsap/react version) and check the lockfile for duplicates. Do not add a second animation runtime for one effect.',
      'Re-measure with the same method and report before/after. Do not invent benchmarks.'
    ],
    checks: ['Baseline and after measurements both recorded with method', 'No more than one WebGL/canvas animation per viewport', 'Offscreen heavy previews unmount', 'Listeners, RAF and GSAP/ScrollTrigger instances clean up on unmount'],
    reactBits: ['Aurora', 'Silk', 'LightRays', 'DotGrid', 'GridMotion', 'PixelBlast', 'Particles', 'Threads', 'CircularGallery', 'ChromaGrid', 'GlowCursor'],
    sections: ['hero-aurora', 'hero-silk', 'gallery-circular', 'portfolio-chroma', 'landing-studio'],
    supportedProps: {
      Aurora: 'dpr, paused, layers, mouseInteraction',
      DotGrid: 'dpr, paused, glow, bounce',
      Particles: 'paused, pixelRatio, particleCount, connections',
      CircularGallery: 'dpr, autoScroll, scrollSpeed, itemSize',
      ChromaGrid: 'columns, reveal, glow (DOM/CSS, no canvas)',
      GlowCursor: 'quality ("low" | "medium" | "high"), maxDevicePixelRatio, enabled'
    },
    combinations: ['Heavy backgrounds: Aurora/Silk only in hero, never in every section', 'Library: lazy live previews with unmount for WebGL cards', 'Studio: pause control + viewport switching + frame-rate friendly defaults'],
    prompt: 'Profile the animations on this page and optimise for integrated graphics and mobile. Lazy-load heavy previews, cap DPR at 1.5, pause offscreen and in background tabs, clean up all loops/listeners, and report measured before/after numbers with the method used.',
    examples: [
      { title: 'Slow hero on integrated GPU', text: 'Aurora, Particles and a GlowCursor all run on the homepage. Identify the competing layers, keep one background, cap DPR, pause when offscreen or tab hidden, and re-measure.' },
      { title: 'Library page weight', text: 'The component library mounts every preview at once. Lazy-mount near the viewport, unmount WebGL cards when they leave, and report the reduction in mounted canvas contexts.' }
    ]
  },
  {
    id: 'accessibility-reduced-motion',
    name: 'Accessibility & Reduced Motion',
    category: 'quality',
    tagline: 'Motion is optional; content, focus and controls never are.',
    description:
      'Audit and fix keyboard access, focus order, semantics, labels, ARIA states, contrast, touch targets, overflow and prefers-reduced-motion behaviour for pages built with React Bits. Use before release or when an accessibility check fails.',
    triggers: ['check accessibility', 'add reduced motion support', 'keyboard focus is broken', 'ARIA states for animated controls'],
    skip: 'Purely visual experiments that are not shipped to users, though reduced motion still applies.',
    inputs: ['Routes and interactive components to audit', 'Target widths (320–1920) and browsers', 'Existing automated findings or manual observations', 'Motion preferences to test'],
    outputs: ['Prioritised accessibility findings with evidence', 'Code fixes for real issues', 'Reduced-motion matrix per effect', 'Verified vs skipped checks stated clearly'],
    steps: [
      'Test with keyboard only: Tab through every interactive element, confirm visible focus-visible rings, logical order, no traps, Enter/Space activation, Escape closes overlays and returns focus.',
      'Check semantics: one h1 per page, heading order, landmarks, button vs link usage, alt text for images, aria-label on icon-only controls, aria-pressed on toggles, aria-selected on tabs, role="status"/"alert" for live results.',
      'Verify contrast in brightest frames of animated backgrounds. Add or strengthen scrims. Do not rely on colour alone for active/selected states.',
      'Honour prefers-reduced-motion: pause shaders/canvas loops, stop marquees and auto-scrolling galleries, disable Magnet/tilt/parallax, skip intro animations, show final text and counters immediately. Do not remove content or disable controls.',
      'Check responsive widths 320, 375, 390, 768, 1024, 1280, 1440, 1920: no horizontal overflow, sticky/fixed elements do not obscure content, previews resize, fullscreen works or fails gracefully, modals remain usable on small screens.',
      'Check touch: targets at least 44px, hover-only content also reachable by focus/tap, pointer effects do not block scrolling.',
      'Record what passed, what was fixed, and what was skipped — never mark an untested case as passed.'
    ],
    checks: ['Keyboard-only path works for all controls', 'Visible focus indicators on every interactive element', 'Reduced motion stops/limits every non-essential animation', 'No overflow at 320px and 1920px'],
    reactBits: ['Magnet', 'TiltedCard', 'RotatingText', 'SplitText', 'Particles', 'CircularGallery', 'StaggeredMenu', 'PillNav', 'GlowCursor', 'ClickSpark'],
    sections: ['hero-aurora', 'nav-staggered', 'gallery-mosaic', 'pricing-spotlight', 'cta-newsletter'],
    supportedProps: {
      Magnet: 'disabled (set true under reduced motion)',
      RotatingText: 'paused, auto, loop',
      Aurora: 'paused',
      Silk: 'paused',
      DotGrid: 'paused',
      Particles: 'paused',
      CircularGallery: 'autoScroll, scrollSpeed (0 under reduced motion)',
      GlowCursor: 'enabled'
    },
    combinations: ['Reduced motion: pass paused to shaders, disabled to Magnet, pause RotatingText, set gallery autoScroll 0, add is-reduced CSS class', 'Menus: Escape + focus return + aria-expanded', 'Forms: visible labels (or sr-only), aria-invalid, role="alert" errors, role="status" success'],
    prompt: 'Audit this page for keyboard access, semantics, ARIA state, contrast, reduced motion, touch and overflow from 320px to 1920px. Fix genuine issues, keep a reduced-motion fallback for every effect, and report passes, fixes, skips and failures separately.',
    examples: [
      { title: 'Reduced-motion pass', text: 'Add prefers-reduced-motion support to the hero and gallery: pause Aurora, disable Magnet, stop RotatingText, set CircularGallery autoScroll to 0, and keep all buttons working.' },
      { title: 'Menu keyboard audit', text: 'Open the StaggeredMenu with keyboard, check that focus is visible inside the panel, Escape closes it and returns focus to the trigger, and clicking outside also closes it.' }
    ]
  },
  {
    id: 'ship-and-licence',
    name: 'Ship, Export & Licensing',
    category: 'quality',
    tagline: 'Export usage — never upstream source — with notices and real install commands.',
    description:
      'Prepare a Motion Playground build for handoff: export section or studio usage examples, configs and our glue files; install React Bits via the official shadcn registry; verify license obligations; run build, lint and browser checks. Use before delivery or release.',
    triggers: ['export this section', 'hand off the code', 'can I redistribute this component', 'prepare for production'],
    skip: 'Mid-implementation tasks where no export or release is being prepared.',
    inputs: ['Final section/studio config and design tokens', 'Target project setup (JS/TS, CSS)', 'Licence requirements', 'Verification environment'],
    outputs: ['Usage JSX/TSX, tokens CSS, config JSON and notices', 'Official install commands for each React Bits component', 'Verification evidence on dev and production build', 'Clear list of limitations'],
    steps: [
      'Use the site exporters (Animation Studio, Section detail, Composition Studio) instead of copying files from src/reactbits/. Upstream React Bits source is not part of any export.',
      'Review the licence: React Bits is MIT + Commons Clause v1.0, Copyright 2026 David Haz. Using components inside an application is allowed with notice; selling, sublicensing or redistributing the components themselves is prohibited. Keep LICENSE_NOTICES.md and export notices.',
      'In the receiving project, configure the official registry mapping "@react-bits": "https://reactbits.dev/r/{name}.json" and run npx shadcn@latest add @react-bits/<Name>-JS-CSS (or -TS-CSS for TypeScript). Install listed runtime dependencies such as gsap, @gsap/react and motion.',
      'Copy the eligible glue files (SectionRenderer.jsx, sections.css, usage example) into the same relative layout. Never hand-edit vendored React Bits source unless fixing a documented bug.',
      'Run lint, production build and a production preview. Verify routes, refresh, controls, exports, reduced motion and console errors in a browser — build success alone is not proof of function.',
      'Test exported examples in an isolated fixture and record the result. State anything untested, skipped or failed.',
      'Commit with a clear message, push to the working branch, and attach evidence. Do not merge release PRs or force-push shared branches.'
    ],
    checks: ['No React Bits source appears in any export or download', 'Every export includes install commands, dependencies and licence notice', 'Production preview and exported fixture were actually run', 'Limitations and unverified items are listed honestly'],
    reactBits: ['Aurora', 'SplitText', 'SpotlightCard', 'ChromaGrid', 'CircularGallery', 'StaggeredMenu', 'StarBorder', 'CountUp', 'LogoLoop'],
    sections: ['hero-aurora', 'portfolio-chroma', 'gallery-circular', 'cta-starborder', 'footer-orbit'],
    supportedProps: {
      StarBorder: 'as, children, color, trailColor, duration, thickness, radius, stars, glow, hover, sparkle, className',
      CountUp: 'to, from, direction, duration, delay, prefix, suffix, separator, decimals, replayOnHover, trigger',
      LogoLoop: 'logos, speed, direction, layout, logoHeight, gap, fadeOut, pauseOnHover, scaleOnHover, muted, ariaLabel',
      SplitText: 'text, effect, splitType, trigger, hoverEffect, delay, duration, loop, className',
      ChromaGrid: 'items, columns, minCardWidth, gap, radius, grayscale, dim, glow, borderGlow, reveal, aspectRatio, cardRadius, showInfo, frame, theme'
    },
    combinations: ['Studio export: usage snippet + config + install commands + attribution notice', 'Section export: example JSX + tokens CSS + SectionRenderer.jsx + sections.css + config', 'Composition export: multi-section JSX + config + install commands + notices'],
    prompt: 'Prepare this Motion Playground work for handoff. Export usage examples, tokens, config and notices without React Bits source; list official install commands and dependencies; verify with lint, build, production preview and a browser check; report limitations honestly.',
    examples: [
      { title: 'Hand off a hero section', text: 'Export hero-aurora with our coral accent and custom copy. Include the example JSX, tokens CSS, config, install commands for Aurora/SplitText/ShinyText/Magnet/StarBorder, and the licence notice.' },
      { title: 'Licence review for a client site', text: 'A client wants to resell the components as a UI kit. Explain what the Commons Clause allows and forbids, and propose shipping the client website with notice while excluding a component resale product.' }
    ]
  }
]

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((skill) => [skill.id, skill]))
