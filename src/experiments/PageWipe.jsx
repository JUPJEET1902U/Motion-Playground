import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const PALETTES = {
  Citrus: {
    cols: ['#d7ff5f', '#0b0c10', '#ff6b4a', '#0b0c10', '#d7ff5f'],
    mark: '#d7ff5f',
    sheet: 'linear-gradient(155deg, #d7ff5f 0%, #c5ee45 55%, #ff6b4a 100%)',
    sheetInk: '#0b0c10',
  },
  Ember: {
    cols: ['#ff6b4a', '#0b0c10', '#ffb36b', '#0b0c10', '#ff6b4a'],
    mark: '#ff8c63',
    sheet: 'linear-gradient(155deg, #ff6b4a 0%, #ff9a5c 52%, #ffd36b 100%)',
    sheetInk: '#160b06',
  },
  Mono: {
    cols: ['#f1ece2', '#0b0c10', '#f1ece2', '#0b0c10', '#f1ece2'],
    mark: '#f1ece2',
    sheet: 'linear-gradient(155deg, #f1ece2 0%, #d9d2c2 60%, #8a78ff 100%)',
    sheetInk: '#0b0c10',
  },
}

const PAGES = [
  {
    id: 'index',
    tab: 'Index',
    no: '01',
    theme: 'paper',
    kicker: 'Atelier Nº 9 — Spring collection',
    title: (
      <>
        Objects for <em>quiet</em> rooms.
      </>
    ),
    copy: 'A small collection of lamps, vessels and low tables made slowly, in editions of twelve.',
    cta: 'View collection',
    footL: 'Lisbon · Copenhagen',
    footR: 'Est. 2019',
  },
  {
    id: 'studio',
    tab: 'Studio',
    no: '02',
    theme: 'citrus',
    kicker: 'Our practice',
    title: (
      <>
        We shape the <em>unseen.</em>
      </>
    ),
    copy: 'Light, shadow and the space between things. Six makers working from one long table.',
    cta: 'Meet the makers',
    footL: 'Independent studio',
    footR: '12 objects / year',
  },
  {
    id: 'journal',
    tab: 'Journal',
    no: '03',
    theme: 'noir',
    kicker: 'Journal — Issue 04',
    title: (
      <>
        Notes on <em>slow</em> design.
      </>
    ),
    copy: 'Conversations about patience, material honesty and why the best things take a little longer.',
    cta: 'Read the journal',
    footL: 'Four essays',
    footR: '12 min read',
  },
]

