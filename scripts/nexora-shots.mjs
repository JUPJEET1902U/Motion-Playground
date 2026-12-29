/* Capture NEXORA evidence screenshots: home, studio workbench and the NEXORA Core.
 * Usage: node scripts/nexora-shots.mjs <origin> <outDir> <prefix>
 * Example: node scripts/nexora-shots.mjs http://localhost:5173 docs/screenshots after
 */
import { mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { connect } from './cdp.mjs'

const origin = (process.argv[2] ?? 'http://localhost:5173').replace(/\/$/, '')
const outDir = resolve(process.argv[3] ?? 'docs/screenshots')
const prefix = process.argv[4] ?? 'after'
await mkdir(outDir, { recursive: true })

const cdp = await connect({ preferUrl: origin.replace('http://', '') })
await cdp.setViewport(1440, 900)
cdp.clearLogs()
await cdp.navigate(`${origin}/#/`, { settle: 2700 })
await cdp.evaluate(`(() => { sessionStorage.setItem('nexora.boot-seen', '1'); window.scrollTo(0, 0); document.querySelector('.boot')?.remove() })()`)
await cdp.wait(700)
await cdp.screenshot(join(outDir, `${prefix}-home.png`))

const hero = await cdp.evaluate(`(() => {
  const target = document.querySelector('.nx-hero__frame') || document.querySelector('.hero__visual') || document.querySelector('.hero__frame')
  if (!target) return null
  const r = target.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
})()`)
if (hero && hero.width > 20 && hero.height > 20) {
  await cdp.screenshot(join(outDir, `${prefix}-core.png`), { clip: hero })
}

await cdp.navigate(`${origin}/#/studio/split-text`, { settle: 2300 })
await cdp.evaluate(`(() => { sessionStorage.setItem('nexora.boot-seen', '1'); window.scrollTo(0, 0); document.querySelector('.boot')?.remove() })()`)
await cdp.wait(900)
await cdp.screenshot(join(outDir, `${prefix}-studio.png`))

console.log(JSON.stringify({ prefix, outDir, hero, errors: cdp.logs.filter((entry) => entry.type === 'error' || entry.type === 'exception') }))
cdp.close()
