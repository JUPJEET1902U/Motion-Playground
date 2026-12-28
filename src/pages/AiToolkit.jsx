import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import {
  AGENTS,
  SKILLS,
  SKILL_BY_ID,
  SKILL_CATEGORIES,
  WORKFLOWS,
  WORKFLOW_BY_ID,
  buildAiRegistry,
  componentRefs,
  sectionRefs
} from '../data/aiToolkit.js'
import {
  buildRegistryCommand,
  buildSkillMarkdown,
  skillFilePaths
} from '../data/skillFiles.js'
import { ArrowLeft, ArrowUpRight, Check, Copy } from '../components/Icons.jsx'
import { DownloadIcon, SearchIcon, SparkIcon } from '../components/Ui.jsx'
import { copyToClipboard, downloadText } from '../lib/codeExport.js'

const SKILL_CATEGORY_LABEL = Object.fromEntries(SKILL_CATEGORIES.map((entry) => [entry.id, entry.label]))

function CopyButton({ text, label = 'Copy', className = 'btn btn--ghost btn--sm', icon = true }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const handle = async () => {
    const ok = await copyToClipboard(text)
    setCopied(ok)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button type="button" className={className} onClick={handle} data-copy-state={copied ? 'copied' : 'idle'}>
      {icon ? copied ? <Check size={14} /> : <Copy size={14} /> : null}
      {copied ? 'Copied' : label}
    </button>
  )
}

function agentInstallFor(agentId) {
  return buildRegistryCommand(agentId)
}

function matchesSkill(skill, tokens) {
  if (!tokens.length) return true
  const haystack = [
    skill.name,
    skill.tagline,
    skill.description,
    SKILL_CATEGORY_LABEL[skill.category],
    ...skill.triggers,
    ...skill.reactBits,
    ...skill.sections
  ]
    .join(' ')
    .toLowerCase()
  return tokens.every((token) => haystack.includes(token))
}

function matchesWorkflow(workflow, tokens) {
  if (!tokens.length) return true
  const haystack = [
    workflow.name,
    workflow.goal,
    workflow.description,
    workflow.category,
    workflow.difficulty,
    ...workflow.reactBits,
    ...workflow.sections,
    ...(workflow.relatedSkills || [])
  ]
    .join(' ')
    .toLowerCase()
  return tokens.every((token) => haystack.includes(token))
}

/* ------------------------------------------------------------------ Index */

function AgentCard({ agent }) {
  const command = agentInstallFor(agent.id)
  return (
    <article className="ai-agent" data-agent-card={agent.id}>
      <div className="ai-agent__head">
        <h2>{agent.name}</h2>
        <span className={`ai-agent__status ai-agent__status--${agent.status.toLowerCase()}`}>{agent.status}</span>
      </div>
      <p className="ai-agent__format">{agent.format}</p>
      <div className="ai-agent__path">
        <span>Project skill path</span>
        <code>{agent.projectPath}</code>
      </div>
      <div className="ai-agent__path">
        <span>User-level path</span>
        <code>{agent.userPath}</code>
      </div>
      <p className="ai-agent__install">{agent.install}</p>
      <div className="ai-agent__actions">
        <CopyButton text={command} label={`Copy ${agent.name} install notes`} />
        <a className="ai-agent__link" href={agent.docs} target="_blank" rel="noreferrer noopener">
          Docs <ArrowUpRight size={13} />
        </a>
      </div>
    </article>
  )
}

function SkillCard({ skill, onOpen }) {
  return (
    <article className="ai-card" data-skill-card={skill.id} data-category={skill.category}>
      <div className="ai-card__meta">
        <span className="ai-card__cat">{SKILL_CATEGORY_LABEL[skill.category]}</span>
        <span className="ai-card__kind">Skill</span>
      </div>
      <h3>
        <a
          href={`#/ai-toolkit/${skill.id}`}
          onClick={(event) => {
            event.preventDefault()
            onOpen(`/ai-toolkit/${skill.id}`)
          }}
        >
          {skill.name}
        </a>
      </h3>
      <p className="ai-card__tagline">{skill.tagline}</p>
      <div className="ai-card__chips" aria-label="React Bits referenced">
        {skill.reactBits.slice(0, 5).map((name) => (
          <span key={name}>{name}</span>
        ))}
        {skill.reactBits.length > 5 ? <span>+{skill.reactBits.length - 5}</span> : null}
      </div>
      <div className="ai-card__foot">
        <span>
          {skill.steps.length} steps · {skill.sections.length} sections
        </span>
        <span className="ai-card__open">
          Open skill <ArrowUpRight size={13} />
        </span>
      </div>
    </article>
  )
}

