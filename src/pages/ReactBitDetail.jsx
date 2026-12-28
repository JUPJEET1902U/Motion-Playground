import { useEffect, useMemo, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import { CATEGORIES, ENGINES, REACT_BITS, UPSTREAM, getDefaults, getReactBit } from '../reactbits/catalog.js'
import RenderReactBit from '../components/reactbits/RenderReactBit.jsx'
import { ArrowLeft, ArrowUpRight, Copy, Check, Replay } from '../components/Icons.jsx'
import { HeartIcon } from '../components/Ui.jsx'
import { useStoredState, writeStore, readStore } from '../hooks/useStoredState.js'
import { attributionNotice, copyToClipboard, installCommands } from '../lib/codeExport.js'

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((entry) => [entry.id, entry.label]))
const ENGINE_LABEL = Object.fromEntries(ENGINES.map((entry) => [entry.id, entry.label]))

const PERFORMANCE_NOTES = {
  Light: 'Cheap enough to repeat: CSS transforms, gradients or tiny SVG/canvas work. Safe for several instances per page and low-powered phones.',
  Medium: 'Uses GSAP timelines, Motion springs, observers or per-pointer canvas drawing. Use one or two instances per viewport and avoid stacking many in a single section.',
  Heavy: 'Runs a WebGL fragment shader every frame. Keep one instance visible at a time on the UHD 630 target, pause or unmount it offscreen, and avoid mounting several heavy canvases together.'
}

const A11Y_NOTES = {
  'bubble-menu': 'Menu items are real links/buttons with ARIA labels; the open/close timeline is user-triggered and short. It does not check prefers-reduced-motion itself, so keep motion values modest.',
  'staggered-menu': 'Uses semantic header/nav markup with ARIA labels; the prelayer transition is user-triggered. It does not check prefers-reduced-motion itself.',
  default: 'Upstream checks prefers-reduced-motion and provides static/reduced states where motion is decorative. Canvas-only visuals are hidden from assistive tech — always keep a real heading or label in your markup.'
}

function CopyInline({ text }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="detail-copy"
      aria-label={copied ? 'Copied' : `Copy ${text}`}
      onClick={async () => {
        const ok = await copyToClipboard(text)
        setCopied(ok)
        window.setTimeout(() => setCopied(false), 1600)
      }}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  )
}

