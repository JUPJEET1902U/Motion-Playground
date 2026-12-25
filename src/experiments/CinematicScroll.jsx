import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from 'motion/react'

gsap.registerPlugin(ScrollTrigger)

const PACE = { Brisk: 0.72, Balanced: 1, Slow: 1.45 }

const PANELS = [
  {
    id: 'dawn',
    act: 'Act I — First light',
    start: 'First',
    accent: 'light',
    end: '',
    copy: 'Every cinematic scroll begins with a single frame that refuses to sit still. Scroll inside this stage to move the camera.',
    meta: '05:42 / The beginning',
  },
  {
    id: 'swell',
    act: 'Act II — Open water',
    start: 'The',
    accent: 'swell',
    end: '',
    copy: 'Distance stretches. Layers slide at different speeds and the eye reads depth where there is only type and colour.',
    meta: '12:18 / The crossing',
  },
  {
    id: 'bloom',
    act: 'Act III — After dark',
    start: 'Night',
    accent: 'bloom',
    end: '',
    copy: 'One pinned element, four scenes, zero layout shifts. ScrollTrigger scrubs the timeline against the wheel.',
    meta: '22:07 / In full bloom',
  },
  {
    id: 'paper',
    act: 'Act IV — Epilogue',
    start: 'After',
    accent: 'glow',
    end: '',
    copy: 'The story lands softly. A short scroll can feel enormous when every pixel is choreographed.',
    meta: '06:03 / Until next time',
  },
]

function PanelArt({ id }) {
  if (id === 'dawn') {
    return (
      <div className="cine-art cine-art--dawn" aria-hidden="true">
        <span className="cine-sun" />
        <span className="cine-horizon" />
        <span className="cine-reflection" />
        <span className="cine-birds">⌄ ⌄</span>
      </div>
    )
  }
  if (id === 'swell') {
    return (
      <div className="cine-art cine-art--swell" aria-hidden="true">
        <span className="cine-moon" />
        <svg viewBox="0 0 900 420" preserveAspectRatio="none">
          <path d="M0 170 C 150 80, 260 240, 420 150 S 700 70, 900 170" />
          <path d="M0 235 C 170 150, 300 300, 480 210 S 740 150, 900 235" />
          <path d="M0 300 C 190 225, 330 360, 520 280 S 770 230, 900 300" />
        </svg>
      </div>
    )
  }
  if (id === 'bloom') {
    return (
      <div className="cine-art cine-art--bloom" aria-hidden="true">
        <span className="cine-bloom-glow" />
        <svg className="cine-flower" viewBox="0 0 320 320">
          <g fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="160" cy="160" r="38" />
            <circle cx="160" cy="160" r="88" opacity=".45" />
            <circle cx="160" cy="160" r="134" opacity=".22" />
            {[0, 30, 60, 90, 120, 150].map((angle) => (
              <ellipse key={angle} cx="160" cy="160" rx="142" ry="46" transform={`rotate(${angle} 160 160)`} />
            ))}
          </g>
        </svg>
      </div>
    )
  }
  return (
    <div className="cine-art cine-art--paper" aria-hidden="true">
      <span className="cine-paper-disc" />
      <span className="cine-paper-sun" />
      <span className="cine-paper-rule" />
    </div>
  )
}

