import { connect } from './cdp.mjs'
import { BASE, SHOTS } from './lib.mjs'
import { join } from 'node:path'

const cdp = await connect({ preferUrl: 'localhost:5173' })
const width = Number(process.argv[2] ?? 1440)
const height = Number(process.argv[3] ?? 900)
const tag = process.argv[4] ?? 'desktop'
await cdp.setViewport(width, height, { mobile: width < 600 })
cdp.clearLogs()
await cdp.navigate(`${BASE}/#/`, { settle: 2400 })
await cdp.screenshot(join(SHOTS, `home-${tag}-hero.png`))
const sections = await cdp.evaluate(`[...document.querySelectorAll('.home > section')].map((el, i) => ({ i, cls: el.className, top: el.offsetTop, h: el.offsetHeight }))`)
console.log('sections', JSON.stringify(sections))
for (const [name, selector] of [['marquee', '.marquee'], ['manifesto', '.manifesto'], ['bento', '.bento'], ['craft', '.craft'], ['closing', '.closing'], ['footer', '.footer']]) {
  await cdp.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: 'start' })`)
  await cdp.wait(650)
  await cdp.screenshot(join(SHOTS, `home-${tag}-${name}.png`))
}
const overflow = await cdp.evaluate(`(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bodyW: document.body.scrollWidth, offenders: [...document.querySelectorAll('body *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 2 || r.left < -2) && getComputedStyle(el).position !== 'fixed' && !el.closest('.marquee, .pagex, .mmenu, .footer__word, .hero__bg, .closing__glow, .bento, .hero__visual') }).slice(0, 12).map((el) => el.className + ':' + Math.round(el.getBoundingClientRect().left) + '..' + Math.round(el.getBoundingClientRect().right)) }))()`)
console.log('overflow', JSON.stringify(overflow))
console.log('logs', JSON.stringify(cdp.logs.filter((entry) => entry.type === 'error' || entry.type === 'exception')))
cdp.close()
