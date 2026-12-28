/**
 * Documentation content for the in-app Docs destination (#/docs and
 * #/docs/<slug>). Tables that describe components, sections and skills are
 * generated from live data so the docs cannot drift from the catalogue.
 */

import { REACT_BITS, UPSTREAM, CATEGORIES } from '../reactbits/catalog.js'
import { SECTIONS, SECTION_CATEGORIES } from './sections.js'
import { AGENTS, SKILLS, SKILL_CATEGORIES } from './aiSkills.js'
import { WORKFLOWS } from './aiWorkflows.js'

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((entry) => [entry.id, entry.label]))
const SKILL_CATEGORY_LABEL = Object.fromEntries(SKILL_CATEGORIES.map((entry) => [entry.id, entry.label]))

const componentTable = {
  type: 'table',
  caption: `${REACT_BITS.length} genuine React Bits components installed with the official shadcn CLI (JS-CSS variant)`,
  columns: ['Component', 'Category', 'Tier', 'Engine', 'Runtime deps', 'Official install command'],
  rows: REACT_BITS.map((item) => [
    item.name,
    CATEGORY_LABEL[item.category] || item.category,
    item.tier,
    item.engine,
    item.deps.length ? item.deps.join(', ') : '—',
    item.installCommand
  ])
}

const sectionTable = {
  type: 'table',
  caption: `${SECTIONS.length} website sections across ${SECTION_CATEGORIES.length} categories, generated from src/data/sections.js`,
  columns: ['Section', 'Category', 'Tier', 'React Bits', 'Editable fields', 'Route'],
  rows: SECTIONS.map((section) => [
    section.name,
    section.categoryLabel,
    section.tier,
    section.reactBits.map((bit) => bit.name).join(', '),
    String(section.fields.length),
    section.previewRoute
  ])
}

const skillTable = {
  type: 'table',
  caption: `${SKILLS.length} agent skills, generated from src/data/aiSkills.js`,
  columns: ['Skill', 'Category', 'Use when', 'React Bits referenced'],
  rows: SKILLS.map((skill) => [
    skill.name,
    SKILL_CATEGORY_LABEL[skill.category],
    skill.triggers.join('; '),
    skill.reactBits.slice(0, 8).join(', ') + (skill.reactBits.length > 8 ? '…' : '')
  ])
}

const workflowTable = {
  type: 'table',
  caption: `${WORKFLOWS.length} end-to-end page workflows`,
  columns: ['Workflow', 'Category', 'Difficulty', 'Sections', 'React Bits'],
  rows: WORKFLOWS.map((workflow) => [
    workflow.name,
    workflow.category,
    workflow.difficulty,
    workflow.sections.join(', '),
    workflow.reactBits.join(', ')
  ])
}

export const DOC_GROUPS = [
  { id: 'start', label: 'Start here' },
  { id: 'build', label: 'Build' },
  { id: 'quality', label: 'Quality & release' },
  { id: 'reference', label: 'Reference' }
]

