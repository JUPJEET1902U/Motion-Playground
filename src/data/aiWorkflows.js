/**
 * Seven end-to-end workflows for the Motion Playground AI toolkit. Each one
 * chains installed React Bits components and Website Sections into a complete
 * page brief with performance, accessibility and export guardrails.
 */

export const WORKFLOWS = [
  {
    id: 'ecommerce',
    name: 'E-commerce Product Page',
    category: 'Commerce',
    goal: 'Launch a single product with a cinematic product stage, interactive detail cards and a friction-free purchase path.',
    description:
      'A conversion-focused product page: one hero product image that tilts and flips for specs, a feature grid that rewards pointer attention, social proof with real ratings, and StarBorder CTAs. Keep purchase actions visible and motion secondary to price and value.',
    difficulty: 'Medium',
    sections: ['nav-pill', 'showcase-tilted', 'showcase-spotlight', 'testimonials-marquee', 'cta-newsletter'],
    reactBits: ['PillNav', 'TiltedCard', 'StarBorder', 'SpotlightCard', 'AnimatedContent', 'LogoLoop', 'CountUp', 'Magnet'],
    tokens: { bg: '#0b0d12', ink: '#f4f1ea', accent: '#ff6b4a', font: 'sans', radius: 24 },
    contentChecklist: ['Product name, one-line promise, price and currency', 'Three to five real specs with units', 'Shipping/returns reassurance near the CTA', 'Alt text describing the product image', 'Stock/urgency only if true — no fake countdowns'],
    combinations: [
      'showcase-tilted with TiltedCard front image and back specs; StarBorder purchase action',
      'showcase-spotlight with three SpotlightCard benefits (shipping, warranty, materials)',
      'Sticky/stage CTA: Magnet only on the main purchase button; secondary add-to-cart uses plain button'
    ],
    performance: 'One TiltedCard media, DOM/CSS spotlight cards, no WebGL background behind product photography. Defer heavy media below the fold.',
    accessibility: 'Price and availability remain readable text (not baked into an image); flips happen on click/tap with a visible hint; focus rings on CTA; reduced motion disables tilt, magnet and marquee auto-scroll.',
    steps: [
      'Write the product promise, price and three specs before opening the studio.',
      'Start from showcase-tilted; set content and the coral accent, then test click-to-flip.',
      'Add showcase-spotlight for three benefit cards and one shipping/returns row.',
      'Add social proof using testimonials-marquee with real reviews or testimonials-feature with a measurable result.',
      'Close with cta-newsletter or a StarBorder invitation. Export JSX, tokens, config and install commands.'
    ],
    prompt: 'Build an e-commerce product page from our Website Sections and installed React Bits. Use showcase-tilted as the hero product stage, three SpotlightCard benefits, real customer proof and one primary purchase CTA. Keep purchase actions accessible, disable tilt/magnet under reduced motion, and export the composition config plus install commands.',
    deliverables: ['Composition config JSON', 'Composition JSX + SectionRenderer glue', 'Install commands and licence notice', 'Checked mobile/desktop screenshots or notes']
  },
  {
    id: 'business-landing',
    name: 'Business Landing Page',
    category: 'Business',
    goal: 'Turn a service business brief into a credible, lead-generating page with a clear offer and proof.',
    description:
      'A trustworthy company landing page: restrained hero, service/feature cards, outcome metric, client logos and a direct contact CTA. Motion is used for hierarchy and polish, not spectacle.',
    difficulty: 'Easy',
    sections: ['hero-silk', 'showcase-spotlight', 'testimonials-feature', 'pricing-starborder', 'cta-magnet'],
    reactBits: ['Silk', 'ShinyText', 'AnimatedContent', 'SpotlightCard', 'CountUp', 'LogoLoop', 'Magnet', 'StarBorder'],
    tokens: { bg: '#07080a', ink: '#f4f1ea', accent: '#6fe3ff', font: 'sans', radius: 22 },
    contentChecklist: ['One-sentence offer and who it is for', 'Three services with tangible outcomes', 'One metric with a credible source', 'Contact route and response time', 'Legal/company name in the footer'],
    combinations: [
      'hero-silk with Silk, ShinyText eyebrow and AnimatedContent subhead',
      'showcase-spotlight for services; testimonials-feature for CountUp metric + LogoLoop brands',
      'pricing-starborder for transparent packages; cta-magnet for the final enquiry'
    ],
    performance: 'Silk runs only in the hero and pauses offscreen. LogoLoop uses text/SVG nodes rather than heavy images. CountUp runs once on load.',
    accessibility: 'Each section heading follows h1 → h2 → h3 order; email CTA has an accessible label; StarBorder is a real button; reduced motion stops Silk, CountUp animation and Magnet.',
    steps: [
      'Draft the offer, three services and one proof metric.',
      'Start with hero-silk, set accent cyan, keep one CTA pair.',
      'Add showcase-spotlight (three services) and testimonials-feature (quote + metric + logo loop).',
      'Add pricing-starborder if packages are public; otherwise go straight to cta-magnet.',
      'Export the composition; write copy into the config; verify tablet/mobile previews.'
    ],
    prompt: 'Plan and build a business landing page with the installed React Bits. Lead with hero-silk, follow with three services in SpotlightCard, one quantified testimonial and a Magnet CTA. Keep motion calm, cap Silk to the hero, pause under reduced motion, and export config + JSX.',
    deliverables: ['Section order + edited content', 'Composition export (JSX, config, install, notice)', 'Reduced-motion verification', 'Copy deck in the config JSON']
  },
  {
    id: 'creative-portfolio',
    name: 'Creative Portfolio',
    category: 'Creative',
    goal: 'Showcase selected work with a bold editorial hero, filterable project grid and a distinctive closing CTA.',
    description:
      'A portfolio that feels like the work: editorial split hero with rotating words, a filterable ChromaGrid index, a circular showreel option and a big-type footer. Let project imagery and typography lead; motion is confident but limited to two focal moments.',
    difficulty: 'Medium',
    sections: ['hero-editorial', 'portfolio-chroma', 'gallery-circular', 'testimonials-marquee', 'footer-gradient'],
    reactBits: ['RotatingText', 'ShinyText', 'TiltedCard', 'ChromaGrid', 'CircularGallery', 'LogoLoop', 'CountUp'],
    tokens: { bg: '#f2ede2', ink: '#16130f', accent: '#ff5a36', font: 'serif', radius: 22 },
    contentChecklist: ['Six to nine projects with title + category', 'Real project imagery or the offline art sets for drafts', 'Short bio and availability status', 'Contact email and social links'],
    combinations: [
      'hero-editorial with RotatingText words and one TiltedCard artwork that flips',
      'portfolio-chroma with category chips filtering ChromaGrid and a live result count',
      'gallery-circular for a motion reel; footer-gradient closes with a big word and links'
    ],
    performance: 'CircularGallery is canvas-based: mount only when visible, cap DPR 1.5, and set autoScroll to 0 for reduced motion. Choose portfolio-chroma OR gallery-circular as the main browsing surface, not both above the fold.',
    accessibility: 'Canvas gallery needs equivalent project list text and keyboard-reachable project links. Chips use aria-pressed and announce counts. Images need alt text.',
    steps: [
      'Curate six projects: title, category, year and one sentence.',
      'Design tokens: ivory canvas, ink text, coral accent, serif display.',
      'Start with hero-editorial; edit rotating words and artwork set.',
      'Add portfolio-chroma; set works list with pipe-separated categories so chips filter correctly.',
      'Optionally add gallery-circular below for motion work, then testimonials-marquee and footer-gradient.',
      'Export, then verify filtering and lightbox/flip behaviour on touch widths.'
    ],
    prompt: 'Create a creative portfolio page from our sections and installed React Bits. Use an ivory editorial hero with RotatingText, a filterable ChromaGrid work index with category chips and live counts, an optional circular gallery for motion reels, and a big-type footer. Keep one canvas effect, add alt text, and export the composition.',
    deliverables: ['Edited portfolio sections', 'Composition export with tokens + content', 'Filtering and lightbox check notes', 'Reduced-motion check for RotatingText and CircularGallery']
  },
  {
    id: 'gaming',
    name: 'Gaming Launch Page',
    category: 'Entertainment',
    goal: 'Create a high-energy game or esports page with kinetic type, neon atmosphere and clickable reward moments.',
    description:
      'A loud, dark launch page: PixelBlast or GridMotion backdrop, magnetic and sparkling CTAs, GlareHover cards for modes/characters and a dramatic countdown-free hero. Energy comes from one shader plus kinetic typography and hover feedback.',
    difficulty: 'Medium',
    sections: ['nav-gooey', 'hero-aurora', 'portfolio-chroma', 'pricing-spotlight', 'cta-magnet'],
    reactBits: ['GooeyNav', 'Aurora', 'PixelBlast', 'SplitText', 'GlareHover', 'Magnet', 'ClickSpark', 'StarBorder', 'ChromaGrid'],
    tokens: { bg: '#0b0a1c', ink: '#f4f1ea', accent: '#8a78ff', font: 'sans', radius: 18 },
    contentChecklist: ['Game title, genre and platform list', 'Modes/characters with one-line hooks', 'Wishlist/play CTA and release window', 'Age rating/legal disclaimer if real', 'No fake downloadable files or invented player counts'],
    combinations: [
      'nav-gooey for a playful pill nav with particle transition',
      'hero-aurora with violet/cyan stops and SplitText wave loop — one shader only; replace with PixelBlast for retro pixel mood',
      'cta-magnet with Magnet button wrapped in ClickSpark panel sparks',
      'GlareHover cards for mode tiles styled via the Studio'
    ],
    performance: 'Avoid running Aurora and PixelBlast together. Cap DPR 1.5, disable mouse interaction on low-power devices, keep SplitText loop off under reduced motion.',
    accessibility: 'Gooey nav exposes real links and focus states; flashing/looping text has a reduced-motion path; contrast checked against the brightest violet frame; ClickSpark disabled under reduced motion.',
    steps: [
      'Pick one visual engine: Aurora for cinematic neon or PixelBlast for retro arcade.',
      'Set tokens: midnight bg, violet accent, white ink.',
      'Compose nav-gooey, hero-aurora and either ChromaGrid or GlareHover mode tiles.',
      'Add a pricing-spotlight edition table only if editions really exist.',
      'Finish with cta-magnet, set reduced motion on, verify 390px, export.'
    ],
    prompt: 'Build a gaming launch page with our installed React Bits and sections. Use GooeyNav, hero-aurora with violet/cyan Aurora and SplitText wave, and a Magnet + ClickSpark CTA. Do not stack another shader, add reduced-motion pauses, and avoid fake stats or release dates.',
    deliverables: ['Gaming composition export', 'Single-shader performance note', 'Reduced-motion verification', 'Copy checklist with platform/genre']
  },
  {
    id: 'product-launch',
    name: 'Product Launch Page',
    category: 'Launch',
    goal: 'Build anticipation for a new product with a cinematic reveal, feature narrative and pre-order path.',
    description:
      'A focused launch page for a hardware or software release: Silk or Aurora hero with countdown-free messaging, tilted product showcase with specs, animated feature grid, metric/testimonial proof and a StarBorder pre-order CTA.',
    difficulty: 'Medium',
    sections: ['hero-silk', 'showcase-tilted', 'showcase-spotlight', 'testimonials-feature', 'cta-starborder'],
    reactBits: ['Silk', 'SplitText', 'AnimatedContent', 'TiltedCard', 'StarBorder', 'SpotlightCard', 'CountUp', 'Magnet'],
    tokens: { bg: '#05060a', ink: '#f4f1ea', accent: '#6fe3ff', font: 'serif', radius: 26 },
    contentChecklist: ['Product name + one-line positioning', 'Three to five verified specs', 'Price or "from" price and availability', 'Feature descriptions focused on outcomes', 'Pre-order/notify CTA and secondary specs link'],
    combinations: [
      'hero-silk with serif headline and AnimatedContent subhead',
      'showcase-tilted with TiltedCard, spec rows and StarBorder pre-order',
      'showcase-spotlight for three key features; testimonials-feature or metric band; cta-starborder for the closing invitation'
    ],
    performance: 'Silk only in the hero with paused={reduced}; TiltedCard is CSS/DOM; cap global animation density by leaving middle sections static except one focal reveal.',
    accessibility: 'Product imagery has alt text; price and CTA are real buttons/links; CountUp metric is readable as text; reduced motion pauses Silk, Magnet and SplitText; heading hierarchy is sequential.',
    steps: [
      'Write the positioning line, specs and pre-order terms.',
      'Start with hero-silk (cyan accent, serif) and trim hero to one focal effect.',
      'Add showcase-tilted with Night artwork or your own product image and real specs.',
      'Add showcase-spotlight for three features; add social proof only if genuine.',
      'Close with cta-starborder; export JSX/config/install; test 390px and reduced motion.'
    ],
    prompt: 'Build a product launch page using our installed React Bits. Lead with hero-silk, follow with showcase-tilted (TiltedCard + StarBorder pre-order), three SpotlightCard launch features, and cta-starborder. Keep copy honest, pause motion under reduced motion, and export the composition.',
    deliverables: ['Launch page composition export', 'Spec/price content in config', 'Reduced-motion verification', 'Install commands per React Bits component used']
  },
  {
    id: 'interactive-birthday',
    name: 'Interactive Birthday Page',
    category: 'Personal',
    goal: 'Create a playful, personal celebration page with a sparkling greeting, photo memory wall and a surprise interaction.',
    description:
      'A joyful one-off page for a birthday or milestone: bright animated greeting with RotatingText and BlurText, an interactive photo mosaic with lightbox, a ClickSpark "make a wish" panel and a playful footer. Use ClickSpark, Magnet and StarBorder tastefully.',
    difficulty: 'Easy',
    sections: ['hero-editorial', 'gallery-mosaic', 'testimonials-marquee', 'cta-magnet', 'footer-orbit'],
    reactBits: ['RotatingText', 'BlurText', 'ShinyText', 'TiltedCard', 'ClickSpark', 'Magnet', 'StarBorder', 'LogoLoop'],
    tokens: { bg: '#0b0a1c', ink: '#f4f1ea', accent: '#8a78ff', font: 'sans', radius: 24 },
    contentChecklist: ['Name and age/milestone (only what is appropriate to share)', 'A short heartfelt message', 'Six photos or illustrated memories with captions', 'One playful surprise (wish/spark panel)', 'No personal addresses or private data'],
    combinations: [
      'hero-editorial with RotatingText (e.g. "another trip around the sun") and one TiltedCard photo',
      'gallery-mosaic with six captioned images and a keyboard-accessible lightbox',
      'cta-magnet with ClickSpark panel as the "make a wish" surprise',
      'testimonials-marquee repurposed as messages from friends, with notes marked as such'
    ],
    performance: 'Use the offline SVG art sets or compressed photos; no WebGL needed. ClickSpark is light; TiltedCard only in hero. Lightbox images lazy-load.',
    accessibility: 'Photos have descriptive alt text, lightbox closes on Escape, ClickSpark panel also responds to keyboard/click with visible confirmation text, rotating words pause under reduced motion, contrast stays high on violet.',
    steps: [
      'Collect six memories with captions and confirm what can be shared publicly.',
      'Set midnight + violet + spark mood; choose an artwork set or upload photos later.',
      'Start with hero-editorial and edit the rotating words.',
      'Add gallery-mosaic and update captions via the image art set.',
      'Add cta-magnet as the wish panel and footer-orbit for the sign-off.',
      'Export config/JSX; verify lightbox Escape and mobile layout.'
    ],
    prompt: 'Build an interactive birthday page using our sections and installed React Bits. Use hero-editorial with RotatingText, a six-photo gallery-mosaic with lightbox, and a ClickSpark wish panel. Keep personal data minimal, respect reduced motion, ensure keyboard access, and export the composition.',
    deliverables: ['Birthday composition export', 'Photo/caption list + alt texts', 'Lightbox keyboard check', 'Reduced-motion verification']
  },
  {
    id: 'saas',
    name: 'SaaS Landing Page',
    category: 'Product',
    goal: 'Explain a software product quickly, prove value and drive trial signups with a clean, modern page.',
    description:
      'A classic high-converting SaaS page: DotGrid hero with product promise, feature trio, product screenshot or tilted card, pricing tiers with a monthly/yearly toggle, customer proof and a newsletter or trial CTA.',
    difficulty: 'Easy',
    sections: ['nav-pill', 'landing-saas', 'showcase-spotlight', 'pricing-spotlight', 'testimonials-feature', 'footer-orbit'],
    reactBits: ['PillNav', 'DotGrid', 'SplitText', 'LogoLoop', 'StarBorder', 'SpotlightCard', 'CountUp', 'ShinyText', 'TiltedCard'],
    tokens: { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 22 },
    contentChecklist: ['One-line product promise and who it serves', 'Three features written as outcomes', 'Transparent pricing with billing period', 'Trial terms and no-credit-card statement if true', 'Customer logos only with permission'],
    combinations: [
      'landing-saas already combines DotGrid, SplitText headline, LogoLoop logos and a StarBorder CTA',
      'pricing-spotlight with SpotlightCard plans and working monthly/yearly toggle; featured plan gets StarBorder',
      'testimonials-feature with CountUp metric and LogoLoop brands; footer-orbit closes with newsletter form'
    ],
    performance: 'DotGrid is the only canvas layer (hero). Pricing and testimonial sections are DOM/CSS. LogoLoop uses text brand nodes; pause on hover and disable under reduced motion.',
    accessibility: 'Billing toggle uses aria-pressed and re-announces price; forms validate inline with role="alert" and success role="status"; nav has focus states; reduced motion pauses DotGrid, CountUp and LogoLoop.',
    steps: [
      'Draft promise, feature trio, pricing and trial terms.',
      'Start with landing-saas; adjust hero copy and feature list.',
      'Add pricing-spotlight with three plans; set featured plan name and verify the billing toggle.',
      'Add testimonials-feature with a real metric and brand list.',
      'Close with footer-orbit; test form error and success states.',
      'Export the composition and install commands; verify production preview.'
    ],
    prompt: 'Build a SaaS landing page using landing-saas, pricing-spotlight, testimonials-feature and footer-orbit with installed React Bits. Make the billing toggle and newsletter validation actually work, keep DotGrid as the only canvas layer, add reduced-motion pauses, and export config/JSX.',
    deliverables: ['SaaS composition export', 'Pricing + trial copy in config', 'Form and billing toggle checks', 'Production preview verification']
  }
]

export const WORKFLOW_BY_ID = Object.fromEntries(WORKFLOWS.map((workflow) => [workflow.id, workflow]))
