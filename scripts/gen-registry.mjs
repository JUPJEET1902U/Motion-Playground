import { REACT_BITS, CATEGORIES, UPSTREAM } from '../src/reactbits/catalog.js'
import { SECTION_BY_ID } from '../src/data/sections.js'

const entries = REACT_BITS.map(item => ({
  id: item.id,
  name: item.name,
  upstreamPath: item.upstreamPath,
  localPath: item.localPath,
  installCommand: item.installCommand,
  dependencies: item.deps,
  props: item.controls ? item.controls.map(c => ({ key: c.key, label: c.label, type: c.type })) : [],
  license: UPSTREAM.license,
  tier: item.tier,
  engine: item.engine,
  previewRoute: item.previewRoute,
  testStatus: item.testStatus,
  category: item.category,
  sectionRefs: item.sections ? item.sections.filter(s => SECTION_BY_ID[s]).map(s => ({ id: s, name: SECTION_BY_ID[s].name })) : []
}))

const engineCount = { gsap: 0, motion: 0, css: 0, webgl: 0 }
const categoryCounts = {}

for (const e of entries) {
  engineCount[e.engine] = (engineCount[e.engine] || 0) + 1
  categoryCounts[e.category] = (categoryCounts[e.category] || 0) + 1
}

const registry = {
  $schema: 'https://motion-playground.local/schemas/component-registry.v1.json',
  schemaVersion: '1.0.0',
  generatedAt: new Date().toISOString(),
  upstream: { variant: UPSTREAM.variant, commit: UPSTREAM.commit.slice(0,12) },
  engineCount,
  categoryCounts,
  entries
}

const fs = await import('node:fs')
await fs.promises.writeFile('COMPONENT_REGISTRY.json', JSON.stringify(registry, null, 2) + '\n')
console.log('Wrote COMPONENT_REGISTRY.json with', entries.length, 'entries')