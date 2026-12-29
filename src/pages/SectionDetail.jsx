import { useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import {
  SECTIONS,
  getSection,
  defaultContent,
  defaultDesign
} from '../data/sections.js'
import {
  buildSectionConfig,
  buildSectionGlue,
  buildSectionInstall,
  buildSectionJsx,
  buildSectionNotice,
  buildSectionTokensCss,
  buildSectionTsxNote,
  buildSectionsCss,
  parseSectionConfig
} from '../data/sectionUsage.js'
import SectionCanvas from '../components/sections/SectionCanvas.jsx'
import { ContentFields, DesignFields } from '../components/sections/SectionFields.jsx'
import { ArrowLeft, ArrowUpRight, Check, Copy, Pause, Play, Replay } from '../components/Icons.jsx'
import { DownloadIcon, ExpandIcon, MonitorIcon, PhoneIcon, TabletIcon, TrashIcon, UploadIcon } from '../components/Ui.jsx'
import { copyToClipboard, downloadText } from '../lib/codeExport.js'
import { useStoredState } from '../hooks/useStoredState.js'
import { prefersReducedMotion } from '../hooks/useInViewport.js'

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', size: '100%', icon: MonitorIcon },
  { id: 'tablet', label: 'Tablet', size: '768px', icon: TabletIcon },
  { id: 'mobile', label: 'Mobile', size: '390px', icon: PhoneIcon }
]

const PANEL_TABS = [
  { id: 'content', label: 'Content' },
  { id: 'design', label: 'Design' },
  { id: 'code', label: 'Code & export' },
  { id: 'docs', label: 'Docs' }
]

const CODE_TABS = [
  { id: 'jsx', label: 'JSX', ext: 'jsx', mime: 'text/javascript' },
  { id: 'tsx', label: 'TSX', ext: 'tsx', mime: 'text/typescript' },
  { id: 'css', label: 'Tokens CSS', ext: 'css', mime: 'text/css' },
  { id: 'config', label: 'Config JSON', ext: 'json', mime: 'application/json' },
  { id: 'install', label: 'Install', ext: 'txt', mime: 'text/plain' },
  { id: 'notice', label: 'Licence notice', ext: 'txt', mime: 'text/plain' }
]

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

function slugFile(id) {
  return id.replace(/[^a-z0-9]+/gi, '-')
}

