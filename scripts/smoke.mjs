import { connect } from './cdp.mjs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const out = join(tmpdir(), 'mp-shots')
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate('http://localhost:5173/#/', { settle: 1800 })
await cdp.screenshot(join(out, 'home-1440-hero.png'))
const info = await cdp.evaluate(`(() => ({
  title: document.title,
  hash: location.hash,
  rootChildren: document.querySelector('#root')?.children.length,
  hero: !!document.querySelector('.hero'),
  h1: document.querySelector('h1')?.innerText,
  canvases: [...document.querySelectorAll('canvas')].map(c => ({ w: c.width, h: c.height, cw: c.clientWidth, ch: c.clientHeight })),
  bodyHeight: document.body.scrollHeight,
  viewport: [innerWidth, innerHeight],
  font: getComputedStyle(document.body).fontFamily,
  heroTitleRect: (() => { const r = document.querySelector('.hero__title')?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height), Math.round(r.top)] : null })(),
  frameRect: (() => { const r = document.querySelector('.hero__frame')?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height), Math.round(r.top)] : null })(),
}))()`)
console.log(JSON.stringify(info, null, 2))
const gl = await cdp.evaluate(`(() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return null; const ext = g.getExtension('WEBGL_debug_renderer_info'); return { version: g.getParameter(g.VERSION), renderer: ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), vendor: ext ? g.getParameter(ext.UNMASKED_VENDOR_WEBGL) : g.getParameter(g.VENDOR) }; })()`)
console.log('WEBGL', JSON.stringify(gl))
console.log('LOGS', JSON.stringify(cdp.logs, null, 2))
cdp.close()
