import {tmpdir} from 'node:os'
/* In-app navigation, overlay transitions, anchors, hash fallbacks. */
import { connect } from './cdp.mjs'
import { BASE, check, cleanLogs, summary } from './lib.mjs'

const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)

const state = () =>
  cdp.evaluate(`(() => {
    const overlay = document.querySelector('.pagex')
    const main = document.querySelector('.site-main')
    const activeIdx = document.querySelector('.lab__list .idx.is-active strong')?.textContent
    const navActive = document.querySelector('.nav__links [aria-current="page"]')?.textContent.trim()
    return {
      hash: location.hash,
      home: Boolean(document.querySelector('.home')),
      lab: Boolean(document.querySelector('.lab')),
      title: document.querySelector('.preview-head__title')?.textContent,
      activeIdx,
      navActive,
      overlay: overlay?.classList.contains('is-active'),
      overlayAria: overlay?.getAttribute('aria-hidden'),
      overlayLabel: overlay?.querySelector('.pagex__label')?.textContent,
      scrollY: Math.round(scrollY),
      marker: main?.__mpMarker ?? null,
    }
  })()`)

const mark = () => cdp.evaluate(`(() => { document.querySelector('.site-main').__mpMarker = 'same-dom'; return true })()`)
const tagByText = (selector, text) =>
  cdp.evaluate(`(() => {
    document.querySelectorAll('[data-cdp-target]').forEach((el) => el.removeAttribute('data-cdp-target'))
    const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find((node) => node.textContent.replace(/\\s+/g, ' ').includes(${JSON.stringify(text)}))
    if (!el) return false
    el.setAttribute('data-cdp-target', '1')
    return true
  })()`)

const clickText = async (_cdp, selector, text, wait = 300) => {
  const ok = await tagByText(selector, text)
  if (!ok) throw new Error(`clickText: nothing matches ${selector} with "${text}"`)
  await cdp.clickSelector('[data-cdp-target="1"]')
  await cdp.wait(wait)
}

const sectionTop = (id) =>
  cdp.evaluate(`(() => { const el = document.getElementById(${JSON.stringify(id)}); return el ? Math.round(el.getBoundingClientRect().top) : null })()`)

const fresh = async (suffix, settle = 1800) => {
  cdp.clearLogs()
  await cdp.navigate(`${BASE}/?t=${Date.now()}${suffix}`, { settle })
}

const shots = `${tmpdir().replace(/\\/g, '/')}/mp-shots`

/* ---------------------------------------------------------------- Home: hash normalise + anchors */
await fresh('#/')
{
  const s = await state()
  check('nav: home mounts with #/', s.home && s.hash === '#/' && s.navActive === 'Home', `hash=${s.hash} nav=${s.navActive}`)
  await mark()
  await clickText(cdp, '.nav__links .nav__anchor', 'Experiments', 1900)
  const top = await sectionTop('experiments')
  const after = await state()
  check('nav: "Experiments" anchor scrolls to the bento on home', Math.abs(top - 84) < 24 && after.scrollY > 400, `top=${top} scrollY=${after.scrollY}`)
  check('nav: anchor scroll keeps the same home DOM', after.marker === 'same-dom' && after.home && !after.overlay, `marker=${after.marker}`)
  await cdp.screenshot(`${shots}/nav-home-anchor.png`)

  // Hero ghost CTA scrolls to the same section from the top.
  await clickText(cdp, '.nav__links button', 'Home', 1700)
  const topState = await state()
  check('nav: Home button on home only returns to the top', topState.scrollY < 6 && topState.marker === 'same-dom' && topState.hash === '#/', `scrollY=${topState.scrollY}`)
  await clickText(cdp, '.hero__actions .btn--ghost', 'See them running', 1900)
  const heroTop = await sectionTop('experiments')
  check('nav: hero "See them running" scrolls to experiments', Math.abs(heroTop - 84) < 24, `top=${heroTop}`)

  // Footer: back to top + experiment link.
  await cdp.clickSelector('.footer__top-btn')
  await cdp.wait(1900)
  const backTop = await state()
  check('nav: footer "Back to top" returns to the top', backTop.scrollY < 6, `scrollY=${backTop.scrollY}`)
  await clickText(cdp, '.footer__col--exp button', 'Page Wipe', 330)
  const midOverlay = await state()
  check('nav: footer experiment link plays the cover overlay', midOverlay.overlay && midOverlay.overlayLabel === '09 — Page Wipe' && midOverlay.hash === '#/', `active=${midOverlay.overlay} label=${midOverlay.overlayLabel} hash=${midOverlay.hash}`)
  await cdp.wait(2300)
  const landed = await state()
  check('nav: footer experiment link lands on #/lab/page-wipe', landed.hash === '#/lab/page-wipe' && landed.title === 'Page Wipe' && !landed.overlay && landed.overlayAria === 'true', `hash=${landed.hash} title=${landed.title} overlay=${landed.overlay}`)

  // Footer brand goes home via overlay.
  await cdp.clickSelector('.footer__logo')
  await cdp.wait(2800)
  const homeAgain = await state()
  check('nav: footer logo transitions back to home', homeAgain.hash === '#/' && homeAgain.home && !homeAgain.overlay && homeAgain.scrollY < 6, `hash=${homeAgain.hash} home=${homeAgain.home} overlay=${homeAgain.overlay}`)
}