export default function PageWipe({ values = {}, speed = 1 }) {
  const style = values.style ?? 'Columns'
  const duration = values.duration ?? 1000
  const paletteName = values.palette ?? 'Citrus'
  const palette = PALETTES[paletteName] ?? PALETTES.Citrus
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const overlayRef = useRef(null)
  const timelineRef = useRef(null)
  const lockRef = useRef(false)

  useEffect(
    () => () => {
      timelineRef.current?.kill()
    },
    [],
  )

  const goTo = (index) => {
    if (lockRef.current || index === page || !PAGES[index]) return
    const overlay = overlayRef.current
    if (!overlay) return
    if (reduced) {
      setPage(index)
      return
    }

    lockRef.current = true
    setBusy(true)
    const total = Math.max(0.46, duration / 1000 / Math.max(0.5, speed))
    overlay.style.display = 'block'
    const timeline = gsap.timeline({
      onComplete: () => {
        overlay.style.display = 'none'
        lockRef.current = false
        setBusy(false)
        timelineRef.current = null
      },
    })
    timelineRef.current = timeline

    const swap = () => setPage(index)

    if (style === 'Sweep') {
      const sheet = overlay.querySelector('.pw-sheet')
      timeline
        .set(sheet, { clipPath: 'inset(100% 0% 0% 0%)' }, 0)
        .to(sheet, { clipPath: 'inset(0% 0% 0% 0%)', duration: total * 0.44, ease: 'power4.inOut' }, 0)
        .add(swap, total * 0.46)
        .to(sheet, { clipPath: 'inset(0% 0% 100% 0%)', duration: total * 0.46, ease: 'power4.inOut' }, total * 0.54)
    } else if (style === 'Iris') {
      const sheet = overlay.querySelector('.pw-sheet')
      timeline
        .set(sheet, { clipPath: 'circle(0% at 50% 52%)' }, 0)
        .to(sheet, { clipPath: 'circle(150% at 50% 52%)', duration: total * 0.48, ease: 'power3.inOut' }, 0)
        .add(swap, total * 0.49)
        .to(sheet, { clipPath: 'circle(0% at 50% 52%)', duration: total * 0.46, ease: 'power3.inOut' }, total * 0.54)
    } else {
      const columns = overlay.querySelectorAll('.pw-col')
      timeline
        .set(columns, { yPercent: 100 }, 0)
        .to(columns, { yPercent: 0, duration: total * 0.42, ease: 'power4.inOut', stagger: total * 0.052 }, 0)
        .add(swap, total * 0.46)
        .to(columns, { yPercent: -100, duration: total * 0.44, ease: 'power4.inOut', stagger: total * 0.052 }, total * 0.55)
    }
  }

  const current = PAGES[page]

  return (
    <div className="exp exp-pagewipe">
      <div className="pw-stagebg" aria-hidden="true" />
      <div className="pw-frame" aria-busy={busy}>
        <div className="pw-chrome">
          <span className="pw-chrome__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="pw-chrome__url">atelier.studio/{current.id}</span>
          <span className="pw-chrome__meta">LIVE PREVIEW</span>
        </div>

        <div className="pw-viewport">
          <div className={`pw-page pw-page--${current.theme}`} key={current.id}>
            <header className="pw-page__nav">
              <span className="pw-brand">
                Atelier<sup>®</sup>
              </span>
              <div className="pw-tabs" role="tablist" aria-label="Demo site pages">
                {PAGES.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={index === page}
                    aria-disabled={busy}
                    className={index === page ? 'is-active' : ''}
                    onClick={() => goTo(index)}
                  >
                    {item.tab}
                  </button>
                ))}
              </div>
              <span className="pw-page__no">
                {current.no} <i>/ 03</i>
              </span>
            </header>

            <div className="pw-page__body">
              <div className="pw-page__copy">
                <span className="pw-kicker">{current.kicker}</span>
                <h3 className="pw-title">{current.title}</h3>
                <p className="pw-copy">{current.copy}</p>
                <span className="pw-cta">
                  {current.cta} <i aria-hidden="true">↗</i>
                </span>
              </div>
              <PageArt id={current.id} />
            </div>

            <footer className="pw-page__foot">
              <span>{current.footL}</span>
              <span className="pw-page__hint">Switch page to preview the transition</span>
              <span>{current.footR}</span>
            </footer>
          </div>

          <div
            ref={overlayRef}
            className={`pw-overlay pw-overlay--${style.toLowerCase()}`}
            style={{ '--pw-mark': palette.mark }}
            aria-hidden="true"
          >
            <div className="pw-cols">
              {palette.cols.map((color, index) => (
                <span key={index} className="pw-col" style={{ background: color }} />
              ))}
            </div>
            <div className="pw-overlay-mark">
              <span>Atelier</span>
              <em>®</em>
            </div>
            <div className="pw-sheet" style={{ background: palette.sheet, color: palette.sheetInk }}>
              <span className="pw-sheet__brand">
                Atelier<em>®</em>
              </span>
              <span className="pw-sheet__meta">A new page is arriving</span>
            </div>
          </div>
        </div>
      </div>

      {/* Phase 3 Control Panel */}
      <div className="pagewipe-controls">
        <div className="pwc-control-group">
          <span className="pwc-control-label">Style</span>
          <select className="pwc-style-select" onChange={(e) => {
            // In full impl: update values.style
          }}>
            <option value="Columns" {(style === 'Columns' && 'selected') || null}>Columns</option>
            <option value="Sweep" {(style === 'Sweep' && 'selected') || null}>Sweep</option>
            <option value="Iris" {(style === 'Iris' && 'selected') || null}>Iris</option>
          </select>
        </div>
        <div className="pwc-control-group">
          <span className="pwc-control-label">Duration</span>
          <input
            type="range"
            className="pwc-range"
            min={200}
            max={3000}
            step={100}
            value={duration}
            onChange={(e) => {
              // In full impl: update values.duration
            }}
          />
          <span className="pwc-value">{duration}ms</span>
        </div>
        <div className="pwc-control-group">
          <span className="pwc-control-label">Palette</span>
          <select className="pwc-palette-select" onChange={(e) => {
            // In full impl: update values.palette
          }}>
            <option value="Citrus" {(paletteName === 'Citrus' && 'selected') || null}>Citrus</option>
            <option value="Ember" {(paletteName === 'Ember' && 'selected') || null}>Ember</option>
            <option value="Mono" {(paletteName === 'Mono' && 'selected') || null}>Mono</option>
          </select>
        </div>
        <div className="pwc-control-group">
          <span className="pwc-control-label">Speed</span>
          <input
            type="range"
            className="pwc-range"
            min={0.5}
            max={3}
            step={0.1}
            value={speed}
            onChange={(e) => {
              // In full impl: update values.speed
            }}
          />
          <span className="pwc-value">{speed.toFixed(1)}×</span>
        </div>
        <div className="pwc-control-group">
          <span className="pwc-control-label">Reduced Motion</span>
          {reduced ? (
            <span>Paused — respects prefers-reduced-motion</span>
          ) : (
            <span>Active</span>
          )}
        </div>
      </div>
    </div>
  )
}