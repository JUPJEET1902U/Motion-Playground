import Gallery from "../sections/Gallery.jsx"
import Studio from "../components/Studio.jsx"
import { Suspense, useEffect, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import { EXPERIMENTS, getExperiment } from '../experiments/registry.js'
import CodeBlock from '../components/CodeBlock.jsx'
import LottieMark from '../components/LottieMark.jsx'
import Magnetic from '../components/Magnetic.jsx'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Replay, Spark } from '../components/Icons.jsx'

const SPEEDS = [0.5, 1, 1.5]

const STAGE_HINTS = {
  'magnetic-buttons': 'Move your cursor near the pill — it leans toward you. Click for a pulse.',
  'orbital-object': 'Drag to rotate the sculpture. Double-click to reset the view.',
  'cinematic-scroll': 'Scroll inside the stage to move through four acts. The page around it stays still.',
  'cursor-field': 'Move, click and hover the chip. Autopilot takes over when the pointer leaves.',
  'kinetic-type': 'Use Replay inside the stage, or Play / Pause and speed in the transport above.',
  'card-deck': 'Click the front card or use the arrows. Transport speed scales every deal.',
  'particle-field': 'Drag the field to spin it. Changing formation morphs all 1,800 points.',
  'slow-scroll': 'Scroll inside the magazine frame — the page around it stays put.',
  'page-wipe': 'Use the Index / Studio / Journal tabs inside the preview to trigger the wipe.',
  'page-turn': 'Drag a page, use the arrows, or ← → when the book is focused.',
  'timeline-console': 'Scrub the rail to seek any keyframe. Transport Play / Pause also drives the console.',
}

function formatValue(control, value) {
  const number = Number(value)
  if (typeof value !== 'number') return String(value)
  if (control.unit === 'px') return `${Math.round(number)} px`
  if (control.unit === 'ms') return `${Math.round(number)} ms`
  if (control.unit === 's') return `${number.toFixed(2)} s`
  if (control.unit === '×') return `${number.toFixed(2)}×`
  if (control.unit === 'dots') return `${Math.round(number)} ${number === 1 ? 'dot' : 'dots'}`
  if (control.unit) return `${number} ${control.unit}`
  return Math.abs(number) >= 10 || Number.isInteger(number) ? String(number) : number.toFixed(2)
}

