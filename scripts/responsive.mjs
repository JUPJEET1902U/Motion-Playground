/* Responsive checks: mobile (390×844, touch) and tablet (820×1180) layouts. */
import { join } from 'node:path'
import { connect } from './cdp.mjs'
import { BASE, SHOTS, check, cleanLogs, stageIntoView, summary } from './lib.mjs'

const IDS = [
  'magnetic-buttons',
  'orbital-object',
  'cinematic-scroll',
  'cursor-field',
  'kinetic-type',
  'card-deck',
  'particle-field',
  'slow-scroll',
  'page-wipe',
  'page-turn',
  'timeline-console',
]

const cdp = await connect({ preferUrl: 'localhost:5173' })
const wait = (ms) => cdp.wait(ms)
const errors = () => cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception' || l.type === 'log:error')
const shot = (name) => cdp.screenshot(join(SHOTS, name))
const fresh = async (suffix, settle = 1700) => {
  cdp.clearLogs()
  await cdp.navigate(`${BASE}/?t=${Date.now()}${suffix}`, { settle })
}
const metrics = () =>
  cdp.evaluate(`(() => ({
    sw: document.documentElement.scrollWidth,
    bw: document.body.scrollWidth,
    iw: innerWidth,
    ih: innerHeight,
    scrollY: Math.round(scrollY),
  }))()`)
const tagByText = (selector, text) =>
  cdp.evaluate(`(() => {
    document.querySelectorAll('[data-cdp-target]').forEach((el) => el.removeAttribute('data-cdp-target'))
    const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find((node) => node.textContent.replace(/\\s+/g, ' ').includes(${JSON.stringify(text)}))
    if (!el) return false
    el.setAttribute('data-cdp-target', '1')
    return true
  })()`)
const clickText = async (selector, text, ms = 350) => {
  const ok = await tagByText(selector, text)
  if (!ok) throw new Error(`clickText: nothing matches ${selector} with "${text}"`)
  await cdp.clickSelector('[data-cdp-target="1"]')
  await wait(ms)
}

/* ====================================================================== MOBILE */
await cdp.setViewport(390, 844, { mobile: true })

