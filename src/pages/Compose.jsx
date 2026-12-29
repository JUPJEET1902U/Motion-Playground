import { useEffect, useMemo, useRef, useState } from 'react'
import {
  SECTIONS,
  SECTION_CATEGORIES,
  getSection,
  defaultContent,
  defaultDesign
} from '../data/sections.js'
import {
  buildSectionGlue,
  buildSectionsCss,
  buildSectionNotice,
  buildSectionInstall,
  parseCompositionConfig
} from '../data/sectionUsage.js'
import SectionCanvas from '../components/sections/SectionCanvas.jsx'
import { ContentFields, DesignFields } from '../components/sections/SectionFields.jsx'
import { ArrowDown, ArrowUp, Check, Copy, Play, Replay } from '../components/Icons.jsx'
import { DownloadIcon, ExpandIcon, MonitorIcon, PhoneIcon, TabletIcon, TrashIcon, UploadIcon } from '../components/Ui.jsx'
import { useStoredState } from '../hooks/useStoredState.js'
import { copyToClipboard, downloadText } from '../lib/codeExport.js'
import { prefersReducedMotion } from '../hooks/useInViewport.js'

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', size: '100%', icon: MonitorIcon },
  { id: 'tablet', label: 'Tablet', size: '768px', icon: TabletIcon },
  { id: 'mobile', label: 'Mobile', size: '390px', icon: PhoneIcon }
]

const SHARED_DEFAULT = { bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f', font: 'sans', radius: 22 }

let uidCounter = 0
const nextUid = (id) => `${id}-${Date.now().toString(36)}-${(uidCounter += 1)}`

function makeItem(section, useShared = true) {
  return {
    uid: nextUid(section.id),
    id: section.id,
    useShared,
    content: defaultContent(section),
    design: defaultDesign(section)
  }
}

function defaultItems() {
  return ['hero-aurora', 'showcase-spotlight', 'testimonials-feature', 'pricing-spotlight', 'cta-newsletter']
    .map((id) => getSection(id))
    .filter(Boolean)
    .map((section) => makeItem(section))
}

function freshComposition() {
  return {
    name: 'Untitled composition',
    tokens: { ...SHARED_DEFAULT },
    items: defaultItems()
  }
}

function readRequestedSection() {
  try {
    const hash = window.location.hash || ''
    const query = hash.split('?')[1] || ''
    return new URLSearchParams(query).get('section')
  } catch {
    return null
  }
}

function slug(name) {
  return (
    String(name || 'composition')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'composition'
  )
}

function resolvedDesign(item, tokens) {
  return item.useShared ? tokens : { ...defaultDesign(getSection(item.id) || { design: SHARED_DEFAULT }), ...item.design }
}

function resolvedContent(item) {
  const section = getSection(item.id)
  return section ? { ...defaultContent(section), ...item.content } : item.content
}

function buildCompositionConfig(composition) {
  const sections = composition.items.map((item) => {
    const section = getSection(item.id)
    return {
      id: item.id,
      name: section?.name || item.id,
      useSharedTokens: item.useShared,
      design: resolvedDesign(item, composition.tokens),
      content: resolvedContent(item)
    }
  })
  return {
    $schema: 'https://motion-playground.local/schemas/composition.v1.json',
    kind: 'motion-playground-composition',
    name: composition.name,
    exportedAt: new Date().toISOString(),
    sharedTokens: composition.tokens,
    reactBits: [
      ...new Set(
        composition.items.flatMap((item) => {
          const section = getSection(item.id)
          return section ? section.reactBits.map((bit) => `${bit.name}|${bit.install}`) : []
        })
      )
    ].map((entry) => {
      const [name, install] = entry.split('|')
      return { name, install }
    }),
    sections
  }
}

function buildCompositionJsx(composition) {
  const sections = composition.items.map((item) => ({
    id: item.id,
    design: resolvedDesign(item, composition.tokens),
    content: resolvedContent(item)
  }))
  const functionName =
    String(composition.name || 'Composition')
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join('') || 'Composition'
  const bits = [
    ...new Set(composition.items.flatMap((item) => getSection(item.id)?.reactBits.map((bit) => `${bit.name} — ${bit.install}`) || []))
  ]
  return `/*\n * ${composition.name} — composition exported by NEXORA\n * Glue code (SectionRenderer + sections.css): original NEXORA code.\n * React Bits components are installed separately via the official shadcn registry.\n * React Bits licence: MIT + Commons Clause v1.0 · Copyright (c) 2026 David Haz\n * Upstream: https://github.com/DavidHDev/react-bits\n */\nimport SectionRenderer from './sections/SectionRenderer.jsx'\nimport './sections.css'\n\nconst sections = ${JSON.stringify(sections, null, 2).replace(/\n/g, '\n')}\n\nexport default function ${functionName}() {\n  return (\n    <div className="sx-frame">\n      {sections.map((section) => (\n        <SectionRenderer\n          key={section.id}\n          id={section.id}\n          content={section.content}\n          design={section.design}\n        />\n      ))}\n    </div>\n  )\n}\n\n/* React Bits used in this composition — install before running:\n${bits.map((line) => ` *   ${line}`).join('\n')}\n */\n`
}

function CopyButton({ text, label = 'Copy', className = 'btn btn--ghost btn--sm' }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const handle = async () => {
    const ok = await copyToClipboard(text)
    setCopied(ok)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1600)
  }
  return (
    <button type="button" className={className} onClick={handle} data-copy-state={copied ? 'copied' : 'idle'}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Copied' : label}
    </button>
  )
}

