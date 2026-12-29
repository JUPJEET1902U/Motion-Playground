import { useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import {
  CATEGORIES,
  ENGINES,
  REACT_BITS,
  UPSTREAM,
  getDefaults,
  getPresetValues,
  getReactBit
} from '../reactbits/catalog.js'
import RenderReactBit from '../components/reactbits/RenderReactBit.jsx'
import { ArrowLeft, ArrowUpRight, Check, Copy, Pause, Play, Replay } from '../components/Icons.jsx'
import {
  DownloadIcon,
  ExpandIcon,
  MonitorIcon,
  PhoneIcon,
  TabletIcon,
  TrashIcon,
  UploadIcon
} from '../components/Ui.jsx'
import { useStoredState } from '../hooks/useStoredState.js'
import {
  attributionNotice,
  buildConfig,
  buildUsageCode,
  copyToClipboard,
  downloadText,
  installCommands,
  parseImportedConfig
} from '../lib/codeExport.js'

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', size: '100%', icon: MonitorIcon },
  { id: 'tablet', label: 'Tablet', size: '768px', icon: TabletIcon },
  { id: 'mobile', label: 'Mobile', size: '390px', icon: PhoneIcon }
]

const BACKGROUNDS = [
  { label: 'Ink', value: '#07080a' },
  { label: 'Panel', value: '#0e1117' },
  { label: 'Ivory', value: '#f4f1ea' },
  { label: 'Violet', value: '#181330' },
  { label: 'Ember', value: '#2a130d' },
  { label: 'Deep sea', value: '#07161c' }
]

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((entry) => [entry.id, entry.label]))
const ENGINE_LABEL = Object.fromEntries(ENGINES.map((entry) => [entry.id, entry.label]))

