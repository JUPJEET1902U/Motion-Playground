import { connect } from './cdp.mjs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const out = join(tmpdir(), 'mp-shots')
const ids = ['magnetic-buttons', 'orbital-object', 'cinematic-scroll', 'cursor-field', 'kinetic-type', 'card-deck', 'particle-field', 'slow-scroll', 'page-wipe', 'page-turn', 'timeline-console']
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
for (const id of ids) {
  cdp.clearLogs()
  await cdp.navigate(`http://localhost:5173/#/lab/${id}`, { settle: 1500 })
  await cdp.evaluate(`(() => { const el = document.querySelector('.stage-wrap'); if (!el) return null; el.scrollIntoView({ block: 'center' }); return true })()`)
  await cdp.wait(600)
  const fresh = await cdp.evaluate(`(() => { const r = document.querySelector('.stage-wrap').getBoundingClientRect(); const top = Math.max(0, r.y); const bottom = Math.min(innerHeight, r.bottom); return { x: r.x, y: scrollY + top, width: r.width, height: Math.max(10, bottom - top) }; })()`)
  await cdp.screenshot(join(out, `lab-${id}.png`), { clip: fresh })
  const info = await cdp.evaluate(`(() => {
    const stage = document.querySelector('.stage-wrap');
    const r = stage?.getBoundingClientRect();
    return {
      title: document.querySelector('.preview-head__title')?.textContent,
      expClass: stage?.firstElementChild?.className,
      stage: r ? [Math.round(r.width), Math.round(r.height)] : null,
      canvases: [...document.querySelectorAll('.stage-wrap canvas')].map(c => [c.width, c.height, c.clientWidth, c.clientHeight]),
      codeLines: document.querySelectorAll('.code-line').length,
      controls: [...document.querySelectorAll('.controls .ctl')].map(el => el.querySelector('.ctl__label')?.textContent),
      scrollHeight: document.documentElement.scrollHeight,
    };
  })()`)
  const relevant = cdp.logs.filter((entry) => !/vite|React DevTools/.test(entry.text))
  console.log(id, JSON.stringify(info), relevant.length ? `LOGS=${JSON.stringify(relevant)}` : 'LOGS=clean')
  await cdp.wait(150)
}
cdp.close()
