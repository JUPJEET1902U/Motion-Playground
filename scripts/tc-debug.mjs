import { connect } from './cdp.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate(`http://localhost:5173/?t=${Date.now()}#/lab/timeline-console`, { settle: 1600 })
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(500)
const clickCtl = async (key) => { await cdp.evaluate(`(() => { const wrap = [...document.querySelectorAll('.controls .ctl')].find((el) => el.querySelector('.ctl__label')?.textContent === ${JSON.stringify(key)}); (wrap.matches('button') ? wrap : wrap.querySelector('button')).click() })()`); await cdp.wait(300) }
const st = () => cdp.evaluate(`(() => ({ state: document.querySelector('.tc-state').textContent.replace(/\\s+/g, ' ').trim(), time: document.querySelector('.tc-times span').textContent, ended: document.querySelector('.exp-console').classList.contains('is-ended'), label: document.querySelector('.tc-play').getAttribute('aria-label'), transport: document.querySelector('.transport__play').textContent.trim(), actor: document.querySelector('.tc-actor').style.transform }))()`)
console.log('initial', JSON.stringify(await st()))
await clickCtl('Loop')
await cdp.wait(3600)
console.log('after run', JSON.stringify(await st()))
await cdp.evaluate(`document.querySelector('.tc-play').click()`)
for (let i = 0; i < 8; i++) { await cdp.wait(150); console.log(i, JSON.stringify(await st())) }
cdp.close()
