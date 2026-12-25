import { connect } from './cdp.mjs'
import { BASE, check, summary, stageIntoView, clickTagged, clickControlButton } from './lib.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate(`${BASE}/?t=${Date.now()}#/lab/page-wipe`, { settle: 1500 })
await stageIntoView(cdp, 400)
const pageState = () => cdp.evaluate(`(() => { const o = document.querySelector('.pw-overlay'); const active = document.querySelector('.pw-tabs .is-active'); return { active: active?.textContent.trim(), title: document.querySelector('.pw-title')?.textContent, url: document.querySelector('.pw-chrome__url')?.textContent, busy: document.querySelector('.pw-frame')?.getAttribute('aria-busy'), overlayDisplay: o ? getComputedStyle(o).display : null, overlayClass: o?.className, cols: [...document.querySelectorAll('.pw-col')].map((c) => getComputedStyle(c).transform).slice(0,2) } })()`)
for (const style of ['Columns', 'Sweep', 'Iris']) {
  await clickControlButton(cdp, 'Transition', style)
  const tabs = ['Index', 'Studio', 'Journal']; const order = ['Studio', 'Journal', 'Index']
  for (const tab of order) {
    const before = await pageState()
    if (before.active === tab) continue
    await clickTagged(cdp, '.pw-tabs button', { index: tabs.indexOf(tab), wait: 60 })
    await cdp.wait(380)
    const mid = await pageState()
    await cdp.wait(1400)
    const after = await pageState()
    check(`wipe ${style} -> ${tab}`, after.active === tab && after.busy === 'false' && after.overlayDisplay === 'none', `mid display=${mid.overlayDisplay} title=${mid.title} | after ${after.active} ${after.title} display=${after.overlayDisplay}`)
  }
}
console.log('final', JSON.stringify(await pageState()))
process.exitCode = summary() ? 1 : 0
cdp.close()