/* ---------------------------------------------------------------- Nav CTA from home, cover observable */
await fresh('#/')
{
  await mark()
  const t0 = Date.now()
  await cdp.clickSelector('.nav__cta')
  const clicked = Date.now()
  await cdp.wait(260)
  const cover = await state()
  await cdp.screenshot(`${shots}/nav-overlay-cover.png`)
  check('nav: overlay columns cover before the route commits', cover.overlay && cover.overlayAria === 'false' && cover.hash === '#/' && cover.home, `hash=${cover.hash} active=${cover.overlay} +${Date.now() - clicked}ms after click`)
  check('nav: overlay announces the target experiment', cover.overlayLabel === '01 — Magnetic Buttons', cover.overlayLabel)
  await cdp.wait(2300)
  const done = await state()
  check('nav: Open the lab reveals #/lab/magnetic-buttons', done.hash === '#/lab/magnetic-buttons' && done.lab && done.title === 'Magnetic Buttons' && !done.overlay && done.overlayAria === 'true' && done.scrollY < 6, `hash=${done.hash} title=${done.title} marker=${done.marker}`)
  check('nav: route change remounts main and clears the old DOM marker', done.marker === null)
  await cdp.screenshot(`${shots}/nav-lab-landed.png`)
  console.log(`  (click -> observed cover in ${clicked - t0 + 260}ms)`)

  // Lab index -> Kinetic Type
  await clickText(cdp, '.lab__list .idx', 'Kinetic Type', 320)
  const idxMid = await state()
  check('nav: index click shows overlay labelled for Kinetic Type', idxMid.overlay && idxMid.overlayLabel === '05 — Kinetic Type', `${idxMid.overlayLabel} active=${idxMid.overlay}`)
  await cdp.wait(2300)
  const idxDone = await state()
  check('nav: lab index switches to Kinetic Type', idxDone.hash === '#/lab/kinetic-type' && idxDone.title === 'Kinetic Type' && idxDone.activeIdx === 'Kinetic Type' && !idxDone.overlay, `hash=${idxDone.hash} title=${idxDone.title} active=${idxDone.activeIdx}`)

  // Workbench from an experiment -> /lab (default entry)
  await clickText(cdp, '.nav__links button', 'Workbench', 320)
  const wbMid = await state()
  await cdp.wait(2300)
  const wb = await state()
  check('nav: Workbench from an experiment goes to the default lab entry', wbMid.overlay && wbMid.overlayLabel === 'The Workbench' && wb.hash === '#/lab' && wb.title === 'Magnetic Buttons' && !wb.overlay, `mid=${wbMid.overlayLabel} hash=${wb.hash} title=${wb.title}`)

  // Now hash is '#/lab' and target is '#/lab' again -> same-hash path must not overlay or remount.
  await cdp.evaluate('window.scrollTo(0, 500)')
  await cdp.wait(600)
  await mark()
  let overlaySeen = false
  const t = Date.now()
  await cdp.clickSelector('.nav__links button:nth-child(2)')
  while (Date.now() - t < 1300) {
    if ((await state()).overlay) overlaySeen = true
    await cdp.wait(60)
  }
  await cdp.wait(900)
  const same = await state()
  check('nav: same-hash Workbench only scrolls, never overlays or remounts', !overlaySeen && same.marker === 'same-dom' && same.scrollY < 6 && same.hash === '#/lab', `overlaySeen=${overlaySeen} scrollY=${same.scrollY}`)

  // Prev / next experiment navigation
  const next = await cdp.evaluate(`document.querySelector('.pnav--next strong').textContent.replace(/\\s+/g, ' ').trim()`)
  await cdp.clickSelector('.pnav--next')
  await cdp.wait(2700)
  const afterNext = await state()
  check('nav: Next experiment goes to Orbital Object', /02 — Orbital Object/.test(next) && afterNext.hash === '#/lab/orbital-object' && afterNext.title === 'Orbital Object' && !afterNext.overlay, `${next} -> ${afterNext.hash} (${afterNext.title})`)
  await cdp.clickSelector('.pnav--prev')
  await cdp.wait(2700)
  const afterPrev = await state()
  check('nav: Previous experiment returns to Magnetic Buttons', afterPrev.hash === '#/lab/magnetic-buttons' && afterPrev.title === 'Magnetic Buttons' && !afterPrev.overlay, `${afterPrev.hash} (${afterPrev.title})`)
  // Code-side Next button
  const codeNextText = await cdp.evaluate(`document.querySelector('.code-wrap__next').textContent.replace(/\\s+/g, ' ').trim()`)
  await cdp.clickSelector('.code-wrap__next')
  await cdp.wait(2700)
  const afterCodeNext = await state()
  check('nav: "Next: ..." beside the code advances too', /Next: Orbital Object/.test(codeNextText) && afterCodeNext.title === 'Orbital Object' && !afterCodeNext.overlay, `${codeNextText} -> ${afterCodeNext.title}`)

  await clickText(cdp, '.nav__links button', 'Home', 320)
  await cdp.wait(2400)
  const homeAfter = await state()
  check('nav: nav Home returns home through overlay', homeAfter.home && homeAfter.hash === '#/' && !homeAfter.overlay && homeAfter.scrollY < 6, `hash=${homeAfter.hash} overlay=${homeAfter.overlay}`)
  // Site-wide Lenis must have been restarted after the overlay stopped it.
  await cdp.evaluate('window.scrollTo(0, 600)')
  await cdp.wait(400)
  const beforeWheel = (await state()).scrollY
  await cdp.wheel(700, 450, 240)
  await cdp.wait(1400)
  const afterWheel = (await state()).scrollY
  check('nav: site-wide Lenis resumes after the overlay', afterWheel > beforeWheel + 30, `${beforeWheel} -> ${afterWheel}`)
}