await fresh('#/', 2400)
{
  const m = await metrics()
  check('mobile home: no horizontal overflow', m.sw <= m.iw + 1 && m.bw <= m.iw + 1, JSON.stringify(m))
  const nav = await cdp.evaluate(`(() => {
    const btn = document.querySelector('.nav__menu-btn:not(.is-close)')
    const links = document.querySelector('.nav__links')
    return { btn: btn ? getComputedStyle(btn).display : 'missing', links: links ? getComputedStyle(links).display : 'missing', cta: getComputedStyle(document.querySelector('.nav__cta')).display }
  })()`)
  check('mobile home: hamburger is shown and desktop links are hidden', nav.btn !== 'none' && nav.btn !== 'missing' && nav.links === 'none', JSON.stringify(nav))

  // Lazy previews must all arrive and render on a phone viewport.
  let previews = 0
  try {
    previews = await cdp.waitFor(`document.querySelectorAll('.bento__stage .exp').length`, { timeout: 12000 })
  } catch {
    previews = 0
  }
  const previewInfo = await cdp.evaluate(`(() => {
    const hero = document.querySelector('.hero__frame .exp-orbital canvas')
    const cards = [...document.querySelectorAll('.bento__stage .exp')].map((el) => ({ cls: el.className.replace('exp ', '').split(' ')[0], w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }))
    const grid = [...document.querySelectorAll('.bento__card')].map((el) => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top + scrollY), w: Math.round(r.width) } })
    return { hero: hero ? [hero.width, hero.height] : null, cards, grid }
  })()`)
  check('mobile home: hero WebGL preview mounts', Boolean(previewInfo.hero && previewInfo.hero[0] > 100 && previewInfo.hero[1] > 100), JSON.stringify(previewInfo.hero))
  check('mobile home: all five bento previews mount', previews === 5 && previewInfo.cards.every((c) => c.w > 250 && c.h > 300), JSON.stringify(previewInfo.cards))
  check('mobile home: bento cards stack in one column', previewInfo.grid.every((c) => c.left === previewInfo.grid[0].left && c.w <= 390), JSON.stringify(previewInfo.grid))
  await shot('m-home-top.png')
  await cdp.evaluate(`document.getElementById('experiments').scrollIntoView()`)
  await wait(900)
  await shot('m-home-bento.png')
  check('mobile home: console clean', errors().length === 0, JSON.stringify(errors().slice(0, 2)))

  // -------- mobile menu: open, scroll lock, Escape, close, navigate
  await cdp.evaluate(`scrollTo(0, 0)`)
  await wait(500)
  await cdp.clickSelector('.nav__menu-btn:not(.is-close)')
  await wait(700)
  const opened = await cdp.evaluate(`(() => {
    const menu = document.querySelector('#mobile-menu')
    const r = menu.getBoundingClientRect()
    return {
      open: menu.classList.contains('is-open'),
      aria: menu.getAttribute('aria-hidden'),
      items: menu.querySelectorAll('.mmenu__grid button').length,
      rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      stopped: document.documentElement.className.includes('lenis-stopped'),
      opacity: getComputedStyle(menu).opacity,
      overflow: document.documentElement.scrollWidth - innerWidth,
    }
  })()`)
  check('mobile menu: opens full-screen with all 11 experiments', opened.open && opened.aria === 'false' && opened.items === 11 && opened.rect[0] <= 0 && opened.rect[1] <= 0 && opened.rect[2] >= 390 && opened.rect[3] >= 844 && opened.opacity === '1', JSON.stringify(opened))
  check('mobile menu: page is inside viewport when open', opened.overflow <= 1, `overflow=${opened.overflow}`)
  await shot('m-menu-open.png')
  const beforeWheel = (await metrics()).scrollY
  await cdp.wheel(195, 500, 420)
  await wait(1000)
  const lockedY = (await metrics()).scrollY
  check('mobile menu: Lenis is stopped and the page does not scroll behind it', opened.stopped && Math.abs(lockedY - beforeWheel) < 3, `stopped=${opened.stopped} ${beforeWheel} -> ${lockedY}`)

  await cdp.key('Escape', { code: 'Escape', keyCode: 27 })
  await wait(600)
  let closed = await cdp.evaluate(`(() => { const m = document.querySelector('#mobile-menu'); return { open: m.classList.contains('is-open'), aria: m.getAttribute('aria-hidden'), stopped: document.documentElement.className.includes('lenis-stopped') } })()`)
  check('mobile menu: Escape closes it and releases the scroll lock', !closed.open && closed.aria === 'true' && !closed.stopped, JSON.stringify(closed))

  // Wheel must scroll the page again after closing (Lenis restarted).
  await cdp.wheel(195, 500, 420)
  await wait(1300)
  const afterWheel = (await metrics()).scrollY
  check('mobile menu: page scrolls again after closing', afterWheel > lockedY + 30, `${lockedY} -> ${afterWheel}`)
  await cdp.evaluate(`scrollTo(0, 0)`)
  await wait(400)

  // Reopen and jump to an experiment from the menu.
  await cdp.clickSelector('.nav__menu-btn:not(.is-close)')
  await wait(600)
  await clickText('.mmenu__grid button', 'Orbital Object', 350)
  await wait(2600)
  const landed = await cdp.evaluate(`(() => ({ hash: location.hash, title: document.querySelector('.preview-head__title')?.textContent, open: document.querySelector('#mobile-menu').classList.contains('is-open'), overlay: document.querySelector('.pagex')?.classList.contains('is-active'), menuBtnExpanded: document.querySelector('.nav__menu-btn:not(.is-close)')?.getAttribute('aria-expanded') }))()`)
  check('mobile menu: choosing an experiment closes the menu and routes through the overlay', landed.hash === '#/lab/orbital-object' && landed.title === 'Orbital Object' && !landed.open && !landed.overlay && landed.menuBtnExpanded === 'false', JSON.stringify(landed))
  check('mobile menu: console clean after menu interactions', errors().length === 0, JSON.stringify(errors().slice(0, 2)))
}

