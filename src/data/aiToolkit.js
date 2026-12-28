/**
 * AI toolkit aggregator: exposes skills, workflows, agent formats and the
 * machine-readable registry builder. Works in the browser and in Node (the
 * generator script imports this module directly).
 */

import { REACT_BITS, UPSTREAM } from '../reactbits/catalog.js'
import { SECTIONS, SECTION_BY_ID, CATEGORY_BY_ID } from './sections.js'
import { AGENTS, SKILLS, SKILL_BY_ID, SKILL_CATEGORIES } from './aiSkills.js'
import { WORKFLOWS, WORKFLOW_BY_ID } from './aiWorkflows.js'

export { AGENTS, SKILLS, SKILL_BY_ID, SKILL_CATEGORIES, WORKFLOWS, WORKFLOW_BY_ID }

export const REGISTRY_SCHEMA_VERSION = '1.0.0'

const BIT_BY_NAME = Object.fromEntries(REACT_BITS.map((item) => [item.name, item]))

export function skillPath(agentId, skillId) {
  const agent = AGENTS.find((entry) => entry.id === agentId)
  if (!agent) return ''
  return agent.projectPath.replace('<skill-id>', skillId)
}

export function skillWorkflows(skillId) {
  const skill = SKILL_BY_ID[skillId]
  if (!skill) return []
  return WORKFLOWS.filter((workflow) => workflow.relatedSkills?.includes(skillId) || workflow.reactBits.some((name) => skill.reactBits.includes(name))).map((workflow) => workflow.id)
}

export function workflowsForSkill(skill) {
  const byMention = WORKFLOWS.filter((workflow) => workflow.reactBits.some((name) => skill.reactBits.includes(name)))
  const named = WORKFLOWS.filter((workflow) => workflow.relatedSkills?.includes(skill.id))
  return [...new Set([...named, ...byMention])].slice(0, 4)
}

export function skillsForWorkflow(workflow) {
  const explicit = (workflow.relatedSkills || []).map((id) => SKILL_BY_ID[id]).filter(Boolean)
  const byComponent = SKILLS.filter((skill) => workflow.reactBits.some((name) => skill.reactBits.includes(name)))
  return [...new Set([...explicit, ...byComponent])].slice(0, 4)
}

export function componentRefs(names) {
  return names
    .map((name) => BIT_BY_NAME[name])
    .filter(Boolean)
    .map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      engine: item.engine,
      tier: item.tier,
      license: UPSTREAM.license,
      localPath: item.localPath,
      previewRoute: item.previewRoute,
      studioRoute: item.studioRoute,
      upstreamPath: item.upstreamPath,
      installCommand: item.installCommand,
      deps: item.deps,
      registryDeps: item.registryDeps
    }))
}

export function sectionRefs(ids) {
  return ids
    .map((id) => SECTION_BY_ID[id])
    .filter(Boolean)
    .map((section) => ({
      id: section.id,
      name: section.name,
      category: section.category,
      categoryLabel: section.categoryLabel,
      tier: section.tier,
      previewRoute: section.previewRoute,
      composeRoute: section.composeRoute,
      reactBits: section.reactBits.map((bit) => bit.name)
    }))
}

/**
 * Build the full machine-readable registry. Searchable via `skills`, `workflows`
 * and the flattened `searchIndex`.
 */