/* ---------------------------------------------------------------- lastSlug memory + CTA from bento */
await fresh('#/')
{
  await clickText(cdp, '.bento__open', 'Open in lab', 340)
  // First .bento__open belongs to Magnetic Buttons; verify overlay + landing then move on via index.
  await cdp.wait(2400)
  const first = await state()
  check('nav: bento "Open in lab" opens its experiment', first.hash === '#/lab/magnetic-buttons' && first.title === 'Magnetic Buttons' && !first.overlay, `${first.hash} ${first.title}`)
  await clickText(cdp, '.lab__list .idx', 'Paper Turn', 340)
  await cdp.wait(2400)
  const turn = await state()
  check('nav: index reaches Paper Turn', turn.hash === '#/lab/page-turn' && turn.title === 'Paper Turn', `${turn.hash} ${turn.title}`)
  await clickText(cdp, '.nav__links button', 'Home', 2600)
  const home = await state()
  await cdp.clickSelector('.nav__cta')
  await cdp.wait(320)
  const mid = await state()
  check('nav: nav CTA remembers the last experiment', home.home && mid.overlayLabel === '10 — Paper Turn', `${mid.overlayLabel} home=${home.home}`)
  await cdp.wait(2400)
  const back = await state()
  check('nav: nav CTA reopens the last experiment', back.hash === '#/lab/page-turn' && back.title === 'Paper Turn' && !back.overlay, `${back.hash} ${back.title}`)

  // Nav anchor from the lab: goes home through the overlay, then scrolls to experiments.
  await clickText(cdp, '.nav__links .nav__anchor', 'Experiments', 300)
  await cdp.wait(4300)
  const exp = await state()
  const top = await sectionTop('experiments')
  check('nav: "Experiments" from the lab transitions home then scrolls', exp.home && exp.hash === '#/' && !exp.overlay && Math.abs(top - 84) < 40, `home=${exp.home} top=${top} scrollY=${exp.scrollY}`)

  // Closing CTA -> /lab (default entry)
  await clickText(cdp, '.closing .btn--lime', 'Open the workbench', 340)
  const closeMid = await state()
  await cdp.wait(2400)
  const close = await state()
  check('nav: closing CTA opens the workbench default', closeMid.overlay && closeMid.overlayLabel === 'The Workbench' && close.hash === '#/lab' && close.title === 'Magnetic Buttons' && !close.overlay, `${closeMid.overlayLabel} -> ${close.hash} ${close.title}`)
  check('nav: console clean through all navigation', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0, JSON.stringify(cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').slice(0, 2)))
}

/* ---------------------------------------------------------------- Hash fallbacks */
await fresh('#/lab/does-not-exist', 1600)
{
  const s = await state()
  check('hash: unknown slug falls back to Magnetic Buttons', s.lab && s.title === 'Magnetic Buttons' && s.activeIdx === 'Magnetic Buttons' && s.navActive === 'Workbench', `title=${s.title} active=${s.activeIdx} nav=${s.navActive}`)
}
await fresh('#/lab', 1600)
{
  const s = await state()
  check('hash: /lab without a slug opens the default experiment', s.lab && s.title === 'Magnetic Buttons', `title=${s.title} hash=${s.hash}`)
}
await fresh('#/totally-unknown', 1600)
{
  const s = await state()
  check('hash: unknown top-level route renders home', s.home && s.navActive === 'Home' && s.hash === '#/totally-unknown', `home=${s.home} hash=${s.hash}`)
}
cdp.clearLogs()
await cdp.navigate(`${BASE}/?t=${Date.now()}`, { settle: 1600 })
{
  const s = await state()
  check('hash: bare URL is normalised to #/', s.home && s.hash === '#/', `hash=${s.hash}`)
}

process.exitCode = summary() ? 1 : 0
cdp.close()
