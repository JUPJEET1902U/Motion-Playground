import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { connect } from './cdp.mjs'
import { BASE,cleanLogs } from './lib.mjs'

const {experiments} = JSON.parse(await readFile(new URL('../COMPONENT_REGISTRY.json', import.meta.url)))
const browser = await connect()
try {
  await browser.setViewport(1440,950)
  await browser.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  for(const {id,preview,snippet} of experiments){
    browser.clearLogs()
    await browser.navigate(BASE+'/'+preview,{settle:450})
    await browser.waitFor("Boolean(document.querySelector('.stage-wrap .exp'))")
    const settings = await browser.evaluate(`(async()=>{
      const downloads=[]
      const original = URL.createObjectURL
      const click = HTMLAnchorElement.prototype.click
      try {
        URL.createObjectURL=blob=>{downloads.push(blob);return original.call(URL,blob)}
        const names=[]
        HTMLAnchorElement.prototype.click=function(){names.push(this.download)}
        for(const button of document.querySelectorAll('.studio-tools button')){
          if(['Save JSON','Download JSX'].includes(button.textContent)) button.click()
        }
        return {names,json:JSON.parse(await downloads[0].text()),jsx:await downloads[1].text(),notice:getComputedStyle(document.querySelector('.motion-notice')).display}
      } finally {URL.createObjectURL=original;HTMLAnchorElement.prototype.click=click}
    })()`)
    assert.deepEqual(settings.names,[id+'.json',snippet])
    assert.equal(settings.json.experiment,id)
    assert.notEqual(settings.notice,'none')
    assert.match(settings.jsx,/export default/)
    await browser.evaluate("Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Fullscreen')).click()")
    const doc = "document.querySelector('dialog iframe').contentDocument"
    await browser.waitFor(doc+".querySelector('.exp')?.offsetHeight>100")
    for(const w of [390,820,1280]){
      await browser.evaluate("Array.from(document.querySelectorAll('dialog button')).find(b=>b.textContent.includes('"+w+"')).click()")
      await browser.wait(250)
      const dims = await browser.evaluate(`(()=>{const d=${doc};return [d.defaultView.innerWidth,d.documentElement.scrollWidth,d.querySelector('.exp').clientWidth]})()`)
      assert(dims[0]===w && dims[1]<=w && dims[2]>w*.8, id+' '+dims)
    }
    await browser.evaluate(doc+".dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
    await browser.waitFor("!document.querySelector('dialog').open && !!document.querySelector('.stage-wrap .exp')")
    const errors=cleanLogs(browser).filter(l=>['exception','error','log:error'].includes(l.type))
    assert.deepEqual(errors,[])
    console.log('PASS',id)
  }
} finally {browser.close()}
