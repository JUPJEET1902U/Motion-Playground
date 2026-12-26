import {tmpdir} from 'node:os'
import { connect } from './cdp.mjs'
import { BASE, check, cleanLogs, clickControlButton, clickTagged, setRange, stageIntoView, summary } from './lib.mjs'

const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
const fresh = async (id, settle = 1500) => {
  cdp.clearLogs()
  await cdp.navigate(`${BASE}/?t=${Date.now()}#/lab/${id}`, { settle })
  await stageIntoView(cdp, 500)
}
const center = (selector) =>
  cdp.evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, left: r.x, top: r.y, w: r.width, h: r.height } })()`)

// ------------------------------------------------------------------ Cinematic Scroll
await fresh('cinematic-scroll')
{
  const rect = await center('.cine-scroller')
  const state = () =>
    cdp.evaluate(`(() => {
      const s = document.querySelector('.cine-scroller')
      const bar = document.querySelector('.cine-progress span')
      const sr = s.getBoundingClientRect()
      let best = null
      let bestArea = -1
      for (const panel of document.querySelectorAll('.cine-panel')) {
        const r = panel.getBoundingClientRect()
        const w = Math.max(0, Math.min(r.right, sr.right) - Math.max(r.left, sr.left))
        const h = Math.max(0, Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top))
        if (w * h > bestArea) { bestArea = w * h; best = panel }
      }
      return { top: Math.round(s.scrollTop), max: s.scrollHeight - s.clientHeight, act: best?.querySelector('.cine-panel__act')?.textContent, title: best?.querySelector('.cine-panel__title')?.textContent.replace(/\\s+/g, ' ').trim(), bar: bar.style.transform, win: Math.round(scrollY), panels: document.querySelectorAll('.cine-panel').length, hintOpacity: getComputedStyle(document.querySelector('.cine-hint')).opacity }
    })()`)
  const start = await state()
  const balancedRange = start.max
  check('cine: 4 panels, starts at Act I', start.panels === 4 && /Act I\b/i.test(start.act), `${start.act} / ${start.title}`)
  const seen = new Set([start.act])
  const titles = [start.title]
  for (let i = 0; i < 26; i += 1) {
    await cdp.wheel(rect.x, rect.y, 320)
    await cdp.wait(110)
    const now = await state()
    if (!seen.has(now.act)) {
      seen.add(now.act)
      titles.push(now.title)
    }
  }
  await cdp.wait(900)
  const end = await state()
  check('cine: wheel scrubs through all four acts', seen.size === 4, titles.join(' | '))
  check('cine: ends at Act IV with full progress', /Act IV/i.test(end.act) && parseFloat(end.bar.match(/scaleX\(([^)]+)/)?.[1] ?? '0') > 0.98, `${end.act} ${end.bar}`)
  check('cine: hint fades once scrolling begins', Number(end.hintOpacity) < 0.3, `opacity=${end.hintOpacity}`)
  check('cine: nested scroller drives the page, window stays put', end.win === start.win && end.top > 1000, `win ${start.win} -> ${end.win}, top ${start.top}`)
  for (let i = 0; i < 6; i += 1) {
    await cdp.wheel(rect.x, rect.y, 500)
    await cdp.wait(80)
  }
  await cdp.wait(700)
  const extra = await state()
  check('cine: extra wheel at end does not leak to window', extra.win === start.win && extra.top === end.top, `win=${extra.win} top=${extra.top}`)
  await cdp.evaluate(`document.querySelector('.cine-scroller').scrollTop = 0`)
  await cdp.wait(700)
  const back = await state()
  check('cine: returning to top resets Act I', /Act I/i.test(back.act), `${back.act} ${back.top}`)
  await cdp.screenshot(`${tmpdir().replace(/\\/g, '/')}/mp-shots/behavior-cine-end.png`)
  // Pace + vignette controls
  await clickControlButton(cdp, 'Scroll length', 'Slow')
  const pace = await cdp.evaluate(`(() => { const s = document.querySelector('.cine-scroller'); return { sh: s.scrollHeight, ch: s.clientHeight } })()`)
  check('cine: Slow pace lengthens the track', pace.sh - pace.ch > balancedRange * 1.25, `balanced=${balancedRange} slow=${pace.sh - pace.ch}`)
  await clickControlButton(cdp, 'Film vignette', null)
  const vig = await cdp.evaluate(`document.querySelector('.exp-cine').className`)
  check('cine: vignette toggle changes class', !vig.includes('is-vignette'), vig)
  check('cine: console clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
}

// ------------------------------------------------------------------ Slow Scroll
await fresh('slow-scroll')
{
  const rect = await center('.slow-viewport')
  const state = () =>
    cdp.evaluate(`(() => { const w = document.querySelector('.slow-viewport'); const bar = document.querySelector('.slow-progress span'); const c = document.querySelector('.slow-content'); return { win: Math.round(scrollY), pct: document.querySelector('.slow-chrome__pct').textContent, wst: Math.round(w.scrollTop), max: w.scrollHeight - w.clientHeight, bar: bar.style.transform, native: w.classList.contains('is-native'), ctop: Math.round(c.getBoundingClientRect().top), chapter: document.querySelector('.slow-chapter.is-on, .slow-jumps button.is-on')?.textContent?.trim() } })()`)
  const start = await state()
  check('slow: uses nested Lenis, not native scroll', !start.native, `native=${start.native}`)
  for (let i = 0; i < 4; i += 1) {
    await cdp.wheel(rect.x, rect.y, 160)
    await cdp.wait(140)
  }
  await cdp.wait(800)
  const mid = await state()
  check('slow: wheel smoothly advances article', mid.wst > 80 && mid.win === start.win && mid.ctop < start.ctop, `wst ${start.wst} -> ${mid.wst}, win ${start.win} -> ${mid.win}`)
  const jump = async (label) => {
    const ok = await cdp.evaluate(`(() => { const btn = [...document.querySelectorAll('.slow-jumps button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim().includes(${JSON.stringify(label)})); if (!btn) return false; btn.click(); return true })()`)
    await cdp.wait(1400)
    return ok
  }
  const quoteTarget = await cdp.evaluate(`(() => { const w = document.querySelector('.slow-viewport'); const sections = document.querySelector('.slow-content').children; const quote = sections[3]; return Math.round(quote.getBoundingClientRect().top - w.getBoundingClientRect().top + w.scrollTop) })()`)
  const quoteOk = await jump('The quote')
  const quote = await state()
  check('slow: chapter jump "The quote" lands on the quote section', quoteOk && Math.abs(quote.wst - quoteTarget) <= 24 && quote.win === start.win, `pct=${quote.pct} wst=${quote.wst} target=${quoteTarget} win=${quote.win}`)
  const endOk = await jump('Ending')
  const end = await state()
  check('slow: chapter jump "Ending" reaches 100%', endOk && end.pct === '100%' && end.win === start.win, `pct=${end.pct} wst=${end.wst}/${end.max}`)
  for (let i = 0; i < 5; i += 1) {
    await cdp.wheel(rect.x, rect.y, 400)
    await cdp.wait(80)
  }
  await cdp.wait(700)
  const extra = await state()
  check('slow: overscroll at end stays contained', extra.win === start.win && extra.wst === end.wst, `win=${extra.win} wst=${extra.wst}`)
  const topOk = await jump('Back to the top')
  const top = await state()
  check('slow: "Back to the top" resets to 0%', topOk && top.pct === '000%' && top.wst === 0, `pct=${top.pct}`)
  // Glide + wheel speed
  await setRange(cdp, 'Glide (lerp)', 0.03)
  await setRange(cdp, 'Wheel speed', 2)
  const meta = await cdp.evaluate(`document.querySelector('.slow-chrome__meta, .slow-chrome')?.textContent.replace(/\\s+/g, ' ').slice(0, 120)`)
  console.log('  slow chrome:', meta)
  check('slow: console clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
}

// ------------------------------------------------------------------ Kinetic Type
await fresh('kinetic-type')
{
  const snap = () =>
    cdp.evaluate(`(() => { const exp = document.querySelector('.exp-kinetic'); const chars = [...document.querySelectorAll('.kt-char')]; return { style: exp.dataset.style, hud: document.querySelector('.kt-hud').textContent.replace(/\\s+/g, ' ').trim(), transforms: chars.map((c) => c.style.transform || getComputedStyle(c).transform).slice(0, 3), opacities: chars.map((c) => getComputedStyle(c).opacity).slice(0, 3), count: chars.length } })()`)
  const a = await snap()
  await cdp.wait(420)
  const b = await snap()
  check('kinetic: 12 chars animated by Anime.js', a.count === 12 && a.style === 'Wave' && JSON.stringify(a.transforms) !== JSON.stringify(b.transforms), `${a.style} ${a.hud}`)
  await clickControlButton(cdp, 'Style', 'Flip')
  const flip = await snap()
  check('kinetic: Flip style switches data-style + HUD', flip.style === 'Flip' && /FLIP/.test(flip.hud), flip.hud)
  await clickControlButton(cdp, 'Style', 'Rise')
  const rise = await snap()
  check('kinetic: Rise style switches data-style + HUD', rise.style === 'Rise' && /RISE/.test(rise.hud), rise.hud)
  await clickTagged(cdp, '.kt-replay', { wait: 60 })
  const r1 = await snap()
  await cdp.wait(350)
  const r2 = await snap()
  check('kinetic: Replay restarts animation', JSON.stringify(r1.transforms) !== JSON.stringify(r2.transforms), `${JSON.stringify(r1.transforms[0])} -> ${JSON.stringify(r2.transforms[0])}`)
  await clickControlButton(cdp, 'Loop', null)
  await setRange(cdp, 'Duration', 600)
  await setRange(cdp, 'Stagger', 20)
  await cdp.wait(1500)
  const end = await snap()
  check('kinetic: loop off settles fully visible', end.opacities.every((o) => Number(o) > 0.99), JSON.stringify(end.opacities))
  // Transport pause halts the animation.
  await clickControlButton(cdp, 'Loop', null)
  await cdp.wait(300)
  await clickTagged(cdp, '.transport__play', { wait: 180 })
  const p1 = await snap()
  await cdp.wait(400)
  const p2 = await snap()
  check('kinetic: transport pause freezes characters', JSON.stringify(p1.transforms) === JSON.stringify(p2.transforms), JSON.stringify(p1.transforms[0]))
  check('kinetic: console clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
}

// ------------------------------------------------------------------ Card Deck
await fresh('card-deck')
{
  const snap = () =>
    cdp.evaluate(`(() => { const deck = document.querySelector('.deck'); const cards = [...document.querySelectorAll('.deck-card')]; return { now: document.querySelector('.deck-now__value, .deck-now strong, .deck-now')?.textContent.replace(/\\s+/g, ' ').trim(), front: cards.find((c) => c.getAttribute('aria-hidden') === 'false')?.querySelector('.deck-card__title')?.textContent, moving: document.querySelector('.exp-deck').classList.contains('is-moving'), disabled: document.querySelector('.deck-buttons .deck-btn').disabled, transforms: cards.map((c) => c.style.transform), hud: document.querySelector('.deck-hud--right').textContent.replace(/\\s+/g, ' ').trim() } })()`)
  const s0 = await snap()
  await clickTagged(cdp, '.deck-buttons .deck-btn', { index: 1, wait: 60 })
  const during = await snap()
  await cdp.wait(1400)
  const s1 = await snap()
  check('deck: next arrow advances the front card', s0.front === 'Aurora' && during.moving && s1.front === 'Ember' && !s1.moving, `${s0.front} -> ${s1.front} (${during.moving})`)
  await clickTagged(cdp, '.deck-buttons .deck-btn', { index: 0, wait: 1400 })
  const s2 = await snap()
  check('deck: previous arrow returns to Aurora', s2.front === 'Aurora', s2.front)
  // Clicking the front card also advances.
  await clickTagged(cdp, '.deck-card[aria-hidden="false"]', { wait: 1400 })
  const s3 = await snap()
  check('deck: clicking front card advances', s3.front === 'Ember', s3.front)
  // Layouts change transforms.
  await clickControlButton(cdp, 'Layout', 'Fan')
  await cdp.wait(700)
  const fan = await snap()
  check('deck: Fan layout changes slots + HUD', fan.transforms[0] !== s3.transforms[0] && /FAN/.test(fan.hud), fan.hud)
  await clickControlButton(cdp, 'Layout', 'Tunnel')
  await cdp.wait(700)
  const tunnel = await snap()
  check('deck: Tunnel layout changes slots + HUD', tunnel.transforms[0] !== fan.transforms[0] && /TUNNEL/.test(tunnel.hud), tunnel.hud)
  check('deck: console clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
}

// ------------------------------------------------------------------ Timeline Console
await fresh('timeline-console')
{
  const snap = () =>
    cdp.evaluate(`(() => { const actor = document.querySelector('.tc-actor'); const r = document.querySelector('.tc-track input[type=range]'); return { state: document.querySelector('.tc-state').textContent.replace(/\\s+/g, ' ').trim(), time: document.querySelector('.tc-times span').textContent, value: r.value, actor: actor.style.transform, handle: document.querySelector('.tc-rail__handle').style.left, playLabel: document.querySelector('.tc-play').getAttribute('aria-label'), transport: document.querySelector('.transport__play').textContent.trim(), ended: document.querySelector('.exp-console').classList.contains('is-ended') } })()`)
  await clickTagged(cdp, '.tc-play', { wait: 250 })
  const paused = await snap()
  await cdp.wait(350)
  const paused2 = await snap()
  check('timeline: in-stage pause stops both clocks', paused.state.startsWith('PAUSED') && paused.transport === 'Play' && paused2.time === paused.time, `${paused.state} transport=${paused.transport} t=${paused.time}`)
  const setScrub = (value) =>
    cdp.evaluate(`(() => { const r = document.querySelector('.tc-track input[type=range]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(r, ${JSON.stringify(String(value))}); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); return r.value })()`)
  await setScrub(250)
  await cdp.wait(220)
  const q1 = await snap()
  await setScrub(750)
  await cdp.wait(220)
  const q3 = await snap()
  check('timeline: scrubber moves playhead and clock', Number(q1.time) > 0.5 && Number(q3.time) > Number(q1.time) && parseFloat(q3.handle) > 70, `t ${q1.time} -> ${q3.time}; handle ${q3.handle}`)
  check('timeline: actor follows scrub position', q1.actor !== q3.actor, `${q1.actor} -> ${q3.actor}`)
  // Loop off, run to the end, replay.
  await clickControlButton(cdp, 'Loop', null)
  await setRange(cdp, 'Duration', 1.2)
  await clickTagged(cdp, '.tc-play', { wait: 250 })
  await cdp.wait(2400)
  const ended = await snap()
  check('timeline: loop off reaches ENDED', ended.ended && ended.state.startsWith('ENDED') && ended.playLabel === 'Replay animation', `${ended.state} ${ended.playLabel}`)
  await clickTagged(cdp, '.tc-play', { wait: 350 })
  const replay = await snap()
  check('timeline: Replay restarts playback', replay.state.startsWith('PLAYING') && !replay.ended, replay.state)
  await clickControlButton(cdp, 'Path', 'Zigzag')
  await clickControlButton(cdp, 'Easing', 'Elastic')
  await cdp.wait(350)
  check('timeline: console clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
}

// ------------------------------------------------------------------ Cursor Field
await fresh('cursor-field')
{
  const rect = await center('.exp-cursor')
  await cdp.mouse('mouseMoved', rect.x - 160, rect.y - 80)
  await cdp.mouse('mouseMoved', rect.x - 60, rect.y - 20)
  await cdp.mouse('mouseMoved', rect.x + 120, rect.y + 70)
  await cdp.wait(500)
  const moved = await cdp.evaluate(`(() => ({ coords: document.querySelector('.cursor-coords').textContent, mode: document.querySelector('.cursor-mode').textContent, ring: document.querySelector('.cursor-ring').style.transform, dot: document.querySelector('.cursor-dot').style.transform, exp: document.querySelector('.exp-cursor').className, trail: [...document.querySelectorAll('.cursor-trail i')].map((el) => getComputedStyle(el).opacity).filter((v) => Number(v) > 0).length, capsule: document.querySelector('.cursor-ring span').textContent }))()`)
  check('cursor: pointer drives dot/ring + live coordinates', /X \d+ · Y \d+/.test(moved.coords) && moved.coords !== 'X 000 · Y 000' && moved.ring.includes('translate3d') && moved.dot.includes('translate3d'), `${moved.coords} | ${moved.dot}`)
  check('cursor: default trail of 10 dots is visible', moved.trail === 10, `visible=${moved.trail}`)
  await cdp.mouse('mousePressed', rect.x + 120, rect.y + 70, { buttons: 1, clickCount: 1 })
  await cdp.mouse('mouseReleased', rect.x + 120, rect.y + 70, { clickCount: 1 })
  await cdp.wait(80)
  const ripple = await cdp.evaluate(`Boolean(document.querySelector('.cursor-ripple'))`)
  check('cursor: click spawns a ripple', ripple)
  const chip = await center('.cursor-chip')
  await cdp.mouse('mouseMoved', chip.x, chip.y)
  await cdp.wait(350)
  const hover = await cdp.evaluate(`(() => ({ hot: document.querySelector('.cursor-ring').classList.contains('is-hot'), label: document.querySelector('.cursor-ring span').textContent }))()`)
  check('cursor: hovering the chip heats the ring', hover.hot && hover.label === 'HELLO', JSON.stringify(hover))
  await clickControlButton(cdp, 'Mode', 'X-Ray')
  await clickControlButton(cdp, 'Difference ring', null)
  const xray = await cdp.evaluate(`(() => ({ cls: document.querySelector('.exp-cursor').className, mode: document.querySelector('.cursor-mode').textContent, capsule: document.querySelector('.cursor-ring span').textContent }))()`)
  check('cursor: X-Ray + blend toggle update stage', xray.cls.includes('mode-x-ray') && !xray.cls.includes('is-blend') && /X-RAY/.test(xray.mode), `${xray.cls} | ${xray.mode}`)
  await setRange(cdp, 'Trail length', 0)
  const trail0 = await cdp.evaluate(`[...document.querySelectorAll('.cursor-trail i')].map((el) => Number(getComputedStyle(el).opacity)).filter((v) => v > 0).length`)
  check('cursor: trail length 0 hides trail dots', trail0 === 0, `visible=${trail0}`)
  check('cursor: console clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
}

// ------------------------------------------------------------------ Magnetic Buttons
await fresh('magnetic-buttons')
{
  const pill = await center('.mag-pill')
  const stage = await center('.exp-magnetic')
  await cdp.mouse('mouseMoved', stage.x, stage.y - 100)
  await cdp.mouse('mouseMoved', pill.x + 70, pill.y + 24)
  await cdp.wait(650)
  const pulled = await cdp.evaluate(`(() => { const exp = document.querySelector('.exp-magnetic'); const pill = document.querySelector('.mag-pill'); return { cls: exp.className, transform: pill.style.transform, caption: document.querySelector('.mag-caption').textContent, hud: document.querySelector('.mag-hud--left').textContent.replace(/\\s+/g, ' ').trim() } })()`)
  check('magnetic: pointer near pulls the button + lights rings', pulled.cls.includes('is-near') && pulled.cls.includes('is-field') && /translate/.test(pulled.transform) && pulled.transform !== 'none' && pulled.caption.includes('Now click'), `${pulled.cls} | ${pulled.transform}`)
  await cdp.click(pill.x + 70, pill.y + 24)
  await cdp.wait(150)
  const pulse = await cdp.evaluate(`Boolean(document.querySelector('.mag-pulse'))`)
  check('magnetic: click emits pulse', pulse)
  await cdp.mouse('mouseMoved', stage.left - 40, stage.top - 40)
  await cdp.mouse('mouseMoved', stage.left - 30, stage.top - 20)
  await cdp.wait(600)
  const away = await cdp.evaluate(`(() => ({ cls: document.querySelector('.exp-magnetic').className, caption: document.querySelector('.mag-caption').textContent }))()`)
  check('magnetic: leaving field releases magnet', !away.cls.includes('is-near') && !away.cls.includes('is-field'), `${away.cls} | ${away.caption}`)
  await clickControlButton(cdp, 'Show field rings', null)
  await stageIntoView(cdp, 600)
  const pill2 = await center('.mag-pill')
  await cdp.mouse('mouseMoved', pill2.x, pill2.y + 150)
  await cdp.mouse('mouseMoved', pill2.x + 30, pill2.y)
  await cdp.wait(350)
  const hidden = await cdp.evaluate(`(() => ({ cls: document.querySelector('.exp-magnetic').className, hud: document.querySelector('.mag-hud--left').textContent.replace(/\\s+/g, ' ').trim() }))()`)
  check('magnetic: rings toggle off hides field', !hidden.cls.includes('is-field') && hidden.cls.includes('is-near') && /HIDDEN/.test(hidden.hud), hidden.hud)
  check('magnetic: console clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
}

// ------------------------------------------------------------------ Orbital Object (WebGL)
await fresh('orbital-object', 2000)
{
  const info = await cdp.evaluate(`(() => { const exp = document.querySelector('.exp-orbital'); const c = exp.querySelector('canvas'); const gl = c?.getContext('webgl2') || c?.getContext('webgl'); return { hasCanvas: Boolean(c), w: c?.width, h: c?.height, gl: Boolean(gl), renderer: gl ? gl.getParameter(gl.RENDERER) : '', cls: c?.className, hud: exp.querySelector('.orbital__hud--tl')?.textContent.replace(/\\s+/g, ' ').trim() } })()`)
  check('orbital: WebGL canvas live', info.hasCanvas && info.gl && info.w > 100 && info.h > 100, `${info.w}x${info.h} ${info.renderer}`)
  const c = await center('.exp-orbital canvas')
  await cdp.mouse('mouseMoved', c.x, c.y)
  await cdp.mouse('mousePressed', c.x, c.y, { buttons: 1, clickCount: 1 })
  await cdp.mouse('mouseMoved', c.x + 90, c.y + 30, { buttons: 1 })
  await cdp.wait(160)
  const dragClass = await cdp.evaluate(`document.querySelector('.orbital-canvas').className`)
  await cdp.mouse('mouseReleased', c.x + 90, c.y + 30, { clickCount: 1 })
  await cdp.wait(200)
  const after = await cdp.evaluate(`document.querySelector('.orbital-canvas').className`)
  check('orbital: drag rotates (is-dragging during, cleared after)', dragClass.includes('is-dragging') && !after.includes('is-dragging'), `${dragClass} -> ${after}`)
  await cdp.click(c.x, c.y)
  await cdp.wait(60)
  await cdp.click(c.x, c.y)
  await cdp.wait(400)
  check('orbital: double-click reset does not error', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
  await clickControlButton(cdp, 'Geometry', 'Gem')
  await clickControlButton(cdp, 'Palette', 'Solar')
  const hud = await cdp.evaluate(`(() => { const exp = document.querySelector('.exp-orbital'); return { tl: exp.querySelector('.orbital__hud--tl').textContent.replace(/\\s+/g, ' ').trim(), tr: exp.querySelector('.orbital__hud--tr').textContent.replace(/\\s+/g, ' ').trim() } })()`)
  check('orbital: geometry + palette controls update HUD', /GEM/.test(hud.tl) && /SOLAR/.test(hud.tr), `${hud.tl} | ${hud.tr}`)
  await cdp.wait(500)
  check('orbital: console clean after geometry swap', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0, JSON.stringify(cleanLogs(cdp).slice(-3)))
}

// ------------------------------------------------------------------ Particle Field (WebGL)
await fresh('particle-field', 2000)
{
  const info = await cdp.evaluate(`(() => { const exp = document.querySelector('.exp-particles'); const c = exp.querySelector('canvas'); const gl = c?.getContext('webgl2') || c?.getContext('webgl'); return { hasCanvas: Boolean(c), w: c?.width, h: c?.height, gl: Boolean(gl), cls: exp.className, hudL: exp.querySelector('.particles__hud--left')?.textContent.replace(/\\s+/g, ' ').trim(), hudR: exp.querySelector('.particles__hud--right')?.textContent.replace(/\\s+/g, ' ').trim(), hint: getComputedStyle(exp.querySelector('.particles__hint')).display } })()`)
  check('particles: WebGL canvas live', info.hasCanvas && info.gl && info.w > 100 && info.h > 100, `${info.w}x${info.h} ${info.hudL} | ${info.hudR}`)
  check('particles: helper hint hidden at 559px container to protect caption', info.hint === 'none', `display=${info.hint}`)
  const c = await center('.exp-particles canvas')
  await cdp.mouse('mouseMoved', c.x - 80, c.y - 40)
  await cdp.drag(c.x, c.y, c.x + 130, c.y + 30, { steps: 12, hold: 20 })
  await cdp.wait(500)
  check('particles: drag interaction clean', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0)
  await clickControlButton(cdp, 'Formation', 'Torus')
  await clickControlButton(cdp, 'Additive glow', null)
  const hud = await cdp.evaluate(`(() => { const exp = document.querySelector('.exp-particles'); return { cls: exp.className, hud: exp.querySelector('.particles__hud--right').textContent.replace(/\\s+/g, ' ').trim() } })()`)
  check('particles: formation + glow controls update stage', /TORUS/.test(hud.hud) && hud.cls.includes('is-dim'), `${hud.cls} | ${hud.hud}`)
  await cdp.wait(600)
  check('particles: console clean after formation swap', cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception').length === 0, JSON.stringify(cleanLogs(cdp).slice(-3)))
}

process.exitCode = summary() ? 1 : 0
cdp.close()