export const DOCS = [
  {
    slug: 'getting-started',
    group: 'start',
    title: 'Getting started with V2',
    kicker: 'Start here',
    summary:
      'What Motion Playground V2 is, how the eight destinations fit together, and how to run it locally on Windows, macOS or Linux.',
    blocks: [
      {
        type: 'p',
        text: 'Motion Playground V2 is an animation workbench and website development platform. It keeps the 11 original hand-coded experiments from v1.0.0 and adds a live React Bits component library, an Animation Studio, a Website Sections library, Composition Studio, an AI skill toolkit and these docs. Every preview is a real component render; nothing is a screenshot or a looping video.'
      },
      { type: 'h', text: 'The eight destinations' },
      {
        type: 'table',
        columns: ['Destination', 'Hash route', 'What you do there'],
        rows: [
          ['Home', '#/', 'Orientation: what is inside, live feature previews and starting points'],
          ['Workbench', '#/lab/<experiment>', 'All 11 original experiments with their live controls'],
          ['React Bits', '#/react-bits', `${REACT_BITS.length} genuine React Bits components: search, filter, favourite, live previews and detail pages`],
          ['Animation Studio', '#/studio/<component>', 'Tune live props, presets, transport, viewport previews and export usage code or config'],
          ['Website Sections', '#/sections', `${SECTIONS.length} section compositions in ${SECTION_CATEGORIES.length} categories with live previews`],
          ['Composition Studio', '#/compose', 'Stack sections into a full page with shared tokens, local saves and page export'],
          ['AI Toolkit', '#/ai-toolkit', 'Agent skills, page workflows, install notes and the machine-readable registry'],
          ['Documentation', '#/docs', 'This guide']
        ]
      },
      { type: 'h', text: 'Run it locally' },
      {
        type: 'code',
        text: '# Requirements: Node.js 20+ (tested on Node 22) and npm\nnpm install\nnpm run dev        # start the Vite dev server (default http://localhost:5173)\nnpm run build      # production bundle into dist/\nnpm run preview    # serve the production build locally\nnpm run lint       # oxlint\nnode scripts/generate-ai-skills.mjs   # regenerate agent skills + AI_SKILLS_REGISTRY.json'
      },
      {
        type: 'note',
        text: 'No paid service, API key, account or backend is required. Favourites, recent views, studio presets, section drafts and saved compositions are stored in this browser via localStorage with the mp.v2. prefix.'
      },
      { type: 'h', text: 'What is genuine and what is original' },
      {
        type: 'list',
        items: [
          'Original Motion Playground: the 11 Workbench experiments, shell, navigation, Website Sections glue (SectionRenderer.jsx + sections.css), Composition Studio, AI Toolkit and docs.',
          `Genuine upstream React Bits: ${REACT_BITS.length} components under src/reactbits/, installed unmodified with the official shadcn registry at inspected commit ${UPSTREAM.commit.slice(0, 10)}.`,
          'No component from React Bits is recreated, renamed or imitated. Restricted or incompatible upstream items are recorded honestly instead of being faked.'
        ]
      },
      {
        type: 'links',
        items: [
          { label: 'React Bits library', to: '/react-bits' },
          { label: 'Browse Website Sections', to: '/sections' },
          { label: 'Open Composition Studio', to: '/compose' },
          { label: 'Licensing notes', to: '/docs/licensing' }
        ]
      }
    ]
  },
  {
    slug: 'workbench',
    group: 'start',
    title: 'Original experiments (Workbench)',
    kicker: 'Start here',
    summary:
      'The 11 experiments carried forward from v1.0.0 — what they demonstrate, how their live controls work and how they are protected against regressions.',
    blocks: [
      {
        type: 'p',
        text: 'The Workbench is the original heart of Motion Playground: 11 hand-built interaction and animation studies (cinematic type, scroll timelines, cursor trails, masking wipes, magnetic buttons, a turning card, a noisy field, Lottie and more). V2 preserved all 11 experiment files byte-for-byte from the v1.0.0 tag and restored their original control panel in Lab.jsx after an earlier V2 rewrite had replaced it with broken duplicate controls.'
      },
      { type: 'h', text: 'How controls work' },
      {
        type: 'list',
        items: [
          'Open #/lab and pick an experiment from the left rail, the number keys, or the previous/next controls.',
          'Each experiment exposes only the controls that genuinely drive its internals; sliders, toggles and selects update the live experiment immediately.',
          'Replay restarts the experiment timeline. Reset returns every control to its documented default.',
          'Experiments do not use the React Bits studio panels: they keep their own internals untouched so V1 behaviour is never overwritten by uncontrolled panels.'
        ]
      },
      {
        type: 'note',
        tone: 'warn',
        text: 'Shortcuts are ignored while you are typing in an input, textarea or select so experiment controls never hijack form entry.'
      },
      { type: 'h', text: 'Regression protection' },
      {
        type: 'p',
        text: 'The regression baseline records the v1.0.0 hashes for every experiment file and the browser checks that verify every control. The suites scripts/lab-controls.mjs, scripts/behavior-labs.mjs, scripts/behavior-turn.mjs, scripts/behavior-wipe.mjs and scripts/behavior-nav.mjs are run before every release. See REGRESSION_BASELINE.md and TEST_REPORT.md in the repository root for the latest results.'
      }
    ]
  },
  {
    slug: 'react-bits',
    group: 'build',
    title: 'React Bits library',
    kicker: 'Build',
    summary:
      'How the genuine upstream components are installed, catalogued, previewed and searched — and what the React Bits licence means for your project.',
    blocks: [
      {
        type: 'p',
        text: `Every component in the library is real React Bits source installed from the official registry. The upstream repository was inspected at commit ${UPSTREAM.commit} on ${UPSTREAM.inspectedAt}; Motion Playground uses the plain JavaScript + CSS variants (JS-CSS) because the site is a JavaScript React + Vite project.`
      },
      { type: 'h', text: 'Official installation' },
      {
        type: 'code',
        text: '# One-time per project: map the official React Bits registry for shadcn\n# components.json\n{\n  "registries": {\n    "@react-bits": "https://reactbits.dev/r/{name}.json"\n  }\n}\n# Install a component (JS + CSS variant)\nnpx shadcn@latest add @react-bits/<Component>-JS-CSS'
      },
      {
        type: 'list',
        items: [
          'shadcn installs the component into src/reactbits/ (<Name>.jsx and <Name>.css when the component has styles).',
          'Runtime dependencies listed by the registry (gsap, @gsap/react, motion) were installed with npm. Components with no dependencies run on React alone.',
          'Installed files are treated as vendored upstream source: they are excluded from linting rather than edited, and they are never included in code exports.',
          'The one small wrapper adaptation in the codebase is in our own wrapper (RenderReactBit.jsx), not in upstream files.'
        ]
      },
      { type: 'h', text: 'Why 33 components and not all 242?' },
      {
        type: 'p',
        text: 'The upstream registry contains hundreds of items across many combinations (JS-CSS, TS-CSS, JS-TW, TS-TW and others). Motion Playground targets the lawful, compatible core: genuine JS-CSS components that run in a Vite + React 19 app, can be previewed live without paid services and cover every requested category — text, backgrounds, buttons, cursor, particles, cards, galleries, navigation, scroll and visual effects. Metadata-only entries are never counted as integrated; each of the 33 has real installed files, a live preview, studio controls and tests.'
      },
      { type: 'h', text: 'Library features' },
      {
        type: 'list',
        items: [
          'Search across names, descriptions, tags, categories and engines; press / to focus search and Escape to clear.',
          'Filters: category chips, engine/library (GSAP, Motion, CSS + React, WebGL / canvas) and performance tier (Light / Medium / Heavy).',
          'Favourites (persisted locally), a favourites-first sort and a favourites-only filter.',
          'Recently viewed chips remember the last components you opened.',
          'Live previews mount only as cards approach the viewport, and canvas/WebGL previews unmount when they leave — the library never mounts 33 animations at once.',
          'Arrow-key navigation moves between card links; every state (loading, empty, error fallback) is rendered explicitly.'
        ]
      },
      { type: 'h', text: 'Component catalogue' },
      componentTable,
      { type: 'h', text: 'Licence in one paragraph' },
      {
        type: 'p',
        text: 'React Bits is MIT + Commons Clause v1.0, © 2026 David Haz. You may use the components inside an application, website or product with the notice kept; you may not sell, sublicense or redistribute the components themselves. That is why every Motion Playground export contains usage snippets, configuration, install commands and our own glue code — never React Bits source.'
      }
    ]
  },
  {
    slug: 'studio',
    group: 'build',
    title: 'Animation Studio',
    kicker: 'Build',
    summary:
      'Tune any genuine React Bits component with live controls, presets, transport and viewports — then export accurate usage code, config or a shareable link.',
    blocks: [
      {
        type: 'p',
        text: 'Open the Animation Studio from any component card (Studio link) or with the Library dropdown. The studio renders the selected component in a resizable preview and drives it only through props the installed source actually accepts.'
      },
      { type: 'h', text: 'What every control does' },
      {
        type: 'list',
        items: [
          'Properties panel: text, selects, sliders, colour pickers, checkboxes and numeric inputs generated from the catalog control schema; each one maps to a real prop and updates the live component on change.',
          'Presets: curated starting points supplied with each component; selecting one writes its values into the controls and renders immediately.',
          'Reset restores documented defaults for the component.',
          'Transport: Play / Pause pauses applicable components (shaders and canvases receive paused, CSS animations are paused via class, looping libraries are paused where their API allows). Replay remounts the component so entrance animations and counters run again. Applicability is documented per component: static components disable transport where a control would do nothing.',
          'Viewports: desktop, tablet (768px) and mobile (390px) constrain the preview width so responsive behaviour can be checked before export.',
          'Background: preview backdrop can be switched between dark, ivory and transparent-checker surfaces to judge contrast.',
          'Fullscreen: requests fullscreen on the preview stage (with a graceful message if the browser blocks it).',
          'Local presets: save your tuned values under a name in this browser, reload or delete them later. Copy/import/export config transfers a tune as JSON or via a shareable studio URL.'
        ]
      },
      { type: 'h', text: 'Code export' },
      {
        type: 'list',
        items: [
          'Usage snippet (JSX) with your exact props, plus a TSX variant note and the official install command for the component.',
          'Dependency list and install commands (only the dependencies the component actually declares).',
          'Config JSON (versioned, re-importable in the studio) and a downloadable snippet file.',
          'Attribution and licence notice for React Bits (MIT + Commons Clause v1.0).',
          'The exported usage files never contain React Bits component source — copy the component into your app by running the official command.'
        ]
      },
      {
        type: 'note',
        text: 'Exported snippets are tested in an isolated fixture project by the repository scripts (see TEST_REPORT.md). A green build alone is not accepted as proof: the fixtures are executed in a browser.'
      }
    ]
  },
  {
    slug: 'sections',
    group: 'build',
    title: 'Website Sections',
    kicker: 'Build',
    summary: `${SECTIONS.length} production-ready section compositions across ${SECTION_CATEGORIES.length} categories, each with editable content, design tokens, live previews, responsive container queries and eligible export.`,
    blocks: [
      {
        type: 'p',
        text: 'The Website Sections library turns the genuine React Bits components into complete, usable page sections. Every category requested for V2 is covered: cinematic heroes, product showcases, interactive portfolios, animated navigation, pricing, testimonials, image galleries, business landing pages, creative footers and calls to action — with multiple distinct variations for most categories.'
      },
      { type: 'h', text: 'Category coverage' },
      {
        type: 'table',
        columns: ['Category', 'Sections', 'Variations'],
        rows: SECTION_CATEGORIES.map((entry) => {
          const list = SECTIONS.filter((section) => section.category === entry.id)
          return [entry.plural, String(list.length), list.map((section) => section.name).join(', ')]
        })
      },
      { type: 'h', text: 'Working with a section' },
      {
        type: 'steps',
        items: [
          'Browse #/sections. Cards are live previews that mount as they scroll near the viewport. Filter by category, performance tier or search; sort curated, A–Z or lightest first.',
          'Open a section to reach its detail workbench. The preview toolbar switches desktop / tablet / mobile width, pauses or replays motion, toggles reduced motion and requests fullscreen.',
          'Content tab: every text, list, select, toggle and colour control edits the rendered section instantly and the draft is saved locally in this browser.',
          'Design tab: background, ink, accent, display font and card radius are shared tokens that re-theme the whole section. Text on accent switches between dark and light automatically for contrast.',
          'Import / export config JSON to move a customisation between browsers or into Composition Studio.',
          'Code & export tab: usage JSX, TSX note, tokens CSS, config JSON, install commands and licence notices. Eligible glue files (SectionRenderer.jsx, sections.css, an example and config) can be copied or downloaded.',
          'Docs tab lists the React Bits each section composes, the install commands, responsive rules, performance tier, accessibility notes and licence.'
        ]
      },
      { type: 'h', text: 'Responsive design without media queries' },
      {
        type: 'p',
        text: 'Each section renders inside .sx-frame, an inline-size container. The section CSS uses @container rules at 860px, 680px and 460px so a section adapts to its own container width — whether it is full-page, inside the tablet/mobile preview or nested in a sidebar of your app. That is why the viewport buttons in the detail page and Composition Studio show real layout changes.'
      },
      { type: 'h', text: 'Reduced motion' },
      {
        type: 'p',
        text: 'Sections accept a reduced-motion flag (defaulting to the operating-system preference). When active, shaders and canvases pause or render static, marquees, logo loops, rotating text and magnet effects stop, and CSS animations are halted with the .is-reduced class. Content never depends on motion to become visible.'
      },
      { type: 'h', text: 'Performance tiers' },
      {
        type: 'list',
        items: [
          'Light — DOM/CSS and GPU-light effects; safe to use several per page.',
          'Medium — a single animated surface or continuous loop; fine as a focal section.',
          'Heavy — mounts a WebGL or canvas surface (Aurora, Silk, CircularGallery…). Use at most one per viewport and keep DPR capped.'
        ]
      },
      { type: 'h', text: 'Section catalogue' },
      sectionTable,
      { type: 'h', text: 'Exporting a section' },
      {
        type: 'p',
        text: 'Exports contain our own glue code and your content: the usage example (JSX), tokens CSS, config JSON, the full SectionRenderer.jsx and sections.css, the official install commands for the React Bits the section imports, and a licence notice. To run an export in your own project: install the components with the listed commands, authenticate the registry mapping, copy the glue files into src/sections/, and render the example. React Bits source is never exported by Motion Playground.'
      }
    ]
  },
  {
    slug: 'compose',
    group: 'build',
    title: 'Composition Studio',
    kicker: 'Build',
    summary:
      'Arrange sections into one page, edit each section, share typography and colour tokens, preview three widths, save locally and export a page.',
    blocks: [
      {
        type: 'p',
        text: 'Composition Studio combines Website Sections into a single page. It needs no account, database or backend: the working draft and your named saves live in this browser, and everything is portable through JSON export/import.'
      },
      { type: 'h', text: 'The four builder steps' },
      {
        type: 'steps',
        items: [
          '1 · Arrange — add a section from the grouped picker (capped at 14 sections to keep previews responsive), select a row, reorder with the up/down buttons, or remove it. The combined preview updates immediately and highlights the active section.',
          '2 · Content — edit the active section with the same field controls used on the section detail page. Each section can inherit the shared tokens or switch them off for its own design override.',
          '3 · Shared tokens — set background, ink, accent, display font and radius for the whole composition, with quick palettes and accent swatches. Only sections using shared tokens change.',
          '4 · Export — Composition JSX (renders every section with your content and tokens), config JSON (sections, shared tokens, React Bits install commands), install commands and licence notices. Glue files can be downloaded here too, and the Import a composition config panel validates a pasted or chosen Config JSON (sections, tokens, content) before replacing the canvas; unknown sections are skipped and reported.'
        ]
      },
      { type: 'h', text: 'Saving and restoring' },
      {
        type: 'list',
        items: [
          'The current composition auto-saves as a draft, so a refresh does not lose your work.',
          'Save stores a named snapshot locally (up to the browser localStorage limits). Load restores it; the trash button deletes the selected saved snapshot.',
          'New starter page replaces the canvas with a five-section starter: Aurora hero, spotlight showcase, feature testimonial, spotlight pricing and newsletter CTA.',
          'Config JSON exports include the section ids, content, resolved design tokens and the exact React Bits install commands so the composition can be rebuilt elsewhere.'
        ]
      },
      { type: 'h', text: 'Avoiding motion conflicts' },
      {
        type: 'p',
        text: 'The starter composition deliberately uses one WebGL/canvas hero and DOM/CSS sections below it. When you add sections yourself, keep one Heavy tier section per viewport: two full-width shaders on one screen fight for GPU time on integrated graphics. The preview also offers reduced motion (which passes the flag to every section at once), pause (halts CSS animations and passes paused to applicable components) and replay.'
      },
      {
        type: 'note',
        text: 'Compositions are saved in localStorage under mp.v2.compose.*. Clearing site data removes them, so export config JSON for anything you want to keep.'
      }
    ]
  },
  {
    slug: 'ai-toolkit',
    group: 'quality',
    title: 'AI Toolkit for coding agents',
    kicker: 'Quality & release',
    summary:
      'Twelve portable Agent Skills, seven full-page workflows, agent-specific install paths for OpenCode, Codex and Hermes, and a machine-readable registry.',
    blocks: [
      {
        type: 'p',
        text: 'The AI Toolkit packages the knowledge in this repository — which React Bits exist, which props are real, how sections combine, what the performance and accessibility limits are and how to export lawfully — as agent skills following the Agent Skills convention: a folder per skill containing SKILL.md with YAML frontmatter (name + description) and progressive-disclosure instructions.'
      },
      { type: 'h', text: 'Agent formats' },
      {
        type: 'table',
        columns: ['Agent', 'Status', 'Project path', 'User path', 'Notes'],
        rows: AGENTS.map((agent) => [agent.name, agent.status, agent.projectPath, agent.userPath, agent.install])
      },
      {
        type: 'list',
        items: [
          'OpenCode loads project skills from .opencode/skills/<skill-id>/SKILL.md automatically (YAML name + description, then markdown instructions).',
          'Codex / OpenAI agents load repository skills from .agents/skills/<skill-id>/SKILL.md, or personal skills from ~/.agents/skills/.',
          'Hermes loads personal skills from ~/.hermes/skills/; ready-to-copy folders are generated under skills/hermes/ in this repository.',
          'Global agent configuration files are never modified by this repository: project paths are committed, personal paths are copy-only.'
        ]
      },
      { type: 'h', text: 'Generate and verify' },
      {
        type: 'code',
        text: 'node scripts/generate-ai-skills.mjs\n# writes:\n#   .opencode/skills/<skill-id>/SKILL.md     (12 files)\n#   .agents/skills/<skill-id>/SKILL.md       (12 files)\n#   skills/hermes/<skill-id>/SKILL.md        (12 files)\n#   AI_SKILLS_REGISTRY.json                 (machine-readable registry)'
      },
      {
        type: 'p',
        text: 'The generator is deterministic and validated: every component referenced by a skill must exist in the installed catalogue and every section must exist in src/data/sections.js, otherwise generation fails. The AI Toolkit page shows the live registry and lets you preview or download each skill file.'
      },
      { type: 'h', text: 'Skills' },
      skillTable,
      { type: 'h', text: 'Workflows' },
      workflowTable,
      { type: 'h', text: 'Using the registry from an agent' },
      {
        type: 'code',
        text: '# Point your agent at the registry and ask it to look up a skill\nRead AI_SKILLS_REGISTRY.json, find the skill whose triggers match my task,\nfollow its steps, install only the listed React Bits with the official\ncommands, then run the verification checks before claiming completion.'
      },
      {
        type: 'links',
        items: [
          { label: 'Open the AI Toolkit', to: '/ai-toolkit' },
          { label: 'AI Toolkit guide (AI_SKILLS_GUIDE.md)', to: '/docs/ai-toolkit' }
        ]
      }
    ]
  },
  {
    slug: 'performance',
    group: 'quality',
    title: 'Performance & target hardware',
    kicker: 'Quality & release',
    summary:
      'How V2 stays smooth on integrated graphics and phones: lazy routes and previews, adaptive DPR, WebGL fallbacks, offscreen and background pausing, cleanup and honest measurement.',
    blocks: [
      {
        type: 'p',
        text: 'The target machine is modest by design: Windows 11, Intel Core i5-10505, Intel UHD Graphics 630 and 16 GB RAM — plus phones and tablets with far less GPU headroom. V2 therefore treats heavy animation as something to budget, not sprinkle everywhere.'
      },
      { type: 'h', text: 'What V2 does' },
      {
        type: 'list',
        items: [
          'Route-level code splitting: Home, Lab, React Bits, component detail, Studio, Sections, Section detail, Compose, AI Toolkit and Docs are separate lazy chunks. The landing page never downloads the studio or library code.',
          'Sections renderer splitting: SectionRenderer.jsx and the section CSS are loaded lazily through SectionCanvas only when a preview is mounted.',
          'In-view mounting: library and section cards mount their live previews only as they approach the viewport (IntersectionObserver with a small root margin).',
          'Unmount when offscreen: Heavy tier (WebGL/canvas) previews unmount when they leave the viewport so at most a handful of contexts exist at once.',
          'Adaptive quality: shader DPR props are set from device capability (capped around 1.2–1.5) and reduced further on low-power or narrow devices; particle counts, layers and densities are lowered in previews.',
          'WebGL detection: previews check for WebGL support before mounting GPU-heavy components and show a CSS/gradient fallback (never a blank box) inside an error boundary when a context fails.',
          'Pause and reduced motion: the OS prefers-reduced-motion setting and the explicit toggle both pause shaders, stop loops and CSS animations, and disable magnet/tilt/pointer effects.',
          'Visibility: rAF-driven components pause when the tab is hidden; the site Lenis instance is destroyed and recreated with React lifecycle and ScrollTriggers are refreshed per route.',
          'Cleanup: components dispose listeners, observers and WebGL resources on unmount; our hooks remove document listeners and timeouts.',
          'Dependency dedup: one version each of gsap, @gsap/react, motion and react; GSAP is shared between the original experiments and the React Bits components that need it.'
        ]
      },
      { type: 'h', text: 'How we measure' },
      {
        type: 'p',
        text: 'Measurements are recorded in PERFORMANCE_REPORT.md with their method. Production bundle sizes come from the Vite build output. Runtime checks use scripts/performance.mjs against the production preview in headless Chrome: it counts live canvas/WebGL elements, DOM nodes, lazy chunks loaded per route and animation frames while scrolling. Headless Chrome on software rendering is explicitly labelled synthetic — it is useful for comparing before/after and for catching regressions, not as a stand-in for a physical UHD 630. Numbers from the target hardware are recorded separately when measured on that machine, and anything not measured is listed as not measured.'
      },
      {
        type: 'note',
        text: 'No invented benchmarks: if a figure is not in PERFORMANCE_REPORT.md with a method and date, treat it as unmeasured.'
      }
    ]
  },
  {
    slug: 'accessibility',
    group: 'quality',
    title: 'Accessibility & responsive behaviour',
    kicker: 'Quality & release',
    summary:
      'Keyboard paths, focus visibility, semantics, ARIA state, contrast, reduced motion, touch targets and overflow checks from 320px to 1920px.',
    blocks: [
      {
        type: 'p',
        text: 'Accessibility for an animation platform means the content and controls must work when motion is off, when the pointer is not used, and at every viewport width. The checks below are verified by scripts/quality.mjs, scripts/responsive.mjs and scripts/behavior-nav.mjs, with results recorded in ACCESSIBILITY_REPORT.md.'
      },
      { type: 'h', text: 'Keyboard and focus' },
      {
        type: 'list',
        items: [
          'A skip link precedes the navigation; main content is focusable and labelled.',
          'The mobile menu traps nothing: Escape closes it, the trigger exposes aria-expanded, and focus-visible rings use the chartreuse accent on every control.',
          'Library and section grids support arrow keys, Home and End between card links; / focuses search and Escape clears it.',
          'Tabs (section workbench, studio export formats, composition builder steps) use role="tablist" / role="tab" with aria-selected and controlled panels.',
          'Toggles expose aria-pressed; icon-only buttons carry aria-label; live result counts use role="status" and errors use role="alert".'
        ]
      },
      { type: 'h', text: 'Reduced motion' },
      {
        type: 'p',
        text: 'With prefers-reduced-motion: reduce, the site disables Lenis smooth scrolling and page-cover transitions, CSS animations and transitions are neutralised, React Bits shaders and canvases receive paused or reduced settings, Counter and text reveals show final states immediately, and galleries stop auto-scrolling. Each section and component documents its specific fallback.'
      },
      { type: 'h', text: 'Responsive widths' },
      {
        type: 'table',
        columns: ['Width', 'Focus of the check'],
        rows: [
          ['320px', 'Smallest supported width: no horizontal overflow, nav fits, touch targets wrap'],
          ['375 / 390px', 'Phone portrait: mobile menu with all 11 experiments and library links, single-column cards, stacked CTAs'],
          ['768px', 'Tablet portrait: two-column grids, section container queries at 680px, preview device widths'],
          ['1024px', 'Small laptop: navigation CTA hides, library grid adapts'],
          ['1280 / 1440px', 'Desktop: three-column grids, sticky composition builder, studio side-by-side panels'],
          ['1920px', 'Wide desktop: content max-width holds, no stretched previews or overflow']
        ]
      },
      { type: 'h', text: 'Contrast and interaction' },
      {
        type: 'list',
        items: [
          'Text over shader backgrounds sits above a scrim tuned for the brightest animation frame; accent surfaces switch text colour automatically for contrast.',
          'Hover-only feedback (spotlight, glare, tilt) has focus-visible and tap equivalents; flip cards flip on click rather than hover.',
          'The mosaic lightbox closes on Escape and backdrop click and returns focus to the trigger.'
        ]
      }
    ]
  },
  {
    slug: 'licensing',
    group: 'reference',
    title: 'Licensing & export rules',
    kicker: 'Reference',
    summary:
      'React Bits is MIT + Commons Clause v1.0. Here is what that allows, what it forbids, and exactly what Motion Playground will and will not export.',
    blocks: [
      {
        type: 'p',
        text: `React Bits is © 2026 David Haz and licensed under ${UPSTREAM.license}. The full upstream licence text and the inspected commit (${UPSTREAM.commit}) are recorded in LICENSE_NOTICES.md; the upstream repository is ${UPSTREAM.repository}.`
      },
      { type: 'h', text: 'What you may do' },
      {
        type: 'list',
        items: [
          'Use React Bits components inside your own application, website, SaaS or client product, including commercial products, provided the copyright and licence notice is retained.',
          'Modify the components for your own product as the MIT licence permits, subject to the Commons Clause.',
          'Copy, install and use the Motion Playground glue code (SectionRenderer.jsx, sections.css, usage examples, studio exports, config files) in your projects.'
        ]
      },
      { type: 'h', text: 'What you may not do' },
      {
        type: 'list',
        items: [
          'Sell, sublicense, host, or redistribute React Bits components themselves — including as a UI kit, template pack, component marketplace item or competing library.',
          'Use the components to build a product whose value lies substantially in the components rather than your application.',
          'Remove or hide the licence notices in exported files.'
        ]
      },
      { type: 'h', text: 'What exports contain' },
      {
        type: 'table',
        columns: ['Export', 'Contains', 'Never contains'],
        rows: [
          ['Studio usage snippet', 'JSX with your props, install command, dependency list, notice', 'React Bits source files'],
          ['Studio config JSON', 'Component id, prop values, schema version', 'Component source'],
          ['Section export', 'Example JSX, tokens CSS, config, SectionRenderer.jsx, sections.css, install commands, notice', 'src/reactbits/**'],
          ['Composition export', 'Page JSX, config, install commands, glue files, notices', 'src/reactbits/**'],
          ['Skill files & registry', 'Instructions, verified prop lists, install commands, paths', 'Component source']
        ]
      },
      {
        type: 'note',
        tone: 'warn',
        text: 'This page summarises the licence for practical use and is not legal advice. Read LICENSE_NOTICES.md and the upstream LICENSE file before commercial redistribution.'
      }
    ]
  },
  {
    slug: 'exports',
    group: 'reference',
    title: 'Using exports in your project',
    kicker: 'Reference',
    summary:
      'A step-by-step recipe for taking a studio snippet, section export or composition export into a fresh React project, plus common pitfalls.',
    blocks: [
      { type: 'h', text: '1 · Prepare a React + Vite project' },
      {
        type: 'code',
        text: 'npm create vite@latest my-site -- --template react\ncd my-site\nnpm install\n# Tailwind is NOT required for the JS-CSS variants.\n# Add the official registry mapping to components.json:\n# {\n#   "registries": {\n#     "@react-bits": "https://reactbits.dev/r/{name}.json"\n#   }\n# }'
      },
      { type: 'h', text: '2 · Install the React Bits the export lists' },
      {
        type: 'code',
        text: '# Studio: each export lists its one command.\n# Sections and compositions: the Install tab lists every component plus:\nnpm install gsap @gsap/react motion\n# then, for each component:\nnpx shadcn@latest add @react-bits/<Component>-JS-CSS'
      },
      { type: 'h', text: '3 · Copy the glue files' },
      {
        type: 'list',
        items: [
          'SectionRenderer.jsx → src/sections/SectionRenderer.jsx (imports React Bits from your shadcn alias — configure "@" in vite.config.js / jsconfig.json to point at src, which shadcn sets up).',
          'sections.css → src/sections/sections.css (concatenation of our three section stylesheets).',
          'Your example (hero-aurora.example.jsx) → import it and render inside your app.'
        ]
      },
      { type: 'h', text: '4 · Check it in the browser' },
      {
        type: 'list',
        items: [
          'Run the dev server and confirm the section renders with the same content as the preview.',
          'Resize to 390px, 768px and 1440px — the section responds to its container, so a full-width wrapper shows the same breakpoints as the tablet/mobile previews.',
          'Enable “Reduce motion” in the OS or your DevTools rendering tab and confirm motion stops while content remains.',
          'Check the console for errors; the previews in Motion Playground mount the same glue and components.'
        ]
      },
      { type: 'h', text: 'Pitfalls' },
      {
        type: 'list',
        items: [
          'Forgetting the registry mapping: npx shadcn add @react-bits/... fails with an unknown registry error until "@react-bits" is mapped.',
          'Missing runtime dependencies: GSAP-driven components need gsap; Motion-driven ones need motion. The Install tab lists them.',
          'Importing sections.css before Tailwind reset or a global reset that overrides .sx variables. Keep .sx-frame as the section wrapper so custom properties resolve.',
          'Running two Heavy (canvas/WebGL) sections in the same viewport on integrated graphics: choose one focal shader.'
        ]
      }
    ]
  },
  {
    slug: 'troubleshooting',
    group: 'reference',
    title: 'Troubleshooting & limitations',
    kicker: 'Reference',
    summary:
      'Known limitations, honest answers to “why is this not here”, and fixes for common issues with previews, fullscreen, storage and routing.',
    blocks: [
      { type: 'h', text: 'Previews' },
      {
        type: 'list',
        items: [
          'A preview shows a loading placeholder: it mounts lazily as the card approaches the viewport. Scroll slightly or wait for the chunk to load.',
          'A preview shows “Preview unavailable”: the component threw while mounting (most often WebGL unavailable in a headless/VM browser). Open the detail page for the error message and fallback guidance.',
          'Motion does not play: check the OS reduced-motion setting, the studio Pause control and the reduced-motion toggles.',
          'Fullscreen does nothing: browsers require a user gesture and may block fullscreen in embedded/headless contexts; the UI reports this instead of failing silently.'
        ]
      },
      { type: 'h', text: 'Storage and routing' },
      {
        type: 'list',
        items: [
          'Favourites, presets, drafts and saves live in localStorage under mp.v2.*. Private windows or cleared site data reset them.',
          'The site uses hash routing (#/sections/hero-aurora). Deep links and refreshes work on any static host without server rewrite rules.',
          'If a hash points at a missing section, component or skill, the page shows an explicit “not found” state with a way back instead of a blank screen.'
        ]
      },
      { type: 'h', text: 'Known limitations' },
      {
        type: 'list',
        items: [
          'The library is a curated, lawful JS-CSS collection of genuine React Bits, not all 242 registry entries; TypeScript/Tailwind variants are not installed in this JavaScript project.',
          'Some upstream components have no CSS file (AnimatedContent, BlurText, ClickSpark, CountUp, Magnet, SplitText) and exports account for that.',
          'Pause/resume semantics vary by component: libraries with their own animation loop are paused through their paused/enabled prop where exposed; purely static components disable transport because toggling it would do nothing.',
          'Performance figures from headless Chrome are synthetic; see PERFORMANCE_REPORT.md for what was measured on physical hardware and what remains unmeasured.',
          'The AI skill files follow the Agent Skills SKILL.md convention; agents that do not read SKILL.md folders can still consume AI_SKILLS_REGISTRY.json or the prompt templates.'
        ]
      }
    ]
  }
]

export const DOC_BY_SLUG = Object.fromEntries(DOCS.map((doc) => [doc.slug, doc]))
export const DOC_INDEX = DOCS.map((doc, index) => ({ slug: doc.slug, title: doc.title, kicker: doc.kicker, group: doc.group, summary: doc.summary, index }))
