import { build, preview } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { connect } from './cdp.mjs'
import { SOURCES } from '../src/data/sources.js'

const root = await mkdtemp('./.export-test-')
let server, browser
try {
  for (const [id,code] of Object.entries(SOURCES)) await writeFile(root+'/'+id+'.jsx',code)
  await writeFile(root+'/index.html','<body><div id="root"></div><script type="module" src="/test.jsx"></script></body>')
  await writeFile(root+'/test.jsx',`
    import {createRoot} from 'react-dom/client'
    const modules = import.meta.glob('./*.jsx',{ eager: true })
    const app = createRoot(document.getElementById('root'))
    window.mount = id => {
      const Component = modules['./'+id+'.jsx'].default
      app.render(<Component>Preview</Component>)
    }
  `)
  const config = {root, configFile:false, logLevel:'error'}
  await build({...config, plugins:[react()]})
  server = await preview({...config,preview:{port:4184,host:'127.0.0.1',strictPort:true}})
  browser = await connect()
  await browser.navigate('http://127.0.0.1:4184/',{ready:false,settle:300})
  await browser.waitFor("Boolean(window.mount)")
  assert.equal(Object.keys(SOURCES).length,11)
  for(const id of Object.keys(SOURCES)){
    await browser.evaluate('window.mount('+JSON.stringify(id)+')')
    await browser.wait(650)
    assert(await browser.evaluate("!!document.querySelector('#root > *')"),id)
    assert.deepEqual(browser.logs.filter(l=>l.type==='exception'||l.type==='error'),[],id)
    console.log('PASS',id)
  }
} finally {
  browser?.close()
  await server?.close()
  await rm(root,{recursive:true,force:true})
}