export function buildAiRegistry({ generatedAt = '2026-12-25' } = {}) {
  const skills = SKILLS.map((skill) => {
    const bits = componentRefs(skill.reactBits)
    const missing = skill.reactBits.filter((name) => !BIT_BY_NAME[name])
    return {
      id: skill.id,
      name: skill.name,
      tagline: skill.tagline,
      category: skill.category,
      categoryLabel: SKILL_CATEGORIES.find((entry) => entry.id === skill.category)?.label || skill.category,
      description: skill.description,
      triggers: skill.triggers,
      skip: skill.skip,
      inputs: skill.inputs,
      outputs: skill.outputs,
      steps: skill.steps,
      checks: skill.checks,
      prompt: skill.prompt,
      examples: skill.examples,
      supportedProps: skill.supportedProps,
      combinations: skill.combinations,
      reactBits: bits,
      missingComponents: missing,
      sections: sectionRefs(skill.sections),
      workflows: WORKFLOWS.filter(
        (workflow) =>
          (workflow.relatedSkills || []).includes(skill.id) || workflow.reactBits.some((name) => skill.reactBits.includes(name))
      ).map((workflow) => workflow.id),
      files: Object.fromEntries(AGENTS.map((agent) => [agent.id, `/${skillPath(agent.id, skill.id)}`])),
      install: Object.fromEntries(AGENTS.map((agent) => [agent.id, agent.install]))
    }
  })

  const workflows = WORKFLOWS.map((workflow) => ({
    ...workflow,
    sections: sectionRefs(workflow.sections),
    tokens: workflow.tokens,
    reactBits: componentRefs(workflow.reactBits),
    relatedSkills: (workflow.relatedSkills || skillsForWorkflow(workflow).map((skill) => skill.id)),
    recommendedSkills: skillsForWorkflow(workflow).map((skill) => skill.id)
  }))

  return {
    $schema: 'https://motion-playground.local/schemas/ai-skills-registry.v1.json',
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    name: 'Motion Playground AI Toolkit',
    description:
      'Agent-agnostic skills and workflows for building motion-led websites with Motion Playground Website Sections, Composition Studio and genuine React Bits components.',
    generatedAt,
    license: {
      toolkit: 'Original Motion Playground content; see repository LICENSE.',
      reactBits: UPSTREAM.license,
      reactBitsCopyright: UPSTREAM.copyright,
      reactBitsLicenseUrl: UPSTREAM.licenseUrl,
      note: 'React Bits component source is not included in this registry or in skill files; install via the official shadcn registry commands listed per component.'
    },
    upstream: UPSTREAM,
    agents: AGENTS.map((agent) => ({
      ...agent,
      skills: SKILLS.map((skill) => ({ id: skill.id, name: skill.name, path: skillPath(agent.id, skill.id) }))
    })),
    counts: {
      skills: skills.length,
      workflows: workflows.length,
      agents: AGENTS.length,
      categories: SKILL_CATEGORIES.length,
      componentsReferenced: new Set(skills.flatMap((skill) => skill.reactBits.map((bit) => bit.id))).size
    },
    skills,
    workflows,
    searchIndex: [
      ...skills.map((skill) => ({
        type: 'skill',
        id: skill.id,
        title: skill.name,
        path: `/ai-toolkit/${skill.id}`,
        text: [skill.tagline, skill.description, ...skill.triggers, ...skill.reactBits.map((bit) => bit.name)].join(' ').toLowerCase()
      })),
      ...workflows.map((workflow) => ({
        type: 'workflow',
        id: workflow.id,
        title: workflow.name,
        path: `/ai-toolkit/${workflow.id}`,
        text: [workflow.goal, workflow.description, ...workflow.reactBits.map((bit) => bit.name), ...workflow.sections.map((section) => section.name)]
          .join(' ')
          .toLowerCase()
      }))
    ]
  }
}

export function searchToolkit(query) {
  const needle = String(query || '').trim().toLowerCase()
  const tokens = needle.split(/\s+/).filter(Boolean)
  const skillMatches = SKILLS.filter((skill) => {
    if (!tokens.length) return true
    const haystack = [
      skill.name,
      skill.tagline,
      skill.description,
      ...skill.triggers,
      ...skill.reactBits,
      ...skill.sections.map((id) => SECTION_BY_ID[id]?.name || ''),
      ...(skill.workflows || [])
    ]
      .join(' ')
      .toLowerCase()
    return tokens.every((token) => haystack.includes(token))
  })
  const workflowMatches = WORKFLOWS.filter((workflow) => {
    if (!tokens.length) return true
    const haystack = [
      workflow.name,
      workflow.goal,
      workflow.description,
      workflow.category,
      ...workflow.reactBits,
      ...workflow.sections.map((id) => SECTION_BY_ID[id]?.name || ''),
      ...(workflow.relatedSkills || [])
    ]
      .join(' ')
      .toLowerCase()
    return tokens.every((token) => haystack.includes(token))
  })
  return { skills: skillMatches, workflows: workflowMatches }
}

export { SECTIONS, SECTION_BY_ID, CATEGORY_BY_ID, REACT_BITS }