// Mobile lab index + every experiment stage.
await fresh('#/lab/magnetic-buttons', 2000)
{
  try {
    await cdp.waitFor(`Boolean(document.querySelector('.stage-wrap .exp'))`, { timeout: 12000 })
  } catch {
    /* reported below */
  }
  const idx = await cdp.evaluate(`(() => {
    const list = document.querySelector('.lab__list')
    const index = document.querySelector('.lab__index')
    const main = document.querySelector('.lab__main')
    const active = document.querySelector('.idx.is-active')
    active.scrollIntoView({ block: 'nearest', inline: 'center' })
    const lr = list.getBoundingClientRect()
    const ir = index.getBoundingClientRect()
    const mr = main.getBoundingClientRect()
    const ar = active.getBoundingClientRect()
    return {
      overflowX: getComputedStyle(list).overflowX,
      scrollable: list.scrollWidth > list.clientWidth + 20,
      sw: list.scrollWidth,
      cw: list.clientWidth,
      stacked: Math.round(ir.bottom) <= Math.round(mr.top + 1),
      activeVisible: ar.left >= ir.left - 1 && ar.right <= ir.right + 1,
      listFits: lr.right <= innerWidth + 1 && lr.left >= -1,
      items: list.querySelectorAll('li').length,
      filters: getComputedStyle(document.querySelector('.lab__index-head')).display,
      foot: getComputedStyle(document.querySelector('.lab__index-foot')).display,
    }
  })()`)
  check('mobile lab: index becomes a horizontal strip above the workbench', idx.overflowX === 'auto' && idx.stacked && idx.items === 11 && idx.filters === 'none' && idx.foot === 'none' && idx.listFits, JSON.stringify(idx))
  check('mobile lab: the strip scrolls horizontally and centres the active experiment', idx.scrollable && idx.activeVisible, `sw=${idx.sw} cw=${idx.cw} activeVisible=${idx.activeVisible}`)
  await cdp.evaluate(`scrollTo(0, 0)`)
  await wait(400)
  await shot('m-lab-top.png')
}

