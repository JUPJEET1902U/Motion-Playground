import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from '../components/Icons.jsx'

const SHEETS = 5
const BOOK_W = 640
const BOOK_H = 420

const WEIGHTS = {
  Light: 0.56,
  'Art Paper': 0.8,
  Heavy: 1.08,
}

const PAGES = [
  {
    layout: 'title',
    kicker: 'A field guide to motion',
    title: 'The Art of Turning',
    subtitle: 'Paper, light and the quiet choreography of a single page.',
    byline: 'Volume One · The Motion Playground',
    accent: '#b9e33f',
  },
  {
    layout: 'quote',
    kicker: 'Chapter one',
    quote: 'A page is only still until someone asks it to move.',
    body: 'The best transitions never announce themselves. They carry the eye across the gap and leave the story intact.',
    accent: '#ff6b4a',
  },
  {
    layout: 'essay',
    kicker: 'Chapter two',
    title: 'Weight & release',
    paragraphs: [
      'Paper remembers the hand. A sheet lifted from the corner resists at first, then gives way all at once.',
      'The turn begins long before the page crosses the spine. It starts in the wrist, in the small decision to let go.',
    ],
    accent: '#6f5cff',
  },
  {
    layout: 'principles',
    kicker: 'Field notes',
    title: 'Four small rules',
    items: [
      'Lift from the corner, never the centre.',
      'Let the page bend before it flips.',
      'Shadows sell the distance.',
      'Always leave a way back.',
    ],
    accent: '#b9e33f',
  },
  {
    layout: 'figure',
    kicker: 'Plate I',
    title: 'A study in arc',
    caption: 'Fig. 1 — The path of a turning leaf, viewed from above.',
    accent: '#ff6b4a',
  },
  {
    layout: 'chapter',
    kicker: 'Chapter three',
    numeral: '03',
    title: 'The in-between',
    body: 'Most of the story lives between two states — in the lift, the curl, the pause before landing.',
    accent: '#6f5cff',
  },
  {
    layout: 'essay',
    kicker: 'Chapter four',
    title: 'Light takes sides',
    paragraphs: [
      'One face catches the window; the other keeps the shadow. That small disagreement is what makes a flat thing feel deep.',
      'Move the light source and the page changes character. Motion is mostly a conversation about where the light falls.',
    ],
    accent: '#b9e33f',
  },
  {
    layout: 'quote',
    kicker: 'Interlude',
    quote: 'Smooth is not a speed. It is the feeling of being understood.',
    body: 'Tune the weight until the motion agrees with the hand, then step back and let it land.',
    accent: '#6f5cff',
  },
  {
    layout: 'principles',
    kicker: 'Colophon',
    title: 'Made to be held',
    items: [
      'Ivory stock, 120 gsm.',
      'Set in Manrope & Instrument Serif.',
      'No libraries were harmed in the making.',
    ],
    accent: '#ff6b4a',
  },
  {
    layout: 'end',
    kicker: 'The end',
    title: 'Turn back anytime.',
    body: 'Every ending page is just another invitation to begin again.',
    accent: '#b9e33f',
  },
]

function PageFace({ page, folio }) {
  if (!page) return null
  return (
    <div className={`pt-page pt-page--${page.layout}`} style={{ '--pg': page.accent }}>
      <div className="pt-page__inner">
        <span className="pt-kicker">{page.kicker}</span>

        {page.layout === 'title' ? (
          <>
            <h4 className="pt-display">{page.title}</h4>
            <p className="pt-sub">{page.subtitle}</p>
            <div className="pt-ornament" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className="pt-byline">{page.byline}</span>
          </>
        ) : null}

        {page.layout === 'quote' ? (
          <>
            <span className="pt-quote-mark" aria-hidden="true">
              “
            </span>
            <blockquote className="pt-quote">{page.quote}</blockquote>
            <p className="pt-body">{page.body}</p>
          </>
        ) : null}

        {page.layout === 'essay' ? (
          <>
            <h4 className="pt-heading">{page.title}</h4>
            <div className="pt-rule" aria-hidden="true" />
            {page.paragraphs.map((paragraph, index) => (
              <p className="pt-body" key={index}>
                {index === 0 ? <span className="pt-dropcap">{paragraph.charAt(0)}</span> : null}
                {index === 0 ? paragraph.slice(1) : paragraph}
              </p>
            ))}
            <div className="pt-essay-fig" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </>
        ) : null}

        {page.layout === 'principles' ? (
          <>
            <h4 className="pt-heading">{page.title}</h4>
            <ol className="pt-list">
              {page.items.map((item, index) => (
                <li key={item}>
                  <span>0{index + 1}</span>
                  <p>{item}</p>
                </li>
              ))}
            </ol>
            <span className="pt-list-foot">— from the studio notebook</span>
          </>
        ) : null}

        {page.layout === 'figure' ? (
          <>
            <h4 className="pt-heading">{page.title}</h4>
            <div className="pt-figure" aria-hidden="true">
              <span className="pt-figure__disc" />
              <span className="pt-figure__arc" />
              <span className="pt-figure__line" />
            </div>
            <p className="pt-caption">{page.caption}</p>
          </>
        ) : null}

        {page.layout === 'chapter' ? (
          <>
            <span className="pt-numeral" aria-hidden="true">
              {page.numeral}
            </span>
            <h4 className="pt-heading pt-heading--large">{page.title}</h4>
            <p className="pt-body">{page.body}</p>
          </>
        ) : null}

        {page.layout === 'end' ? (
          <>
            <h4 className="pt-display pt-display--end">{page.title}</h4>
            <p className="pt-body">{page.body}</p>
            <span className="pt-end-star" aria-hidden="true">
              ✳
            </span>
          </>
        ) : null}
      </div>
      <span className="pt-folio">{String(folio).padStart(2, '0')}</span>
    </div>
  )
}

