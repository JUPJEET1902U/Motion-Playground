import { connect } from './cdp.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate('http://localhost:5173/#/lab/cinematic-scroll', { settle: 1400 })
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(600)
const rect = await cdp.evaluate(`(() => { const r = document.querySelector('.cine-scroller').getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2 } })()`)
const state = () => cdp.evaluate(`(() => { const s = document.querySelector('.cine-scroller'); const t = document.querySelector('.cine-track'); const bar = document.querySelector('.cine-progress span'); return { top: s.scrollTop, sh: s.scrollHeight, ch: s.clientHeight, tf: getComputedStyle(t).transform, bar: bar.style.transform, win: scrollY, doc: document.documentElement.scrollHeight } })()`)
console.log('start', JSON.stringify(await state()))
for (let i = 0; i < 12; i++) { await cdp.wheel(rect.x, rect.y, 400); await cdp.wait(120) }
await cdp.wait(900)
console.log('after 4800', JSON.stringify(await state()))
for (let i = 0; i < 12; i++) { await cdp.wheel(rect.x, rect.y, 500); await cdp.wait(100) }
await cdp.wait(900)
console.log('at end?', JSON.stringify(await state()))
for (let i = 0; i < 4; i++) { await cdp.wheel(rect.x, rect.y, 500); await cdp.wait(120) }
await cdp.wait(700)
console.log('after extra wheel', JSON.stringify(await state()))
// jump to top and then scroll up
await cdp.evaluate(`document.querySelector('.cine-scroller').scrollTop = 0`)
await cdp.wait(500)
for (let i = 0; i < 4; i++) { await cdp.wheel(rect.x, rect.y, -500); await cdp.wait(120) }
await cdp.wait(700)
console.log('after upward at top', JSON.stringify(await state()))

await cdp.navigate('http://localhost:5173/#/lab/slow-scroll', { settle: 1400 })
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(600)
const srect = await cdp.evaluate(`(() => { const r = document.querySelector('.slow-viewport').getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2 } })()`)
const sstate = () => cdp.evaluate(`(() => { const w = document.querySelector('.slow-viewport'); const c = document.querySelector('.slow-content'); const bar = document.querySelector('.slow-progress span'); return { win: scrollY, pct: document.querySelector('.slow-chrome__pct').textContent, tf: getComputedStyle(c).transform, bar: bar.style.transform, wst: w.scrollTop, wsh: w.scrollHeight, wch: w.clientHeight } })()`)
console.log('slow start', JSON.stringify(await sstate()))
for (let i = 0; i < 8; i++) { await cdp.wheel(srect.x, srect.y, 300); await cdp.wait(150) }
await cdp.wait(1200)
console.log('slow after 2400', JSON.stringify(await sstate()))
for (let i = 0; i < 20; i++) { await cdp.wheel(srect.x, srect.y, 500); await cdp.wait(100) }
await cdp.wait(1200)
console.log('slow at end', JSON.stringify(await sstate()))
for (let i = 0; i < 4; i++) { await cdp.wheel(srect.x, srect.y, 500); await cdp.wait(120) }
await cdp.wait(700)
console.log('slow after extra wheel', JSON.stringify(await sstate()))
// buttons
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(400)
const btns = await cdp.evaluate(`[...document.querySelectorAll('.slow-jumps button')].map((b) => b.textContent.trim() || b.getAttribute('aria-label'))`)
console.log('buttons', btns)
cdp.close()
