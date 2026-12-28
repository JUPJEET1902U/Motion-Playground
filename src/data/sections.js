/**
 * Website section library metadata, default content and editable field schemas.
 * Content is plain data: every field declared here is rendered as a live control
 * in the Section detail page and in the Composition Studio, and is included in
 * exported config files.
 */

import { ART_NAMES } from '../reactbits/artwork.js'
import { REACT_BITS, UPSTREAM } from '../reactbits/catalog.js'

export const SECTION_CATEGORIES = [
  { id: 'hero', label: 'Cinematic heroes', plural: 'Cinematic hero' },
  { id: 'showcase', label: 'Product showcases', plural: 'Product showcase' },
  { id: 'portfolio', label: 'Interactive portfolios', plural: 'Interactive portfolio' },
  { id: 'navigation', label: 'Animated navigation', plural: 'Animated navigation' },
  { id: 'pricing', label: 'Pricing', plural: 'Pricing' },
  { id: 'testimonials', label: 'Testimonials', plural: 'Testimonials' },
  { id: 'gallery', label: 'Image galleries', plural: 'Image gallery' },
  { id: 'landing', label: 'Business landing pages', plural: 'Business landing page' },
  { id: 'footer', label: 'Creative footers', plural: 'Creative footer' },
  { id: 'cta', label: 'Call to action', plural: 'CTA' }
]

export const CATEGORY_BY_ID = Object.fromEntries(SECTION_CATEGORIES.map((entry) => [entry.id, entry]))

const list = (key, label, hint) => ({ key, label, type: 'list', hint })
const text = (key, label, hint) => ({ key, label, type: 'text', hint })
const area = (key, label, hint) => ({ key, label, type: 'textarea', hint })
const select = (key, label, options) => ({ key, label, type: 'select', options })

const ART_FIELD = select('set', 'Artwork set', ART_NAMES)

