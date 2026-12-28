/**
 * Code export helpers.
 *
 * Motion Playground ships genuine React Bits components under
 * MIT + Commons Clause v1.0. That licence allows using the components inside
 * an application but forbids selling or redistributing the components
 * themselves. The exporters below therefore only emit our own usage examples,
 * install commands, dependency lists and config JSON — never upstream source.
 */

import { UPSTREAM, getDefaults, getReactBit } from '../reactbits/catalog.js'

const raw = (text) => ({ __raw: text })
const arr = (values) => raw(`[${values.map((value) => JSON.stringify(value)).join(', ')}]`)

const SAMPLE_IMAGES = [
  'https://example.com/art-1.jpg',
  'https://example.com/art-2.jpg',
  'https://example.com/art-3.jpg'
]

const SPECS = {
  'split-text': (v) => [
    ['text', v.text], ['effect', v.effect], ['splitType', v.splitType], ['trigger', v.trigger],
    ['hoverEffect', v.hoverEffect], ['delay', v.delay / 1000], ['duration', v.duration], ['loop', v.loop]
  ],
  'blur-text': (v) => [
    ['text', v.text], ['effect', v.effect], ['animateBy', v.animateBy], ['trigger', v.trigger],
    ['delay', v.delay], ['stepDuration', v.stepDuration], ['blur', v.blur], ['loop', v.loop]
  ],
  'shiny-text': (v) => [
    ['text', v.text], ['color', v.color], ['shineColor', v.shineColor], ['speed', v.speed],
    ['shineWidth', v.shineWidth], ['glow', v.glow], ['angle', v.angle], ['trigger', v.trigger]
  ],
  'text-type': (v) => [
    ['text', v.text], ['typingSpeed', v.typingSpeed], ['deletingSpeed', v.deletingSpeed],
    ['pauseDuration', v.pauseDuration], ['initialDelay', v.initialDelay], ['loop', v.loop],
    ['showCursor', v.showCursor], ['cursorStyle', v.cursorStyle]
  ],
  'rotating-text': (v) => [
    ['texts', raw(JSON.stringify(String(v.texts).split(/[,|]/).map((t) => t.trim()).filter(Boolean)))],
    ['effect', v.effect], ['direction', v.direction], ['rotationInterval', v.rotationInterval],
    ['staggerDuration', v.staggerDuration], ['highlight', true], ['highlightColor', v.highlightColor],
    ['auto', v.auto], ['loop', v.loop]
  ],
  'count-up': (v) => [
    ['to', v.to], ['from', v.from], ['direction', v.direction], ['duration', v.duration], ['delay', v.delay],
    ['prefix', v.prefix], ['suffix', v.suffix], ['separator', v.separator], ['decimals', v.decimals],
    ['replayOnHover', v.replayOnHover]
  ],
  'true-focus': (v) => [
    ['sentence', v.sentence], ['focusStyle', v.focusStyle], ['order', v.order], ['blurAmount', v.blurAmount],
    ['focusScale', v.focusScale], ['borderColor', v.borderColor], ['animationDuration', v.animationDuration],
    ['pauseBetweenAnimations', v.pauseBetweenAnimations]
  ],
  'animated-content': (v) => [
    ['direction', v.direction], ['distance', v.distance], ['duration', v.duration], ['delay', v.delay],
    ['scale', v.scale], ['blur', v.blur], ['wipe', v.wipe], ['rotate', v.rotate]
  ],
  'scroll-reveal': (v) => [
    ['effect', v.effect], ['baseOpacity', v.baseOpacity], ['blurStrength', v.blurStrength],
    ['stagger', v.stagger], ['duration', v.duration], ['splitBy', v.splitBy], ['enableBlur', v.enableBlur]
  ],
  'scroll-float': (v) => [
    ['effect', v.effect], ['direction', v.direction], ['splitBy', v.splitBy], ['distance', v.distance],
    ['stagger', v.stagger], ['animationDuration', v.animationDuration], ['fromColor', v.fromColor]
  ],
  aurora: (v) => [
    ['colorStops', arr([v.colorA, v.colorB, v.colorA])], ['amplitude', v.amplitude], ['speed', v.speed],
    ['blend', v.blend], ['glow', v.glow], ['height', v.height], ['layers', Number(v.layers)],
    ['mouseInteraction', v.mouseInteraction]
  ],
  'light-rays': (v) => [
    ['raysOrigin', v.raysOrigin], ['raysColor', v.raysColor], ['raysSpeed', v.raysSpeed],
    ['lightSpread', v.lightSpread], ['rayLength', v.rayLength], ['rayDensity', v.rayDensity],
    ['glow', v.glow], ['tilt', v.tilt], ['pulsating', v.pulsating], ['followMouse', v.followMouse]
  ],
  'dot-grid': (v) => [
    ['dotSize', v.dotSize], ['gap', v.gap], ['baseColor', v.baseColor], ['activeColor', v.activeColor],
    ['proximity', v.proximity], ['strength', v.strength], ['bounce', v.bounce], ['glow', v.glow],
    ['shape', v.shape], ['clickShock', v.clickShock]
  ],
  silk: (v) => [
    ['speed', v.speed], ['scale', v.scale], ['color', v.color], ['sheenColor', v.sheenColor],
    ['noiseIntensity', v.noiseIntensity], ['sheen', v.sheen], ['depth', v.depth], ['glow', v.glow],
    ['ripple', v.ripple], ['variation', v.variation]
  ],
  'grid-motion': (v) => [
    ['items', arr(['MOTION', 'PLAYGROUND', 'DESIGN', 'STUDIO', 'REACT BITS', 'EXPERIMENTS'])],
    ['rows', v.rows], ['angle', v.angle], ['speed', v.speed], ['direction', v.direction], ['gap', v.gap],
    ['radius', v.radius], ['parallax', v.parallax], ['spotlight', v.spotlight], ['dim', v.dim],
    ['grayscale', v.grayscale]
  ],
  'pixel-blast': (v) => [
    ['variant', v.variant], ['pixelSize', v.pixelSize], ['color', v.color], ['accentColor', v.accentColor],
    ['patternScale', v.patternScale], ['patternDensity', v.patternDensity], ['speed', v.speed],
    ['glow', v.glow], ['twinkle', v.twinkle], ['edgeFade', v.edgeFade], ['enableRipples', v.enableRipples]
  ],
  particles: (v) => [
    ['particleColors', arr([v.tint])], ['particleCount', v.particleCount], ['speed', v.speed],
    ['particleSpread', v.particleSpread], ['particleBaseSize', v.particleBaseSize], ['glow', v.glow],
    ['twinkle', v.twinkle], ['connections', v.connections], ['connectionDistance', v.connectionDistance],
    ['shape', v.shape], ['alphaParticles', v.alphaParticles]
  ],
  threads: (v) => [
    ['color', v.color], ['lineCount', v.lineCount], ['amplitude', v.amplitude], ['distance', v.distance],
    ['speed', v.speed], ['thickness', v.thickness], ['softness', v.softness], ['fray', v.fray],
    ['angle', v.angle], ['enableMouseInteraction', v.enableMouseInteraction]
  ],
  'click-spark': (v) => [
    ['sparkColor', v.sparkColor], ['sparkSize', v.sparkSize], ['sparkRadius', v.sparkRadius],
    ['sparkCount', v.sparkCount], ['sparkWidth', v.sparkWidth], ['duration', v.duration],
    ['shape', v.shape], ['glow', v.glow], ['ring', v.ring], ['disabled', v.disabled]
  ],
  'glare-hover': (v) => [
    ['width', '320px'], ['height', '200px'], ['background', '#12151b'], ['borderRadius', '20px'],
    ['glareColor', v.glareColor], ['glareOpacity', v.glareOpacity], ['glareAngle', v.glareAngle],
    ['glareSize', v.glareSize], ['softness', v.softness], ['variant', v.variant], ['mode', v.mode],
    ['transitionDuration', v.transitionDuration], ['interval', v.interval], ['rimGlint', v.rimGlint]
  ],
  magnet: (v) => [
    ['magnetStrength', v.magnetStrength], ['padding', v.padding], ['tilt', v.tilt], ['scale', v.scale],
    ['axis', v.axis], ['disabled', v.disabled]
  ],
  'star-border': (v) => [
    ['color', v.color], ['trailColor', v.trailColor], ['duration', `${v.duration}s`],
    ['thickness', `${v.thickness}px`], ['radius', `${v.radius}px`], ['stars', v.stars], ['glow', v.glow],
    ['sparkle', v.sparkle], ['hover', v.hover]
  ],
  'glow-cursor': (v) => [
    ['color', v.color], ['secondaryColor', v.secondaryColor], ['intensity', v.intensity],
    ['trailWidth', v.trailWidth], ['linger', v.linger], ['glow', v.glow], ['followSpeed', v.followSpeed],
    ['quality', v.quality], ['clickBurst', v.clickBurst]
  ],
  'spotlight-card': (v) => [
    ['spotlightColor', v.spotlightColor], ['intensity', v.intensity], ['spotlightSize', v.spotlightSize],
    ['softness', v.softness], ['borderGlow', v.borderGlow], ['proximity', v.proximity], ['shape', v.shape],
    ['theme', v.theme], ['ambient', v.ambient], ['flare', v.flare]
  ],
  'tilted-card': (v) => [
    ['imageSrc', SAMPLE_IMAGES[0]], ['altText', 'Aurora Drift'], ['captionText', v.captionText],
    ['rotateAmplitude', v.rotateAmplitude], ['scaleOnHover', v.scaleOnHover], ['glare', v.glare],
    ['radius', `${v.radius}px`], ['shadow', v.shadow], ['showTooltip', v.showTooltip],
    ['floating', v.floating], ['flipOnClick', v.flipOnClick],
    ['backContent', raw('<div className="card-back">Back face</div>')]
  ],
  'bounce-cards': (v) => [
    ['images', arr(SAMPLE_IMAGES)], ['containerWidth', 340], ['containerHeight', 320],
    ['cardSize', v.cardSize], ['spread', v.spread], ['rotation', v.rotation], ['arc', v.arc],
    ['pushDistance', v.pushDistance], ['hoverScale', v.hoverScale], ['bounciness', v.bounciness],
    ['borderWidth', v.borderWidth], ['borderColor', '#f4f1ea'], ['radius', v.radius],
    ['shadow', v.shadow], ['enableHover', v.enableHover]
  ],
  'chroma-grid': (v) => [
    ['items', raw(`[\n      ${SAMPLE_IMAGES.map((image, i) => `{ image: '${image}', title: 'Card ${i + 1}', subtitle: 'Study', accent: '#8a78ff' }`).join(',\n      ')}\n    ]`)],
    ['columns', v.columns], ['minCardWidth', v.minCardWidth], ['gap', v.gap], ['radius', v.radius],
    ['grayscale', v.grayscale], ['dim', v.dim], ['glow', v.glow], ['borderGlow', v.borderGlow],
    ['cardRadius', v.cardRadius], ['reveal', v.reveal], ['aspectRatio', v.aspectRatio],
    ['showInfo', v.showInfo], ['frame', v.frame]
  ],
  'circular-gallery': (v) => [
    ['items', raw(`[\n      ${SAMPLE_IMAGES.map((image, i) => `{ image: '${image}', text: 'Frame ${i + 1}' }`).join(',\n      ')}\n    ]`)],
    ['bend', v.bend], ['itemSize', v.itemSize], ['gap', v.gap], ['scrollSpeed', v.scrollSpeed],
    ['scrollEase', v.scrollEase], ['wave', v.wave], ['fadeEdges', v.fadeEdges], ['shadow', v.shadow],
    ['autoScroll', v.autoScroll], ['borderRadius', v.borderRadius], ['grayscale', v.grayscale],
    ['showTitles', v.showTitles], ['snap', v.snap], ['openOnClick', v.openOnClick]
  ],
  'pill-nav': (v) => [
    ['logo', raw('<span className="logo">MP</span>')],
    ['items', raw("[{ label: 'Home', href: '#/' }, { label: 'Work', href: '#/work' }, { label: 'About', href: '#/about' }]")],
    ['theme', v.theme], ['layout', v.layout], ['size', v.size], ['surface', v.surface],
    ['itemStyle', v.itemStyle], ['hoverEffect', v.hoverEffect], ['indicator', v.indicator],
    ['highlightColor', v.highlightColor], ['bounce', v.bounce], ['stretch', v.stretch], ['intro', v.intro]
  ],
  'bubble-menu': (v) => [
    ['logo', raw('<span className="logo">MP</span>')],
    ['items', raw("[{ label: 'Home', href: '#/', ariaLabel: 'Home', rotation: -8, hoverStyles: { bgColor: '#d7ff5f', textColor: '#0b0e06' } }]")],
    ['menuBg', v.menuBg], ['menuContentColor', v.menuContentColor], ['animationDuration', v.animationDuration],
    ['staggerDelay', v.staggerDelay], ['animationEase', v.animationEase]
  ],
  'staggered-menu': (v) => [
    ['position', v.position], ['colors', arr([v.panelColor, '#9c8cff'])],
    ['items', raw("[{ label: 'Projects', ariaLabel: 'Projects', link: '#/projects' }]")],
    ['socialItems', raw("[{ label: 'GitHub', link: 'https://github.com' }]")],
    ['displaySocials', v.displaySocials], ['displayItemNumbering', v.displayItemNumbering],
    ['closeOnClickAway', v.closeOnClickAway], ['logoUrl', 'https://example.com/logo-white.svg'],
    ['menuButtonColor', v.menuButtonColor], ['openMenuButtonColor', v.openMenuButtonColor],
    ['accentColor', v.accentColor]
  ],
  'gooey-nav': (v) => [
    ['items', raw("[{ label: 'Home', href: '#/' }, { label: 'Work', href: '#/work' }, { label: 'About', href: '#/about' }]")],
    ['color', v.color], ['size', v.size], ['theme', v.theme], ['animationTime', v.animationTime],
    ['particleCount', v.particleCount], ['spread', v.spread], ['gooeyness', v.gooeyness],
    ['wobble', v.wobble], ['frame', v.frame], ['hoverEffect', v.hoverEffect]
  ],
  'logo-loop': (v) => [
    ['logos', raw("[{ node: <span>ARCLIGHT</span>, title: 'Arclight' }, { node: <span>NORTHWIND</span>, title: 'Northwind' }]")],
    ['speed', v.speed], ['direction', v.direction], ['layout', v.layout], ['logoHeight', v.logoHeight],
    ['gap', v.gap], ['bend', v.bend], ['fadeOutWidth', v.fadeOutWidth], ['muted', v.muted],
    ['fadeOut', v.fadeOut], ['pauseOnHover', v.pauseOnHover], ['scaleOnHover', v.scaleOnHover]
  ]
}