function Control({ control, value, onChange }) {
  if (control.type === 'color') return <label className="ctl ctl__head">{control.label}<input type="color" value={value} onChange={event=>onChange(event.target.value)}/></label>
  if (control.type === 'range') {
    const min = control.min
    const max = control.max
    const step = control.step ?? 1
    const percent = Math.min(100, Math.max(0, ((Number(value) - min) / (max - min)) * 100))
    return (
      <label className="ctl ctl--range">
        <span className="ctl__head">
          <span className="ctl__label">{control.label}</span>
          <output className="ctl__value">{formatValue(control, value)}</output>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          style={{ '--fill': `${percent}%` }}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span className="ctl__bounds" aria-hidden="true">
          <span>{formatValue(control, min)}</span>
          <span>{formatValue(control, max)}</span>
        </span>
      </label>
    )
  }

  if (control.type === 'select') {
    return (
      <div className="ctl ctl--select">
        <span className="ctl__label">{control.label}</span>
        <div className="ctl__seg" role="group" aria-label={control.label}>
          {control.options.map((option) => (
            <button
              key={option}
              type="button"
              className={option === value ? 'is-on' : ''}
              aria-pressed={option === value}
              onClick={() => onChange(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(value)}
      className={`ctl ctl--toggle ${value ? 'is-on' : ''}`}
      onClick={() => onChange(!value)}
    >
      <span className="ctl__label">{control.label}</span>
      <span className="ctl__switch" aria-hidden="true">
        <i />
      </span>
      <span className="ctl__state" aria-hidden="true">
        {value ? 'On' : 'Off'}
      </span>
    </button>
  )
}

function Workbench({ experiment, index, navigate }) {
  const [values, setValues] = useState(experiment.defaults)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [resetKey, setResetKey] = useState(0)

  const Stage = experiment.component
  const prev = EXPERIMENTS[(index - 1 + EXPERIMENTS.length) % EXPERIMENTS.length]
  const next = EXPERIMENTS[(index + 1) % EXPERIMENTS.length]

  const setValue = (key, value) => setValues((previous) => ({ ...previous, [key]: value }))

  const reset = () => {
    setValues({ ...experiment.defaults })
    setPlaying(true)
    setSpeed(1)
    setResetKey((key) => key + 1)
  }

  return (
    <div className="workbench">
      <section className="panel preview-panel" aria-label={`${experiment.title} preview`}>
        <header className="preview-head">
          <div className="preview-head__top">
            <span className="preview-head__no">{experiment.number}</span>
            <div className="preview-head__tags">
              <span className="tag tag--lime">{experiment.category}</span>
              <span className="tag">{experiment.library}</span>
            </div>
            <span className="preview-head__file">{experiment.file}</span>
          </div>
          <h1 className="preview-head__title">{experiment.title}</h1>
          <p className="preview-head__tagline">{experiment.tagline}</p>
          <p className="preview-head__desc">{experiment.description}</p>
        </header>

        <div className="transport" role="group" aria-label="Playback controls">
          <button
            type="button"
            className={`transport__play ${playing ? '' : 'is-paused'}`}
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? 'Pause animation' : 'Play animation'}
            aria-pressed={!playing}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          <div className="transport__speeds" role="group" aria-label="Playback speed">
            {(experiment.id === "page-turn" || experiment.id === "page-wipe" ? [...SPEEDS, 2, 3] : [...SPEEDS, 2]).map((option) => (
              <button
                key={option}
                type="button"
                className={speed === option ? 'is-on' : ''}
                aria-pressed={speed === option}
                onClick={() => setSpeed(option)}
              >
                {option}×
              </button>
            ))}
          </div>

          <span className="transport__status" aria-live="off">
            <i className={playing ? 'is-live' : ''} aria-hidden="true" />
            {playing ? `Playing at ${speed}×` : 'Paused'}
            <em>· {experiment.library}</em>
          </span>

          <button type="button" className="transport__reset" onClick={reset}>
            <Replay size={15} />
            <span>Reset demo</span>
          </button>
        </div>

        <div className="stage-hint">
          <Spark size={13} />
          <span>{STAGE_HINTS[experiment.id]}</span>
        </div>

        <Studio experiment={experiment} values={values} speed={speed} playing={playing}>
        <div className={`stage-wrap stage-wrap--${experiment.id}`}>
          <Suspense
            fallback={
              <div className="stage-loading" role="status" aria-live="polite">
                <span className="stage-loading__ring" aria-hidden="true" />
                <span>Loading {experiment.title}</span>
              </div>
            }
          >
            <Stage
              key={resetKey}
              values={values}
              playing={playing}
              speed={speed}
              compact={false}
              onTogglePlay={() => setPlaying((value) => !value)}
            />
          </Suspense>
        </div>

        </Studio>
        <div className="controls">
          <div className="controls__head">
            <span className="controls__title">Live controls</span>
            <span className="controls__meta">{experiment.controls.length} dials · changes apply instantly</span>
          </div>
          <div className="controls__grid">
            {experiment.controls.map((control) => (
              <Control
                key={control.key}
                control={control}
                value={values[control.key]}
                onChange={(value) => setValue(control.key, value)}
              />
            ))}
          </div>
        </div>

        <footer className="preview-nav">
          <button type="button" className="pnav pnav--prev" onClick={() => navigate(`/lab/${prev.id}`)}>
            <ArrowLeft size={17} />
            <span>
              <i>Previous experiment</i>
              <strong>
                {prev.number} — {prev.title}
              </strong>
            </span>
          </button>
          <button type="button" className="pnav pnav--next" onClick={() => navigate(`/lab/${next.id}`)}>
            <span>
              <i>Next experiment</i>
              <strong>
                {next.number} — {next.title}
              </strong>
            </span>
            <ArrowRight size={17} />
          </button>
        </footer>
      </section>

      <aside className="panel code-wrap" aria-label="Reusable source code">
        <div className="code-wrap__head">
          <span className="code-wrap__eyebrow">Reusable source</span>
          <h2>
            Take it <em>with you.</em>
          </h2>
          <p>
            A stripped-back, standalone version of this experiment. Copy it into any React project that has{' '}
            <strong>{experiment.library}</strong> installed.
          </p>
        </div>

        <CodeBlock code={experiment.code} file={experiment.file} library={experiment.library} />

        <div className="notes">
          <span className="notes__label">How it works</span>
          <ul>
            {experiment.notes.map((note) => (
              <li key={note}>
                <i aria-hidden="true" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <Magnetic
          as="button"
          type="button"
          className="btn btn--ghost btn--sm code-wrap__next"
          strength={0.2}
          radius={90}
          onClick={() => navigate(`/lab/${next.id}`)}
        >
          Next: {next.title}
          <ArrowUpRight size={15} />
        </Magnetic>
      </aside>
    </div>
  )
}

export default function Lab({ slug }) {
  const { navigate, setLastSlug } = useSite()
  const experiment = getExperiment(slug)
  const index = EXPERIMENTS.findIndex((item) => item.id === experiment.id)

  useEffect(() => {
    setLastSlug(experiment.id)
  }, [experiment.id, setLastSlug])

  return (
    <div className="lab">
      <div className="lab__glow" aria-hidden="true" />
      <div className="container">
        <header className="lab__head">
          <div>
            <span className="lab__eyebrow">
              <LottieMark size={26} label="Looping orbited dot mark" />
              The Workbench
            </span>
            <h2 className="lab__title">
              Eleven experiments. <em>Every dial exposed.</em>
            </h2>
          </div>
          <p className="lab__lead">
            Pick an experiment, reshape its parameters, pause it or slow it down, then copy the standalone source.
            Everything runs live in this browser, right now.
          </p>
        </header>

        <Gallery navigate={navigate}/>
        <div className="lab__grid">
          <aside className="lab__index" aria-label="Experiment index">
            <div className="lab__index-head">
              <span>Index</span>
              <span>11 experiments</span>
            </div>
            <ol className="lab__list">
              {EXPERIMENTS.map((item) => {
                const active = item.id === experiment.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`idx ${active ? 'is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => navigate(`/lab/${item.id}`)}
                    >
                      <span className="idx__no">{item.number}</span>
                      <span className="idx__text">
                        <strong>{item.title}</strong>
                        <i>
                          {item.library} · {item.short}
                        </i>
                      </span>
                      <span className="idx__arrow" aria-hidden="true">
                        <ArrowUpRight size={15} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <div className="lab__index-foot">
              <span className="lab__index-dot" aria-hidden="true" />
              <p>
                <strong>All 11 run live.</strong> No recordings, no placeholders — every preview is the real component.
              </p>
            </div>
          </aside>

          <div className="lab__main">
            <Workbench key={experiment.id} experiment={experiment} index={index} navigate={navigate} />
          </div>
        </div>
      </div>
    </div>
  )
}