for (const id of IDS) {
  await fresh(`#/lab/${id}`, 1500)
  let mounted = false
  try {
    mounted = Boolean(await cdp.waitFor(`Boolean(document.querySelector('.stage-wrap .exp')) && Boolean(document.querySelector('.code-panel pre'))`, { timeout: 12000 }))
  } catch {
    mounted = false
  }
  await wait(450)
  const _m = await metrics()
  await stageIntoView(cdp, 900)
  const info = await cdp.evaluate(`(() => {
    const wrap = document.querySelector('.stage-wrap')
    const stage = wrap?.querySelector('.exp')
    const wr = wrap?.getBoundingClientRect()
    const sr = stage?.getBoundingClientRect()
    const transport = document.querySelector('.transport')?.getBoundingClientRect()
    const controls = [...document.querySelectorAll('.controls .ctl')].map((el) => el.getBoundingClientRect())
    const pre = document.querySelector('.code-panel pre')?.getBoundingClientRect()
    const copy = document.querySelector('.copy-btn')?.getBoundingClientRect()
    const code = document.querySelector('.code-panel pre')?.textContent ?? ''
    const inside = (r) => r && r.left >= -1 && r.right <= innerWidth + 1
    return {
      mounted: Boolean(stage),
      stageClass: stage?.className,
      wrap: wr ? [Math.round(wr.left), Math.round(wr.top), Math.round(wr.width), Math.round(wr.height)] : null,
      stage: sr ? [Math.round(sr.left), Math.round(sr.top), Math.round(sr.width), Math.round(sr.height)] : null,
      fills: wr && sr ? Math.abs(sr.width - wr.width) < 3 && Math.abs(sr.height - wr.height) < 3 : false,
      transport: Boolean(transport && transport.width > 200 && inside(transport)),
      controls: controls.length,
      controlsInside: controls.length > 0 && controls.every(inside),
      codeLines: code.split('\\n').length,
      codeFits: Boolean(pre && pre.width > 250 && inside(pre) && pre.height > 120),
      copyInside: Boolean(copy && inside(copy)),
    }
  })()`)
  check(
    `mobile ${id}: live stage fills the frame`,
    mounted && info.mounted && info.fills && info.wrap && info.wrap[0] >= 0 && info.wrap[0] + info.wrap[1] <= 391 && info.wrap[2] >= 330 && info.wrap[3] >= 420,
    `mounted=${mounted} wrap=${JSON.stringify(info.wrap)} stage=${JSON.stringify(info.stage)} cls=${info.stageClass}`,
  )
  check(`mobile ${id}: transport and controls fit the viewport`, info.transport && info.controls > 0 && info.controlsInside, `transport=${info.transport} controls=${info.controls} inside=${info.controlsInside}`)
  check(`mobile ${id}: code panel, copy button and source fit`, info.codeFits && info.copyInside && info.codeLines > 8, `lines=${info.codeLines} codeFits=${info.codeFits} copy=${info.copyInside}`)
  check(`mobile ${id}: console clean`, errors().length === 0, JSON.stringify(errors().slice(0, 2)))
  await shot(`m-stage-${id}.png`)
}

// Mobile menu "Workbench" remembers the last experiment.
{
  await fresh('#/lab/page-turn', 1900)
  await wait(800)
  await cdp.clickSelector('.nav__menu-btn:not(.is-close)')
  await wait(600)
  await clickText('.mmenu__primary button', 'Workbench', 350)
  await wait(2600)
  const wb = await cdp.evaluate(`(() => ({ hash: location.hash, title: document.querySelector('.preview-head__title')?.textContent, open: document.querySelector('#mobile-menu').classList.contains('is-open') }))()`)
  check('mobile menu: Workbench returns to the last opened experiment', wb.hash === '#/lab/page-turn' && wb.title === 'Paper Turn' && !wb.open, JSON.stringify(wb))
}

/* ====================================================================== TABLET */
await cdp.setViewport(920, 1200, { mobile: false })

await fresh('#/', 2400)
{
  let previews = 0
  try {
    previews = await cdp.waitFor(`document.querySelectorAll('.bento__stage .exp').length`, { timeout: 12000 })
  } catch {
    previews = 0
  }
  await wait(500)
  const m = await metrics()
  const info = await cdp.evaluate(`(() => {
    const links = document.querySelector('.nav__links')
    const btn = document.querySelector('.nav__menu-btn:not(.is-close)')
    const cards = [...document.querySelectorAll('.bento__card')].map((el) => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top + scrollY), w: Math.round(r.width) } })
    return { links: getComputedStyle(links).display, btn: getComputedStyle(btn).display, cards }
  })()`)
  check('tablet home: no horizontal overflow', m.sw <= m.iw + 1 && m.bw <= m.iw + 1, JSON.stringify(m))
  check('tablet home: desktop nav is shown and hamburger is hidden', info.links !== 'none' && info.btn === 'none', JSON.stringify({ links: info.links, btn: info.btn }))
  check('tablet home: five previews mount in a two-column bento', previews === 5 && info.cards.length === 5 && info.cards[0].top === info.cards[1].top && info.cards[0].left < info.cards[1].left && info.cards[0].w > 250, JSON.stringify(info.cards))
  await shot('t-home-top.png')
  await cdp.evaluate(`document.getElementById('experiments').scrollIntoView()`)
  await wait(900)
  await shot('t-home-bento.png')
  check('tablet home: console clean', errors().length === 0, JSON.stringify(errors().slice(0, 2)))
}

