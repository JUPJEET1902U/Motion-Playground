import { connect } from './cdp.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate(`http://localhost:5173/?t=${Date.now()}#/lab/cinematic-scroll`, { settle: 1600 })
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(600)
const info = await cdp.evaluate(`(() => { const s = document.querySelector('.cine-scroller'); const pin = document.querySelector('.cine-pin'); const r = s.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2); const cs = getComputedStyle(s); return { panels: document.querySelectorAll('.cine-panel').length, rect: {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)}, overflow: cs.overflowY + '/' + cs.overflowX, sh: s.scrollHeight, ch: s.clientHeight, pos: cs.position, win: scrollY, at: el ? el.className + ' <' + el.tagName : null, pinPos: getComputedStyle(pin).position, docH: document.documentElement.scrollHeight } })()`)
console.log(JSON.stringify(info))
const x = info.rect.x + info.rect.w / 2, y = info.rect.y + info.rect.h / 2
for (let i = 0; i < 12; i++) { await cdp.wheel(x, y, 400); await cdp.wait(110) }
await cdp.wait(800)
console.log(await cdp.evaluate(`JSON.stringify({ top: Math.round(document.querySelector('.cine-scroller').scrollTop), win: Math.round(scrollY), act: document.querySelector('.cine-panel__act')?.textContent })`))
cdp.close()
