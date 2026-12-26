import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {EXPERIMENTS} from '../src/experiments/registry.js'

const path = new URL('../COMPONENT_REGISTRY.json',import.meta.url)
const current = JSON.parse(await readFile(path))
const pkg = JSON.parse(await readFile(new URL('../package.json',import.meta.url)))
const experiments = EXPERIMENTS.map(({id,library,file,short,description,code,defaults,controls})=>{
  const dependencies = {}
  for(const [,source] of code.matchAll(/from ['"]([^'"]+)['"]/g)){
    const name=source.split('/')[0]
    assert(pkg.dependencies[name],source)
    dependencies[name]=pkg.dependencies[name]
  }
  assert.deepEqual(Object.keys(defaults).sort(),controls.map(c=>c.key).sort(),id)
  for(const c of controls){
    const v=defaults[c.key]
    if(c.type==='range')assert(v>=c.min && v<=c.max,id+' '+c.key)
    if(c.type==='select')assert(c.options.includes(v),id+' '+c.key)
    if(c.type==='toggle')assert.equal(typeof v,'boolean')
    if(c.type==='color')assert.match(v,/^#[0-9a-f]{6}$/i)
  }
  return {id,category:short,description,library,dependencies,snippet:file,preview:'#/lab/'+id,defaults,controls}
})
assert.equal(new Set(experiments.map(e=>e.id)).size,11)
if(process.argv.includes('--write'))await writeFile(path,JSON.stringify({...current,experiments},null,2)+'\n')
else assert.deepEqual(current.experiments,experiments)
console.log('Catalogue verified',experiments.length,'experiments')
