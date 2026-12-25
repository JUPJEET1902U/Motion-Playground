import { connect } from './cdp.mjs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const out = join(tmpdir(), 'mp-shots')
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate('http://localhost:5173/#/lab/cinematic-scroll', { settle: 1500 })
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(700)
await cdp.screenshot(join(out, 'fresh-cine-full.png'))
console.log('CINE', await cdp.evaluate(`JSON.stringify({ text: document.querySelector('.cine-panel__copy')?.innerText, rect: (()=>{const r=document.querySelector('.cine-panel__copy').getBoundingClientRect(); return [r.x,r.y,r.width,r.height]})(), scroller: (()=>{const s=document.querySelector('.cine-scroller'); return {st:s.scrollTop, sh:s.scrollHeight, ch:s.clientHeight, sl:s.scrollLeft, sw:s.scrollWidth, cw:s.clientWidth}})(), pin: (()=>{const s=document.querySelector('.cine-pin'); return {h:s.clientHeight, w:s.clientWidth}})(), track: (()=>{const s=document.querySelector('.cine-track'); const r=s.getBoundingClientRect(); return {x:r.x, w:r.width, sw:s.scrollWidth, tf:getComputedStyle(s).transform}})() })`))
await cdp.navigate('http://localhost:5173/#/lab/cursor-field', { settle: 1500 })
await cdp.evaluate(`document.querySelector('.stage-wrap').scrollIntoView({ block: 'center' })`)
await cdp.wait(700)
await cdp.screenshot(join(out, 'fresh-cursor-full.png'))
console.log('CURSOR', await cdp.evaluate(`JSON.stringify({ text: document.querySelector('.cursor-copy')?.innerText, exp: document.querySelector('.exp-cursor')?.innerText, nodes: [...document.querySelector('.exp-cursor').children].map(n => n.className + ' :: ' + (n.innerText||'').slice(0,50)) })`))
cdp.close()

