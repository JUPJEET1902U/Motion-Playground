import assert from 'node:assert/strict'
import {connect} from './cdp.mjs'
import {BASE, cleanLogs} from './lib.mjs'
const c = await connect()
try {
  await c.setViewport(1440,950)
  await c.navigate(BASE+'/#/lab/magnetic-buttons',{settle:2000})
  const run = script => c.evaluate('(()=>{'+script+'})()')
  await run("document.querySelector('.showcase').open=true")
  for(let i=0;i<10;i++){
    await run("document.querySelectorAll('.showcase button[aria-pressed]')["+i+"].click()")
    await c.wait(100)
    assert(await run("return document.querySelector('.showcase section').innerText.length>0 && document.querySelector('.showcase section').ariaLabel===document.querySelector('.showcase .studio-tools [aria-pressed=true]').textContent"))
  }
  await run("document.querySelector('.showcase').open=false")
  await run(`window.saved=[]; HTMLAnchorElement.prototype.click=function(){window.saved.push(this.download)}
    document.querySelectorAll('.studio-tools:not(.showcase *) button').forEach(b=>{if(/Save JSON|Download JSX/.test(b.textContent))b.click()})`)
  assert.deepEqual(await run('return window.saved'),['magnetic-buttons.json','MagneticButton.jsx'])
  for(let n=0;n<2;n++){
    await run("document.querySelector('button:not(.showcase *)[aria-pressed]'); Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Fullscreen')).click()")
    await c.wait(600)
    for(const w of [390,820,1280]){
      await run('Array.from(document.querySelectorAll("dialog button")).find(b=>b.textContent.includes("'+w+'")).click()')
      await c.wait(150)
      assert.equal(await run("const f=document.querySelector('dialog iframe');return f.contentDocument.querySelector('.exp') && f.contentWindow.innerWidth"),w)
    }
    await run("document.querySelector('dialog').close()")
    await c.wait(300)
    assert(await run("return !!document.querySelector('.stage-wrap .exp')"))
  }
  assert.deepEqual(cleanLogs(c).filter(l=>['exception','log:error','error'].includes(l.type)),[])
  console.log('Studio checks passed')
} finally { c.close() }
