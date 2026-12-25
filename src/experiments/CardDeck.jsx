import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, LogoMark } from '../components/Icons.jsx'

const CARDS = [
  {
    id: 'aurora',
    no: '01',
    kicker: 'Night series',
    title: 'Aurora',
    subtitle: 'For the ones who move first.',
    theme: 'aurora',
  },
  {
    id: 'ember',
    no: '02',
    kicker: 'Warm series',
    title: 'Ember',
    subtitle: 'A little heat, held in reserve.',
    theme: 'ember',
  },
  {
    id: 'cobalt',
    no: '03',
    kicker: 'Deep series',
    title: 'Cobalt',
    subtitle: 'Quiet blue. Loud ideas.',
    theme: 'cobalt',
  },
  {
    id: 'monolith',
    no: '04',
    kicker: 'Paper series',
    title: 'Monolith',
    subtitle: 'Less, but beautifully so.',
    theme: 'monolith',
  },
]

function slotTransform(slot, layout, depth, width) {
  const unit = Math.min(1.08, Math.max(0.62, width / 300))
  if (layout === 'Fan') {
    return {
      x: slot * 46 * unit,
      y: slot * 6 * unit,
      z: -slot * depth * 0.22,
      rotationX: -slot * 1.5,
      rotationY: -slot * 4,
      rotationZ: slot * 6,
      scale: 1 - slot * 0.015,
    }
  }
  if (layout === 'Tunnel') {
    return {
      x: slot * 8 * unit,
      y: -slot * 5 * unit,
      z: -slot * depth * 1.55,
      rotationX: slot * 4,
      rotationY: slot * 15,
      rotationZ: slot * 9,
      scale: 1,
    }
  }
  return {
    x: slot * 34 * unit,
    y: -slot * 22 * unit,
    z: -slot * depth,
    rotationX: slot * 2.2,
    rotationY: slot * 6.5,
    rotationZ: -slot * 2,
    scale: 1,
  }
}