function CopyButton({ text, label = 'Copy', className = 'btn btn--ghost btn--sm', onCopied }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const handle = async () => {
    const ok = await copyToClipboard(text)
    setCopied(ok)
    onCopied?.(ok)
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

function StudioPicker() {
  const { navigate } = useSite()
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const list = REACT_BITS.filter((item) => {
    if (!needle) return true
    return [item.name, item.description, CATEGORY_LABEL[item.category], ENGINE_LABEL[item.engine]].join(' ').toLowerCase().includes(needle)
  })
  return (
    <div className="page page--studio studio-home">
      <header className="lib-hero container">
        <div className="lib-hero__copy">
          <span className="eyebrow">Animation Studio</span>
          <h1 className="lib-hero__title">
            Tune every property. <em>See it live.</em>
          </h1>
          <p className="lib-hero__lead">
            Pick a React Bits component to open its studio: live controls for content, motion and colour, desktop, tablet and
            mobile viewports, built-in and saved presets, play / pause / replay, fullscreen and exportable usage code.
          </p>
        </div>
      </header>
      <section className="container studio-picker">
        <label className="lib-search">
          <span className="sr-only">Search components</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a component to open in the studio…"
          />
        </label>
        {list.length === 0 ? (
          <p className="studio-picker__empty" role="status">
            No component matches “{query}”. Try another name.
          </p>
        ) : (
          <div className="studio-picker__grid">
            {list.map((item) => (
              <a
                key={item.id}
                href={`#/studio/${item.id}`}
                className="studio-picker__card"
                onClick={(event) => {
                  event.preventDefault()
                  navigate(`/studio/${item.id}`)
                }}
              >
                <span className="studio-picker__meta">
                  {CATEGORY_LABEL[item.category]} · {item.tier}
                </span>
                <strong>{item.name}</strong>
                <span className="studio-picker__desc">{item.description}</span>
                <span className="studio-picker__go">
                  Open studio <ArrowUpRight size={14} />
                </span>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function StudioWorkbench({ item }) {
  const { navigate } = useSite()
  const [values, setValues] = useState(() => getDefaults(item))
  const [presetName, setPresetName] = useState('')
  const [message, setMessage] = useState('')
  const [playing, setPlaying] = useState(true)
  const [renderKey, setRenderKey] = useState(0)
  const [viewport, setViewport] = useState('desktop')
  const [bg, setBg] = useState(BACKGROUNDS[0].value)
  const [grid, setGrid] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [codeTab, setCodeTab] = useState('jsx')
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const [exported, setExported] = useState(false)
  const [savedPresets, setSavedPresets] = useStoredState(`studio.presets.${item.id}`, [])
  const previewRef = useRef(null)
  const messageTimer = useRef(0)

  const defaults = useMemo(() => getDefaults(item), [item])
  const dirty = useMemo(() => item.controls.some((control) => values[control.key] !== defaults[control.key]), [item, values, defaults])

  useEffect(() => () => window.clearTimeout(messageTimer.current), [])

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement && previewRef.current === document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const flash = (text) => {
    setMessage(text)
    window.clearTimeout(messageTimer.current)
    messageTimer.current = window.setTimeout(() => setMessage(''), 2600)
  }

  const setValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }))
    setExported(false)
    if (!playing) setPlaying(true)
  }

  const reset = () => {
    setValues(getDefaults(item))
    setExported(false)
    setRenderKey((key) => key + 1)
    flash('Reset to the default properties.')
  }

  const applyPreset = (preset) => {
    setValues(getPresetValues(item, preset))
    setExported(false)
    setRenderKey((key) => key + 1)
    if (!playing) setPlaying(true)
    flash(`Applied “${preset.name}”.`)
  }

  const savePreset = () => {
    const name = presetName.trim() || `My preset ${savedPresets.length + 1}`
    const next = [...savedPresets.filter((entry) => entry.name !== name), { name, values: { ...values } }]
    setSavedPresets(next)
    setPresetName('')
    flash(`Saved “${name}” on this device.`)
  }

  const removePreset = (name) => {
    setSavedPresets(savedPresets.filter((entry) => entry.name !== name))
    flash(`Deleted “${name}”.`)
  }

  const replay = () => {
    setRenderKey((key) => key + 1)
    if (!playing) setPlaying(true)
  }

  const toggleFullscreen = async () => {
    const node = previewRef.current
    if (!node) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (typeof node.requestFullscreen === 'function') await node.requestFullscreen()
      else flash('Fullscreen is not available in this browser.')
    } catch {
      flash('Fullscreen was blocked by the browser.')
    }
  }

  const exportConfig = () => buildConfig(item, values)
  const jsxCode = useMemo(() => buildUsageCode(item, values, { typescript: false }), [item, values])
  const tsxCode = useMemo(() => buildUsageCode(item, values, { typescript: true }), [item, values])
  const configText = useMemo(() => JSON.stringify(exportConfig(), null, 2), [item, values]) // eslint-disable-line react-hooks/exhaustive-deps
  const commands = installCommands(item)

  const tabs = [
    { id: 'jsx', label: 'Usage · JSX', text: jsxCode, filename: `${item.name}Example.jsx`, mime: 'text/javascript' },
    { id: 'tsx', label: 'Usage · TSX', text: tsxCode, filename: `${item.name}Example.tsx`, mime: 'text/typescript' },
    { id: 'config', label: 'Config · JSON', text: configText, filename: `${item.id}.config.json`, mime: 'application/json' },
    { id: 'install', label: 'Install', text: [commands.jsCss, commands.tsCss, `# Dependencies\n${commands.dependency}`].join('\n'), filename: `${item.id}-install.txt`, mime: 'text/plain' }
  ]
  const activeTab = tabs.find((tab) => tab.id === codeTab) || tabs[0]

  const applyImport = () => {
    try {
      const { values: next, applied, ignored } = parseImportedConfig(importText, item)
      setValues(next)
      setExported(false)
      setRenderKey((key) => key + 1)
      setImportError('')
      setImportOpen(false)
      setImportText('')
      flash(`Imported ${applied} propert${applied === 1 ? 'y' : 'ies'}${ignored ? ` · ${ignored} ignored` : ''}.`)
    } catch (error) {
      setImportError(error.message)
    }
  }

  const onImportFile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      setImportText(text)
      setImportError('')
    } catch {
      setImportError('Could not read that file.')
    }
    event.target.value = ''
  }

  const onDrop = (event) => {
    event.preventDefault()
    const file = event.dataTransfer?.files?.[0]
    if (!file) return
    file
      .text()
      .then((text) => {
        setImportText(text)
        setImportError('')
      })
      .catch(() => setImportError('Could not read that dropped file.'))
  }

  const viewportMeta = VIEWPORTS.find((entry) => entry.id === viewport) || VIEWPORTS[0]

  return (
    <div className="page page--studio studio">
      <header className="studio__head container">
        <div className="studio__crumbs">
          <a
            href="#/react-bits"
            className="studio__back"
            onClick={(event) => {
              event.preventDefault()
              navigate('/react-bits')
            }}
          >
            <ArrowLeft size={15} /> React Bits
          </a>
          <span aria-hidden="true">/</span>
          <span>Animation Studio</span>
        </div>
        <div className="studio__title-row">
          <div>
            <span className="eyebrow">
              {CATEGORY_LABEL[item.category]} · {ENGINE_LABEL[item.engine]} · {item.tier} tier
            </span>
            <h1 className="studio__title">{item.name}</h1>
            <p className="studio__desc">{item.description}</p>
          </div>
          <div className="studio__head-actions">
            <a
              href={`#/react-bits/${item.id}`}
              className="btn btn--ghost btn--sm"
              onClick={(event) => {
                event.preventDefault()
                navigate(`/react-bits/${item.id}`)
              }}
            >
              Details &amp; docs <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </header>

      <div className="studio__layout container">
        <aside className="studio__sidebar" aria-label="Components">
          <div className="studio__sidebar-head">
            <span className="nx-panel-label">Components</span>
            <strong>{REACT_BITS.length}</strong>
          </div>
          <nav className="studio__side-list" aria-label="React Bits components">
            {REACT_BITS.map((entry) => (
              <a
                key={entry.id}
                href={`#/studio/${entry.id}`}
                className={`studio__side-item ${entry.id === item.id ? 'is-active' : ''}`}
                aria-current={entry.id === item.id ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault()
                  if (entry.id !== item.id) navigate(`/studio/${entry.id}`)
                }}
              >
                <span>{entry.name}</span>
                <i>{CATEGORY_LABEL[entry.category]}</i>
              </a>
            ))}
          </nav>
          <div className="studio__sidebar-foot">
            <span className="studio__side-note">Studio · {ENGINE_LABEL[item.engine]}</span>
            <span className="studio__side-note">Local · nothing uploaded</span>
          </div>
        </aside>

        <section className="studio__preview" ref={previewRef} aria-label={`${item.name} preview`}>
          <div className="studio__toolbar">
            <div className="studio__group" role="group" aria-label="Preview viewport">
              {VIEWPORTS.map((entry) => {
                const Icon = entry.icon
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`studio__tool ${viewport === entry.id ? 'is-active' : ''}`}
                    aria-pressed={viewport === entry.id}
                    onClick={() => setViewport(entry.id)}
                    title={`${entry.label} preview`}
                  >
                    <Icon size={15} />
                    <span>{entry.label}</span>
                  </button>
                )
              })}
            </div>
            <div className="studio__group" role="group" aria-label="Playback">
              <button
                type="button"
                className="studio__tool"
                onClick={() => setPlaying((value) => !value)}
                aria-pressed={!playing}
                title={playing ? 'Pause animations' : 'Play animations'}
                data-studio-action="toggle-play"
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              <button type="button" className="studio__tool" onClick={replay} title="Replay from the start" data-studio-action="replay">
                <Replay size={15} />
                <span>Replay</span>
              </button>
              <button
                type="button"
                className={`studio__tool ${fullscreen ? 'is-active' : ''}`}
                onClick={toggleFullscreen}
                aria-pressed={fullscreen}
                title="Toggle fullscreen"
                data-studio-action="fullscreen"
              >
                <ExpandIcon size={15} />
                <span>Fullscreen</span>
              </button>
            </div>
            <div className="studio__status" role="status" aria-live="polite">
              <span className={`nx-status ${playing ? 'is-live' : 'is-paused'}`}>
                <i aria-hidden="true" />
                {playing ? 'Live' : 'Paused'}
              </span>
              <span className={`nx-status nx-status--export ${exported ? 'is-on' : 'is-idle'}`} data-exported={exported ? 'true' : 'false'}>
                <i aria-hidden="true" />
                {exported ? 'Exported' : 'Not exported'}
              </span>
            </div>
          </div>

          <div className={`studio__canvas studio__canvas--${viewport} ${fullscreen ? 'is-fullscreen' : ''}`}>
            <div
              className="studio__viewport"
              style={{ width: viewportMeta.size }}
              data-viewport={viewport}
            >
              <div
                className={`studio__stage ${grid ? 'has-grid' : ''}`}
                style={{ '--stage-bg': bg }}
                data-bg={bg}
              >
                <RenderReactBit
                  id={item.id}
                  values={values}
                  paused={!playing}
                  mode="studio"
                  renderKey={renderKey}
                  className="studio__live"
                />
              </div>
            </div>
            <span className="studio__dims" aria-hidden="true">
              {viewport === 'desktop' ? 'Fluid width' : viewportMeta.size.replace('px', '') + ' px'} · real component
            </span>
          </div>

          <div className="studio__stagebar">
            <div className="studio__swatches" role="group" aria-label="Stage background">
              <span className="studio__stages-label">Stage</span>
              {BACKGROUNDS.map((entry) => (
                <button
                  key={entry.value}
                  type="button"
                  className={`studio__swatch ${bg === entry.value ? 'is-active' : ''}`}
                  style={{ background: entry.value }}
                  aria-label={`${entry.label} background`}
                  aria-pressed={bg === entry.value}
                  title={entry.label}
                  onClick={() => setBg(entry.value)}
                />
              ))}
              <label className="studio__colorpick">
                <span className="sr-only">Custom background colour</span>
                <input type="color" value={bg} onChange={(event) => setBg(event.target.value)} aria-label="Custom background colour" />
              </label>
              <button type="button" className={`lib-toggle ${grid ? 'is-active' : ''}`} aria-pressed={grid} onClick={() => setGrid((value) => !value)}>
                Grid
              </button>
            </div>
            <span className="studio__hint">Pause works on CSS, canvas and pausable components · Replay restarts any component.</span>
          </div>
        </section>

        <aside className="studio__panel" aria-label="Component properties">
          <div className="studio__panel-head">
            <div>
              <h2>Properties</h2>
              <span className="studio__panel-sub">
                {item.controls.length} live controls{dirty ? ' · modified' : ' · defaults'}
              </span>
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={!dirty} data-studio-action="reset">
              <Replay size={14} /> Reset
            </button>
          </div>

          <div className="studio__controls">
            {item.controls.map((control) => {
              const id = `ctl-${item.id}-${control.key}`
              const value = values[control.key]
              if (control.type === 'range') {
                return (
                  <div className="ctl ctl--range-row" key={control.key}>
                    <div className="ctl__top">
                      <label htmlFor={id}>{control.label}</label>
                      <output htmlFor={id}>
                        {value}
                        {control.unit}
                      </output>
                    </div>
                    <input
                      id={id}
                      className="ctl--range"
                      type="range"
                      min={control.min}
                      max={control.max}
                      step={control.step}
                      value={value}
                      style={{ '--fill': `${((value - control.min) / (control.max - control.min)) * 100}%` }}
                      onChange={(event) => setValue(control.key, Number(event.target.value))}
                      data-control={control.key}
                    />
                  </div>
                )
              }
              if (control.type === 'select') {
                return (
                  <div className="ctl ctl--select-row" key={control.key}>
                    <label htmlFor={id}>{control.label}</label>
                    <select
                      id={id}
                      className="ctl--select"
                      value={value}
                      onChange={(event) => setValue(control.key, event.target.value)}
                      data-control={control.key}
                    >
                      {control.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                )
              }
              if (control.type === 'toggle') {
                return (
                  <div className="ctl ctl--toggle-row" key={control.key}>
                    <label htmlFor={id}>{control.label}</label>
                    <button
                      id={id}
                      type="button"
                      role="switch"
                      aria-checked={Boolean(value)}
                      className={`ctl--switch ${value ? 'is-on' : ''}`}
                      onClick={() => setValue(control.key, !value)}
                      data-control={control.key}
                    >
                      <span />
                    </button>
                  </div>
                )
              }
              if (control.type === 'color') {
                return (
                  <div className="ctl ctl--color-row" key={control.key}>
                    <label htmlFor={id}>{control.label}</label>
                    <span className="ctl__color">
                      <input
                        id={id}
                        type="color"
                        value={value}
                        onChange={(event) => setValue(control.key, event.target.value)}
                        data-control={control.key}
                      />
                      <code>{value}</code>
                    </span>
                  </div>
                )
              }
              return (
                <div className={`ctl ctl--text-row ${control.multiline ? 'is-multiline' : ''}`} key={control.key}>
                  <label htmlFor={id}>{control.label}</label>
                  {control.multiline ? (
                    <textarea
                      id={id}
                      className="ctl--text"
                      rows={3}
                      value={value}
                      onChange={(event) => setValue(control.key, event.target.value)}
                      data-control={control.key}
                    />
                  ) : (
                    <input
                      id={id}
                      className="ctl--text"
                      type="text"
                      value={value}
                      onChange={(event) => setValue(control.key, event.target.value)}
                      data-control={control.key}
                    />
                  )}
                </div>
              )
            })}
          </div>

          <div className="studio__section">
            <h3>Presets</h3>
            <div className="studio__presets">
              {item.presets.map((preset) => (
                <button key={preset.name} type="button" className="studio__preset" onClick={() => applyPreset(preset)}>
                  {preset.name}
                </button>
              ))}
            </div>
            <div className="studio__save">
              <label htmlFor="studio-preset-name" className="sr-only">
                Preset name
              </label>
              <input
                id="studio-preset-name"
                type="text"
                value={presetName}
                onChange={(event) => setPresetName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') savePreset()
                }}
                placeholder="Name a preset to keep on this device"
                maxLength={40}
              />
              <button type="button" className="btn btn--lime btn--sm" onClick={savePreset} data-studio-action="save-preset">
                Save preset
              </button>
            </div>
            {savedPresets.length === 0 ? (
              <p className="studio__empty-note">No saved presets yet. Tune the controls, name the look and save it locally.</p>
            ) : (
              <ul className="studio__saved" aria-label="Saved presets">
                {savedPresets.map((preset) => (
                  <li key={preset.name}>
                    <button type="button" className="studio__saved-load" onClick={() => applyPreset(preset)}>
                      {preset.name}
                    </button>
                    <button
                      type="button"
                      className="studio__saved-del"
                      aria-label={`Delete saved preset ${preset.name}`}
                      onClick={() => removePreset(preset.name)}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="studio__section">
            <h3>Export &amp; share</h3>
            <div className="studio__tabs" role="tablist" aria-label="Export format">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`studio-tab-${tab.id}`}
                  aria-selected={codeTab === tab.id}
                  aria-controls="studio-code"
                  className={codeTab === tab.id ? 'is-active' : ''}
                  onClick={() => setCodeTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <pre id="studio-code" className="studio__code" tabIndex={0} role="tabpanel" aria-labelledby={`studio-tab-${activeTab.id}`} data-export-tab={activeTab.id}>
              <code>{activeTab.text}</code>
            </pre>
            <div className="studio__actions">
              <CopyButton text={activeTab.text} label={`Copy ${activeTab.id === 'config' ? 'config' : activeTab.label.split(' · ')[0]}`} onCopied={(ok) => flash(ok ? 'Copied to clipboard.' : 'Copy failed — select the text manually.')} />
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  downloadText(activeTab.filename, activeTab.text, activeTab.mime)
                  setExported(true)
                  flash(`Downloaded ${activeTab.filename}.`)
                }}
              >
                <DownloadIcon size={14} /> Download
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setCodeTab('config')
                  downloadText(`${item.id}.config.json`, configText, 'application/json')
                  setExported(true)
                  flash(`Exported ${item.id}.config.json.`)
                }}
                data-studio-action="export-config"
              >
                Export config
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setImportOpen((value) => !value)
                  setImportError('')
                }}
                aria-expanded={importOpen}
                data-studio-action="toggle-import"
              >
                <UploadIcon size={14} /> Import
              </button>
            </div>

            {importOpen ? (
              <div
                className="studio__import"
                onDragOver={(event) => event.preventDefault()}
                onDrop={onDrop}
              >
                <label htmlFor="studio-import-text">Paste a config JSON or drop a .json file here</label>
                <textarea
                  id="studio-import-text"
                  rows={4}
                  value={importText}
                  onChange={(event) => {
                    setImportText(event.target.value)
                    setImportError('')
                  }}
                  placeholder={'{\n  "id": "' + item.id + '",\n  "values": { ... }\n}'}
                  spellCheck="false"
                />
                <div className="studio__import-row">
                  <input type="file" accept="application/json,.json" onChange={onImportFile} aria-label="Choose a config JSON file" />
                  <button type="button" className="btn btn--lime btn--sm" onClick={applyImport} disabled={!importText.trim()} data-studio-action="apply-import">
                    Apply config
                  </button>
                </div>
                {importError ? (
                  <p className="studio__import-error" role="alert">
                    {importError}
                  </p>
                ) : null}
              </div>
            ) : null}
            {message ? (
              <p className="studio__message" role="status" aria-live="polite">
                {message}
              </p>
            ) : null}
          </div>

          <div className="studio__section">
            <h3>Install &amp; dependencies</h3>
            <dl className="studio__meta">
              <div>
                <dt>Official install (JS-CSS)</dt>
                <dd>
                  <code>{commands.jsCss}</code>
                  <CopyButton text={commands.jsCss} label="Copy" />
                </dd>
              </div>
              <div>
                <dt>Dependencies</dt>
                <dd>{commands.dependency}</dd>
              </div>
              <div>
                <dt>Local files</dt>
                <dd>
                  <code>{item.localPath}</code>
                  {item.hasCss ? (
                    <>
                      {' '}
                      + <code>{item.localPath.replace('.jsx', '.css')}</code>
                    </>
                  ) : (
                    ' (single file, no companion CSS)'
                  )}
                </dd>
              </div>
              <div>
                <dt>Upstream</dt>
                <dd>
                  <code>{item.upstreamPath}</code> @ {UPSTREAM.commit.slice(0, 12)}
                </dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>{UPSTREAM.license} · {UPSTREAM.copyright}</dd>
              </div>
            </dl>
            <p className="studio__notice">{attributionNotice(item)}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default function Studio({ id }) {
  const item = id ? getReactBit(id) : null
  if (!item) {
    return <StudioPicker />
  }
  return <StudioWorkbench key={item.id} item={item} />
}
