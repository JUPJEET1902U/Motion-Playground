/**
 * Local SVG artwork used as real image sources for the React Bits demos that
 * need bitmap-like artwork (TiltedCard, BounceCards, ChromaGrid,
 * CircularGallery, GridMotion). Everything is generated locally as data URIs
 * so previews and studio work offline and never hotlink third-party images.
 */

const SETS = {
  Aurora: {
    accent: '#8a78ff',
    titles: ['Aurora Drift', 'Polar Bloom', 'Signal Halo', 'Soft Machine', 'Quiet Orbit', 'Night Bloom'],
    subtitles: ['Light study', 'Gradient field', 'Colour study', 'Generative print', 'Motion still', 'Shader still'],
    palettes: [
      ['#0d0b24', '#8a78ff', '#6fe3ff', '#d7ff5f'],
      ['#07131c', '#6fe3ff', '#8a78ff', '#f4f1ea'],
      ['#120a22', '#ff6b4a', '#8a78ff', '#6fe3ff'],
      ['#081019', '#d7ff5f', '#6fe3ff', '#8a78ff'],
      ['#0b0a18', '#8a78ff', '#f4f1ea', '#ff6b4a'],
      ['#06121a', '#6fe3ff', '#d7ff5f', '#f4f1ea']
    ]
  },
  Citrus: {
    accent: '#ff6b4a',
    titles: ['Citrus Press', 'Solar Peel', 'Lime Fizz', 'Coral Tide', 'Zest Study', 'Golden Hour'],
    subtitles: ['Warm study', 'Gradient field', 'Colour study', 'Generative print', 'Motion still', 'Shader still'],
    palettes: [
      ['#1c0d06', '#ff6b4a', '#d7ff5f', '#f4f1ea'],
      ['#1a1405', '#d7ff5f', '#ff6b4a', '#6fe3ff'],
      ['#210b08', '#ff6b4a', '#8a78ff', '#d7ff5f'],
      ['#141005', '#f4f1ea', '#ff6b4a', '#d7ff5f'],
      ['#1b0c10', '#d7ff5f', '#ff6b4a', '#8a78ff'],
      ['#101405', '#ffb347', '#d7ff5f', '#f4f1ea']
    ]
  },
  Night: {
    accent: '#6fe3ff',
    titles: ['Night Current', 'Deep Field', 'Blue Hour', 'Low Tide', 'Static Sea', 'Moon Signal'],
    subtitles: ['Nocturne', 'Gradient field', 'Colour study', 'Generative print', 'Motion still', 'Shader still'],
    palettes: [
      ['#050a14', '#6fe3ff', '#8a78ff', '#f4f1ea'],
      ['#04070d', '#1f4fff', '#6fe3ff', '#8a78ff'],
      ['#070b16', '#8a78ff', '#6fe3ff', '#d7ff5f'],
      ['#050c12', '#6fe3ff', '#f4f1ea', '#1f4fff'],
      ['#0a0716', '#8a78ff', '#f4f1ea', '#6fe3ff'],
      ['#040a10', '#6fe3ff', '#d7ff5f', '#8a78ff']
    ]
  },
  Violet: {
    accent: '#8a78ff',
    titles: ['Violet Static', 'Ultra Bloom', 'Iris Wave', 'Lilac Noise', 'Grape Soda', 'Afterglow'],
    subtitles: ['Colour study', 'Gradient field', 'Neon study', 'Generative print', 'Motion still', 'Shader still'],
    palettes: [
      ['#110a22', '#8a78ff', '#ff6b4a', '#f4f1ea'],
      ['#0e0720', '#b497cf', '#8a78ff', '#6fe3ff'],
      ['#150a24', '#8a78ff', '#d7ff5f', '#ff6b4a'],
      ['#0c0718', '#b497cf', '#f4f1ea', '#8a78ff'],
      ['#170a1c', '#ff6b4a', '#8a78ff', '#d7ff5f'],
      ['#0f0a24', '#8a78ff', '#6fe3ff', '#f4f1ea']
    ]
  },
  Nocturne: {
    accent: '#f4f1ea',
    titles: ['Nocturne No. 1', 'Paper Moon', 'Ink & Ivory', 'Silent Frame', 'Monochrome', 'Last Light'],
    subtitles: ['Monochrome', 'Gradient field', 'Colour study', 'Generative print', 'Motion still', 'Shader still'],
    palettes: [
      ['#0a0a0c', '#f4f1ea', '#ff6b4a', '#8a78ff'],
      ['#101014', '#d7ff5f', '#f4f1ea', '#8a78ff'],
      ['#0b0b0e', '#f4f1ea', '#6fe3ff', '#d7ff5f'],
      ['#121218', '#8a78ff', '#f4f1ea', '#ff6b4a'],
      ['#09090b', '#ff6b4a', '#f4f1ea', '#6fe3ff'],
      ['#0d0d12', '#f4f1ea', '#d7ff5f', '#8a78ff']
    ]
  }
}