const RAW_SECTIONS = [
  /* ------------------------------------------------------------------ heroes */
  {
    id: 'hero-aurora',
    name: 'Aurora Cinematic',
    category: 'hero',
    description: 'A dark, full-bleed hero with an Aurora shader field, SplitText headline, magnetic primary button and StarBorder secondary action.',
    tags: ['dark', 'shader', 'split text', 'magnetic'],
    bits: ['Aurora', 'SplitText', 'ShinyText', 'Magnet', 'StarBorder'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('subtitle', 'Subtitle'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
      list('stats', 'Stats', 'One per line: Value | Label')
    ],
    content: {
      eyebrow: 'Motion Studio — 2026',
      title: 'Interfaces that feel alive.',
      subtitle: 'We design and build motion-led websites, product launches and brand systems that people remember.',
      primaryCta: 'Start a project',
      secondaryCta: 'See the work',
      stats: ['120+ | Launches shipped', '4.9/5 | Client rating', '9 yrs | Making things move']
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 20 }
  },
  {
    id: 'hero-silk',
    name: 'Silk Monolith',
    category: 'hero',
    description: 'A minimal, cinematic hero: flowing Silk shader backdrop, oversized serif headline, sparse corner metadata and two quiet actions.',
    tags: ['dark', 'shader', 'serif', 'minimal'],
    bits: ['Silk', 'ShinyText', 'AnimatedContent'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline', 'Line breaks are preserved'),
      area('subtitle', 'Subtitle'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
      list('meta', 'Corner meta', 'One short line each')
    ],
    content: {
      eyebrow: 'Berlin — Est. 2019',
      title: 'Quietly\nunforgettable.',
      subtitle: 'An independent studio for brands that would rather be felt than shouted about.',
      primaryCta: 'View selected work',
      secondaryCta: 'Our approach',
      meta: ['Scroll to explore', '52.5200° N, 13.4050° E', 'Brand · Digital · Film']
    },
    design: { bg: '#05060a', ink: '#f4f1ea', accent: '#6fe3ff', font: 'serif', radius: 18 }
  },
  {
    id: 'hero-editorial',
    name: 'Editorial Split',
    category: 'hero',
    description: 'A light, typographic hero: serif headline, RotatingText line, tilted artwork card and a caption strip. Pairs ivory with coral.',
    tags: ['light', 'serif', 'editorial', 'rotating text'],
    bits: ['RotatingText', 'ShinyText', 'TiltedCard'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('rotatingLead', 'Rotating lead-in'),
      list('rotatingWords', 'Rotating words'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
      text('caption', 'Caption'),
      ART_FIELD
    ],
    content: {
      eyebrow: 'Independent design studio',
      title: 'Brands with a pulse.',
      body: 'Strategy, identity and websites for teams who believe the details are the design.',
      rotatingLead: 'We make',
      rotatingWords: ['brands', 'websites', 'products', 'films'],
      primaryCta: 'Start a project',
      secondaryCta: 'Showreel',
      caption: 'Selected work — 2024 / 26',
      set: 'Citrus'
    },
    design: { bg: '#f2ede2', ink: '#16130f', accent: '#ff5a36', font: 'serif', radius: 22 }
  },

  /* --------------------------------------------------------------- showcases */
  {
    id: 'showcase-spotlight',
    name: 'Spotlight Features',
    category: 'showcase',
    description: 'A three-column product feature grid built on SpotlightCard, with an animated header and an arrow-link action.',
    tags: ['dark', 'cards', 'spotlight', 'features'],
    bits: ['SpotlightCard', 'AnimatedContent'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      list('features', 'Features', 'One per line: Number :: Title | Description'),
      text('ctaLabel', 'Action label')
    ],
    content: {
      eyebrow: 'Why Northwind',
      title: 'Everything you need to launch with motion.',
      body: 'A composable system of sections, components and studio-tuned presets — built for teams that care how things move.',
      features: [
        '01 :: Frame-perfect canvas | GPU-friendly shaders that stay smooth on integrated graphics.',
        '02 :: Studio-tuned presets | Adjust motion, colour and density live, then export the exact config.',
        '03 :: Ship-ready sections | Copy a section, install only the components it uses, go live in minutes.'
      ],
      ctaLabel: 'Explore the toolkit'
    },
    design: { bg: '#0a0c10', ink: '#f4f1ea', accent: '#8a78ff', font: 'sans', radius: 24 }
  },
  {
    id: 'showcase-tilted',
    name: 'Tilted Product',
    category: 'showcase',
    description: 'A product spotlight with a 3D TiltedCard hero image, specification rows, price block and StarBorder pre-order action.',
    tags: ['dark', 'product', 'tilted card', 'specs'],
    bits: ['TiltedCard', 'StarBorder', 'AnimatedContent'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      list('specs', 'Specs', 'One per line: Label | Value'),
      text('priceLabel', 'Price label'),
      text('ctaLabel', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
      text('badge', 'Card badge'),
      ART_FIELD
    ],
    content: {
      eyebrow: 'New — 2026',
      title: 'Aperture One. See the light differently.',
      body: 'A pocket-sized display with a 120 Hz LTPO panel, 2,400 nits of peak brightness and a titanium body that weighs less than your phone.',
      specs: [
        'Display | 6.3" LTPO OLED · 120 Hz',
        'Brightness | 2,400 nits peak',
        'Battery | 42 hours typical use',
        'Body | Grade 5 titanium · 168 g'
      ],
      priceLabel: 'From €1,290',
      ctaLabel: 'Pre-order now',
      secondaryCta: 'Full specs',
      badge: 'Aperture One',
      set: 'Night'
    },
    design: { bg: '#0b0d12', ink: '#f4f1ea', accent: '#ff6b4a', font: 'sans', radius: 26 }
  },

  /* --------------------------------------------------------------- portfolio */
  {
    id: 'portfolio-chroma',
    name: 'Chroma Grid Portfolio',
    category: 'portfolio',
    description: 'A filterable portfolio grid powered by ChromaGrid, with pointer-tracking spotlight reveals and category chips that really filter the work.',
    tags: ['dark', 'grid', 'filterable', 'spotlight'],
    bits: ['ChromaGrid'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('ctaLabel', 'Action label'),
      list('works', 'Works', 'One per line: Project title | Category')
    ],
    content: {
      eyebrow: 'Selected work',
      title: 'Work that earns a second look.',
      body: 'Identity, web and motion projects for ambitious teams. Hover a card — the grid reacts to your pointer.',
      ctaLabel: 'Start a project',
      works: [
        'Northwind OS | Identity',
        'Halcyon Bank | Web',
        'Orbital Type | Motion',
        'Field Notes | Identity',
        'Lumen Health | Web',
        'Soft Machine | Motion'
      ]
    },
    design: { bg: '#08090d', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 22 }
  },
  {
    id: 'portfolio-glass',
    name: 'Tilted Case Studies',
    category: 'portfolio',
    description: 'Three large TiltedCard case-study covers in a serif-led layout. Cards tilt in 3D, show a tooltip and flip for a back face.',
    tags: ['dark', 'serif', '3d', 'tilted card'],
    bits: ['TiltedCard', 'ShinyText', 'AnimatedContent'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      list('projects', 'Projects', 'One per line: Name | Disciplines | Year')
    ],
    content: {
      eyebrow: 'Case studies',
      title: 'Three worlds, built to move.',
      body: 'Each project pairs a strong typographic idea with restrained motion. Hover or tap a card to tilt it.',
      projects: [
        'Halcyon — Identity | Brand system, Web | 2026',
        'Orbital — Launch | 3D, Motion | 2025',
        'Citrus — Press | Packaging, Web | 2025'
      ]
    },
    design: { bg: '#05060a', ink: '#f4f1ea', accent: '#b497cf', font: 'serif', radius: 24 }
  },

  /* -------------------------------------------------------------- navigation */
  {
    id: 'nav-pill',
    name: 'Pill Navbar',
    category: 'navigation',
    description: 'A floating pill navigation built on PillNav with a sliding indicator, spring highlight, brand mark, CTA and a short hero strip beneath.',
    tags: ['dark', 'navbar', 'pill nav', 'interactive'],
    bits: ['PillNav', 'StarBorder'],
    fields: [
      text('brand', 'Brand'),
      list('links', 'Nav links', 'One per line'),
      text('ctaLabel', 'CTA label'),
      area('title', 'Hero headline'),
      area('subtitle', 'Hero subtitle')
    ],
    content: {
      brand: 'Halcyon',
      links: ['Work', 'Studio', 'Journal', 'Contact'],
      ctaLabel: "Let's talk",
      title: 'Design that moves with you.',
      subtitle: 'A pill navigation built on React Bits PillNav. Click a link — the highlight glides with a soft spring.'
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#6fe3ff', font: 'sans', radius: 20 }
  },
  {
    id: 'nav-staggered',
    name: 'Staggered Overlay Menu',
    category: 'navigation',
    description: 'A contained StaggeredMenu overlay: open the menu button to unfold a staggered panel with numbered links and socials.',
    tags: ['dark', 'overlay', 'menu', 'interactive'],
    bits: ['StaggeredMenu'],
    fields: [
      text('brand', 'Brand'),
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('subtitle', 'Subtitle'),
      list('menuItems', 'Menu items', 'One per line'),
      list('socials', 'Social links', 'One per line')
    ],
    content: {
      brand: 'Atelier North',
      eyebrow: 'Independent creative studio',
      title: 'A studio for digital craft.',
      subtitle: 'Open the menu in the top-right corner — the staggered overlay unfolds inside this frame.',
      menuItems: ['Projects', 'Studio', 'Journal', 'Contact'],
      socials: ['Instagram', 'Dribbble', 'LinkedIn']
    },
    design: { bg: '#0d0d10', ink: '#f4f1ea', accent: '#ff6b4a', font: 'serif', radius: 24 }
  },
  {
    id: 'nav-gooey',
    name: 'Gooey Navbar',
    category: 'navigation',
    description: 'A playful GooeyNav with liquid particle bursts between items, paired with a brand mark, CTA and a confident hero line.',
    tags: ['dark', 'navbar', 'gooey', 'interactive'],
    bits: ['GooeyNav', 'Magnet'],
    fields: [
      text('brand', 'Brand'),
      list('links', 'Nav links', 'One per line'),
      text('ctaLabel', 'CTA label'),
      area('title', 'Hero headline'),
      area('subtitle', 'Hero subtitle')
    ],
    content: {
      brand: 'Lumen',
      links: ['Home', 'Work', 'About', 'Contact'],
      ctaLabel: 'Start a project',
      title: 'Good ideas go round.',
      subtitle: 'A gooey navigation with particle bursts between items. Click any link in the nav above.'
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 20 }
  },

  /* ----------------------------------------------------------------- pricing */
  {
    id: 'pricing-spotlight',
    name: 'Spotlight Pricing',
    category: 'pricing',
    description: 'Three SpotlightCards with a working monthly / yearly billing switch, parsed plan data, feature checklists and a featured plan.',
    tags: ['dark', 'pricing', 'toggle', 'spotlight'],
    bits: ['SpotlightCard', 'StarBorder'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('monthlyLabel', 'Monthly label'),
      text('yearlyLabel', 'Yearly label'),
      text('yearlyNote', 'Yearly badge'),
      text('featured', 'Featured plan name'),
      list('plans', 'Plans', 'One per line: Name | Monthly price | Yearly price | Blurb | Feature, Feature, Feature'),
      text('ctaLabel', 'Button label'),
      text('footnote', 'Footnote')
    ],
    content: {
      eyebrow: 'Pricing',
      title: 'Simple plans. Serious motion.',
      body: 'Start free, upgrade when your team is ready. Every plan includes the studio and code export.',
      monthlyLabel: 'Monthly',
      yearlyLabel: 'Yearly',
      yearlyNote: 'Save 20%',
      featured: 'Studio',
      plans: [
        'Starter | 0 | 0 | For side projects and learning. | 1 project, 12 core components, Studio presets, Community support',
        'Studio | 24 | 19 | For product teams shipping motion. | Unlimited projects, All 33 React Bits components, Saved presets & configs, Priority support',
        'Agency | 79 | 63 | For studios delivering client work. | Everything in Studio, 5 team seats, Client hand-off exports, Shared composition library'
      ],
      ctaLabel: 'Choose plan',
      footnote: 'Prices in USD per editor / month. No credit card required for Starter.'
    },
    design: { bg: '#08090c', ink: '#f4f1ea', accent: '#8a78ff', font: 'sans', radius: 24 }
  },
  {
    id: 'pricing-starborder',
    name: 'StarBorder Pricing',
    category: 'pricing',
    description: 'A light-on-ink two-plan layout with a billing toggle, moving-border featured card and a genuine StarBorder call to action.',
    tags: ['dark', 'serif', 'pricing', 'starborder'],
    bits: ['StarBorder', 'SpotlightCard'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('featured', 'Featured plan name'),
      list('plans', 'Plans', 'One per line: Name | Monthly price | Yearly price | Tagline | Feature, Feature, Feature'),
      text('ctaLabel', 'Button label'),
      text('guarantee', 'Guarantee note')
    ],
    content: {
      eyebrow: 'Plans',
      title: 'Pick a lane. Change it whenever.',
      body: 'Two plans, no surprises. Switch billing to see yearly pricing.',
      featured: 'Studio',
      plans: [
        'Solo | 12 | 9 | For freelancers who ship. | 3 projects, 20 components, Studio presets, Config export',
        'Studio | 39 | 31 | For teams building together. | Unlimited projects, All 33 components, Section library, Composition studio, Priority support'
      ],
      ctaLabel: 'Get started',
      guarantee: '14-day money-back guarantee · Cancel anytime'
    },
    design: { bg: '#0b0b0e', ink: '#f4f1ea', accent: '#ff6b4a', font: 'serif', radius: 22 }
  },

  /* -------------------------------------------------------------- testimonials */
  {
    id: 'testimonials-marquee',
    name: 'Wall of Love',
    category: 'testimonials',
    description: 'Two counter-scrolling rows of testimonial cards that pause on hover, fall back to a static grid with reduced motion, and adapt to the container width.',
    tags: ['dark', 'marquee', 'quotes', 'css motion'],
    bits: [],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      list('quotes', 'Testimonials', 'One per line: “Quote” | Name | Role, Company')
    ],
    content: {
      eyebrow: 'Wall of love',
      title: 'Teams ship faster with motion.',
      body: 'Hover to pause the wall. Here is what designers, developers and founders say after switching.',
      quotes: [
        '“We replaced three animation libraries with one studio. Our launch page shipped a week early.” | Maya Lindqvist | Head of Product, Northwind',
        '“The React Bits library is the first place I go when a hero needs personality.” | Jonas Weber | Design Engineer, Halcyon',
        '“Our clients literally hover over the pricing cards for fun. Conversion is up 18%.” | Priya Raman | Founder, Orbital',
        '“Finally a motion workflow that respects prefers-reduced-motion out of the box.” | Tomás Silva | Accessibility Lead, Lumen',
        '“I tuned a Silk hero in ten minutes and exported the config to our repo. Magic.” | Elin Sørensen | Creative Director, Atelier North',
        '“The generated JSX snippets are accurate, which never happens with design tools.” | Daniel Okafor | Staff Engineer, Field Notes'
      ]
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 20 }
  },
  {
    id: 'testimonials-feature',
    name: 'Featured Story',
    category: 'testimonials',
    description: 'A customer story with a large serif pull quote, animated CountUp metric, LogoLoop brand strip and two supporting quotes.',
    tags: ['dark', 'serif', 'count up', 'logo loop'],
    bits: ['CountUp', 'LogoLoop'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('quote', 'Pull quote'),
      text('author', 'Author'),
      text('role', 'Role'),
      text('metric', 'Metric (number)'),
      text('metricSuffix', 'Metric suffix'),
      text('metricLabel', 'Metric label'),
      list('brands', 'Brand strip', 'One wordmark per line'),
      list('quotes', 'Supporting quotes', 'One per line: “Quote” | Name | Role')
    ],
    content: {
      eyebrow: 'Customer story',
      title: 'How Northwind cut review cycles by 240%.',
      quote: '“Motion used to be the last, scariest step of a launch. Now designers tune it in the studio, engineers copy the exact config, and nothing gets lost in translation.”',
      author: 'Maya Lindqvist',
      role: 'Head of Product, Northwind',
      metric: '240',
      metricSuffix: '%',
      metricLabel: 'faster creative reviews',
      brands: ['HALCYON', 'ORBITAL', 'LUMEN', 'FIELD NOTES', 'ATELIER NORTH', 'SOFT MACHINE'],
      quotes: [
        '“The studio is now part of our definition of done.” | Jonas Weber | Design Engineer',
        '“We pause offscreen canvases by default. Battery life thanks us.” | Tomás Silva | Accessibility Lead'
      ]
    },
    design: { bg: '#0c0d11', ink: '#f4f1ea', accent: '#6fe3ff', font: 'serif', radius: 22 }
  },

  /* ------------------------------------------------------------------ gallery */
  {
    id: 'gallery-circular',
    name: 'Circular Gallery',
    category: 'gallery',
    description: 'A draggable 3D CircularGallery of locally generated artwork, with snap, autoplay, captions and a built-in lightbox.',
    tags: ['dark', 'gallery', 'webgl', 'draggable'],
    bits: ['CircularGallery'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('hint', 'Hint label'),
      ART_FIELD
    ],
    content: {
      eyebrow: 'Gallery',
      title: 'Selected frames, in the round.',
      body: 'Drag, scroll or swipe to move through the collection. Click a frame to open it full size.',
      hint: 'Drag or scroll',
      set: 'Aurora'
    },
    design: { bg: '#06070a', ink: '#f4f1ea', accent: '#6fe3ff', font: 'sans', radius: 20 }
  },
  {
    id: 'gallery-mosaic',
    name: 'Editorial Mosaic',
    category: 'gallery',
    description: 'An asymmetric six-frame mosaic with hover zoom, captions and an accessible lightbox (Escape to close) rendered from local artwork.',
    tags: ['dark', 'mosaic', 'lightbox', 'editorial'],
    bits: [],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('caption', 'Caption strip'),
      ART_FIELD
    ],
    content: {
      eyebrow: 'Archive',
      title: 'A year in six frames.',
      body: 'An editorial mosaic of recent studio experiments. Click any frame to enlarge it.',
      caption: 'Colour studies — 2024 / 26',
      set: 'Violet'
    },
    design: { bg: '#08090c', ink: '#f4f1ea', accent: '#d7ff5f', font: 'serif', radius: 16 }
  },

  /* ------------------------------------------------------------------ landing */
  {
    id: 'landing-saas',
    name: 'SaaS Launch Page',
    category: 'landing',
    description: 'A compact SaaS landing page: mini navigation, DotGrid-backed hero, trust logos via LogoLoop, feature row and a closing CTA band.',
    tags: ['dark', 'landing', 'saas', 'logo loop'],
    bits: ['DotGrid', 'AnimatedContent', 'LogoLoop', 'StarBorder'],
    fields: [
      text('brand', 'Brand'),
      list('navLinks', 'Nav links', 'One per line'),
      text('announcement', 'Announcement'),
      area('title', 'Headline'),
      area('subtitle', 'Subtitle'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
      list('logos', 'Trust logos', 'One wordmark per line'),
      list('features', 'Features', 'One per line: Title | Text'),
      text('ctaTitle', 'Closing headline'),
      text('ctaLabel', 'Closing button')
    ],
    content: {
      brand: 'Northwind',
      navLinks: ['Product', 'Pricing', 'Docs', 'Blog'],
      announcement: 'New — Motion 2.0 is here. Read the notes →',
      title: 'Ship interfaces that feel alive.',
      subtitle: 'The all-in-one motion platform for product teams. Build, tune and ship with a library of genuine React Bits components.',
      primaryCta: 'Start free',
      secondaryCta: 'Book a demo',
      logos: ['HALCYON', 'ORBITAL', 'LUMEN', 'FIELD NOTES', 'SOFT MACHINE'],
      features: [
        'Composable sections | Launch pages from ready-made cinematic blocks.',
        'Live studio | Tune every prop, save presets and export exact configs.',
        'AI-ready | Skills for OpenCode, Codex and Hermes ship in the repo.'
      ],
      ctaTitle: 'Ready to ship motion?',
      ctaLabel: 'Start free'
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 22 }
  },
  {
    id: 'landing-studio',
    name: 'Creative Studio Page',
    category: 'landing',
    description: 'An ivory editorial landing page for a studio: serif hero, numbered services, hover-zoom work strip, count-up facts and a bold closing line.',
    tags: ['light', 'serif', 'landing', 'editorial'],
    bits: ['CountUp', 'ShinyText'],
    fields: [
      text('brand', 'Brand'),
      list('navLinks', 'Nav links', 'One per line'),
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('subtitle', 'Subtitle'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
      list('services', 'Services', 'One per line: Title | Text'),
      list('works', 'Work strip', 'One per line: Title | Tag'),
      text('note', 'Closing note'),
      ART_FIELD
    ],
    content: {
      brand: 'Field Notes',
      navLinks: ['Work', 'Services', 'Studio', 'Contact'],
      eyebrow: 'Independent studio — Lisbon & remote',
      title: 'We make brands impossible to ignore.',
      subtitle: 'Strategy, identity and digital experiences for companies with something to say.',
      primaryCta: 'Start a project',
      secondaryCta: 'See the work',
      services: [
        'Strategy | Positioning, naming and voice that give the brand a spine.',
        'Identity | Wordmarks, systems and guidelines built to scale.',
        'Digital | Websites and products with motion baked in from day one.'
      ],
      works: ['Halcyon Rebrand | Identity', 'Orbital Launch | Digital', 'Citrus Press | Packaging', 'Lumen Health | Product'],
      note: 'Currently booking projects for Q3 2026.',
      set: 'Citrus'
    },
    design: { bg: '#f2ede2', ink: '#16130f', accent: '#ff5a36', font: 'serif', radius: 20 }
  },

  /* ------------------------------------------------------------------- footer */
  {
    id: 'footer-gradient',
    name: 'Big Type Footer',
    category: 'footer',
    description: 'A creative footer with an Aurora glow, brand statement, email link, link columns and an oversized display wordmark.',
    tags: ['dark', 'footer', 'shader', 'big type'],
    bits: ['Aurora', 'ShinyText'],
    fields: [
      text('brand', 'Brand'),
      area('tagline', 'Tagline'),
      text('email', 'Email'),
      text('exploreLabel', 'Explore label'),
      list('explore', 'Explore links', 'One per line'),
      text('followLabel', 'Follow label'),
      list('follow', 'Social links', 'One per line'),
      text('bigWord', 'Big wordmark'),
      text('note', 'Bottom note')
    ],
    content: {
      brand: 'Motion Playground',
      tagline: 'Make the web feel alive.',
      email: 'hello@motionplayground.studio',
      exploreLabel: 'Explore',
      explore: ['Home', 'Workbench', 'React Bits', 'Website Sections', 'Animation Studio'],
      followLabel: 'Follow',
      follow: ['Instagram', 'GitHub', 'LinkedIn', 'Dribbble'],
      bigWord: 'MOTION',
      note: '© 2026 Motion Playground. Built with motion in mind.'
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 24 }
  },
  {
    id: 'footer-orbit',
    name: 'Logo Loop Footer',
    category: 'footer',
    description: 'A footer with a working local newsletter form, partner LogoLoop, giant scrolling link marquee and tidy link columns.',
    tags: ['dark', 'footer', 'logo loop', 'newsletter'],
    bits: ['LogoLoop'],
    fields: [
      text('brand', 'Brand'),
      area('tagline', 'Tagline'),
      text('newsletterTitle', 'Newsletter title'),
      text('newsletterNote', 'Newsletter note'),
      text('placeholder', 'Input placeholder'),
      text('buttonLabel', 'Button label'),
      text('successMessage', 'Success message'),
      text('linksLabel', 'Links label'),
      list('links', 'Links', 'One per line'),
      text('socialsLabel', 'Socials label'),
      list('socials', 'Socials', 'One per line'),
      text('note', 'Bottom note')
    ],
    content: {
      brand: 'Orbital',
      tagline: 'Design systems for teams that ship.',
      newsletterTitle: 'Get the monthly dispatch',
      newsletterNote: 'One email a month. No spam, unsubscribe anytime.',
      placeholder: 'you@company.com',
      buttonLabel: 'Subscribe',
      successMessage: 'Thanks — you are on the list.',
      linksLabel: 'Product',
      links: ['Components', 'Sections', 'Studio', 'Changelog'],
      socialsLabel: 'Elsewhere',
      socials: ['GitHub', 'X / Twitter', 'Dribbble'],
      note: '© 2026 Orbital Studio. All rights reserved.'
    },
    design: { bg: '#0b0d12', ink: '#f4f1ea', accent: '#8a78ff', font: 'serif', radius: 24 }
  },

  /* ---------------------------------------------------------------------- cta */
  {
    id: 'cta-starborder',
    name: 'StarBorder Invitation',
    category: 'cta',
    description: 'A centred cohort invitation over an Aurora glow, with a magnetic StarBorder primary button and a quiet text action.',
    tags: ['dark', 'serif', 'starborder', 'shader'],
    bits: ['Aurora', 'Magnet', 'StarBorder'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('ctaLabel', 'Primary button'),
      text('secondaryLabel', 'Secondary action'),
      text('note', 'Note')
    ],
    content: {
      eyebrow: 'Next cohort — March 3',
      title: 'Ready when you are.',
      body: 'Join the next cohort of designers and developers learning to build motion-led interfaces with React Bits and the Motion Playground studio.',
      ctaLabel: 'Reserve your seat',
      secondaryLabel: 'Talk to us',
      note: '12 seats left · Payment plans available'
    },
    design: { bg: '#08090d', ink: '#f4f1ea', accent: '#ff6b4a', font: 'serif', radius: 24 }
  },
  {
    id: 'cta-magnet',
    name: 'Magnet Split CTA',
    category: 'cta',
    description: 'A split call to action: copy and a Magnet-powered button on the left, a ClickSpark panel on the right that sparks on every click.',
    tags: ['dark', 'magnet', 'click spark', 'split'],
    bits: ['Magnet', 'ClickSpark', 'StarBorder'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('ctaLabel', 'Primary button'),
      text('secondaryLabel', 'Secondary action'),
      list('points', 'Checklist', 'One item per line'),
      text('email', 'Email'),
      text('panelLabel', 'Panel label'),
      text('panelText', 'Panel text'),
      ART_FIELD
    ],
    content: {
      eyebrow: 'Let’s build something',
      title: 'Got a project in mind? Pull the button.',
      body: 'Tell us what you are making. We reply within one working day with next steps and a rough plan.',
      ctaLabel: 'Start your project',
      secondaryLabel: 'See pricing',
      points: ['30-minute intro call', 'No obligation, no pitch deck', 'Reply within 24 hours'],
      email: 'studio@halcyon.design',
      panelLabel: 'ClickSpark',
      panelText: 'Click anywhere in this panel — good things spark.',
      set: 'Aurora'
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 24 }
  },
  {
    id: 'cta-newsletter',
    name: 'Newsletter Band',
    category: 'cta',
    description: 'A compact newsletter call to action on an accent band with a validated, functional local subscribe form and success state.',
    tags: ['accent band', 'form', 'newsletter', 'light'],
    bits: ['AnimatedContent'],
    fields: [
      text('eyebrow', 'Eyebrow'),
      area('title', 'Headline'),
      area('body', 'Body'),
      text('placeholder', 'Input placeholder'),
      text('buttonLabel', 'Button label'),
      text('note', 'Note'),
      text('successMessage', 'Success message'),
      text('errorMessage', 'Error message')
    ],
    content: {
      eyebrow: 'Weekly dispatch',
      title: 'One great interface, every Friday.',
      body: 'A short email with one teardown, one component and one idea you can use in your next build.',
      placeholder: 'you@studio.com',
      buttonLabel: 'Subscribe',
      note: 'Join 4,200 designers and developers. No spam, ever.',
      successMessage: 'You’re in! Check your inbox to confirm.',
      errorMessage: 'Please enter a valid email address.'
    },
    design: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 22 }
  }
]

const BIT_BY_NAME = Object.fromEntries(REACT_BITS.map((item) => [item.name, item]))
const TIER_RANK = { Light: 0, Medium: 1, Heavy: 2 }

function tierFor(bits) {
  let rank = 0
  for (const name of bits) {
    const bit = BIT_BY_NAME[name]
    if (bit) rank = Math.max(rank, TIER_RANK[bit.tier] || 0)
  }
  return ['Light', 'Medium', 'Heavy'][rank]
}

export const SECTIONS = RAW_SECTIONS.map((section) => {
  const bits = section.bits.map((name) => BIT_BY_NAME[name]).filter(Boolean)
  const deps = [...new Set(bits.flatMap((bit) => bit.deps || []))]
  const hasArtField = section.fields.some((field) => field.key === 'set')
  return {
    ...section,
    // Sections with switchable offline artwork always expose the art-set picker.
    fields: section.content.set && !hasArtField ? [...section.fields, ART_FIELD] : section.fields,
    categoryLabel: CATEGORY_BY_ID[section.category]?.plural || section.category,
    previewRoute: `/sections/${section.id}`,
    composeRoute: `/compose?section=${section.id}`,
    tier: tierFor(section.bits),
    reactBits: bits.map((bit) => ({
      id: bit.id,
      name: bit.name,
      install: bit.installCommand,
      localPath: bit.localPath,
      registryFile: bit.registryFile
    })),
    dependencies: deps,
    license: UPSTREAM.license
  }
})

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((section) => [section.id, section]))

export function getSection(id) {
  return SECTION_BY_ID[id] || null
}

export function countSectionsByCategory() {
  const counts = Object.fromEntries(SECTION_CATEGORIES.map((entry) => [entry.id, 0]))
  for (const section of SECTIONS) counts[section.category] += 1
  return counts
}

export function defaultContent(section) {
  const copy = {}
  for (const [key, value] of Object.entries(section.content)) copy[key] = Array.isArray(value) ? [...value] : value
  return copy
}

export function defaultDesign(section) {
  return { ...section.design }
}
