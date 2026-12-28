/**
 * Agent skill file generator. `buildSkillMarkdown` turns a skill definition
 * from src/data/aiSkills.js plus live catalogue/section data into a portable
 * Agent Skills `SKILL.md` (YAML frontmatter with `name` + `description`,
 * followed by progressive-disclosure instructions).
 *
 * Used by:
 *   - scripts/generate-ai-skills.mjs (writes .opencode/skills, .agents/skills,
 *     skills/hermes and AI_SKILLS_REGISTRY.json)
 *   - the AI Toolkit page (preview + download of each skill file)
 *
 * Pure data only — safe to import from Node and from the browser.
 */

import { AGENTS, SKILLS, SKILL_BY_ID } from './aiSkills.js'
import { WORKFLOWS } from './aiWorkflows.js'
import { REACT_BITS, UPSTREAM } from '../reactbits/catalog.js'
import { SECTION_BY_ID } from './sections.js'

const BIT_BY_NAME = Object.fromEntries(REACT_BITS.map((bit) => [bit.name, bit]))

const AGENT_LABELS = Object.fromEntries(AGENTS.map((agent) => [agent.id, agent.name]))

function bitFor(name) {
  const bit = BIT_BY_NAME[name]
  if (!bit) return null
  return {
    name: bit.name,
    id: bit.id,
    tier: bit.tier,
    engine: bit.engine,
    deps: bit.deps,
    installCommand: bit.installCommand,
    localPath: bit.localPath,
    previewRoute: bit.previewRoute,
    studioRoute: bit.studioRoute,
    docsUrl: bit.docsUrl
  }
}

/** Frontmatter description must stay one line and carry the trigger phrases. */
export function skillFrontmatterDescription(skill) {
  const triggers = skill.triggers.join('; ')
  return `${skill.tagline} Use when: ${triggers}. ${skill.description}`.replace(/\s+/g, ' ').trim()
}

export function skillFilePaths(skill) {
  return Object.fromEntries(AGENTS.map((agent) => [agent.id, agent.projectPath.replace('<skill-id>', skill.id)]))
}

export function buildSkillMarkdown(skillOrId) {
  const skill = typeof skillOrId === 'string' ? SKILL_BY_ID[skillOrId] : skillOrId
  if (!skill) throw new Error(`Unknown skill: ${skillOrId}`)

  const bits = skill.reactBits.map(bitFor).filter(Boolean)
  const missing = skill.reactBits.filter((name) => !BIT_BY_NAME[name])
  const sections = skill.sections.map((id) => SECTION_BY_ID[id]).filter(Boolean)
  const relatedWorkflows = WORKFLOWS.filter(
    (workflow) =>
      workflow.relatedSkills?.includes(skill.id) || workflow.reactBits.some((name) => skill.reactBits.includes(name))
  )
  const lines = []

  lines.push('---')
  lines.push(`name: ${skill.id}`)
  lines.push(`description: ${JSON.stringify(skillFrontmatterDescription(skill))}`)
  lines.push('---')
  lines.push('')
  lines.push(`# ${skill.name}`)
  lines.push('')
  lines.push(`> ${skill.tagline}`)
  lines.push('')
  lines.push(skill.description)
  lines.push('')
  lines.push('## When to use this skill')
  lines.push('')
  for (const trigger of skill.triggers) lines.push(`- ${trigger}`)
  lines.push('')
  lines.push(`**Skip when:** ${skill.skip}`)
  lines.push('')
  lines.push('## Inputs')
  lines.push('')
  for (const input of skill.inputs) lines.push(`- ${input}`)
  lines.push('')
  lines.push('## Outputs')
  lines.push('')
  for (const output of skill.outputs) lines.push(`- ${output}`)
  lines.push('')
  lines.push('## Procedure')
  lines.push('')
  skill.steps.forEach((step, index) => lines.push(`${index + 1}. ${step}`))
  lines.push('')
  lines.push('## Verification checks')
  lines.push('')
  for (const check of skill.checks) lines.push(`- [ ] ${check}`)
  lines.push('')
  lines.push('## Genuine React Bits components')
  lines.push('')
  lines.push(
    'Install only the components you use with the official shadcn registry. Do not copy component source out of Motion Playground.'
  )
  lines.push('')
  lines.push('| Component | Tier | Engine | Runtime deps | Official install command | Preview |')
  lines.push('| --- | --- | --- | --- | --- | --- |')
  for (const bit of bits) {
    lines.push(
      `| ${bit.name} | ${bit.tier} | ${bit.engine} | ${bit.deps.length ? bit.deps.join(', ') : '—'} | \`${bit.installCommand}\` | \`${bit.previewRoute}\` |`
    )
  }
  lines.push('')
  if (missing.length) {
    lines.push(`> Not installed in this workspace (do not use): ${missing.join(', ')}`)
    lines.push('')
  }
  const propsEntries = Object.entries(skill.supportedProps || {})
  if (propsEntries.length) {
    lines.push('### Supported props (verified against installed JS-CSS source)')
    lines.push('')
    for (const [name, props] of propsEntries) lines.push(`- **${name}** — \`${props}\``)
    lines.push('')
  }
  lines.push('## Motion Playground sections that already compose these')
  lines.push('')
  if (sections.length) {
    for (const section of sections) {
      lines.push(
        `- **${section.name}** (\`${section.id}\`, ${section.categoryLabel}, ${section.tier}) — live preview \`${section.previewRoute}\`, add to composition \`${section.composeRoute}\``
      )
    }
  } else {
    lines.push('- None — compose directly in Animation Studio or with your own layout.')
  }
  lines.push('')
  lines.push('## Combinations that work')
  lines.push('')
  for (const combo of skill.combinations) lines.push(`- ${combo}`)
  lines.push('')
  lines.push('## Prompt template')
  lines.push('')
  lines.push('```text')
  lines.push(skill.prompt)
  lines.push('```')
  lines.push('')
  lines.push('## Worked examples')
  lines.push('')
  for (const example of skill.examples) {
    lines.push(`### ${example.title}`)
    lines.push('')
    lines.push(example.text)
    lines.push('')
  }
  if (relatedWorkflows.length) {
    lines.push('## Related full-page workflows')
    lines.push('')
    for (const workflow of relatedWorkflows) {
      lines.push(`- **${workflow.name}** (\`${workflow.id}\`) — ${workflow.goal}`)
    }
    lines.push('')
  }
  lines.push('## Guardrails')
  lines.push('')
  lines.push('- Use only components installed in this workspace (`src/reactbits/`) or install new ones with the official command above. Never invent props or component names.')
  lines.push('- Respect `prefers-reduced-motion`: every effect needs a static or paused path, and content must stay readable with motion off.')
  lines.push('- Budget: at most one WebGL/canvas background per viewport; cap DPR at 1.5 (1.2 on low-power devices); pause or unmount offscreen effects.')
  lines.push(`- Licence: React Bits is ${UPSTREAM.license} (${UPSTREAM.copyright}). Use inside an application with notice; do not sell, sublicense or redistribute the components themselves. Exports contain usage code, config and Motion Playground glue — never React Bits source.`)
  lines.push('- Verify in a browser on the real routes: lint, production build and production preview are the minimum before claiming completion.')
  lines.push('')
  lines.push('## Machine-readable references')
  lines.push('')
  lines.push('- `AI_SKILLS_REGISTRY.json` — this skill, its workflows, verified props, install commands and file paths.')
  lines.push('- `COMPONENT_REGISTRY.json` — every integrated React Bits component with upstream commit, local path, licence and test status.')
  lines.push(`- Upstream React Bits commit inspected: \`${UPSTREAM.commit}\` (${UPSTREAM.repository}).`)
  lines.push('')
  return lines.join('\n')
}