function Endpaper({ side }) {
  return (
    <div className={`pt-endpaper pt-endpaper--${side}`}>
      <span className="pt-endpaper__mark" aria-hidden="true">
        ✳
      </span>
      <span className="pt-endpaper__label">Ex Libris</span>
      <span className="pt-endpaper__sub">Motion Playground · Vol. 01</span>
    </div>
  )
}

export default function PageTurn({ values = {}, speed = 1, compact = false }) {
  const perspective = values.perspective ?? 2400
  const weight = values.weight ?? 'Art Paper'
  const paper = values.paper ?? 'Ivory'
  const reduced = useReducedMotion()

  const [leaf, setLeaf] = useState(0)
  const [turnInfo, setTurnInfo] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [turning, setTurning] = useState(false)
  const [scale, setScale] = useState(0.8)
  const [narrow, setNarrow] = useState(false)

  const viewportRef = useRef(null)
  const bookRef = useRef(null)
  const sheetRefs = useRef([])
  const shadeLeftRef = useRef(null)
  const shadeRightRef = useRef(null)
  const progressRef = useRef(Array.from({ length: SHEETS }, () => 0))
  const leafRef = useRef(0)
  const dragRef = useRef(null)
  const tweenRef = useRef(null)
  const animatingRef = useRef(false)

  const settingsRef = useRef({ weight, speed, reduced: Boolean(reduced) })
  useEffect(() => {
    settingsRef.current = { weight, speed, reduced: Boolean(reduced) }
  }, [weight, speed, reduced])

  const commitLeaf = (value) => {
    leafRef.current = value
    setLeaf(value)
  }

  const renderSheet = (index, value) => {
    progressRef.current[index] = value
    const sheet = sheetRefs.current[index]
    if (!sheet) return
    const progress = Math.min(1, Math.max(0, value))
    const angle = -180 * progress
    let z
    if (progress <= 0.0005) z = (SHEETS - index) * 0.8
    else if (progress >= 0.9995) z = (index + 1) * 0.8
    else z = 32 + Math.sin(Math.PI * progress) * 20

    sheet.style.transform = `translate3d(0, 0, ${z.toFixed(2)}px) rotateY(${angle.toFixed(2)}deg)`
    sheet.style.setProperty('--p', progress.toFixed(3))

    const leftShadow = progress > 0.22 ? Math.sin(Math.PI * Math.min(1, (progress - 0.22) / 0.78)) * 0.55 : 0
    const rightShadow = progress < 0.62 ? Math.sin(Math.PI * Math.min(1, progress / 0.62)) * 0.36 : 0
    if (shadeLeftRef.current) shadeLeftRef.current.style.opacity = leftShadow.toFixed(3)
    if (shadeRightRef.current) shadeRightRef.current.style.opacity = rightShadow.toFixed(3)
  }

  useLayoutEffect(() => {
    for (let i = 0; i < SHEETS; i += 1) {
      renderSheet(i, i < leafRef.current ? 1 : 0)
    }
    // Initial paint only; later turns are driven by pointer and button handlers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return undefined
    const measure = () => {
      const width = viewport.clientWidth
      const height = viewport.clientHeight
      if (!width || !height) return
      const nextScale = Math.max(
        0.3,
        Math.min((width - 26) / (BOOK_W + 34), (height - 18) / (BOOK_H + 34), 1.08),
      )
      setScale((previous) => (Math.abs(previous - nextScale) > 0.004 ? Number(nextScale.toFixed(3)) : previous))
      setNarrow((previous) => {
        const next = width < 480
        return previous === next ? previous : next
      })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(
    () => () => {
      tweenRef.current?.kill()
      tweenRef.current = null
    },
    [],
  )

  const animateSheet = (index, from, to, cancelled, originLeaf) => {
    tweenRef.current?.kill()
    const settings = settingsRef.current
    const finish = () => {
      renderSheet(index, to)
      animatingRef.current = false
      setTurning(false)
      if (cancelled) commitLeaf(originLeaf)
      setTurnInfo(null)
    }

    if (settings.reduced) {
      finish()
      return
    }

    animatingRef.current = true
    setTurning(true)
    const base = WEIGHTS[settings.weight] ?? WEIGHTS['Art Paper']
    const run = Math.max(0.18, base / Math.max(0.5, settings.speed))
    const remaining = Math.abs(to - from)
    const state = { p: from }
    tweenRef.current = gsap.to(state, {
      p: to,
      duration: run * (0.4 + 0.6 * remaining),
      ease: cancelled ? 'power3.out' : 'power2.inOut',
      onUpdate: () => renderSheet(index, state.p),
      onComplete: () => {
        tweenRef.current = null
        finish()
      },
    })
  }

  const goNext = () => {
    if (animatingRef.current || dragRef.current) return
    const current = leafRef.current
    if (current >= SHEETS) return
    viewportRef.current?.focus({ preventScroll: true })
    setTurnInfo({ direction: 1, index: current, originLeaf: current })
    commitLeaf(current + 1)
    animateSheet(current, progressRef.current[current] ?? 0, 1, false, current)
  }

  const goPrev = () => {
    if (animatingRef.current || dragRef.current) return
    const current = leafRef.current
    if (current <= 0) return
    viewportRef.current?.focus({ preventScroll: true })
    const index = current - 1
    setTurnInfo({ direction: -1, index, originLeaf: current })
    commitLeaf(current - 1)
    animateSheet(index, progressRef.current[index] ?? 1, 0, false, current)
  }

  const handlePointerDown = (event) => {
    if (animatingRef.current || dragRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const book = bookRef.current
    if (!book) return
    const rect = book.getBoundingClientRect()
    const rightSide = event.clientX >= rect.left + rect.width / 2
    const current = leafRef.current
    let direction = 0
    if (rightSide && current < SHEETS) direction = 1
    else if (!rightSide && current > 0) direction = -1
    else if (rightSide && current >= SHEETS) direction = -1
    else if (!rightSide && current === 0) direction = 1
    if (!direction) return

    const index = direction === 1 ? current : current - 1
    const startP = progressRef.current[index]
    tweenRef.current?.kill()
    tweenRef.current = null
    const originLeaf = current
    setTurnInfo({ direction, index, originLeaf })
    commitLeaf(current + direction)
    dragRef.current = {
      pointerId: event.pointerId,
      direction,
      index,
      originLeaf,
      startX: event.clientX,
      startY: event.clientY,
      startP,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
    }
    setDragging(true)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* pointer capture is best-effort */
    }
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const book = bookRef.current
    if (!book) return
    const rect = book.getBoundingClientRect()
    const distance = Math.max(110, rect.width * 0.27)
    const now = performance.now()
    const dt = Math.max(1, now - drag.lastTime)
    drag.velocity = (event.clientX - drag.lastX) / dt
    drag.lastX = event.clientX
    drag.lastTime = now
    const nextP = Math.min(1, Math.max(0, drag.startP - (event.clientX - drag.startX) / distance))
    renderSheet(drag.index, nextP)
  }

  const finishDrag = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    setDragging(false)
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      /* the pointer may already be released */
    }
    const progress = progressRef.current[drag.index]
    const projected = progress - drag.velocity * 0.16
    const cancelled =
      event.type === 'pointercancel' ? true : drag.direction === 1 ? projected <= 0.34 : projected >= 0.66
    const target = cancelled ? (drag.direction === 1 ? 0 : 1) : drag.direction === 1 ? 1 : 0
    animateSheet(drag.index, progress, target, cancelled, drag.originLeaf)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    }
  }

  let leftIndex = leaf > 0 ? 2 * leaf - 1 : -1
  let rightIndex = leaf < SHEETS ? 2 * leaf : -1
  if (turnInfo) {
    if (turnInfo.direction === 1) {
      leftIndex = turnInfo.originLeaf > 0 ? 2 * turnInfo.originLeaf - 1 : -1
      rightIndex = turnInfo.originLeaf + 1 < SHEETS ? 2 * (turnInfo.originLeaf + 1) : -1
    } else {
      const targetLeaf = turnInfo.originLeaf - 1
      leftIndex = targetLeaf > 0 ? 2 * targetLeaf - 1 : -1
      rightIndex = turnInfo.originLeaf < SHEETS ? 2 * turnInfo.originLeaf : -1
    }
  }

  return (
    <div
      className={`exp exp-turn paper-${paper.toLowerCase()} ${compact ? 'is-compact' : ''} ${
        narrow ? 'is-narrow' : ''
      } ${dragging ? 'is-dragging' : ''} ${turning ? 'is-turning' : ''}`}
      onKeyDown={handleKeyDown}
    >
      <div className="turn-grid" aria-hidden="true" />
      <div className="turn-vignette" aria-hidden="true" />

      <div className="turn-hud turn-hud--left">
        <span>PAPER / VOL. 01</span>
        <span>REALISTIC PAGE TURN</span>
      </div>
      <div className="turn-hud turn-hud--right">
        <span>PERSPECTIVE {perspective}</span>
        <span>{paper.toUpperCase()}</span>
      </div>

      <div
        ref={viewportRef}
        className="pt-viewport"
        tabIndex={0}
        role="group"
        aria-roledescription="interactive book"
        aria-label={`The Art of Turning. Spread ${leaf + 1} of ${SHEETS + 1}. Drag a page or use the left and right arrow keys.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div
          ref={bookRef}
          className="pt-book"
          data-paper={paper.toLowerCase()}
          style={{ '--pt-perspective': `${perspective}px`, '--pt-scale': scale }}
        >
          <span className="pt-book__shadow" aria-hidden="true" />
          <span className="pt-book__cover" aria-hidden="true" />

          <div className="pt-under" aria-hidden="true">
            <div className="pt-under__page pt-under__page--left">
              {leftIndex >= 0 ? (
                <PageFace page={PAGES[leftIndex]} folio={leftIndex + 1} />
              ) : (
                <Endpaper side="left" />
              )}
            </div>
            <div className="pt-under__page pt-under__page--right">
              {rightIndex >= 0 ? (
                <PageFace page={PAGES[rightIndex]} folio={rightIndex + 1} />
              ) : (
                <Endpaper side="right" />
              )}
            </div>
            <span ref={shadeLeftRef} className="pt-under__shade pt-under__shade--left" />
            <span ref={shadeRightRef} className="pt-under__shade pt-under__shade--right" />
          </div>

          <div className="pt-spread">
            {Array.from({ length: SHEETS }, (_, index) => (
              <div
                key={index}
                ref={(el) => {
                  sheetRefs.current[index] = el
                }}
                className="pt-sheet"
              >
                <div className="pt-face pt-face--front">
                  <PageFace page={PAGES[index * 2]} folio={index * 2 + 1} />
                  <span className="pt-shade pt-shade--front" aria-hidden="true" />
                </div>
                <div className="pt-face pt-face--back">
                  <PageFace page={PAGES[index * 2 + 1]} folio={index * 2 + 2} />
                  <span className="pt-shade pt-shade--back" aria-hidden="true" />
                </div>
              </div>
            ))}
          </div>

          <span className="pt-spine" aria-hidden="true" />
          <span className={`pt-dogear ${leaf >= SHEETS ? 'is-hidden' : ''}`} aria-hidden="true">
            drag
          </span>
        </div>
      </div>

      <div className="pt-controls">
        <span className="pt-tip">
          <i aria-hidden="true">↔</i> Drag a page, or use ← →
        </span>
        <div className="pt-nav">
          <button
            type="button"
            className="pt-btn"
            onClick={goPrev}
            disabled={leaf <= 0 || dragging || turning}
            aria-label="Previous page"
          >
            <ChevronLeft size={19} />
          </button>
          <span className="pt-counter" aria-live="polite">
            <strong>{String(leaf + 1).padStart(2, '0')}</strong>
            <i>/ {String(SHEETS + 1).padStart(2, '0')}</i>
          </span>
          <button
            type="button"
            className="pt-btn pt-btn--solid"
            onClick={goNext}
            disabled={leaf >= SHEETS || dragging || turning}
            aria-label="Next page"
          >
            <ChevronRight size={19} />
          </button>
        </div>
        <div className="pt-dots" aria-hidden="true">
          {Array.from({ length: SHEETS }, (_, index) => (
            <span key={index} className={index < leaf ? 'is-on' : ''} />
          ))}
        </div>
      </div>
    </div>
  )
}