export default function SectionDetail({ id }) {
  const { navigate } = useSite()
  const section = getSection(id)
  const [panel, setPanel] = useState('content')
  const [codeTab, setCodeTab] = useState('jsx')
  const [viewport, setViewport] = useState('desktop')
  const [renderKey, setRenderKey] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => prefersReducedMotion())
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importMessage, setImportMessage] = useState(null)
  const [copiedLabel, setCopiedLabel] = useState('')
  const [exported, setExported] = useState(false)
  const previewRef = useRef(null)
  const fileRef = useRef(null)

  const initial = useMemo(
    () =>
      section
        ? { content: defaultContent(section), design: defaultDesign(section) }
        : { content: {}, design: {} },
    [section]
  )
  const [draft, setDraft] = useStoredState(`section.draft.${id}`, initial)

  // Derive content, tokens and export code together so exports stay stable across
  // unrelated re-renders (for example pressing Copy) and only change with edits.
  const model = useMemo(() => {
    if (!section) return null
    const content = { ...initial.content, ...(draft.content || {}) }
    const design = { ...initial.design, ...(draft.design || {}) }
    const codeTexts = {
      jsx: buildSectionJsx(section, content, design),
      tsx: `${buildSectionTsxNote(section)}\n${buildSectionJsx(section, content, design)}`,
      css: buildSectionTokensCss(section, design),
      config: JSON.stringify(buildSectionConfig(section, content, design), null, 2),
      install: buildSectionInstall(section),
      notice: buildSectionNotice(section)
    }
    return { content, design, codeTexts }
  }, [section, initial, draft])

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  if (!section) {
    return (
      <div className="page page--section">
        <div className="container sx-missing-page" role="alert">
          <span className="eyebrow">Website Sections</span>
          <h1>That section does not exist.</h1>
          <p>No section matches “{String(id || '')}”. Browse the {SECTIONS.length} live sections instead.</p>
          <a
            href="#/sections"
            className="btn btn--accent"
            onClick={(event) => {
              event.preventDefault()
              navigate('/sections')
            }}
          >
            Back to sections <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    )
  }

  const { content, design, codeTexts } = model

  const updateContent = (patch) => {
    setExported(false)
    setDraft((previous) => ({
      design: { ...initial.design, ...(previous.design || {}) },
      content: { ...initial.content, ...(previous.content || {}), ...patch }
    }))
  }
  const updateDesign = (patch) => {
    setExported(false)
    setDraft((previous) => ({
      content: { ...initial.content, ...(previous.content || {}) },
      design: { ...initial.design, ...(previous.design || {}), ...patch }
    }))
  }
  const resetDefaults = () => {
    setExported(false)
    setDraft({ content: defaultContent(section), design: defaultDesign(section) })
    setRenderKey((value) => value + 1)
    setImportMessage({ tone: 'ok', text: 'Restored the original content and design tokens.' })
  }

  const activeCodeTab = CODE_TABS.find((tab) => tab.id === codeTab) || CODE_TABS[0]
  const activeCode = codeTexts[codeTab]

  const toggleFullscreen = async () => {
    const node = previewRef.current
    if (!node) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await node.requestFullscreen()
    } catch {
      setImportMessage({ tone: 'error', text: 'Fullscreen is not available in this browser context.' })
    }
  }

  const applyImport = () => {
    try {
      const result = parseSectionConfig(importText, section)
      setExported(false)
      setDraft((previous) => ({
        content: { ...initial.content, ...(previous.content || {}), ...result.content },
        design: { ...initial.design, ...(previous.design || {}), ...result.design }
      }))
      setImportText('')
      setImportMessage({ tone: 'ok', text: `Imported ${result.applied} value${result.applied === 1 ? '' : 's'} into this section.` })
    } catch (error) {
      setImportMessage({ tone: 'error', text: error.message })
    }
  }

  const readImportFile = async (file) => {
    if (!file) return
    if (file.size > 256 * 1024) {
      setImportMessage({ tone: 'error', text: 'That file is larger than 256 KB and is not a section config.' })
      return
    }
    try {
      setImportText(await file.text())
      setImportMessage({ tone: 'ok', text: `Loaded ${file.name}. Review it and press “Apply config”.` })
    } catch {
      setImportMessage({ tone: 'error', text: 'Could not read that file.' })
    }
  }

  const downloadCode = () => {
    downloadText(`section-${slugFile(section.id)}.${activeCodeTab.ext}`, activeCode, activeCodeTab.mime)
    setExported(true)
  }

  const downloadGlue = (kind) => {
    setExported(true)
    if (kind === 'glue') downloadText('sections/SectionRenderer.jsx', buildSectionGlue(), 'text/javascript')
    else if (kind === 'css') downloadText('sections/sections.css', buildSectionsCss(), 'text/css')
    else if (kind === 'example') downloadText(`sections/${section.id}.example.jsx`, codeTexts.jsx, 'text/javascript')
    else if (kind === 'config') {
      downloadText(`sections/${section.id}.config.json`, codeTexts.config, 'application/json')
    }
  }

  const copyGlue = async (kind, label) => {
    const text = kind === 'glue' ? buildSectionGlue() : buildSectionsCss()
    const ok = await copyToClipboard(text)
    setCopiedLabel(ok ? label : '')
    window.setTimeout(() => setCopiedLabel(''), 1600)
  }

  const related = SECTIONS.filter((entry) => entry.category === section.category && entry.id !== section.id).slice(0, 3)
  const nextSections = related.length
    ? related
    : SECTIONS.filter((entry) => entry.id !== section.id)
        .sort((a, b) => {
          const ia = SECTIONS.findIndex((entry) => entry.id === a.id)
          const ib = SECTIONS.findIndex((entry) => entry.id === b.id)
          const self = SECTIONS.findIndex((entry) => entry.id === section.id)
          return (ia - self + SECTIONS.length) % SECTIONS.length - ((ib - self + SECTIONS.length) % SECTIONS.length)
        })
        .slice(0, 3)

  const firstBit = section.reactBits[0]

  return (
    <div className="page page--section">
      <div className="container sx-detail__crumbs">
        <a
          href="#/sections"
          className="sx-back"
          onClick={(event) => {
            event.preventDefault()
            navigate('/sections')
          }}
        >
          <ArrowLeft size={15} /> All website sections
        </a>
        <nav aria-label="Breadcrumb">
          <span>{section.categoryLabel}</span>
          <i aria-hidden="true">/</i>
          <span aria-current="page">{section.name}</span>
        </nav>
      </div>

      <header className="container sx-detail__head">
        <div>
          <span className="eyebrow">
            {section.categoryLabel} · {section.tier} tier
          </span>
          <h1>{section.name}</h1>
          <p>{section.description}</p>
        </div>
        <div className="sx-detail__headactions">
          <a
            href={`#/compose?section=${section.id}`}
            className="btn btn--accent"
            onClick={(event) => {
              event.preventDefault()
              navigate(`/compose?section=${section.id}`)
            }}
          >
            Add to composition <ArrowUpRight size={15} />
          </a>
          {firstBit ? (
            <a
              href={`#/studio/${firstBit.id}`}
              className="btn btn--ghost"
              onClick={(event) => {
                event.preventDefault()
                navigate(`/studio/${firstBit.id}`)
              }}
            >
              Tune {firstBit.name} in Studio
            </a>
          ) : null}
        </div>
      </header>

      <div className="container sx-workbench sx-detail__workspace">
        <aside className="sx-rail" aria-label="Section workbench">
          <span className="nx-panel-label">Workbench</span>
          <div className="sx-workbench__tabs" role="tablist" aria-label="Section customiser">
            {PANEL_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`sx-tab-${tab.id}`}
                aria-selected={panel === tab.id}
                aria-controls="sx-panel"
                className={panel === tab.id ? 'is-active' : ''}
                onClick={() => setPanel(tab.id)}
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
          <div className="sx-rail__meta">
            <span className="nx-panel-label">Section</span>
            <strong>{section.name}</strong>
            <dl>
              <div>
                <dt>Tier</dt>
                <dd>{section.tier}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{section.categoryLabel}</dd>
              </div>
              <div>
                <dt>React Bits</dt>
                <dd>{section.bits.length}</dd>
              </div>
            </dl>
          </div>
        </aside>

        <section className="sx-detail__preview" aria-label="Live preview">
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
                  title={`${entry.label} · ${entry.size}`}
                >
                  <Icon size={15} /> {entry.label}
                </button>
              )
            })}
          </div>
          <div className="sx-stage__tools">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPaused((value) => !value)} aria-pressed={paused}>
              {paused ? <Play size={14} /> : <Pause size={14} />} {paused ? 'Play' : 'Pause'}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRenderKey((value) => value + 1)}>
              <Replay size={14} /> Replay
            </button>
            <label className="sx-check sx-check--sm">
              <input type="checkbox" checked={reduced} onChange={(event) => setReduced(event.target.checked)} />
              <span>Reduced motion</span>
            </label>
            <button type="button" className="btn btn--ghost btn--sm" onClick={toggleFullscreen} aria-pressed={isFullscreen}>
              <ExpandIcon size={14} /> {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            </button>
          </div>
        </div>
        <div
          className={`sx-stage sx-stage--${viewport} ${paused ? 'is-paused' : ''}`}
          ref={previewRef}
          data-viewport={viewport}
          data-reduced={reduced ? 'true' : 'false'}
        >
          <div className="sx-device" style={{ width: viewport === 'desktop' ? '100%' : VIEWPORTS.find((v) => v.id === viewport)?.size }}>
            <SectionCanvas
              sectionId={section.id}
              section={section}
              content={content}
              design={design}
              reduced={reduced}
              paused={paused}
              renderKey={renderKey}
            />
          </div>
        </div>
        <p className="sx-stage__caption">
          Live render · viewport {VIEWPORTS.find((entry) => entry.id === viewport)?.size} ·{' '}
          {reduced ? 'reduced motion on' : 'full motion'} · React Bits used: {section.bits.join(', ')}
        </p>
        </section>

        <aside className="sx-workbench__panel" aria-label="Section properties">
        {panel === 'content' ? (
          <div className="sx-workbench__grid" id="sx-panel" role="tabpanel" aria-labelledby="sx-tab-content">
            <div>
              <div className="sx-workbench__sectionhead">
                <div>
                  <h2>Content</h2>
                  <p>Every edit renders instantly in the preview and is saved as a local draft in this browser.</p>
                </div>
                <span className="sx-saved" role="status">
                  Draft saved locally
                </span>
              </div>
              <ContentFields section={section} content={content} onChange={updateContent} idPrefix="sx-content" />
              <div className="sx-workbench__actions">
                <button type="button" className="btn btn--ghost btn--sm" onClick={resetDefaults}>
                  <TrashIcon size={14} /> Reset to defaults
                </button>
                <CopyButton className="btn btn--ghost btn--sm" text={JSON.stringify({ section: section.id, content, design }, null, 2)} label="Copy content JSON" />
              </div>
            </div>
            <aside className="sx-import">
              <h3>Import a config</h3>
              <p>Paste a config exported from this page or another NEXORA section. Content fields and design tokens are validated before anything changes.</p>
              <label className="sr-only" htmlFor="sx-import-text">
                Section config JSON
              </label>
              <textarea
                id="sx-import-text"
                rows={7}
                value={importText}
                onChange={(event) => setImportText(event.target.value)}
                placeholder={`{ "id": "${section.id}", "content": { … }, "design": { … } }`}
                spellCheck="false"
              />
              <div className="sx-import__actions">
                <button type="button" className="btn btn--accent btn--sm" onClick={applyImport} disabled={!importText.trim()}>
                  Apply config
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}>
                  <UploadIcon size={14} /> Choose file
                </button>
                <CopyButton className="btn btn--ghost btn--sm" text={JSON.stringify(buildSectionConfig(section, content, design), null, 2)} label="Copy current config" />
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
            </aside>
          </div>
        ) : null}

        {panel === 'design' ? (
          <div className="sx-workbench__grid" id="sx-panel" role="tabpanel" aria-labelledby="sx-tab-design">
            <div>
              <div className="sx-workbench__sectionhead">
                <div>
                  <h2>Design tokens</h2>
                  <p>Four shared tokens re-theme the whole section. The same tokens flow into Composition Studio and exported CSS.</p>
                </div>
                <button type="button" className="btn btn--ghost btn--sm" onClick={resetDefaults}>
                  <TrashIcon size={14} /> Reset
                </button>
              </div>
              <DesignFields design={design} onChange={updateDesign} idPrefix="sx-design" />
            </div>
            <aside className="sx-import sx-import--notes">
              <h3>How tokens apply</h3>
              <ul>
                <li>
                  <strong>Background</strong> paints the section canvas and is mixed with ink for cards and panels.
                </li>
                <li>
                  <strong>Ink</strong> drives body copy, borders and outlines.
                </li>
                <li>
                  <strong>Accent</strong> colours shaders, buttons, highlights and focus rings. Text on accent switches automatically for contrast.
                </li>
                <li>
                  <strong>Font + radius</strong> set display headings and card corners across every component.
                </li>
              </ul>
              <p>
                Light palettes work best with sections that use solid ink surfaces; shader heroes are tuned for dark backgrounds.
              </p>
            </aside>
          </div>
        ) : null}

        {panel === 'code' ? (
          <div className="sx-workbench__code" id="sx-panel" role="tabpanel" aria-labelledby="sx-tab-code">
            <div className="sx-code__head">
              <div>
                <h2>Code &amp; export</h2>
                <p>
                  Usage examples contain your customised content and tokens. React Bits source is never exported — install it with
                  the official commands, then copy our glue files.
                </p>
              </div>
              <div className="sx-code__actions">
                <CopyButton className="btn btn--ghost btn--sm" text={activeCode} label={`Copy ${activeCodeTab.label}`} />
                <button type="button" className="btn btn--accent btn--sm" onClick={downloadCode}>
                  <DownloadIcon size={14} /> Download .{activeCodeTab.ext}
                </button>
              </div>
            </div>
            <div className="sx-code__tabs" role="tablist" aria-label="Export format">
              {CODE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={codeTab === tab.id}
                  className={codeTab === tab.id ? 'is-active' : ''}
                  onClick={() => setCodeTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <pre className="sx-code" tabIndex={0} aria-label={`${activeCodeTab.label} export`} data-code-tab={codeTab}>
              <code>{activeCode}</code>
            </pre>
            <div className="sx-files">
              <h3>Eligible file downloads</h3>
              <p>Our own glue code and CSS are original NEXORA files and may be copied into your project. They import React Bits; they do not contain it.</p>
              <div className="sx-files__grid">
                <div className="sx-file">
                  <div>
                    <strong>SectionRenderer.jsx</strong>
                    <span>Glue · imports React Bits via official registry installs</span>
                  </div>
                  <div>
                    <button type="button" className="btn btn--dark btn--sm" onClick={() => downloadGlue('glue')}>
                      <DownloadIcon size={14} /> Download
                    </button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => copyGlue('glue', 'glue')}>
                      <Copy size={14} /> {copiedLabel === 'glue' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <div className="sx-file">
                  <div>
                    <strong>sections.css</strong>
                    <span>Glue styles · container-query responsive + reduced motion</span>
                  </div>
                  <div>
                    <button type="button" className="btn btn--dark btn--sm" onClick={() => downloadGlue('css')}>
                      <DownloadIcon size={14} /> Download
                    </button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => copyGlue('css', 'css')}>
                      <Copy size={14} /> {copiedLabel === 'css' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <div className="sx-file">
                  <div>
                    <strong>{section.id}.example.jsx</strong>
                    <span>Usage example with your custom content and design</span>
                  </div>
                  <div>
                    <button type="button" className="btn btn--dark btn--sm" onClick={() => downloadGlue('example')}>
                      <DownloadIcon size={14} /> Download
                    </button>
                  </div>
                </div>
                <div className="sx-file">
                  <div>
                    <strong>{section.id}.config.json</strong>
                    <span>Config · content, design tokens, install commands and notices</span>
                  </div>
                  <div>
                    <button type="button" className="btn btn--dark btn--sm" onClick={() => downloadGlue('config')}>
                      <DownloadIcon size={14} /> Download
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {panel === 'docs' ? (
          <div className="sx-workbench__docs" id="sx-panel" role="tabpanel" aria-labelledby="sx-tab-docs">
            <div className="sx-doc">
              <h2>About {section.name}</h2>
              <p>{section.description}</p>
              <h3>React Bits used</h3>
              <div className="sx-doc__bits">
                {section.reactBits.map((bit) => (
                  <a
                    key={bit.id}
                    href={`#/react-bits/${bit.id}`}
                    className="sx-doc__bit"
                    onClick={(event) => {
                      event.preventDefault()
                      navigate(`/react-bits/${bit.id}`)
                    }}
                  >
                    <strong>{bit.name}</strong>
                    <code>{bit.install}</code>
                    <span>Open component details →</span>
                  </a>
                ))}
              </div>
              <h3>Install &amp; dependencies</h3>
              <pre className="sx-code sx-code--small" tabIndex={0}>
                <code>{buildSectionInstall(section)}</code>
              </pre>
              <p className="sx-doc__muted">
                Runtime dependencies: {section.dependencies.length ? section.dependencies.join(', ') : 'none beyond React'}.
                Every component ships in the JS-CSS variant; TypeScript equivalents use the TS-CSS registry names listed in the TSX tab.
              </p>
              <h3>Responsive behaviour</h3>
              <p>
                The section is built inside an inline-size container (<code>.sx-frame</code>). It reflows at container widths 860px,
                680px and 460px — the same breakpoints apply in desktop, tablet and mobile previews here, in Composition Studio and in
                your own layout. Test the viewport buttons above to see each layout.
              </p>
              <h3>Performance</h3>
              <p>
                Performance tier: <strong>{section.tier}</strong>. {section.tier === 'Heavy'
                  ? 'This section mounts WebGL/canvas surfaces (Aurora, Silk or canvas galleries). Previews mount lazily and shader DPR is capped.'
                  : 'This section is composed from DOM, CSS and GPU-light React Bits. Motion is paused or disabled when reduced motion is requested.'}
              </p>
              <h3>Reduced motion &amp; accessibility</h3>
              <p>
                Turning on reduced motion (or the OS preference) pauses shader/canvas loops, stops marquee and logo loops, disables
                magnet attraction and RotatingText rotation, and halts CSS animations. All inputs have labels, filters expose{' '}
                <code>aria-pressed</code>, status messages are announced with <code>role="status"</code>, and the mosaic lightbox closes on
                Escape. Focus rings remain visible on every interactive element.
              </p>
              <h3>Licence</h3>
              <p>
                React Bits is licensed under {section.license} (Copyright 2026 David Haz). Use inside an application is permitted with
                notice; selling, sublicensing or redistributing the components is not. Our glue code is original to NEXORA.
              </p>
            </div>
          </div>
        ) : null}
        </aside>
      </div>

      <section className="container sx-related">
        <div className="sx-related__head">
          <h2>{related.length ? `More ${section.categoryLabel.toLowerCase()}` : 'Explore next'}</h2>
          <CopyButton className="btn btn--ghost btn--sm" text={JSON.stringify(buildSectionConfig(section, content, design), null, 2)} label="Copy config" />
        </div>
        <div className="sx-related__grid">
          {nextSections.map((entry) => (
            <a
              key={entry.id}
              href={`#/sections/${entry.id}`}
              className="sx-related__card"
              onClick={(event) => {
                event.preventDefault()
                navigate(`/sections/${entry.id}`)
              }}
            >
              <span>
                {entry.categoryLabel} · {entry.tier}
              </span>
              <strong>{entry.name}</strong>
              <p>{entry.description}</p>
              <i>
                Open section <ArrowUpRight size={14} />
              </i>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