export default function ReactBitDetail({ id }) {
  const { navigate } = useSite()
  const item = getReactBit(id)
  const [favorites, setFavorites] = useStoredState('favorites', [])
  const [renderKey, setRenderKey] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!item) return
    const recent = readStore('recent', [])
    const next = [item.id, ...recent.filter((entry) => entry !== item.id)].slice(0, 8)
    writeStore('recent', next)
  }, [item])

  const values = useMemo(() => (item ? getDefaults(item) : {}), [item])

  if (!item) {
    return (
      <div className="page page--library">
        <section className="container lib-empty" role="status">
          <span className="lib-empty__mark" aria-hidden="true">
            ?
          </span>
          <h2>Component not found</h2>
          <p>
            No React Bits component matches “{String(id)}”. It may not be installed in this build — the library contains{' '}
            {REACT_BITS.length} components.
          </p>
          <a
            href="#/react-bits"
            className="btn btn--lime btn--sm"
            onClick={(event) => {
              event.preventDefault()
              navigate('/react-bits')
            }}
          >
            Back to the library
          </a>
        </section>
      </div>
    )
  }

  const fav = favorites.includes(item.id)
  const toggleFavorite = () =>
    setFavorites((previous) => (previous.includes(item.id) ? previous.filter((entry) => entry !== item.id) : [item.id, ...previous]))
  const commands = installCommands(item)
  const related = REACT_BITS.filter((entry) => entry.id !== item.id && entry.category === item.category).slice(0, 3)
  const upstreamUrl = `${UPSTREAM.repository}/tree/${UPSTREAM.commit}/${item.upstreamPath}`
  const a11yNote = A11Y_NOTES[item.id] || A11Y_NOTES.default

  return (
    <div className="page page--library rb-detail">
      <div className="container">
        <nav className="detail-crumbs" aria-label="Breadcrumb">
          <a
            href="#/react-bits"
            onClick={(event) => {
              event.preventDefault()
              navigate('/react-bits')
            }}
          >
            <ArrowLeft size={14} /> React Bits Library
          </a>
          <span aria-hidden="true">/</span>
          <span>{CATEGORY_LABEL[item.category]}</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{item.name}</span>
        </nav>

        <header className="detail-head">
          <div className="detail-head__copy">
            <span className="eyebrow">
              {CATEGORY_LABEL[item.category]} · {ENGINE_LABEL[item.engine]} · {item.tier} tier
            </span>
            <h1 className="detail-head__title">{item.name}</h1>
            <p className="detail-head__lead">{item.description}</p>
            <div className="detail-tags">
              {item.tags.map((tag) => (
                <span key={tag} className="detail-tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
          <div className="detail-head__actions">
            <button type="button" className={`btn btn--ghost btn--sm ${fav ? 'is-fav' : ''}`} aria-pressed={fav} onClick={toggleFavorite}>
              <HeartIcon size={15} filled={fav} /> {fav ? 'Favourited' : 'Favourite'}
            </button>
            <a
              href={`#/studio/${item.id}`}
              className="btn btn--lime btn--sm"
              onClick={(event) => {
                event.preventDefault()
                navigate(`/studio/${item.id}`)
              }}
            >
              Open in Animation Studio <ArrowUpRight size={14} />
            </a>
          </div>
        </header>

        <section className="detail-preview" aria-label="Live preview">
          <div className="detail-preview__bar">
            <span className="detail-preview__label">
              <i className="live-dot" aria-hidden="true" /> Live upstream component · real DOM, not a screenshot
            </span>
            <span className="detail-preview__controls">
              <button type="button" className="studio__tool" onClick={() => setPlaying((value) => !value)} aria-pressed={!playing}>
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                className="studio__tool"
                onClick={() => {
                  setRenderKey((key) => key + 1)
                  setPlaying(true)
                }}
              >
                <Replay size={14} /> Replay
              </button>
            </span>
          </div>
          <div className="detail-preview__stage">
            <RenderReactBit id={item.id} values={values} paused={!playing} mode="page" renderKey={renderKey} />
          </div>
        </section>

        <div className="detail-grid">
          <div className="detail-main">
            <section className="detail-block">
              <h2>Properties &amp; controls</h2>
              <p className="detail-block__lead">
                These are the properties exposed in the Animation Studio. Defaults match the upstream component; all of them
                are live in <code>#/studio/{item.id}</code>.
              </p>
              <div className="detail-table-wrap">
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th scope="col">Property</th>
                      <th scope="col">Type</th>
                      <th scope="col">Default</th>
                      <th scope="col">Allowed range / options</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.controls.map((control) => (
                      <tr key={control.key}>
                        <th scope="row">
                          <code>{control.key}</code>
                          {control.unit ? <span className="detail-table__unit"> ({control.unit})</span> : null}
                        </th>
                        <td>{control.type}</td>
                        <td>
                          <code>{String(control.value)}</code>
                        </td>
                        <td>
                          {control.type === 'range'
                            ? `${control.min} – ${control.max}, step ${control.step}`
                            : control.type === 'select'
                              ? control.options.join(' · ')
                              : control.type === 'toggle'
                                ? 'true / false'
                                : control.type === 'color'
                                  ? 'hex colour'
                                  : control.multiline
                                    ? 'free text (multi-line)'
                                    : 'free text'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="detail-block">
              <h2>Built-in presets</h2>
              <div className="detail-presets">
                {item.presets.map((preset) => (
                  <article key={preset.name} className="detail-preset">
                    <h3>{preset.name}</h3>
                    <dl>
                      {Object.entries(preset.values).map(([key, value]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </section>

            <section className="detail-block">
              <h2>Install</h2>
              <p className="detail-block__lead">
                The component in this repository was installed with the official shadcn registry command and left unmodified.
              </p>
              <div className="detail-command">
                <code>{commands.jsCss}</code>
                <CopyInline text={commands.jsCss} />
              </div>
              <div className="detail-command">
                <code>{commands.tsCss}</code>
                <CopyInline text={commands.tsCss} />
              </div>
              <dl className="detail-kv">
                <div>
                  <dt>Registry item</dt>
                  <dd>
                    <a href={item.registryFile} target="_blank" rel="noreferrer noopener">
                      {item.registryFile}
                    </a>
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
                        , <code>{item.localPath.replace('.jsx', '.css')}</code>
                      </>
                    ) : (
                      ' (single file, no companion CSS)'
                    )}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <aside className="detail-side">
            <section className="detail-side__card">
              <h2>Provenance</h2>
              <dl className="detail-kv detail-kv--stack">
                <div>
                  <dt>Source</dt>
                  <dd>
                    <a href={upstreamUrl} target="_blank" rel="noreferrer noopener">
                      {item.upstreamPath} <ArrowUpRight size={12} />
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Upstream commit</dt>
                  <dd>
                    <code>{UPSTREAM.commit}</code>
                  </dd>
                </div>
                <div>
                  <dt>Registry variant</dt>
                  <dd>{UPSTREAM.variant}</dd>
                </div>
                <div>
                  <dt>Licence</dt>
                  <dd>
                    {UPSTREAM.license}
                    <br />
                    {UPSTREAM.copyright}
                  </dd>
                </div>
                <div>
                  <dt>Performance tier</dt>
                  <dd>
                    <strong>{item.tier}</strong> — {PERFORMANCE_NOTES[item.tier]}
                  </dd>
                </div>
                <div>
                  <dt>Accessibility</dt>
                  <dd>{a11yNote}</dd>
                </div>
                <div>
                  <dt>Preview route</dt>
                  <dd>
                    <code>#/react-bits/{item.id}</code> · studio <code>#/studio/{item.id}</code>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="detail-side__card detail-side__card--notice">
              <h2>Licence notice</h2>
              <p>{attributionNotice(item)}</p>
            </section>
          </aside>
        </div>

        {related.length > 0 ? (
          <section className="detail-related">
            <h2>More in {CATEGORY_LABEL[item.category]}</h2>
            <div className="detail-related__grid">
              {related.map((entry) => (
                <a
                  key={entry.id}
                  href={`#/react-bits/${entry.id}`}
                  className="detail-related__card"
                  onClick={(event) => {
                    event.preventDefault()
                    navigate(`/react-bits/${entry.id}`)
                  }}
                >
                  <span>
                    {ENGINE_LABEL[entry.engine]} · {entry.tier}
                  </span>
                  <strong>{entry.name}</strong>
                  <p>{entry.description}</p>
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