const CHILDREN = {
  'animated-content': '<div className="card">Your content</div>',
  'scroll-reveal': 'Good motion is felt before it is noticed. Scroll to reveal each word.',
  'scroll-float': 'Slow down. Let the page unfold.',
  'click-spark': '<button type="button" className="btn">Click anywhere</button>',
  'glare-hover': '<span>Hover or click me</span>',
  magnet: '<button type="button" className="btn">Pull me closer</button>',
  'star-border': 'Reserve your seat',
  'glow-cursor': '<div className="hero-copy">Move your pointer</div>',
  'spotlight-card': '<div className="card">Feature content</div>'
}

function formatValue(value) {
  if (value && typeof value === 'object' && '__raw' in value) return `{${value.__raw}}`
  if (typeof value === 'string') {
    return /^[^"'{}<>\n]+$/.test(value) ? `"${value}"` : `{${JSON.stringify(value)}}`
  }
  if (typeof value === 'number') return `{${value}}`
  if (typeof value === 'boolean') return value ? '' : '={false}'
  return `{${JSON.stringify(value)}}`
}

export function buildPropsCode(id, values) {
  const spec = SPECS[id]
  if (!spec) return ''
  return spec(values)
    .map(([name, value]) => {
      if (value && typeof value === 'object' && '__raw' in value) return `${name}=${formatValue(value)}`
      if (typeof value === 'boolean' && value) return name
      return `${name}=${formatValue(value)}`
    })
    .join('\n    ')
}

export function attributionNotice(item) {
  return `React Bits — ${item.name} (${UPSTREAM.variant} variant)\nLicense: ${UPSTREAM.license}\n${UPSTREAM.copyright}\nUpstream: ${UPSTREAM.repository} @ ${UPSTREAM.commit.slice(0, 12)}\nComponent source is not included in this export; install it with the official shadcn command.`
}

export function buildUsageCode(item, values, { typescript = false } = {}) {
  const props = buildPropsCode(item.id, values)
  const children = CHILDREN[item.id]
  const jsx = children
    ? `<${item.name}\n    ${props}\n  >\n    ${children}\n  </${item.name}>`
    : `<${item.name}\n    ${props}\n  />`
  // Six CSS-engine components are single-file components with no companion
  // stylesheet; importing a missing CSS file would break the exported example.
  const NO_CSS = new Set(['AnimatedContent', 'BlurText', 'ClickSpark', 'CountUp', 'Magnet', 'SplitText'])
  const importLine = `import ${item.name} from './reactbits/${item.name}'${
    NO_CSS.has(item.name) ? '' : `\nimport './reactbits/${item.name}.css'`
  }`
  const fn = typescript
    ? `export default function ${item.name}Example(): React.ReactElement {\n  return (\n  ${jsx.replace(/\n/g, '\n  ')}\n  )\n}`
    : `export default function ${item.name}Example() {\n  return (\n  ${jsx.replace(/\n/g, '\n  ')}\n  )\n}`
  const typeNote = typescript
    ? `// Note: the ${UPSTREAM.variant} registry files are .jsx. For a TypeScript\n// project install the TS variant instead: npx shadcn@latest add @react-bits/${item.name}-TS-CSS\n`
    : ''
  return `/*\n * React Bits — ${item.name} usage example generated by Motion Playground\n * ${UPSTREAM.license} · ${UPSTREAM.copyright}\n * Upstream: ${UPSTREAM.repository} (commit ${UPSTREAM.commit.slice(0, 12)})\n * Component source is not included; install it with the official shadcn command.\n */\n${typeNote}${importLine}\n\n${fn}\n`
}

export function buildConfig(item, values) {
  return {
    $schema: 'https://motion-playground.local/schemas/react-bit-config.v1.json',
    component: item.name,
    id: item.id,
    library: 'react-bits',
    variant: UPSTREAM.variant,
    upstreamCommit: UPSTREAM.commit,
    values
  }
}

export function parseImportedConfig(text, item) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  const incoming = parsed?.values && typeof parsed.values === 'object' ? parsed.values : parsed
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    throw new Error('Expected a config object with a "values" field.')
  }
  if (parsed?.id && item && parsed.id !== item.id) {
    throw new Error(`This config belongs to "${parsed.id}", not "${item.id}".`)
  }
  const next = getDefaults(item)
  let applied = 0
  for (const control of item.controls) {
    if (!(control.key in incoming)) continue
    const supplied = incoming[control.key]
    if (control.type === 'range') {
      const num = Number(supplied)
      if (!Number.isFinite(num)) continue
      next[control.key] = Math.min(control.max, Math.max(control.min, num))
      applied += 1
    } else if (control.type === 'select') {
      if (!control.options.includes(String(supplied))) continue
      next[control.key] = String(supplied)
      applied += 1
    } else if (control.type === 'toggle') {
      next[control.key] = Boolean(supplied)
      applied += 1
    } else if (control.type === 'color') {
      if (!/^#[0-9a-f]{6}$/i.test(String(supplied))) continue
      next[control.key] = String(supplied).toLowerCase()
      applied += 1
    } else {
      next[control.key] = String(supplied)
      applied += 1
    }
  }
  if (!applied) throw new Error('No recognised properties were found in that config.')
  return { values: next, applied, ignored: Object.keys(incoming).length - applied }
}

export function installCommands(item) {
  return {
    jsCss: item.installCommand,
    tsCss: `npx shadcn@latest add @react-bits/${item.name}-TS-CSS`,
    dependency:
      item.registryDeps?.length > 0
        ? `npm install ${item.registryDeps.join(' ')}`
        : 'None beyond React (already in this project)',
    registryItem: item.registryFile
  }
}

export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

export function downloadText(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function getItem(id) {
  return getReactBit(id)
}