export function buildWorkflowMarkdown(workflow) {
  const lines = []
  lines.push(`# Workflow — ${workflow.name}`)
  lines.push('')
  lines.push(`**Goal:** ${workflow.goal}`)
  lines.push('')
  lines.push(workflow.description)
  lines.push('')
  lines.push(`- Category: ${workflow.category} · Difficulty: ${workflow.difficulty}`)
  lines.push(`- Sections: ${workflow.sections.join(', ')}`)
  lines.push(`- React Bits: ${workflow.reactBits.join(', ')}`)
  lines.push('')
  lines.push('## Steps')
  lines.push('')
  workflow.steps.forEach((step, index) => lines.push(`${index + 1}. ${step}`))
  lines.push('')
  lines.push('## Prompt template')
  lines.push('')
  lines.push('```text')
  lines.push(workflow.prompt)
  lines.push('```')
  lines.push('')
  lines.push('## Deliverables')
  lines.push('')
  for (const item of workflow.deliverables) lines.push(`- ${item}`)
  lines.push('')
  return lines.join('\n')
}

export function buildRegistryCommand(agentId) {
  const label = AGENT_LABELS[agentId] || agentId
  if (agentId === 'opencode') {
    return `# OpenCode reads project skills from .opencode/skills automatically.\n# Copy every skill into .opencode/skills/ in your project (already committed here):\n${SKILLS.map((skill) => `#   .opencode/skills/${skill.id}/SKILL.md`).join('\n')}\n# Global use: copy folders into ~/.config/opencode/skills/`
  }
  if (agentId === 'codex') {
    return `# Codex loads repository skills from .agents/skills automatically.\n# In this repository they are already generated at:\n${SKILLS.map((skill) => `#   .agents/skills/${skill.id}/SKILL.md`).join('\n')}\n# Personal use: copy folders into ~/.agents/skills/`
  }
  if (agentId === 'hermes') {
    return `# Hermes loads personal skills from ~/.hermes/skills/.\n# Ready-to-copy folders ship under skills/hermes/<skill-id>/SKILL.md:\n${SKILLS.map((skill) => `#   skills/hermes/${skill.id}/SKILL.md`).join('\n')}\n# Copy: cp -R skills/hermes/* ~/.hermes/skills/`
  }
  return `# ${label}: see AI_SKILLS_GUIDE.md`
}
