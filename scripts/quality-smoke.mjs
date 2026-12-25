import { connect } from './cdp.mjs'
import { BASE, cleanLogs, stageIntoView } from './lib.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
for (const id of ['orbital-object', 'particle-field']) {
  cdp.clearLogs()
  await cdp.navigate(`${BASE}/?t=${Date.now()}#/lab/${id}`, { settle: 2500 })
  await stageIntoView(cdp, 800)
  const info = await cdp.evaluate(`(() => { const exp = document.querySelector('.exp'); const c = exp.querySelector('canvas'); const huds = [...exp.querySelectorAll('[class*=hud]')].map((n) => n.textContent.replace(/\\s+/g, ' ').trim()); return { canvas: c ? [c.width, c.height, c.clientWidth, c.clientHeight] : null, cls: exp.className, huds, tier: window.__qualityTier } })()`)
  console.log(id, JSON.stringify(info), 'logs:', JSON.stringify(cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception' || l.type === 'warning')))
  await cdp.wait(300)
}
cdp.close()
