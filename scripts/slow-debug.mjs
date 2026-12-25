import { connect } from './cdp.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate(`http://localhost:5173/?t=${Date.now()}#/lab/slow-scroll`, { settle: 1700 })
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(500)
const info = await cdp.evaluate(`(() => { const w = document.querySelector('.slow-viewport'); const c = document.querySelector('.slow-content'); const wr = w.getBoundingClientRect(); return { wtop: wr.top, wst: w.scrollTop, limit: w.scrollHeight - w.clientHeight, sections: [...c.children].map((el) => ({ cls: el.className.slice(0, 22), off: Math.round(el.getBoundingClientRect().top - wr.top + w.scrollTop), h: Math.round(el.getBoundingClientRect().height) })) } })()`)
console.log(JSON.stringify(info, null, 1))
const rect = await cdp.evaluate(`(() => { const r = document.querySelector('.slow-viewport').getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2 } })()`)
for (let i = 0; i < 4; i++) { await cdp.wheel(rect.x, rect.y, 160); await cdp.wait(140) }
await cdp.wait(800)
console.log('before jump', await cdp.evaluate(`document.querySelector('.slow-chrome__pct').textContent + ' wst=' + Math.round(document.querySelector('.slow-viewport').scrollTop)`))
await cdp.evaluate(`[...document.querySelectorAll('.slow-jumps button')].find((b) => b.textContent.trim() === 'The quote').click()`)
for (let i = 0; i < 10; i++) { await cdp.wait(250); console.log(i, await cdp.evaluate(`document.querySelector('.slow-chrome__pct').textContent + ' wst=' + Math.round(document.querySelector('.slow-viewport').scrollTop)`)) }
cdp.close()