function SectionPicker({ onAdd }) {
  const [choice, setChoice] = useState(SECTIONS[0].id)
  return (
    <div className="sx-picker">
      <label htmlFor="sx-compose-add">Add a section</label>
      <div className="sx-picker__row">
        <select id="sx-compose-add" value={choice} onChange={(event) => setChoice(event.target.value)}>
          {SECTION_CATEGORIES.map((category) => {
            const list = SECTIONS.filter((section) => section.category === category.id)
            return (
              <optgroup key={category.id} label={category.label}>
                {list.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.name} · {section.tier}
                  </option>
                ))}
              </optgroup>
            )
          })}
        </select>
        <button type="button" className="btn btn--accent btn--sm" onClick={() => onAdd(choice)}>
          Add section
        </button>
      </div>
    </div>
  )
}

export default function Compose() {
  const initial = useMemo(() => freshComposition(), [])
  const [composition, setComposition] = useStoredState('compose.current', initial)
  const [saved, setSaved] = useStoredState('compose.saved', {})
  const [activeUid, setActiveUid] = useState(() => initial.items[0]?.uid || null)
  const [builderTab, setBuilderTab] = useState('structure')
  const [exportTab, setExportTab] = useState('jsx')
  const [viewport, setViewport] = useState('desktop')
  const [reduced, setReduced] = useState(() => prefersReducedMotion())
  const [paused, setPaused] = useState(false)
  const [renderKey, setRenderKey] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [loadName, setLoadName] = useState('')
  const [message, setMessage] = useState(null)
  const [importText, setImportText] = useState('')
  const [importMessage, setImportMessage] = useState(null)
  const [exported, setExported] = useState(false)
  const previewRef = useRef(null)
  const fileRef = useRef(null)
  const requestedRef = useRef(false)

  // Normalise a possibly stale stored composition (older shape / removed ids).
  const safeComposition = useMemo(() => {
    const base = freshComposition()
    const source = composition && Array.isArray(composition.items) ? composition : base
    const items = source.items.filter((item) => item && getSection(item.id)).map((item) => ({
      uid: item.uid || nextUid(item.id),
      id: item.id,
      useShared: item.useShared !== false,
      content: { ...defaultContent(getSection(item.id)), ...(item.content || {}) },
      design: { ...defaultDesign(getSection(item.id)), ...(item.design || {}) }
    }))
    return {
      name: source.name || base.name,
      tokens: { ...SHARED_DEFAULT, ...(source.tokens || {}) },
      items
    }
  }, [composition])

  // The "Add to composition" links on section cards/detail pass ?section=<id>.
  useEffect(() => {
    if (requestedRef.current) return
    requestedRef.current = true
    const requested = readRequestedSection()
    if (!requested) return
    const section = getSection(requested)
    if (!section) return
    setComposition((previous) => {
      const source = previous && Array.isArray(previous.items) ? previous : freshComposition()
      const existing = source.items.find((item) => item.id === requested)
      if (existing) {
        setActiveUid(existing.uid)
        setMessage({ tone: 'ok', text: `${section.name} is already in this composition — selected it for editing.` })
        return source
      }
      const item = makeItem(section)
      setActiveUid(item.uid)
      setMessage({ tone: 'ok', text: `Added ${section.name} from the section library.` })
      return { ...source, tokens: { ...SHARED_DEFAULT, ...(source.tokens || {}) }, items: [...source.items, item] }
    })
  }, [setComposition])

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const compositionName = safeComposition.name
  const tokens = safeComposition.tokens
  const items = safeComposition.items
  const activeItem = items.find((item) => item.uid === activeUid) || null
  const savedNames = Object.keys(saved || {})

  const mutate = (updater) => {
    setExported(false)
    setImportMessage(null)
    setComposition((previous) => {
      const source = previous && Array.isArray(previous.items) ? previous : safeComposition
      return typeof updater === 'function' ? updater(source) : updater
    })
  }

  const addSection = (id) => {
    const section = getSection(id)
    if (!section) return
    if (items.length >= 14) {
      setMessage({ tone: 'error', text: 'Compositions are capped at 14 sections to keep previews responsive.' })
      return
    }
    const item = makeItem(section)
    mutate((source) => ({ ...source, items: [...source.items, item] }))
    setActiveUid(item.uid)
    setBuilderTab('structure')
    setMessage({ tone: 'ok', text: `Added ${section.name}${items.length ? ' at the end' : ''}.` })
  }

  const removeItem = (uid) => {
    mutate((source) => {
      const index = source.items.findIndex((item) => item.uid === uid)
      const next = source.items.filter((item) => item.uid !== uid)
      if (uid === activeUid) setActiveUid(next[Math.min(index, next.length - 1)]?.uid || null)
      return { ...source, items: next }
    })
  }

  const moveItem = (uid, direction) => {
    mutate((source) => {
      const index = source.items.findIndex((item) => item.uid === uid)
      const target = index + direction
      if (index < 0 || target < 0 || target >= source.items.length) return source
      const next = [...source.items]
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...source, items: next }
    })
  }

  const updateItem = (uid, patch) => {
    mutate((source) => ({
      ...source,
      items: source.items.map((item) => (item.uid === uid ? { ...item, ...patch } : item))
    }))
  }

  const updateTokens = (patch) => {
    mutate((source) => ({ ...source, tokens: { ...SHARED_DEFAULT, ...(source.tokens || {}), ...patch } }))
  }

  const setName = (name) => mutate((source) => ({ ...source, name }))

  const saveComposition = () => {
    const name = compositionName.trim()
    if (!name) {
      setMessage({ tone: 'error', text: 'Give the composition a name before saving.' })
      return
    }
    if (name.length > 60) {
      setMessage({ tone: 'error', text: 'Keep the composition name under 60 characters.' })
      return
    }
    if (!items.length) {
      setMessage({ tone: 'error', text: 'Add at least one section before saving.' })
      return
    }
    const snapshot = {
      name,
      tokens,
      items: items.map((item) => ({ ...item, content: resolvedContent(item) })),
      savedAt: new Date().toISOString()
    }
    setSaved((previous) => ({ ...(previous || {}), [name]: snapshot }))
    setLoadName(name)
    setMessage({ tone: 'ok', text: `Saved "${name}" to this browser (${items.length} section${items.length === 1 ? '' : 's'}).` })
  }

  const loadComposition = (name) => {
    const snapshot = saved?.[name]
    if (!snapshot) {
      setMessage({ tone: 'error', text: `No saved composition named "${name}" was found.` })
      return
    }
    const next = {
      name: snapshot.name || name,
      tokens: { ...SHARED_DEFAULT, ...(snapshot.tokens || {}) },
      items: (snapshot.items || []).filter((item) => getSection(item.id)).map((item) => ({
        uid: nextUid(item.id),
        id: item.id,
        useShared: item.useShared !== false,
        content: { ...defaultContent(getSection(item.id)), ...(item.content || {}) },
        design: { ...defaultDesign(getSection(item.id)), ...(item.design || {}) }
      }))
    }
    mutate(next)
    setActiveUid(next.items[0]?.uid || null)
    setLoadName(name)
    setRenderKey((value) => value + 1)
    setMessage({ tone: 'ok', text: `Loaded "${name}" from local storage.` })
  }

  const deleteSaved = (name) => {
    setSaved((previous) => {
      const next = { ...(previous || {}) }
      delete next[name]
      return next
    })
    if (loadName === name) setLoadName('')
    setMessage({ tone: 'ok', text: `Deleted saved composition "${name}".` })
  }

  const newComposition = () => {
    const base = freshComposition()
    mutate(base)
    setActiveUid(base.items[0]?.uid || null)
    setRenderKey((value) => value + 1)
    setMessage({ tone: 'ok', text: 'Started a new composition with five starter sections.' })
  }

  const resetTokens = () => {
    updateTokens(SHARED_DEFAULT)
    setMessage({ tone: 'ok', text: 'Restored the shared design tokens to NEXORA defaults.' })
  }

  const compositionConfig = useMemo(() => buildCompositionConfig(safeComposition), [safeComposition])
  const configJson = useMemo(() => JSON.stringify(compositionConfig, null, 2), [compositionConfig])
  const jsxCode = useMemo(() => buildCompositionJsx(safeComposition), [safeComposition])
  const installCode = useMemo(() => {
    const seen = new Set()
    const blocks = []
    for (const item of items) {
      const section = getSection(item.id)
      if (!section || seen.has(item.id)) continue
      seen.add(item.id)
      blocks.push(buildSectionInstall(section))
    }
    const bits = compositionConfig.reactBits
    const header = ['# Install React Bits for this composition', '# Registry: "@react-bits": "https://reactbits.dev/r/{name}.json"', ...bits.map((bit) => bit.install), `# Runtime dependencies: npm install gsap @gsap/react motion`, ''].join('\n')
    return `${header}\n${blocks.join('\n\n# ------------------------------------------------------------\n\n')}`
  }, [items, compositionConfig.reactBits])
  const noticeCode = useMemo(() => {
    const seen = new Set()
    const blocks = []
    for (const item of items) {
      const section = getSection(item.id)
      if (!section || seen.has(item.id)) continue
      seen.add(item.id)
      blocks.push(buildSectionNotice(section))
    }
    return `COMPOSITION LICENCE NOTICE — ${compositionName}\n\n${blocks.join('\n\n============================================================\n\n')}`
  }, [items, compositionName])

  const exportTabs = [
    { id: 'jsx', label: 'Composition JSX', code: jsxCode, ext: 'jsx', mime: 'text/javascript' },
    { id: 'config', label: 'Config JSON', code: configJson, ext: 'json', mime: 'application/json' },
    { id: 'install', label: 'Install commands', code: installCode, ext: 'txt', mime: 'text/plain' },
    { id: 'notice', label: 'Licence notices', code: noticeCode, ext: 'txt', mime: 'text/plain' }
  ]
  const activeExport = exportTabs.find((tab) => tab.id === exportTab) || exportTabs[0]

  const downloadComposition = () => {
    downloadText(`composition-${slug(compositionName)}.${activeExport.ext}`, activeExport.code, activeExport.mime)
    setExported(true)
  }
  const downloadGlue = (kind) => {
    setExported(true)
    if (kind === 'glue') downloadText('sections/SectionRenderer.jsx', buildSectionGlue(), 'text/javascript')
    else if (kind === 'css') downloadText('sections/sections.css', buildSectionsCss(), 'text/css')
  }

  const applyCompositionImport = () => {
    try {
      const result = parseCompositionConfig(importText)
      const nextItems = result.sections.map((entry) => ({
        uid: nextUid(entry.id),
        id: entry.id,
        useShared: entry.useShared,
        content: entry.content,
        design: entry.design
      }))
      mutate({ name: result.name, tokens: result.tokens, items: nextItems })
      setActiveUid(nextItems[0]?.uid || null)
      setLoadName('')
      setImportText('')
      setRenderKey((value) => value + 1)
      setBuilderTab('structure')
      const skipped = result.skipped ? ` · ${result.skipped} skipped` : ''
      const text = `Imported composition "${result.name}" with ${nextItems.length} section${nextItems.length === 1 ? '' : 's'}${skipped}.`
      setMessage({ tone: 'ok', text })
      setImportMessage({ tone: 'ok', text })
    } catch (error) {
      setImportMessage({ tone: 'error', text: error.message })
    }
  }

  const readImportFile = async (file) => {
    if (!file) return
    if (file.size > 256 * 1024) {
      setImportMessage({ tone: 'error', text: 'That file is larger than 256 KB and is not a composition config.' })
      return
    }
    try {
      setImportText(await file.text())
      setImportMessage({ tone: 'ok', text: `Loaded ${file.name}. Review it and press “Apply config”.` })
    } catch {
      setImportMessage({ tone: 'error', text: 'Could not read that file.' })
    }
  }

  const toggleFullscreen = async () => {
    const node = previewRef.current
    if (!node) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await node.requestFullscreen()
    } catch {
      setMessage({ tone: 'error', text: 'Fullscreen is not available in this browser context.' })
    }
  }

  return (
    <div className="page page--compose">
      <header className="container compose-head">
        <div>
          <span className="eyebrow">Composition Studio</span>
          <h1>
            Stack sections. <em>Ship a page.</em>
          </h1>
          <p>
            Arrange website sections into one page, edit each section&apos;s content, share typography and colours across the whole
            composition, preview desktop / tablet / mobile, then save locally or export config and JSX.
          </p>
        </div>
        <div className="compose-head__aside">
          <div className="compose-head__meta" aria-label="Composition summary">
            <span>{items.length} sections {compositionConfig.reactBits.length} React Bits {savedNames.length} saved locally</span>
          </div>
          <div className="compose-head__status" role="status" aria-live="polite">
            <span className={`nx-status ${paused ? 'is-paused' : reduced ? 'is-idle' : 'is-live'}`}>
              <i aria-hidden="true" />
              {paused ? 'Paused' : reduced ? 'Reduced' : 'Live'}
            </span>
            <span className={`nx-status nx-status--export ${exported ? 'is-on' : 'is-idle'}`} data-exported={exported ? 'true' : 'false'}>
              <i aria-hidden="true" />
              {exported ? 'Exported' : 'Not exported'}
            </span>
          </div>
        </div>
      </header>

      <div className="container compose-shell">
        <aside className="compose-rail" aria-label="Composition sidebar">
          <span className="nx-panel-label">Composition</span>
            <div className="compose-builder__savenav">
              <label htmlFor="compose-name">Composition name</label>
              <div className="compose-builder__namerow">
                <input
                  id="compose-name"
                  type="text"
                  maxLength={60}
                  value={compositionName}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="My landing page"
                />
                <button type="button" className="btn btn--accent btn--sm" onClick={saveComposition}>
                  Save
                </button>
              </div>
              <div className="compose-builder__loadrow">
                <label htmlFor="compose-load" className="sr-only">
                  Saved compositions
                </label>
                <select id="compose-load" value={loadName} onChange={(event) => setLoadName(event.target.value)}>
                  <option value="">{savedNames.length ? 'Choose a saved composition…' : 'No saved compositions yet'}</option>
                  {savedNames.map((name) => (
                    <option key={name} value={name}>
                      {name} ({saved[name]?.items?.length || 0} sections)
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => loadComposition(loadName)} disabled={!loadName}>
                  Load
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteSaved(loadName)} disabled={!loadName} aria-label="Delete selected saved composition">
                  <TrashIcon size={14} />
                </button>
              </div>
              <div className="compose-builder__quick">
                <button type="button" className="sx-pillbtn" onClick={saveComposition}>
                  Save to browser
                </button>
                <button type="button" className="sx-pillbtn" onClick={newComposition}>
                  New starter page
                </button>
                <span className="sx-saved">Auto-saved draft</span>
              </div>
              {message ? (
                <p className={`sx-import__msg sx-import__msg--${message.tone}`} role={message.tone === 'error' ? 'alert' : 'status'}>
                  {message.text}
                </p>
              ) : null}
            </div>

            <div className="compose-builder__tabs" role="tablist" aria-label="Builder steps">
              {[
                { id: 'structure', label: '1 · Arrange' },
                { id: 'content', label: '2 · Content' },
                { id: 'tokens', label: '3 · Shared tokens' },
                { id: 'export', label: '4 · Export' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={builderTab === tab.id}
                  className={builderTab === tab.id ? 'is-active' : ''}
                  onClick={() => setBuilderTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          <div className="sx-rail__status" role="status" aria-live="polite">
            <span className={`nx-status ${paused ? 'is-paused' : reduced ? 'is-idle' : 'is-live'}`}>
              <i aria-hidden="true" />
              {paused ? 'Paused' : reduced ? 'Reduced' : 'Live'}
            </span>
            <span className={`nx-status nx-status--export ${exported ? 'is-on' : 'is-idle'}`} data-exported={exported ? 'true' : 'false'}>
              <i aria-hidden="true" />
              {exported ? 'Exported' : 'Not exported'}
            </span>
          </div>
          <div className="compose-rail__outline">
            <span className="nx-panel-label">Outline</span>
            {items.length === 0 ? (
              <p className="compose-rail__empty">No sections yet.</p>
            ) : (
              <ol>
                {items.map((item, index) => {
                  const section = getSection(item.id)
                  return (
                    <li key={item.uid}>
                      <button
                        type="button"
                        className={`compose-rail__item ${activeItem?.uid === item.uid ? 'is-active' : ''}`}
                        onClick={() => {
                          setActiveUid(item.uid)
                          setBuilderTab('content')
                        }}
                      >
                        <i>{String(index + 1).padStart(2, '0')}</i>
                        <span>{section?.name || item.id}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
        </aside>

        <section className="compose-preview" aria-label="Combined composition preview">
          <div className="sx-stage__toolbar">
            <div className="sx-viewports" role="group" aria-label="Preview viewport">
              {VIEWPORTS.map((entry) => {
                const Icon = entry.icon
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={viewport === entry.id ? 'is-active' : ''}
                    aria-pressed={viewport === entry.id}
                    onClick={() => setViewport(entry.id)}
                  >
                    <Icon size={15} /> {entry.label}
                  </button>
                )
              })}
            </div>
            <div className="sx-stage__tools">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPaused((value) => !value)} aria-pressed={paused}>
                <Play size={14} /> {paused ? 'Resume' : 'Pause'}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRenderKey((value) => value + 1)}>
                <Replay size={14} /> Replay
              </button>
              <label className="sx-check sx-check--sm">
                <input type="checkbox" checked={reduced} onChange={(event) => setReduced(event.target.checked)} />
                <span>Reduced motion</span>
              </label>
              <button type="button" className="btn btn--ghost btn--sm" onClick={toggleFullscreen} aria-pressed={isFullscreen}>
                <ExpandIcon size={14} /> {isFullscreen ? 'Exit' : 'Fullscreen'}
              </button>
            </div>
          </div>
          <div className={`sx-stage compose-stage ${paused ? 'is-paused' : ''}`} ref={previewRef} data-viewport={viewport}>
            {items.length === 0 ? (
              <div className="compose-empty" role="status">
                <strong>Your composition is empty.</strong>
                <span>Add a section from the builder to start stacking your page.</span>
              </div>
            ) : (
              <div
                className="sx-compose__page"
                style={{ width: viewport === 'desktop' ? '100%' : VIEWPORTS.find((entry) => entry.id === viewport)?.size }}
                data-compose-page
              >
                {items.map((item) => {
                  const section = getSection(item.id)
                  if (!section) return null
                  return (
                    <div
                      key={item.uid}
                      className={`sx-compose__item ${activeItem?.uid === item.uid ? 'is-active' : ''}`}
                      data-compose-item={item.id}
                      data-item-uid={item.uid}
                    >
                      <SectionCanvas
                        sectionId={item.id}
                        section={section}
                        content={resolvedContent(item)}
                        design={resolvedDesign(item, tokens)}
                        reduced={reduced}
                        paused={paused}
                        renderKey={renderKey}
                        interactive={false}
                      />
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          <p className="sx-stage__caption">
            {items.length} sections · {viewport} preview · {reduced ? 'reduced motion' : 'full motion'} · shared tokens{' '}
            <code>
              {tokens.accent} on {tokens.bg}
            </code>
          </p>
        </section>

        <aside className="compose-builder" aria-label="Composition builder">
          {importMessage && builderTab !== 'export' ? (
            <div className="compose-import compose-builder__importstat" role="status" aria-live="polite">
              <p className={`sx-import__msg sx-import__msg--${importMessage.tone}`} role={importMessage.tone === 'error' ? 'alert' : 'status'}>
                {importMessage.text}
              </p>
            </div>
          ) : null}
          {builderTab === 'structure' ? (
            <div className="compose-builder__panel" role="tabpanel" aria-label="Arrange sections">
              <SectionPicker onAdd={addSection} />
              {items.length === 0 ? (
                <p className="sx-import__msg">No sections yet. Pick one above and press “Add section”.</p>
              ) : (
                <ol className="compose-list">
                  {items.map((item, index) => {
                    const section = getSection(item.id)
                    return (
                      <li key={item.uid} className={`compose-list__item ${activeItem?.uid === item.uid ? 'is-active' : ''}`} data-compose-row={item.id}>
                        <button type="button" className="compose-list__main" onClick={() => setActiveUid(item.uid)} aria-pressed={activeItem?.uid === item.uid}>
                          <span className="compose-list__num">{String(index + 1).padStart(2, '0')}</span>
                          <span>
                            <strong>{section?.name || item.id}</strong>
                            <i>
                              {section?.categoryLabel} · {item.useShared ? 'shared tokens' : 'custom tokens'}
                            </i>
                          </span>
                        </button>
                        <div className="compose-list__tools">
                          <button type="button" onClick={() => moveItem(item.uid, -1)} disabled={index === 0} aria-label={`Move ${section?.name} up`} title="Move up">
                            <ArrowUp size={14} />
                          </button>
                          <button type="button" onClick={() => moveItem(item.uid, 1)} disabled={index === items.length - 1} aria-label={`Move ${section?.name} down`} title="Move down">
                            <ArrowDown size={14} />
                          </button>
                          <button type="button" onClick={() => { setActiveUid(item.uid); setBuilderTab('content') }} aria-label={`Edit ${section?.name} content`} title="Edit content">
                            <i aria-hidden="true">✎</i>
                          </button>
                          <button type="button" onClick={() => removeItem(item.uid)} aria-label={`Remove ${section?.name}`} title="Remove">
                            <TrashIcon size={14} />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}
              <p className="sx-note sx-note--panel">
                Click a row to make it active. Reordering updates the combined preview immediately. Active section:{' '}
                <strong>{activeItem ? getSection(activeItem.id)?.name : 'none'}</strong>
              </p>
            </div>
          ) : null}

          {builderTab === 'content' ? (
            <div className="compose-builder__panel" role="tabpanel" aria-label="Edit section content">
              {!activeItem ? (
                <p className="sx-import__msg">Select a section in the Arrange step (or add one) to edit its content.</p>
              ) : (
                <>
                  <div className="compose-active">
                    <div>
                      <span className="eyebrow">Editing section</span>
                      <strong>{getSection(activeItem.id)?.name}</strong>
                    </div>
                    <label className="sx-check sx-check--sm">
                      <input
                        type="checkbox"
                        checked={activeItem.useShared}
                        onChange={(event) => updateItem(activeItem.uid, { useShared: event.target.checked })}
                      />
                      <span>Use shared tokens</span>
                    </label>
                  </div>
                  <div className="compose-active__nav" role="group" aria-label="Switch section">
                    {items.map((item, index) => (
                      <button
                        key={item.uid}
                        type="button"
                        className={item.uid === activeItem.uid ? 'is-active' : ''}
                        aria-pressed={item.uid === activeItem.uid}
                        onClick={() => setActiveUid(item.uid)}
                      >
                        {index + 1}. {getSection(item.id)?.name}
                      </button>
                    ))}
                  </div>
                  <ContentFields
                    section={getSection(activeItem.id)}
                    content={resolvedContent(activeItem)}
                    idPrefix="compose-content"
                    onChange={(patch) => {
                      const section = getSection(activeItem.id)
                      updateItem(activeItem.uid, {
                        content: { ...defaultContent(section), ...(activeItem.content || {}), ...patch }
                      })
                    }}
                  />
                  {!activeItem.useShared ? (
                    <div className="compose-overrides">
                      <div className="sx-workbench__sectionhead">
                        <div>
                          <h3>Section-only design overrides</h3>
                          <p>These tokens apply only to {getSection(activeItem.id)?.name}.</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => updateItem(activeItem.uid, { design: defaultDesign(getSection(activeItem.id)) })}
                        >
                          Reset override
                        </button>
                      </div>
                      <DesignFields design={resolvedDesign(activeItem, tokens)} onChange={(patch) => updateItem(activeItem.uid, { design: { ...resolvedDesign(activeItem, tokens), ...patch } })} idPrefix="compose-item-design" />
                    </div>
                  ) : (
                    <p className="sx-note sx-note--panel">
                      This section inherits the composition&apos;s shared colours, font and radius. Uncheck “Use shared tokens” to give it
                      an override.
                    </p>
                  )}
                </>
              )}
            </div>
          ) : null}

          {builderTab === 'tokens' ? (
            <div className="compose-builder__panel" role="tabpanel" aria-label="Shared design tokens">
              <div className="sx-workbench__sectionhead">
                <div>
                  <h3>Shared tokens</h3>
                  <p>Applied to every section that has “Use shared tokens” enabled — {items.filter((item) => item.useShared).length} of {items.length}.</p>
                </div>
                <button type="button" className="btn btn--ghost btn--sm" onClick={resetTokens}>
                  Reset
                </button>
              </div>
              <DesignFields design={tokens} onChange={updateTokens} idPrefix="compose-shared" />
              <div className="compose-tokens__legend">
                <h4>How shared tokens flow</h4>
                <ul>
                  <li>Colours feed the CSS custom properties <code>--sx-bg</code>, <code>--sx-ink</code> and <code>--sx-accent</code>.</li>
                  <li>Display font sets the heading family; radius sets card corners.</li>
                  <li>Per-section overrides are available in step 2 when shared tokens are switched off for a section.</li>
                </ul>
              </div>
            </div>
          ) : null}

          <div
            className="compose-builder__panel"
            role="tabpanel"
            aria-label="Export composition"
            hidden={builderTab !== 'export'}
          >
              <h3>Export &amp; downloads</h3>
              <p className="sx-note sx-note--panel">
                Exports contain your composition content, tokens, our glue code and official install commands. React Bits source is
                never included.
              </p>
              <div className="sx-code__tabs" role="tablist" aria-label="Composition export format">
                {exportTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={exportTab === tab.id}
                    className={exportTab === tab.id ? 'is-active' : ''}
                    onClick={() => setExportTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <pre className="sx-code sx-code--compose" tabIndex={0} aria-label={`${activeExport.label} export`} data-compose-code={exportTab}>
                <code>{activeExport.code}</code>
              </pre>
              <div className="compose-builder__exportactions">
                <CopyButton className="btn btn--ghost btn--sm" text={activeExport.code} label={`Copy ${activeExport.label}`} />
                <button type="button" className="btn btn--accent btn--sm" onClick={downloadComposition}>
                  <DownloadIcon size={14} /> Download .{activeExport.ext}
                </button>
              </div>
              <h4>Glue files</h4>
              <div className="compose-builder__files">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => downloadGlue('glue')}>
                  <DownloadIcon size={14} /> SectionRenderer.jsx
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => downloadGlue('css')}>
                  <DownloadIcon size={14} /> sections.css
                </button>
              </div>
              <p className="sx-note sx-note--panel">
                React Bits licence: MIT + Commons Clause v1.0 · Copyright 2026 David Haz. Install each component with the commands on
                the “Install commands” tab, then copy <code>SectionRenderer.jsx</code> and <code>sections.css</code> next to your app.
              </p>
              <div className="sx-import compose-import">
                <h3>Import a composition config</h3>
                <p>
                  Paste a Config JSON export from this page or another composition. Sections, shared tokens and per-section
                  content are validated before anything changes; unknown sections are skipped.
                </p>
                <label className="sr-only" htmlFor="compose-import-text">
                  Composition config JSON
                </label>
                <textarea
                  id="compose-import-text"
                  rows={6}
                  value={importText}
                  onChange={(event) => setImportText(event.target.value)}
                  placeholder={'{ "kind": "motion-playground-composition", "name": "…", "sections": [ … ] }'}
                  spellCheck="false"
                />
                <div className="sx-import__actions">
                  <button type="button" className="btn btn--accent btn--sm" onClick={applyCompositionImport} disabled={!importText.trim()}>
                    Apply config
                  </button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}>
                    <UploadIcon size={14} /> Choose file
                  </button>
                  <CopyButton className="btn btn--ghost btn--sm" text={configJson} label="Copy current config" />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    tabIndex={-1}
                    onChange={(event) => {
                      readImportFile(event.target.files?.[0])
                      event.target.value = ''
                    }}
                  />
                </div>
                {importMessage ? (
                  <p className={`sx-import__msg sx-import__msg--${importMessage.tone}`} role={importMessage.tone === 'error' ? 'alert' : 'status'}>
                    {importMessage.text}
                  </p>
                ) : null}
              </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
