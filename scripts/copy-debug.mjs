import { connect } from './cdp.mjs'
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.navigate('http://localhost:5173/#/lab/magnetic-buttons', { settle: 1200 })
await cdp.send('Browser.grantPermissions', { origin: 'http://localhost:5173', permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(e => console.log('perm', e.message))
await cdp.evaluate(`document.querySelector('.copy-btn').click()`)
await cdp.wait(400)
console.log(await cdp.evaluate(`(async () => { const clip = await navigator.clipboard.readText(); const code = [...document.querySelectorAll('.code-line')].map((el) => el.textContent).join(''); const a = clip.split('\\n'); const b = code.split('\\n'); return JSON.stringify({ clipLen: clip.length, codeLen: code.length, clipLines: a.length, codeLines: b.length, firstDiff: a.findIndex((l,i)=>l!==b[i]), clipTail: a.slice(-4), codeTail: b.slice(-4) }, null, 2) })()`))
cdp.close()