export default function CardDeck({ values = {}, playing = true, speed = 1 }) {
  const layout = values.layout ?? 'Stack'
  const depth = values.depth ?? 150
  const duration = values.duration ?? 0.8
  const spin = values.spin ?? true
  const reduced = Boolean(useReducedMotion())

  const [order, setOrder] = useState(() => CARDS.map((card) => card.id))
  const [moving, setMoving] = useState(false)
  const orderRef = useRef(order)
  const deckRef = useRef(null)
  const cardRefs = useRef(new Map())
  const animatingRef = useRef(false)
  const configRef = useRef('')

  const settingsRef = useRef({ layout, depth, duration, spin, playing, speed, reduced })
  useEffect(() => {
    settingsRef.current = { layout, depth, duration, spin, playing, speed, reduced }
  })

  const applySlots = useCallback((animateSlots, specialId = null, direction = 0) => {
    const deck = deckRef.current
    if (!deck) return
    const settings = settingsRef.current
    const width = deck.clientWidth || 280
    const runDuration = Math.max(0.25, settings.duration / Math.max(0.5, settings.speed))

    orderRef.current.forEach((id, slot) => {
      const el = cardRefs.current.get(id)
      if (!el) return
      const target = slotTransform(slot, settings.layout, settings.depth, width)
      const opacity = slot === 3 ? 0.5 : 1
      const zIndex = 4 - slot

      // Reduced motion: every slot change lands instantly on its final transform.
      if (!animateSlots || settings.reduced) {
        gsap.set(el, { ...target, opacity, zIndex, overwrite: 'auto' })
        return
      }

      if (specialId === id) {
        if (direction > 0) {
          gsap.set(el, {
            ...target,
            x: target.x + width * 0.56,
            y: target.y + 18,
            z: target.z - settings.depth * 1.9,
            rotationX: 6,
            rotationY: 30,
            rotationZ: 7,
            opacity: 0,
            zIndex,
          })
          gsap.to(el, {
            ...target,
            opacity,
            duration: runDuration * 0.92,
            delay: runDuration * 0.08,
            ease: 'power3.out',
            overwrite: 'auto',
          })
        } else {
          gsap.set(el, {
            ...target,
            x: target.x + width * 1.14,
            y: target.y + 12,
            z: target.z + 190,
            rotationX: 5,
            rotationY: 54,
            rotationZ: 8,
            opacity: 0,
            zIndex,
          })
          gsap.to(el, {
            ...target,
            opacity,
            duration: runDuration,
            ease: 'power3.out',
            overwrite: 'auto',
          })
        }
        return
      }

      gsap.set(el, { zIndex })
      gsap.to(el, {
        ...target,
        opacity,
        duration: runDuration,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    })
  }, [])

  useEffect(() => {
    const deck = deckRef.current
    if (!deck) return undefined
    applySlots(false)
    configRef.current = `${settingsRef.current.layout}|${settingsRef.current.depth}`

    const cards = cardRefs.current
    const observer = new ResizeObserver(() => {
      if (!animatingRef.current) applySlots(false)
    })
    observer.observe(deck)
    return () => {
      observer.disconnect()
      orderRef.current.forEach((id) => {
        const el = cards.get(id)
        if (el) gsap.killTweensOf(el)
      })
    }
  }, [applySlots])

  const configKey = `${layout}|${depth}`
  useEffect(() => {
    if (configRef.current === configKey || animatingRef.current) return
    applySlots(true)
    configRef.current = configKey
  }, [configKey, applySlots])

  const change = (direction) => {
    if (animatingRef.current) return
    const deck = deckRef.current
    if (!deck) return
    const settings = settingsRef.current
    const width = deck.clientWidth || 280
    const runDuration = Math.max(0.25, settings.duration / Math.max(0.5, settings.speed))
    const exitDuration = Math.min(runDuration * 0.5, 0.72)
    const current = orderRef.current

    // Reduced motion: deal without the fly-out/fly-in tween. The order still
    // changes and every card snaps to its new slot immediately.
    if (settings.reduced) {
      const next = direction > 0 ? [...current.slice(1), current[0]] : [current[current.length - 1], ...current.slice(0, -1)]
      orderRef.current = next
      setOrder(next)
      applySlots(false)
      return
    }

    const outgoingId = direction > 0 ? current[0] : current[current.length - 1]
    const outgoingEl = cardRefs.current.get(outgoingId)
    if (!outgoingEl) return

    animatingRef.current = true
    setMoving(true)
    const timeline = gsap.timeline({
      onComplete: () => {
        animatingRef.current = false
        setMoving(false)
      },
    })

    if (direction > 0) {
      timeline
        .to(
          outgoingEl,
          {
            x: settings.spin ? -width * 1.18 : -width * 0.78,
            y: 18,
            z: 190,
            rotationX: 10,
            rotationY: settings.spin ? -112 : -16,
            rotationZ: settings.spin ? -14 : -3,
            opacity: 0,
            duration: exitDuration,
            ease: 'power2.in',
          },
          0,
        )
        .add(() => {
          const previous = orderRef.current
          const next = [...previous.slice(1), previous[0]]
          orderRef.current = next
          setOrder(next)
          applySlots(true, previous[0], 1)
        }, exitDuration - 0.02)
        .to({}, { duration: Math.max(0.08, runDuration * 0.48) })
    } else {
      timeline
        .add(() => {
          const previous = orderRef.current
          const next = [previous[previous.length - 1], ...previous.slice(0, -1)]
          orderRef.current = next
          setOrder(next)
          applySlots(true, previous[previous.length - 1], -1)
        }, 0)
        .to({}, { duration: runDuration })
    }
  }

  const frontId = order[0]
  const frontCard = CARDS.find((card) => card.id === frontId) ?? CARDS[0]

  return (
    <div className={`exp exp-deck ${moving ? 'is-moving' : ''}`}>
      <div className="deck-grid" aria-hidden="true" />
      <div className="deck-glow" aria-hidden="true" />

      <div className="deck-hud deck-hud--left">
        <span>DECK / 04</span>
        <span>GSAP · 3D TRANSITIONS</span>
      </div>
      <div className="deck-hud deck-hud--right">
        <span>{layout.toUpperCase()}</span>
        <span>{duration.toFixed(2)}S</span>
      </div>

      <div className="deck-floor" aria-hidden="true" />
      <div className="deck-scene">
        <div ref={deckRef} className="deck">
          {CARDS.map((card) => {
            const isFront = order.indexOf(card.id) === 0
            return (
              <button
                key={card.id}
                ref={(el) => {
                  if (el) cardRefs.current.set(card.id, el)
                  else cardRefs.current.delete(card.id)
                }}
                type="button"
                className={`deck-card deck-card--${card.theme}`}
                onClick={() => change(1)}
                tabIndex={isFront ? 0 : -1}
                aria-hidden={!isFront}
                aria-label={`${card.title} member pass. ${isFront ? 'Click to reveal the next card.' : ''}`}
              >
                <span className="deck-card__top">
                  <span className="deck-card__brand">
                    <LogoMark size={22} />
                    KINETIC
                  </span>
                  <span className="deck-card__no">{card.no}</span>
                </span>
                <span className="deck-card__art" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="deck-card__body">
                  <span className="deck-card__kicker">{card.kicker}</span>
                  <span className="deck-card__title">{card.title}</span>
                  <span className="deck-card__sub">{card.subtitle}</span>
                </span>
                <span className="deck-card__bottom">
                  <span>MEMBER PASS</span>
                  <span>MMXXVI</span>
                </span>
                <span className="deck-card__shine" aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </div>

      <div className="deck-foot">
        <div className="deck-now">
          <span className="deck-now__label">NOW SHOWING</span>
          <strong>
            {frontCard.no} — {frontCard.title}
          </strong>
        </div>
        <div className="deck-dots" aria-hidden="true">
          {CARDS.map((card) => (
            <span key={card.id} className={card.id === frontId ? 'is-active' : ''} />
          ))}
        </div>
        <div className="deck-buttons">
          <button type="button" className="deck-btn" onClick={() => change(-1)} disabled={moving} aria-label="Previous card">
            <ChevronLeft size={20} />
          </button>
          <button type="button" className="deck-btn deck-btn--solid" onClick={() => change(1)} disabled={moving} aria-label="Next card">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Phase 3 Control Panel */}
      <div className="carddeck-controls">
        <div className="cdc-control-group">
          <span className="cdc-control-label">Layout</span>
          <select className="cdc-layout-select" onChange={(e) => {
            // In full impl: update values.layout
          }}>
            <option value="Stack" {(layout === 'Stack' && 'selected') || null}>Stack</option>
            <option value="Fan" {(layout === 'Fan' && 'selected') || null}>Fan</option>
            <option value="Tunnel" {(layout === 'Tunnel' && 'selected') || null}>Tunnel</option>
          </select>
        </div>
        <div className="cdc-control-group">
          <span className="cdc-control-label">Depth</span>
          <input
            type="range"
            className="cdc-range"
            min={50}
            max={300}
            step={10}
            value={depth}
            onChange={(e) => {
              // In full impl: update values.depth
            }}
          />
          <span className="cdc-value">{depth}px</span>
        </div>
        <div className="cdc-control-group">
          <span className="cdc-control-label">Duration</span>
          <input
            type="range"
            className="cdc-range"
            min={0.1}
            max={2}
            step={0.1}
            value={duration}
            onChange={(e) => {
              // In full impl: update values.duration
            }}
          />
          <span className="cdc-value">{duration.toFixed(1)}S</span>
        </div>
        <div className="cdc-control-group">
          <span className="cdc-control-label">Spin</span>
          <select className="cdc-spin-select" onChange={(e) => {
            // In full impl: update values.spin
          }}>
            <option value="true" {(spin && 'selected') || null}>On</option>
            <option value="false" {(!spin && 'selected') || null}>Off</option>
          </select>
        </div>
        <div className="cdc-control-group">
          <span className="cdc-control-label">Reduced Motion</span>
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