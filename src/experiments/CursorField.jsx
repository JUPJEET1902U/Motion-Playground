import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

const MAX_TRAIL = 18

export default function CursorField({ values = {}, playing = true }) {
  const lag = values.lag ?? 0.14
  const trailCount = values.trail ?? 10
  const mode = values.mode ?? 'Aura'
  const blend = values.blend ?? true
  const reduced = useReducedMotion()

  const initialLive = { lag, playing, reduced: Boolean(reduced) }
  const liveRef = useRef(initialLive)
  useEffect(() => {
    liveRef.current = { lag, playing, reduced: Boolean(reduced) }
  }, [lag, playing, reduced])

  const rawRef = useRef({ x: 0, y: 0 })
  const auraRefPos = useRef({ x: 0, y: 0 })
  const ringPosRef = useRef({ x: 0, y: 0 })
  const trailPosRef = useRef(Array.from({ length: MAX_TRAIL }, () => ({ x: 0, y: 0 })))
  const autopilotRef = useRef(true)
  const initRef = useRef(false)
  const lastTouchRef = useRef(0)
  const [hoverChip, setHoverChip] = useState(false)
  const [ripple, setRipple] = useState(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    let rafId = 0
    let lastCoords = ''

    const loop = (now) => {
      rafId = window.requestAnimationFrame(loop)
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const live = liveRef.current
      const raw = rawRef.current
      const centerX = rect.width * 0.5
      const centerY = rect.height * 0.48

      if (!initRef.current) {
        raw.x = centerX
        raw.y = centerY
        auraRefPos.current = { x: centerX, y: centerY }
        ringPosRef.current = { x: centerX, y: centerY }
        trailPosRef.current.forEach((dot) => {
          dot.x = centerX
          dot.y = centerY
        })
        initRef.current = true
      }

      if (!autopilotRef.current && lastTouchRef.current && now - lastTouchRef.current > 2600) {
        autopilotRef.current = true
        lastTouchRef.current = 0
      }

      if (autopilotRef.current) {
        if (!raw.x && !raw.y) {
          raw.x = centerX
          raw.y = centerY
        }
        if (live.playing && !live.reduced) {
          const t = now * 0.00048
          raw.x = centerX + Math.cos(t * 1.17) * rect.width * 0.27 + Math.sin(t * 0.53) * rect.width * 0.05
          raw.y = centerY + Math.sin(t * 1.73) * rect.height * 0.23 + Math.cos(t * 0.71) * rect.height * 0.06
        }
      }

      const ringEase = live.reduced ? 1 : Math.min(0.32, Math.max(0.08, 0.32 - live.lag * 0.55))
      const auraEase = live.reduced ? 1 : ringEase * 0.2
      const aura = auraRefPos.current
      const ring = ringPosRef.current
      aura.x += (raw.x - aura.x) * auraEase
      aura.y += (raw.y - aura.y) * auraEase
      ring.x += (raw.x - ring.x) * ringEase
      ring.y += (raw.y - ring.y) * ringEase

      let prevX = raw.x
      let prevY = raw.y
      const trail = trailPosRef.current
      for (let i = 0; i < MAX_TRAIL; i += 1) {
        const dot = trail[i]
        const follow = Math.max(0.16, 0.42 - i * 0.012)
        dot.x += (prevX - dot.x) * follow
        dot.y += (prevY - dot.y) * follow
        prevX = dot.x
        prevY = dot.y
      }

      if (auraRef.current) auraRef.current.style.transform = `translate3d(${aura.x.toFixed(1)}px, ${aura.y.toFixed(1)}px, 0) translate(-50%, -50%)`
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${ring.x.toFixed(1)}px, ${ring.y.toFixed(1)}px, 0) translate(-50%, -50%)`
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${raw.x.toFixed(1)}px, ${raw.y.toFixed(1)}px, 0) translate(-50%, -50%)`
      trailRefs.current.forEach((el, i) => {
        if (!el) return
        const dot = trail[i]
        el.style.transform = `translate3d(${dot.x.toFixed(1)}px, ${dot.y.toFixed(1)}px, 0) translate(-50%, -50%)`
      })
      if (coordsRef.current) {
        const text = `X ${String(Math.round(raw.x)).padStart(3, '0')} · Y ${String(Math.round(raw.y)).padStart(3, '0')}`
        if (text !== lastCoords) {
          lastCoords = text
          coordsRef.current.textContent = text
        }
      }
    }

    rafId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(rafId)
  }, [lag, reduced])

  const pointFromEvent = (event) => {
    const rect = stageRef.current.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const handlePointerEnter = (event) => {
    if (event.pointerType !== 'touch') autopilotRef.current = false
  }

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch' && event.buttons === 0) return
    const point = pointFromEvent(event)
    rawRef.current.x = point.x
    rawRef.current.y = point.y
    autopilotRef.current = false
    if (event.pointerType === 'touch') lastTouchRef.current = performance.now()
  }

  const handlePointerLeave = () => {
    setHoverChip(false)
    autopilotRef.current = true
  }

  const handlePointerDown = (event) => {
    const point = pointFromEvent(event)
    rawRef.current.x = point.x
    rawRef.current.y = point.y
    autopilotRef.current = false
    if (event.pointerType === 'touch') lastTouchRef.current = performance.now()
    setRipple({ ...point, id: Date.now() })
  }

  return (
    <div
      ref={stageRef}
      className={`exp exp-cursor mode-${mode.toLowerCase()} ${blend ? 'is-blend' : ''}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
    >
      <div className="cursor-grid" aria-hidden="true" />
      <div ref={auraRef} className="cursor-aura" aria-hidden="true" />

      <div className="cursor-copy">
        <span className="cursor-kicker">Pointer field / 04</span>
        <h3 className="cursor-title">
          Follow the <em>light.</em>
        </h3>
        <p>Move your cursor, click anywhere, and hover the chip. The field follows with layered spring and lerp motion.</p>
      </div>

      <button
        type="button"
        className="cursor-chip"
        onPointerEnter={() => setHoverChip(true)}
        onPointerLeave={() => setHoverChip(false)}
        aria-label="Hover target for the pointer field"
      >
        Hover me <span aria-hidden="true">↗</span>
      </button>

      <div className="cursor-trail" aria-hidden="true">
        {Array.from({ length: MAX_TRAIL }, (_, index) => (
          <i
            key={index}
            ref={(el) => {
              trailRefs.current[index] = el
            }}
            style={{
              '--i': index,
              opacity: index < trailCount ? Math.max(0.12, 1 - index / trailCount) : 0,
            }}
          />
        ))}
      </div>

      <div ref={ringRef} className={`cursor-ring ${hoverChip ? 'is-hot' : ''}`} aria-hidden="true">
        <span>{hoverChip ? 'HELLO' : mode === 'X-Ray' ? 'LOOK' : 'MOVE'}</span>
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      {ripple && !ripple.ghost ? (
        <span key={ripple.id} className="cursor-ripple" style={{ left: ripple.x, top: ripple.y }} aria-hidden="true" />
      ) : null}

      <span ref={coordsRef} className="cursor-coords" aria-hidden="true">
        X 000 · Y 000
      </span>
      <span className="cursor-mode" aria-hidden="true">
        {mode.toUpperCase()} / LAG {Math.round(lag * 100)}
      </span>
    </div>

    {/* Phase 3 Control Panel */}
    <div className="cursor-controls">
      <div className="cc-control-group">
        <span className="cc-control-label">Lag</span>
        <input
          type="range"
          className="cc-range"
          min={0.01}
          max={0.5}
          step={0.01}
          value={lag}
          onChange={(e) => {
            // In full impl: update values.lag
          }}
        />
        <span className="cc-value">{lag.toFixed(2)}</span>
      </div>
      <div className="cc-control-group">
        <span className="cc-control-label">Trail Count</span>
        <select className="cc-trail-select" onChange={(e) => {
          // In full impl: update values.trail
        }}>
          <option value={10} {(trailCount === 10 && 'selected') || null}>10</option>
          <option value={6} {(trailCount === 6 && 'selected') || null}>6</option>
          <option value={18} {(trailCount === 18 && 'selected') || null}>18</option>
          <option value={MAX_TRAIL} {(trailCount === MAX_TRAIL && 'selected') || null}>MAX</option>
        </select>
      </div>
      <div className="cc-control-group">
        <span className="cc-control-label">Mode</span>
        <select className="cc-mode-select" onChange={(e) => {
          // In full impl: update values.mode
        }}>
          <option value="Aura" {(mode === 'Aura' && 'selected') || null}>Aura</option>
          <option value="X-Ray" {(mode === 'X-Ray' && 'selected') || null}>X-Ray</option>
          <option value="Blend" {(mode === 'Blend' && 'selected') || null}>Blend</option>
        </select>
      </div>
      <div className="cc-control-group">
        <span className="cc-control-label">Blend</span>
        <select className="cc-blend-select" onChange={(e) => {
          // In full impl: update values.blend
        }}>
          <option value="true" {(blend && 'selected') || null}>On</option>
          <option value="false" {(!blend && 'selected') || null}>Off</option>
        </select>
      </div>
      <div className="cc-control-group">
        <span className="cc-control-label">Autopilot</span>
        <select className="cc-autopilot-select" onChange={(e) => {
          // In full impl: update autopilot state
        }}>
          <option value="true">On</option>
          <option value="false">Off</option>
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