import { connect } from './cdp.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
await cdp.navigate(`http://localhost:5173/?t=${Date.now()}#/lab/page-turn`, { settle: 1200 })
await cdp.send('Page.reload', { ignoreCache: true })
await cdp.wait(2000)
console.log(await cdp.evaluate(`JSON.stringify({scripts: [...document.scripts].map(s => s.src), links: [...document.querySelectorAll('link')].map(l => l.href), counter: document.querySelector('.pt-counter')?.textContent, title: document.title})`))
console.log(await cdp.evaluate(`JSON.stringify(performance.getEntriesByType('resource').filter(e => /PageTurn|registry|Lab/.test(e.name)).map(e => ({n: e.name.split('/').slice(-2).join('/'), size: e.transferSize, dur: Math.round(e.duration)})))`))
cdp.close()
