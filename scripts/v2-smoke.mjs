/* First-pass smoke for the V2 pages: every route mounts, has an h1, no console errors. */
import { connect } from './cdp.mjs'
import { BASE, check, cleanLogs, summary } from './lib.mjs'

const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)

const routes = [
  ['home', '#/', 'h1'],
  ['react-bits', '#/react-bits', '[data-rb-card]'],
  ['react-bit-detail', '#/react-bits/split-text', 'h1'],
  ['studio', '#/studio/split-text', 'h1'],
  ['sections', '#/sections', '[data-section-card]'],
  ['section-detail', '#/sections/hero-aurora', 'h1'],
  ['compose', '#/compose', 'h1'],
  ['ai-toolkit', '#/ai-toolkit', '[data-skill-card]'],
  ['ai-skill', '#/ai-toolkit/hero-builder', 'h1'],
  ['ai-workflow', '#/ai-toolkit/saas', 'h1'],
  ['docs', '#/docs', '[data-doc-card]'],
  ['docs-detail', '#/docs/react-bits', '[data-doc-article]'],
  ['missing-section', '#/sections/nope', 'h1'],
  ['missing-skill', '#/ai-toolkit/nope', 'h1'],
  ['missing-doc', '#/docs/nope', 'h1']
]

for (const [name, hash, selector] of routes) {
  cdp.clearLogs()
  await cdp.navigate(`${BASE}/?t=${Date.now()}${hash}`, { settle: 1300 })
  const info = await cdp.evaluate(`(() => ({
    hash: location.hash,
    h1: document.querySelector('h1')?.textContent?.replace(/\\s+/g, ' ').trim() || '',
    matches: document.querySelectorAll(${JSON.stringify(selector)}).length,
    body: document.body.innerText.length,
    loading: Boolean(document.querySelector('.page-loading')),
  }))()`)
  const errs = cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception' || l.type === 'log:error')
  check(`${name}: mounts ${selector}`, info.matches > 0, JSON.stringify(info))
  check(`${name}: no console errors`, errs.length === 0, JSON.stringify(errs.slice(0, 3)))
}

console.log('\nsummary', summary())
cdp.close()
process.exit(summary() ? 1 : 0)
