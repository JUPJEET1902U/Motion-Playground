#!/usr/bin/env node
/**
 * Generates the Motion Playground AI toolkit artefacts from the single source
 * of truth in src/data/aiSkills.js, src/data/aiWorkflows.js and the live
 * component/section catalogues:
 *
 *   .opencode/skills/<skill-id>/SKILL.md   (OpenCode project skills)
 *   .agents/skills/<skill-id>/SKILL.md     (Codex / Agent Skills project skills)
 *   skills/hermes/<skill-id>/SKILL.md      (ready to copy into ~/.hermes/skills)
 *   AI_SKILLS_REGISTRY.json                (machine-readable registry)
 *
 * Deterministic: running it twice produces identical bytes. Fails loudly if a
 * skill references a component or section that does not exist.
 */

import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { AGENTS, SKILLS, SKILL_CATEGORIES } from '../src/data/aiSkills.js'
import { WORKFLOWS } from '../src/data/aiWorkflows.js'
import { buildAiRegistry } from '../src/data/aiToolkit.js'
import { buildSkillMarkdown } from '../src/data/skillFiles.js'
import { REACT_BITS } from '../src/reactbits/catalog.js'
import { SECTION_BY_ID } from '../src/data/sections.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const bitNames = new Set(REACT_BITS.map((item) => item.name))

function fail(message) {
  console.error(`\n[generate-ai-skills] ${message}`)
  process.exit(1)
}

/* ------------------------------------------------------------- Validation */

if (SKILLS.length !== 12) fail(`Expected 12 skills, found ${SKILLS.length}.`)
if (WORKFLOWS.length !== 7) fail(`Expected 7 workflows, found ${WORKFLOWS.length}.`)

const seen = new Set()
for (const skill of SKILLS) {
  if (seen.has(skill.id)) fail(`Duplicate skill id: ${skill.id}`)
  seen.add(skill.id)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skill.id)) fail(`Skill id must be kebab-case: ${skill.id}`)
  const missingBits = skill.reactBits.filter((name) => !bitNames.has(name))
  if (missingBits.length) fail(`Skill "${skill.id}" references uninstalled React Bits: ${missingBits.join(', ')}`)
  const missingSections = skill.sections.filter((id) => !SECTION_BY_ID[id])
  if (missingSections.length) fail(`Skill "${skill.id}" references unknown sections: ${missingSections.join(', ')}`)
  for (const [name] of Object.entries(skill.supportedProps || {})) {
    if (!bitNames.has(name)) fail(`Skill "${skill.id}" documents props for an uninstalled component: ${name}`)
  }
  if (!SKILL_CATEGORIES.some((category) => category.id === skill.category)) {
    fail(`Skill "${skill.id}" has unknown category: ${skill.category}`)
  }
}

for (const workflow of WORKFLOWS) {
  const missingBits = workflow.reactBits.filter((name) => !bitNames.has(name))
  if (missingBits.length) fail(`Workflow "${workflow.id}" references uninstalled React Bits: ${missingBits.join(', ')}`)
  const missingSections = workflow.sections.filter((id) => !SECTION_BY_ID[id])
  if (missingSections.length) fail(`Workflow "${workflow.id}" references unknown sections: ${missingSections.join(', ')}`)
}

/* --------------------------------------------------------------- Writers */

async function resetSkillDir(dir) {
  await mkdir(dir, { recursive: true })
  const keep = new Set(SKILLS.map((skill) => skill.id))
  const existing = await readdir(dir, { withFileTypes: true })
  for (const entry of existing) {
    if (entry.isDirectory() && !keep.has(entry.name)) {
      await rm(path.join(dir, entry.name), { recursive: true, force: true })
    }
  }
}

const targets = [
  { agent: 'opencode', dir: path.join(root, '.opencode', 'skills') },
  { agent: 'codex', dir: path.join(root, '.agents', 'skills') },
  { agent: 'hermes', dir: path.join(root, 'skills', 'hermes') }
]

const written = []

for (const target of targets) {
  await resetSkillDir(target.dir)
  for (const skill of SKILLS) {
    const dir = path.join(target.dir, skill.id)
    await mkdir(dir, { recursive: true })
    const file = path.join(dir, 'SKILL.md')
    const markdown = buildSkillMarkdown(skill)
    await writeFile(file, markdown, 'utf8')
    written.push(path.relative(root, file))
  }
}

const hermesReadme = `# Hermes skills (ready to copy)

Hermes loads personal skills from \`~/.hermes/skills/<skill-id>/SKILL.md\`.
The folders in this directory are generated from the same Motion Playground
skill source as \`.opencode/skills/\` and \`.agents/skills/\`.

Install (personal use only — this does not touch any global config file):

\`\`\`bash
mkdir -p ~/.hermes/skills
cp -R skills/hermes/* ~/.hermes/skills/
\`\`\`

Regenerate everything with \`node scripts/generate-ai-skills.mjs\`.
See \`AI_SKILLS_GUIDE.md\` for the full guide.
`
await writeFile(path.join(root, 'skills', 'hermes', 'README.md'), hermesReadme, 'utf8')
written.push('skills/hermes/README.md')

const registry = buildAiRegistry()
if (registry.skills.length !== SKILLS.length || registry.workflows.length !== WORKFLOWS.length) {
  fail('Registry counts do not match the skill source.')
}
const registryPath = path.join(root, 'AI_SKILLS_REGISTRY.json')
await writeFile(registryPath, `${JSON.stringify(registry, null, 2)}\n`, 'utf8')
written.push('AI_SKILLS_REGISTRY.json')

/* --------------------------------------------------------------- Summary */

const normalised = written.map((file) => file.split(path.sep).join('/'))
const agentSummary = AGENTS.map((agent) => {
  const prefix = agent.projectPath.split('<skill-id>')[0].replace(/^\//, '')
  const count = normalised.filter((file) => file.startsWith(prefix) && file.endsWith('/SKILL.md')).length
  return `${agent.name}: ${count} files`
}).join(' · ')

console.log(`[generate-ai-skills] ${SKILLS.length} skills, ${WORKFLOWS.length} workflows`)
console.log(`[generate-ai-skills] ${agentSummary}`)
console.log(`[generate-ai-skills] wrote ${written.length} files:`)
for (const file of written) console.log(`  - ${file}`)