export default function CinematicScroll({ values = {} }) {
  const pace = values.pace ?? 'Balanced'
  const depth = values.depth ?? 0.6
  const vignette = values.vignette ?? true
  const reduced = useReducedMotion()

  const scrollerRef = useRef(null)
  const pinRef = useRef(null)
  const trackRef = useRef(null)
  const barRef = useRef(null)
  const hintRef = useRef(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    const pin = pinRef.current
    const track = trackRef.current
    const bar = barRef.current
    const hint = hintRef.current
    if (!scroller || !pin || !track || !bar) return undefined

    if (reduced) {
      scroller.scrollLeft = 0
      bar.style.transform = 'scaleX(1)'
      if (hint) hint.style.opacity = '0'
      return undefined
    }

    scroller.scrollTop = 0
    let refreshId = 0

    const update = (progress) => {
      bar.style.transform = `scaleX(${progress})`
      if (hint) hint.style.opacity = String(Math.max(0, 1 - progress * 9))
      const width = pin.clientWidth
      if (!width) return
      const maxX = Math.max(0, track.scrollWidth - width)
      const panels = track.querySelectorAll('.cine-panel')
      panels.forEach((panel, index) => {
        const center = (index + 0.5) * width - progress * maxX - width / 2
        const shift = -(center / width) * depth * 82
        panel.style.setProperty('--shift', `${shift.toFixed(2)}px`)
      })
    }

    const ctx = gsap.context(() => {
      const factor = PACE[pace] ?? 1
      const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth)
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          scroller,
          trigger: pin,
          start: 'top top',
          end: () => `+=${Math.max(460, distance() * factor + pin.clientHeight * 0.3)}`,
          scrub: 0.55,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => update(self.progress),
        },
      })
      update(0)
    }, scroller)

    refreshId = window.requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      window.cancelAnimationFrame(refreshId)
      ctx.revert()
    }
  }, [pace, depth, reduced])

  return (
    <div className={`exp exp-cine ${vignette ? 'has-vignette' : ''}`}>
      <div
        ref={scrollerRef}
        className={`cine-scroller ${reduced ? 'is-static' : ''}`}
        data-lenis-prevent
        tabIndex={0}
        role="region"
        aria-label="Cinematic scroll story. Scroll inside this stage to move through four acts."
      >
        <div ref={pinRef} className="cine-pin">
          <div ref={trackRef} className="cine-track">
            {PANELS.map((panel, index) => (
              <article key={panel.id} className={`cine-panel cine-panel--${panel.id}`}>
                <div className="cine-panel__art">
                  <PanelArt id={panel.id} />
                </div>
                <span className="cine-panel__ghost" aria-hidden="true">
                  0{index + 1}
                </span>
                <div className="cine-panel__content">
                  <span className="cine-panel__act">{panel.act}</span>
                  <h3 className="cine-panel__title">
                    <span>{panel.start}</span>
                    <em>{panel.accent}</em>
                    {panel.end ? <span>{panel.end}</span> : null}
                  </h3>
                  <p className="cine-panel__copy">{panel.copy}</p>
                </div>
                <div className="cine-panel__foot">
                  <span>{panel.meta}</span>
                  <span>{index === PANELS.length - 1 ? 'END OF REEL' : 'KEEP SCROLLING'}</span>
                </div>
              </article>
            ))}
          </div>
          <div ref={hintRef} className="cine-hint" aria-hidden="true">
            <span>Scroll inside</span>
            <i />
          </div>
          <div className="cine-progress" aria-hidden="true">
            <span ref={barRef} />
          </div>
        </div>
      </div>
    </div>

    {/* Phase 3 Control Panel */}
    <div className="cinematic-controls">
      <div className="cc-control-group">
        <span className="cc-control-label">Pace</span>
        <select className="cc-pace-select" onChange={(e) => {
          // In full impl: update values.pace
        }}>
          <option value="Brisk" {(pace === 'Brisk' && 'selected') || null}>Brisk</option>
          <option value="Balanced" {(pace === 'Balanced' && 'selected') || null}>Balanced</option>
          <option value="Slow" {(pace === 'Slow' && 'selected') || null}>Slow</option>
        </select>
      </div>
      <div className="cc-control-group">
        <span className="cc-control-label">Depth</span>
        <input
          type="range"
          className="cc-range"
          min={0.1}
          max={2}
          step={0.1}
          value={depth}
          onChange={(e) => {
            // In full impl: update values.depth
          }}
        />
        <span className="cc-value">{depth.toFixed(2)}</span>
      </div>
      <div className="cc-control-group">
        <span className="cc-control-label">Vignette</span>
        <select className="cc-vignette-select" onChange={(e) => {
          // In full impl: update values.vignette
        }}>
          <option value="true" {(vignette && 'selected') || null}>On</option>
          <option value="false" {(!vignette && 'selected') || null}>Off</option>
        </select>
      </div>
      <div className="cc-control-group">
        <span className="cc-control-label">Reduced Motion</span>
        {reduced ? (
          <span>Paused — respects prefers-reduced-motion</span>
        ) : (
          <span>Active</span>
        )}
      </div>
    </div>
  )
}