function WorkflowCard({ workflow, onOpen }) {
  return (
    <article className="ai-card ai-card--workflow" data-workflow-card={workflow.id}>
      <div className="ai-card__meta">
        <span className="ai-card__cat ai-card__cat--workflow">{workflow.category}</span>
        <span className="ai-card__kind">Workflow · {workflow.difficulty}</span>
      </div>
      <h3>
        <a
          href={`#/ai-toolkit/${workflow.id}`}
          onClick={(event) => {
            event.preventDefault()
            onOpen(`/ai-toolkit/${workflow.id}`)
          }}
        >
          {workflow.name}
        </a>
      </h3>
      <p className="ai-card__tagline">{workflow.goal}</p>
      <div className="ai-card__chips" aria-label="Sections used">
        {workflow.sections.slice(0, 4).map((id) => (
          <span key={id}>{id}</span>
        ))}
        {workflow.sections.length > 4 ? <span>+{workflow.sections.length - 4}</span> : null}
      </div>
      <div className="ai-card__foot">
        <span>
          {workflow.reactBits.length} React Bits · {workflow.steps.length} steps
        </span>
        <span className="ai-card__open">
          Open workflow <ArrowUpRight size={13} />
        </span>
      </div>
    </article>
  )
}

function ToolkitIndex({ navigate }) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [kind, setKind] = useState('all')
  const [category, setCategory] = useState('all')
  const searchRef = useRef(null)

  useEffect(() => {
    const onKey = (event) => {
      const tag = document.activeElement?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable
      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const tokens = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)

  const skillCounts = useMemo(() => {
    const counts = { all: 0 }
    for (const entry of SKILL_CATEGORIES) counts[entry.id] = 0
    for (const skill of SKILLS) {
      if (!matchesSkill(skill, tokens)) continue
      counts.all += 1
      counts[skill.category] = (counts[skill.category] || 0) + 1
    }
    return counts
  }, [tokens])

  const skillList = useMemo(
    () =>
      SKILLS.filter((skill) => matchesSkill(skill, tokens) && (category === 'all' || skill.category === category)),
    [tokens, category]
  )
  const workflowList = useMemo(() => WORKFLOWS.filter((workflow) => matchesWorkflow(workflow, tokens)), [tokens])

  const showSkills = kind !== 'workflows'
  const showWorkflows = kind !== 'skills'
  const total = (showSkills ? skillList.length : 0) + (showWorkflows ? workflowList.length : 0)
  const hasFilters = Boolean(deferredQuery.trim()) || kind !== 'all' || category !== 'all'

  const clearFilters = () => {
    setQuery('')
    setKind('all')
    setCategory('all')
    searchRef.current?.focus()
  }

  const registryJson = useMemo(() => JSON.stringify(buildAiRegistry(), null, 2), [])

  return (
    <div className="page page--ai">
      <header className="lib-hero container">
        <div className="lib-hero__copy">
          <span className="eyebrow">
            AI Toolkit · {SKILLS.length} skills · {WORKFLOWS.length} workflows
          </span>
          <h1 className="lib-hero__title">
            A motion playbook <em>your agent can load.</em>
          </h1>
          <p className="lib-hero__lead">
            Twelve agent skills and seven end-to-end page workflows built on the genuine React Bits installed in this repository.
            Each skill ships as a portable <code>SKILL.md</code> for OpenCode, Codex and Hermes, with verified props, install
            commands, combinations, performance limits and accessibility checks.
          </p>
          <div className="lib-hero__facts">
            <span>
              <strong>{SKILLS.length}</strong> skills
            </span>
            <span>
              <strong>{WORKFLOWS.length}</strong> workflows
            </span>
            <span>
              <strong>{AGENTS.length}</strong> agent formats
            </span>
            <span>
              <strong>{new Set(SKILLS.flatMap((skill) => skill.reactBits)).size}</strong> React Bits referenced
            </span>
          </div>
        </div>
        <div className="lib-hero__cards ai-hero__cards" aria-hidden="true">
          {AGENTS.map((agent, index) => (
            <div key={agent.id} className={`lib-hero__tile lib-hero__tile--${index + 1}`}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{agent.name}</strong>
            </div>
          ))}
        </div>
      </header>

      <section className="container ai-agents" aria-label="Agent skill formats">
        <div className="ai-sectionhead">
          <div>
            <span className="eyebrow">Agent formats</span>
            <h2>One skill body, three agent homes.</h2>
            <p>
              The skill files are generated from the same source and contain no React Bits source code. Nothing here edits your
              global agent configuration — project folders are committed in the repository and personal paths are copy-only.
            </p>
          </div>
        </div>
        <div className="ai-agents__grid">
          {AGENTS.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </section>

      <section className="container ai-library" aria-label="Skills and workflows">
        <div className="sx-toolbar">
          <label className="lib-search sx-search">
            <span className="sr-only">Search skills and workflows</span>
            <SearchIcon size={17} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setQuery('')
              }}
              placeholder="Search skills, workflows, React Bits or page types…"
            />
            <kbd>/</kbd>
          </label>
          <div className="sx-toolbar__selects">
            <div className="ai-kindfilter" role="group" aria-label="Filter by toolkit item type">
              {[
                { id: 'all', label: 'Everything' },
                { id: 'skills', label: 'Skills' },
                { id: 'workflows', label: 'Workflows' }
              ].map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`sx-pillbtn ${kind === entry.id ? 'is-active' : ''}`}
                  aria-pressed={kind === entry.id}
                  onClick={() => setKind(entry.id)}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sx-toolbar__row">
          <div className="sx-catfilter" role="group" aria-label="Filter skills by category">
            <button
              type="button"
              className={category === 'all' ? 'is-active' : ''}
              aria-pressed={category === 'all'}
              onClick={() => setCategory('all')}
            >
              All skill categories <i>{skillCounts.all}</i>
            </button>
            {SKILL_CATEGORIES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={category === entry.id ? 'is-active' : ''}
                aria-pressed={category === entry.id}
                onClick={() => setCategory(entry.id)}
              >
                {entry.label} <i>{skillCounts[entry.id] || 0}</i>
              </button>
            ))}
          </div>
          {hasFilters ? (
            <button type="button" className="sx-pillbtn" onClick={clearFilters}>
              Clear filters
            </button>
          ) : null}
        </div>

        <div className="sx-results" role="status" aria-live="polite">
          Showing {total} of {SKILLS.length + WORKFLOWS.length} toolkit items
          {deferredQuery.trim() ? ` matching “${deferredQuery.trim()}”` : ''}
          {kind === 'skills' ? ' · skills only' : kind === 'workflows' ? ' · workflows only' : ''}
        </div>

        {total === 0 ? (
          <div className="sx-empty" role="status">
            <span className="sx-empty__mark" aria-hidden="true">
              ∅
            </span>
            <h2>No skills or workflows match that search.</h2>
            <p>Try a broader term such as “hero”, “pricing”, “gallery”, “SaaS” or clear the filters.</p>
            <button type="button" className="btn btn--accent" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {showSkills && skillList.length ? (
              <div className="ai-group" data-ai-group="skills">
                <div className="ai-group__head">
                  <h2>Skills</h2>
                  <span>{skillList.length} shown</span>
                </div>
                <div className="ai-grid">
                  {skillList.map((skill) => (
                    <SkillCard key={skill.id} skill={skill} onOpen={navigate} />
                  ))}
                </div>
              </div>
            ) : null}
            {showWorkflows && workflowList.length ? (
              <div className="ai-group" data-ai-group="workflows">
                <div className="ai-group__head">
                  <h2>Workflows</h2>
                  <span>{workflowList.length} shown</span>
                </div>
                <div className="ai-grid ai-grid--workflows">
                  {workflowList.map((workflow) => (
                    <WorkflowCard key={workflow.id} workflow={workflow} onOpen={navigate} />
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        <div className="ai-registry">
          <div>
            <span className="eyebrow">Machine-readable registry</span>
            <h2>AI_SKILLS_REGISTRY.json</h2>
            <p>
              One JSON document with every skill, workflow, agent path, verified prop list, install command, referenced component
              (with tier, engine, licence and local path) and a flattened search index. Regenerate it with{' '}
              <code>node scripts/generate-ai-skills.mjs</code>.
            </p>
            <p className="ai-registry__meta" role="status" aria-live="polite">
              {SKILLS.length} skills · {WORKFLOWS.length} workflows · schema v1.0.0
            </p>
          </div>
          <div className="ai-registry__actions">
            <button
              type="button"
              className="btn btn--accent"
              onClick={() => downloadText('AI_SKILLS_REGISTRY.json', registryJson, 'application/json')}
            >
              <DownloadIcon size={15} /> Download registry
            </button>
            <CopyButton className="btn btn--ghost" text={registryJson} label="Copy registry JSON" />
          </div>
        </div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------ Skill detail */

function ComponentList({ names }) {
  const { navigate } = useSite()
  const bits = componentRefs(names)
  return (
    <div className="ai-bits">
      {bits.map((bit) => (
        <div key={bit.id} className="ai-bit">
          <div className="ai-bit__head">
            <a
              href={`#/react-bits/${bit.id}`}
              onClick={(event) => {
                event.preventDefault()
                navigate(`/react-bits/${bit.id}`)
              }}
            >
              {bit.name}
            </a>
            <span data-tier={bit.tier}>{bit.tier}</span>
          </div>
          <code>{bit.installCommand}</code>
          <div className="ai-bit__links">
            <a
              href={`#/studio/${bit.id}`}
              onClick={(event) => {
                event.preventDefault()
                navigate(`/studio/${bit.id}`)
              }}
            >
              Open in Studio
            </a>
            <span>{bit.deps.length ? bit.deps.join(' · ') : 'No extra deps'}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function SectionList({ ids, compose = false }) {
  const { navigate } = useSite()
  const sections = sectionRefs(ids)
  return (
    <div className="ai-sections">
      {sections.map((section) => (
        <div key={section.id} className="ai-sectionrow">
          <div>
            <strong>{section.name}</strong>
            <span>
              {section.categoryLabel} · {section.tier} tier · {section.reactBits.join(', ')}
            </span>
          </div>
          <div className="ai-sectionrow__actions">
            <a
              href={`#/sections/${section.id}`}
              className="btn btn--ghost btn--sm"
              onClick={(event) => {
                event.preventDefault()
                navigate(`/sections/${section.id}`)
              }}
            >
              Preview
            </a>
            <a
              href={`#/compose?section=${section.id}`}
              className="btn btn--ghost btn--sm"
              onClick={(event) => {
                event.preventDefault()
                navigate(`/compose?section=${section.id}`)
              }}
            >
              {compose ? 'Add to composition' : 'Compose'}
            </a>
          </div>
        </div>
      ))}
    </div>
  )
}

function SkillDetail({ skill, navigate }) {
  const [showFile, setShowFile] = useState(false)
  const markdown = useMemo(() => buildSkillMarkdown(skill), [skill])
  const paths = skillFilePaths(skill)
  const relatedWorkflows = WORKFLOWS.filter(
    (workflow) =>
      workflow.relatedSkills?.includes(skill.id) || workflow.reactBits.some((name) => skill.reactBits.includes(name))
  )

  return (
    <div className="page page--ai-detail">
      <div className="container sx-detail__crumbs">
        <a
          href="#/ai-toolkit"
          className="sx-back"
          onClick={(event) => {
            event.preventDefault()
            navigate('/ai-toolkit')
          }}
        >
          <ArrowLeft size={15} /> All skills &amp; workflows
        </a>
        <nav aria-label="Breadcrumb">
          <span>AI Toolkit</span>
          <i aria-hidden="true">/</i>
          <span aria-current="page">{skill.name}</span>
        </nav>
      </div>

      <header className="container sx-detail__head">
        <div>
          <span className="eyebrow">
            {SKILL_CATEGORY_LABEL[skill.category]} · Agent skill
          </span>
          <h1>{skill.name}</h1>
          <p>{skill.description}</p>
        </div>
        <div className="sx-detail__headactions">
          <CopyButton className="btn btn--accent" text={skill.prompt} label="Copy prompt template" />
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => downloadText(`${skill.id}/SKILL.md`, markdown, 'text/markdown')}
          >
            <DownloadIcon size={15} /> Download SKILL.md
          </button>
        </div>
      </header>

      <div className="container ai-detail">
        <div className="ai-detail__main">
          <section className="ai-panel" aria-label="When to use">
            <h2>When to use this skill</h2>
            <ul className="ai-triggers">
              {skill.triggers.map((trigger) => (
                <li key={trigger}>{trigger}</li>
              ))}
            </ul>
            <p className="ai-panel__skip">
              <strong>Skip when:</strong> {skill.skip}
            </p>
          </section>

          <section className="ai-panel" aria-label="Procedure">
            <h2>Procedure</h2>
            <ol className="ai-steps">
              {skill.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="ai-panel" aria-label="Verification checks">
            <h2>Verification checks</h2>
            <ul className="ai-checks">
              {skill.checks.map((check) => (
                <li key={check}>
                  <Check size={15} /> {check}
                </li>
              ))}
            </ul>
          </section>

          <section className="ai-panel" aria-label="Prompt template">
            <div className="ai-panel__head">
              <h2>Prompt template</h2>
              <CopyButton text={skill.prompt} label="Copy prompt" />
            </div>
            <pre className="sx-code sx-code--small" tabIndex={0} data-skill-prompt>
              <code>{skill.prompt}</code>
            </pre>
          </section>

          <section className="ai-panel" aria-label="Combinations">
            <h2>Combinations that work</h2>
            <ul className="ai-list">
              {skill.combinations.map((combo) => (
                <li key={combo}>{combo}</li>
              ))}
            </ul>
          </section>

          <section className="ai-panel" aria-label="Examples">
            <h2>Worked examples</h2>
            <div className="ai-examples">
              {skill.examples.map((example) => (
                <article key={example.title} className="ai-example">
                  <h3>{example.title}</h3>
                  <p>{example.text}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="ai-detail__side">
          <section className="ai-panel ai-panel--side" aria-label="Inputs and outputs">
            <h2>Inputs</h2>
            <ul className="ai-list ai-list--compact">
              {skill.inputs.map((input) => (
                <li key={input}>{input}</li>
              ))}
            </ul>
            <h2>Outputs</h2>
            <ul className="ai-list ai-list--compact">
              {skill.outputs.map((output) => (
                <li key={output}>{output}</li>
              ))}
            </ul>
          </section>

          <section className="ai-panel ai-panel--side" aria-label="Supported props">
            <h2>Verified props</h2>
            <dl className="ai-props">
              {Object.entries(skill.supportedProps || {}).map(([name, props]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>
                    <code>{props}</code>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="ai-panel ai-panel--side" aria-label="Agent skill files">
            <h2>Agent skill files</h2>
            <p className="ai-panel__note">Generated from the same source. Copy a file into the agent path, or copy its contents.</p>
            <div className="ai-files">
              {AGENTS.map((agent) => (
                <div key={agent.id} className="ai-file">
                  <div>
                    <strong>{agent.name}</strong>
                    <code>{paths[agent.id]}</code>
                  </div>
                  <div className="ai-file__actions">
                    <CopyButton text={markdown} label="Copy" />
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => downloadText(paths[agent.id].replace(/^\//, ''), markdown, 'text/markdown')}
                      aria-label={`Download ${agent.name} SKILL.md`}
                    >
                      <DownloadIcon size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <details className="ai-filepreview" open={showFile} onToggle={(event) => setShowFile(event.currentTarget.open)}>
              <summary>Preview generated SKILL.md</summary>
              {showFile ? (
                <pre className="sx-code sx-code--small" tabIndex={0} data-skill-markdown>
                  <code>{markdown}</code>
                </pre>
              ) : null}
            </details>
            <div className="ai-filepreview__hint">
              <span>{markdown.split('\n').length} lines · {markdown.length.toLocaleString()} characters</span>
              <CopyButton text={markdown} label="Copy full file" />
            </div>
          </section>
        </aside>
      </div>

      <section className="container ai-related" aria-label="Components used">
        <h2>React Bits used by this skill</h2>
        <ComponentList names={skill.reactBits} />
      </section>

      {skill.sections.length ? (
        <section className="container ai-related" aria-label="Sections using this skill">
          <h2>Sections that already apply it</h2>
          <SectionList ids={skill.sections} />
        </section>
      ) : null}

      {relatedWorkflows.length ? (
        <section className="container ai-related" aria-label="Related workflows">
          <h2>Workflows that use this skill</h2>
          <div className="ai-related__grid">
            {relatedWorkflows.map((workflow) => (
              <a
                key={workflow.id}
                href={`#/ai-toolkit/${workflow.id}`}
                className="ai-related__card"
                onClick={(event) => {
                  event.preventDefault()
                  navigate(`/ai-toolkit/${workflow.id}`)
                }}
              >
                <span>
                  {workflow.category} · {workflow.difficulty}
                </span>
                <strong>{workflow.name}</strong>
                <p>{workflow.goal}</p>
                <i>
                  Open workflow <ArrowUpRight size={13} />
                </i>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

/* --------------------------------------------------------- Workflow detail */

function WorkflowDetail({ workflow, navigate }) {
  const tokens = workflow.tokens || {}
  const skills = SKILLS.filter(
    (skill) =>
      (workflow.relatedSkills || []).includes(skill.id) || workflow.reactBits.some((name) => skill.reactBits.includes(name))
  ).slice(0, 4)
  const starter = workflow.sections[0]

  return (
    <div className="page page--ai-detail">
      <div className="container sx-detail__crumbs">
        <a
          href="#/ai-toolkit"
          className="sx-back"
          onClick={(event) => {
            event.preventDefault()
            navigate('/ai-toolkit')
          }}
        >
          <ArrowLeft size={15} /> All skills &amp; workflows
        </a>
        <nav aria-label="Breadcrumb">
          <span>AI Toolkit</span>
          <i aria-hidden="true">/</i>
          <span aria-current="page">{workflow.name}</span>
        </nav>
      </div>

      <header className="container sx-detail__head">
        <div>
          <span className="eyebrow">
            Workflow · {workflow.category} · {workflow.difficulty}
          </span>
          <h1>{workflow.name}</h1>
          <p>{workflow.description}</p>
        </div>
        <div className="sx-detail__headactions">
          <CopyButton className="btn btn--accent" text={workflow.prompt} label="Copy workflow prompt" />
          <a
            href="#/compose"
            className="btn btn--ghost"
            onClick={(event) => {
              event.preventDefault()
              navigate('/compose')
            }}
          >
            Open Composition Studio <ArrowUpRight size={15} />
          </a>
        </div>
      </header>

      <div className="container ai-detail">
        <div className="ai-detail__main">
          <section className="ai-panel" aria-label="Goal and tokens">
            <h2>Goal</h2>
            <p className="ai-goal">{workflow.goal}</p>
            <div className="ai-tokens" aria-label="Suggested design tokens">
              <span>
                <i style={{ background: tokens.bg }} aria-hidden="true" /> Background <code>{tokens.bg}</code>
              </span>
              <span>
                <i style={{ background: tokens.ink }} aria-hidden="true" /> Ink <code>{tokens.ink}</code>
              </span>
              <span>
                <i style={{ background: tokens.accent }} aria-hidden="true" /> Accent <code>{tokens.accent}</code>
              </span>
              <span>
                <i className="ai-tokens__font" aria-hidden="true">
                  Aa
                </i>{' '}
                {tokens.font} display · radius {tokens.radius}px
              </span>
            </div>
            <p className="ai-panel__note">
              Paste these values into Composition Studio → Shared tokens, then edit each section&apos;s content in step 2.
            </p>
          </section>

          <section className="ai-panel" aria-label="Build steps">
            <h2>Build steps</h2>
            <ol className="ai-steps">
              {workflow.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="ai-panel" aria-label="Content checklist">
            <h2>Content checklist</h2>
            <ul className="ai-checks">
              {workflow.contentChecklist.map((item) => (
                <li key={item}>
                  <Check size={15} /> {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="ai-panel" aria-label="Combinations">
            <h2>How the parts combine</h2>
            <ul className="ai-list">
              {workflow.combinations.map((combo) => (
                <li key={combo}>{combo}</li>
              ))}
            </ul>
          </section>

          <section className="ai-panel" aria-label="Performance and accessibility">
            <h2>Performance &amp; accessibility guardrails</h2>
            <div className="ai-guardrails">
              <div>
                <h3>Performance</h3>
                <p>{workflow.performance}</p>
              </div>
              <div>
                <h3>Accessibility &amp; reduced motion</h3>
                <p>{workflow.accessibility}</p>
              </div>
            </div>
          </section>

          <section className="ai-panel" aria-label="Workflow prompt">
            <div className="ai-panel__head">
              <h2>Workflow prompt</h2>
              <CopyButton text={workflow.prompt} label="Copy prompt" />
            </div>
            <pre className="sx-code sx-code--small" tabIndex={0} data-workflow-prompt>
              <code>{workflow.prompt}</code>
            </pre>
          </section>

          <section className="ai-panel" aria-label="Deliverables">
            <h2>Deliverables</h2>
            <ul className="ai-checks">
              {workflow.deliverables.map((item) => (
                <li key={item}>
                  <SparkIcon size={14} /> {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="ai-detail__side">
          <section className="ai-panel ai-panel--side" aria-label="Sections in this workflow">
            <h2>Sections in this workflow</h2>
            <SectionList ids={workflow.sections} compose />
            {starter ? (
              <a
                href={`#/sections/${starter}`}
                className="btn btn--ghost btn--sm ai-panel__cta"
                onClick={(event) => {
                  event.preventDefault()
                  navigate(`/sections/${starter}`)
                }}
              >
                Open starter section <ArrowUpRight size={14} />
              </a>
            ) : null}
          </section>

          {skills.length ? (
            <section className="ai-panel ai-panel--side" aria-label="Recommended skills">
              <h2>Recommended skills</h2>
              <div className="ai-skilllinks">
                {skills.map((skill) => (
                  <a
                    key={skill.id}
                    href={`#/ai-toolkit/${skill.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      navigate(`/ai-toolkit/${skill.id}`)
                    }}
                  >
                    <strong>{skill.name}</strong>
                    <span>{skill.tagline}</span>
                  </a>
                ))}
              </div>
            </section>
          ) : null}
        </aside>
      </div>

      <section className="container ai-related" aria-label="React Bits used">
        <h2>React Bits used in this workflow</h2>
        <ComponentList names={workflow.reactBits} />
      </section>
    </div>
  )
}

/* ----------------------------------------------------------------- Router */

export default function AiToolkit({ section }) {
  const { navigate } = useSite()
  const open = (to) => (event) => {
    event.preventDefault()
    navigate(to)
  }

  if (!section) return <ToolkitIndex navigate={navigate} />

  const skill = SKILL_BY_ID[section]
  if (skill) return <SkillDetail skill={skill} navigate={navigate} />

  const workflow = WORKFLOW_BY_ID[section]
  if (workflow) return <WorkflowDetail workflow={workflow} navigate={navigate} />

  return (
    <div className="page page--ai">
      <div className="container sx-missing-page" role="alert">
        <span className="eyebrow">AI Toolkit</span>
        <h1>No skill or workflow matches “{section}”.</h1>
        <p>
          The toolkit has {SKILLS.length} skills and {WORKFLOWS.length} workflows. Pick one from the index instead.
        </p>
        <a href="#/ai-toolkit" className="btn btn--accent" onClick={open('/ai-toolkit')}>
          Back to AI Toolkit <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  )
}
