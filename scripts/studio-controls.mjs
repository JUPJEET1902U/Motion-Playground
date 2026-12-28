import { connect } from './cdp.mjs'
import { BASE, setRange,cleanLogs } from './lib.mjs'
import assert from 'node:assert/strict'
const c = await connect()
try {
  await c.setViewport(1440,920)
  const load = async id => {
    await c.navigate(BASE+'/#/lab/'+id,{settle:600})
    await c.waitFor("Boolean(document.querySelector('.stage-wrap .exp'))")
  }
  await load('magnetic-buttons')
  await setRange(c,'Pulse count',4)
  await c.evaluate("document.querySelector('.exp-magnetic button').click()")
  await c.waitFor("document.querySelectorAll('.mag-pulse').length===4")
  await load('kinetic-type')
  await c.evaluate(`(()=>{
    const input=document.querySelector('input[type=color]')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'#ff00cc')
    input.dispatchEvent(new Event('input',{bubbles:true}))
    input.dispatchEvent(new Event('change',{bubbles:true}))
  })()`)
  await c.waitFor("getComputedStyle(document.querySelector('.kt-line--accent')).color==='rgb(255, 0, 204)'")
  const font = ()=>c.evaluate("parseFloat(getComputedStyle(document.querySelector('.kt-title')).fontSize)")
  const size=await font()
  await setRange(c,'Type size',60)
  assert(await font()<size)
  await c.evaluate("document.querySelector('.transport__reset').click()")
  await c.waitFor("document.querySelector('input[type=color]').value==='#d7ff5f'")
  await load('cursor-field')
  await c.evaluate("Array.from(document.querySelectorAll('.ctl--toggle')).find(el=>el.textContent.includes('Autopilot')).click()")
  await c.wait(1300)
  const position=()=>c.evaluate("document.querySelector('.exp-cursor [class*=ring]').style.transform")
  const before=await position()
  await c.wait(400)
  assert(before)
  assert.equal(await position(),before)
  assert.deepEqual(cleanLogs(c).filter(l=>['error','exception','log:error'].includes(l.type)),[])
  console.log('PASS pulse count, type color and scale, reset, cursor autopilot')
} finally {c.close()}
