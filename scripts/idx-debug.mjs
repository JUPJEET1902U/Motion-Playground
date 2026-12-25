import { connect } from './cdp.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate(`http://localhost:5173/?t=${Date.now()}#/lab/magnetic-buttons`, { settle: 1600 })
const out = await cdp.evaluate(`JSON.stringify({ hash: location.hash, overlay: document.querySelector('.pagex')?.className, idx: [...document.querySelectorAll('.lab__list .idx')].map((n) => [n.textContent.replace(/\\s+/g, ' ').trim(), n.querySelector('strong')?.textContent]) })`)
console.log(out)
cdp.close()
