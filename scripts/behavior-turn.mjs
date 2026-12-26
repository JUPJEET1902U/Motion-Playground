import {tmpdir} from 'node:os'
import { connect } from './cdp.mjs'
import { BASE, check, summary, stageIntoView, clickTagged, clickControlButton } from './lib.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate(`${BASE}/?t=${Date.now()}#/lab/page-turn`, { settle: 1500 })
await stageIntoView(cdp, 400)
const state = () => cdp.evaluate(`(() => { const exp = document.querySelector('.exp-turn'); const counter = document.querySelector('.pt-counter')?.textContent.replace(/\\s+/g, ' ').trim(); const prev = document.querySelectorAll('.pt-nav .pt-btn')[0]; const next = document.querySelectorAll('.pt-nav .pt-btn')[1]; const sheets = [...document.querySelectorAll('.pt-sheet')].map((s) => s.style.transform); return { counter, prevDisabled: prev?.disabled, nextDisabled: next?.disabled, turning: exp?.classList.contains('is-turning'), dragging: exp?.classList.contains('is-dragging'), cls: exp?.className, label: document.querySelector('.pt-viewport')?.getAttribute('aria-label'), sheets } })()`)
let s = await state()
check('turn: initial spread', s.counter.includes('01') && s.prevDisabled && !s.nextDisabled && !s.turning, JSON.stringify(s.counter))
const book = await cdp.evaluate(`(() => { const r = document.querySelector('.pt-book').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
// Drag right page left to turn forward.
await cdp.drag(book.x + book.w * 0.88, book.y + book.h * 0.55, book.x + book.w * 0.88 - book.w * 0.28, book.y + book.h * 0.55, { steps: 10, hold: 20 })
const mid = await state()
await cdp.wait(1500)
s = await state()
check('turn: drag forward turns page', mid.turning && s.counter.includes('02') && !s.prevDisabled && !s.turning, `mid turning=${mid.turning}; after ${s.counter}`)
await cdp.screenshot(`${tmpdir().replace(/\\/g, '/')}/mp-shots/turn-after-drag.png`)
// Prev button.
await clickTagged(cdp, '.pt-nav .pt-btn', { index: 0, wait: 120 })
const midPrev = await state()
await cdp.wait(1400)
s = await state()
check('turn: prev button turns back', midPrev.turning && s.counter.includes('01') && s.prevDisabled, `mid turning=${midPrev.turning}; after ${s.counter}`)
// Keyboard next twice quickly (second should be ignored while animating).
await cdp.evaluate(`document.querySelector('.pt-viewport').focus()`)
await cdp.key('ArrowRight', { code: 'ArrowRight', keyCode: 39 })
await cdp.wait(80)
await cdp.key('ArrowRight', { code: 'ArrowRight', keyCode: 39 })
await cdp.wait(1400)
s = await state()
check('turn: keyboard next (one turn)', s.counter.includes('02'), s.counter)
await cdp.evaluate(`document.querySelector('.pt-viewport').focus()`)
await cdp.key('ArrowLeft', { code: 'ArrowLeft', keyCode: 37 })
await cdp.wait(1400)
s = await state()
check('turn: keyboard prev', s.counter.includes('01'), s.counter)
// Drag left page right -> prev should be disabled at start, so it should stay at 01.
// Go forward once so there is a turned sheet, then drag the left stack back to the right.
await clickTagged(cdp, '.pt-nav .pt-btn', { index: 1, wait: 1400 })
s = await state()
const b2 = await cdp.evaluate(`(() => { const r = document.querySelector('.pt-book').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
await cdp.drag(b2.x + b2.w * 0.12, b2.y + b2.h * 0.5, b2.x + b2.w * 0.12 + b2.w * 0.3, b2.y + b2.h * 0.5, { steps: 10, hold: 20 })
const midBack = await state()
await cdp.wait(1500)
const back = await state()
check('turn: drag back turns previous page', midBack.turning && back.counter.includes('01'), `mid turning=${midBack.turning}; after ${back.counter}`)
// Small drag on right page should snap back, not turn.
const b3 = await cdp.evaluate(`(() => { const r = document.querySelector('.pt-book').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
await cdp.drag(b3.x + b3.w * 0.88, b3.y + b3.h * 0.5, b3.x + b3.w * 0.88 - 14, b3.y + b3.h * 0.5, { steps: 4, hold: 30 })
await cdp.wait(1200)
const snap = await state()
check('turn: short drag snaps back', snap.counter.includes('01') && !snap.turning, snap.counter)
// Paper stock.
const tag = async (sel, idx) => { await cdp.evaluate(`(() => { document.querySelectorAll('[data-cdp-target]').forEach((e) => e.removeAttribute('data-cdp-target')); document.querySelectorAll(${JSON.stringify(sel)})[${idx}].setAttribute('data-cdp-target', '1') })()`); await cdp.clickSelector('[data-cdp-target="1"]'); await cdp.wait(350) }
await clickControlButton(cdp, 'Stock', 'Blueprint')
const paper = await cdp.evaluate(`(() => { const exp = document.querySelector('.exp-turn'); const face = document.querySelector('.pt-face'); return { cls: exp.className, bg: getComputedStyle(face).backgroundColor, hud: document.querySelector('.turn-hud--right')?.textContent } })()`)
check('turn: stock changes to Blueprint', paper.cls.includes('paper-blueprint') && paper.hud.includes('BLUEPRINT'), JSON.stringify(paper))
await cdp.screenshot(`${tmpdir().replace(/\\/g, '/')}/mp-shots/turn-blueprint.png`)
// Weight + speed + next through all pages.
await clickControlButton(cdp, 'Paper weight', 'Heavy')
await tag('.transport__speeds button', 2)
let turns = 0
for (let i = 0; i < 5; i += 1) {
  await cdp.evaluate(`document.querySelectorAll('.pt-nav .pt-btn')[1].click()`)
  await cdp.wait(900)
  const st = await state()
  if (st.counter.includes(String(i + 2).padStart(2, '0'))) turns += 1
}
await cdp.wait(700)
await cdp.wait(900); s = await state(); check('turn: reaches final spread', turns === 5 && s.counter.includes('06') && s.nextDisabled && !s.prevDisabled, `turns=${turns} ${s.counter} nextDisabled=${s.nextDisabled}`)
await cdp.screenshot(`${tmpdir().replace(/\\/g, '/')}/mp-shots/turn-end.png`)
// Reset.
await clickTagged(cdp, '.transport__reset', { wait: 800 })
s = await state()
check('turn: reset returns to spread 01', s.counter.includes('01') && s.cls.includes('paper-ivory'), `${s.counter} ${s.cls}`)
check('turn: console clean', cdp.logs.filter((l) => l.type === 'error' || l.type === 'exception').length === 0, JSON.stringify(cdp.logs.slice(-3)))
process.exitCode = summary() ? 1 : 0
cdp.close()