function svgFor(palette, title, index, subtitle) {
  const [bg, a, b, c] = palette
  const cx1 = 150 + ((index * 137) % 420)
  const cy1 = 130 + ((index * 89) % 260)
  const cx2 = 520 - ((index * 71) % 300)
  const cy2 = 300 + ((index * 53) % 190)
  const rot = (index * 37) % 90
  const safeTitle = String(title).replace(/[<>&]/g, '')
  const safeSub = String(subtitle).replace(/[<>&]/g, '')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
<defs>
<radialGradient id="g1" cx="30%" cy="28%" r="75%"><stop offset="0" stop-color="${a}" stop-opacity="0.95"/><stop offset="0.52" stop-color="${a}" stop-opacity="0.18"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="74%" cy="72%" r="68%"><stop offset="0" stop-color="${b}" stop-opacity="0.9"/><stop offset="0.55" stop-color="${b}" stop-opacity="0.14"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>
<linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0.85"/><stop offset="1" stop-color="${a}" stop-opacity="0.15"/></linearGradient>
</defs>
<rect width="800" height="600" fill="${bg}"/>
<rect width="800" height="600" fill="url(#g1)"/>
<rect width="800" height="600" fill="url(#g2)"/>
<circle cx="${cx1}" cy="${cy1}" r="${150 + (index % 3) * 46}" fill="none" stroke="url(#g3)" stroke-width="2" opacity="0.8"/>
<circle cx="${cx2}" cy="${cy2}" r="${88 + (index % 4) * 28}" fill="url(#g3)" opacity="0.5"/>
<g transform="rotate(${rot} 400 300)" opacity="0.5">
<line x1="60" y1="${210 + index * 14}" x2="740" y2="${210 + index * 14}" stroke="${c}" stroke-width="1"/>
<line x1="60" y1="${250 + index * 14}" x2="740" y2="${250 + index * 14}" stroke="${c}" stroke-width="1" opacity="0.5"/>
<line x1="60" y1="${390 - index * 9}" x2="740" y2="${390 - index * 9}" stroke="${b}" stroke-width="1" opacity="0.6"/>
</g>
<rect x="34" y="34" width="732" height="532" rx="10" fill="none" stroke="${c}" stroke-opacity="0.28"/>
<text x="58" y="512" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="44" fill="${c}">${safeTitle}</text>
<text x="60" y="544" font-family="ui-monospace, Consolas, monospace" font-size="15" letter-spacing="4" fill="${c}" fill-opacity="0.62">${safeSub.toUpperCase()} — 0${index + 1}</text>
</svg>`
}

const cache = new Map()

function buildSet(setName) {
  const set = SETS[setName] || SETS.Aurora
  return set.palettes.map((palette, index) => {
    const key = `${setName}:${index}`
    if (!cache.has(key)) {
      const title = set.titles[index]
      const subtitle = set.subtitles[index]
      cache.set(key, {
        image: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgFor(palette, title, index, subtitle))}`,
        text: title,
        title,
        subtitle,
        accent: set.accent
      })
    }
    return cache.get(key)
  })
}

export const ART_SETS = Object.fromEntries(Object.keys(SETS).map((name) => [name, buildSet(name)]))

export function getArtSet(name) {
  return ART_SETS[name] || ART_SETS.Aurora
}

export function getArtwork(name, index = 0) {
  const set = getArtSet(name)
  return set[((index % set.length) + set.length) % set.length]
}

export const ART_NAMES = Object.keys(SETS)