await fresh('#/lab/magnetic-buttons', 2000)
try {
  await cdp.waitFor(`Boolean(document.querySelector('.stage-wrap .exp'))`, { timeout: 12000 })
} catch {
  /* reported below */
}
await stageIntoView(cdp, 800)
{
  const info = await cdp.evaluate(`(() => {
    const grid = document.querySelector('.lab__grid')
    const index = document.querySelector('.lab__index').getBoundingClientRect()
    const main = document.querySelector('.lab__main').getBoundingClientRect()
    const list = document.querySelector('.lab__list')
    const wrap = document.querySelector('.stage-wrap').getBoundingClientRect()
    const code = document.querySelector('.code-wrap').getBoundingClientRect()
    return {
      cols: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      stacked: Math.round(index.bottom) <= Math.round(main.top + 1),
      overflowX: getComputedStyle(list).overflowX,
      indexFits: index.left >= -1 && index.right <= innerWidth + 1,
      stageFits: wrap.left >= -1 && wrap.right <= innerWidth + 1 && wrap.width >= 600,
      codeFits: code.left >= -1 && code.right <= innerWidth + 1,
      sw: document.documentElement.scrollWidth,
      iw: innerWidth,
    }
  })()`)
  check('tablet lab: single-column grid with horizontal index strip', info.cols === 1 && info.stacked && info.overflowX === 'auto' && info.indexFits, JSON.stringify(info))
  check('tablet lab: stage and code panel fit the viewport', info.stageFits && info.codeFits && info.sw <= info.iw + 1, JSON.stringify(info))
  await cdp.evaluate(`scrollTo(0, 0)`)
  await wait(400)
  await shot('t-lab-top.png')
  await cdp.evaluate(`document.querySelector('.controls').scrollIntoView({ block: 'center' })`)
  await wait(700)
  await shot('t-lab-controls.png')
}

for (const id of IDS) {
  await fresh(`#/lab/${id}`, 1500)
  let mounted = false
  try {
    mounted = Boolean(await cdp.waitFor(`Boolean(document.querySelector('.stage-wrap .exp'))`, { timeout: 12000 }))
  } catch {
    mounted = false
  }
  await wait(450)
  await stageIntoView(cdp, 800)
  const info = await cdp.evaluate(`(() => {
    const wrap = document.querySelector('.stage-wrap')?.getBoundingClientRect()
    const stage = document.querySelector('.stage-wrap .exp')?.getBoundingClientRect()
    return {
      sw: document.documentElement.scrollWidth,
      iw: innerWidth,
      wrap: wrap ? [Math.round(wrap.left), Math.round(wrap.top), Math.round(wrap.width), Math.round(wrap.height)] : null,
      stage: stage ? [Math.round(stage.left), Math.round(stage.top), Math.round(stage.width), Math.round(stage.height)] : null,
    }
  })()`)
  check(
    `tablet ${id}: stage fits the viewport and the page has no horizontal overflow`,
    mounted && info.sw <= info.iw + 1 && info.wrap && info.wrap[0] >= 0 && info.wrap[0] + info.wrap[1] <= 821 && info.wrap[2] >= 600 && info.wrap[3] >= 430 && info.stage && Math.abs(info.stage[1] - info.wrap[1]) < 3,
    `mounted=${mounted} wrap=${JSON.stringify(info.wrap)} stage=${JSON.stringify(info.stage)} sw=${info.sw}/${info.iw}`,
  )
  check(`tablet ${id}: console clean`, errors().length === 0, JSON.stringify(errors().slice(0, 2)))
  await shot(`t-stage-${id}.png`)
}

// Restore the desktop viewport used by the other suites.
await cdp.setViewport(1440, 900)
process.exitCode = summary() ? 1 : 0
cdp.close()
