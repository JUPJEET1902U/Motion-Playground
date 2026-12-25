import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { Pause, Play, Replay } from '../components/Icons.jsx'

const EASES = {
  Smooth: [0.65, 0, 0.35, 1],
  Snappy: [0.16, 1, 0.3, 1],
  Elastic: [0.34, 1.42, 0.64, 1],
}

const PATHS = {
  'Figure 8': {
    x: [0, 128, 0, -128, 0],
    y: [0, -62, 0, 62, 0],
    rotate: [0, 28, 0, -28, 0],
    scale: [1, 1.12, 0.94, 1.12, 1],
  },
  Orbit: {
    x: [0, 132, 0, -132, 0],
    y: [-54, 0, 54, 0, -54],
    rotate: [0, 90, 180, 270, 360],
    scale: [1, 1.1, 1, 1.1, 1],
  },
  Zigzag: {
    x: [-140, -70, 0, 70, 140, 0, -140],
    y: [28, -52, 38, -52, 28, -12, 28],
    rotate: [-16, 16, -16, 16, -16, 16, -16],
    scale: [1, 1.1, 1, 1.1, 1, 1.06, 1],
  },
}

function buildKeyframes(path, unit) {
  const source = PATHS[path] ?? PATHS['Figure 8']
  return {
    x: source.x.map((value) => value * unit),
    y: source.y.map((value) => value * unit),
    rotate: source.rotate,
    scale: source.scale,
  }
}

export default function TimelineConsole({ values = {}, playing = true, speed = 1, onTogglePlay }) {
  const path = values.path ?? 'Figure 8'
  const duration = values.duration ?? 2.8
  const easing = values.easing ?? 'Smooth'
  const loop = values.loop ?? true
  const reduced = Boolean(useReducedMotion())

  const [unit, setUnit] = useState(1)
  const [ended, setEnded] = useState(false)
  const [runKey, setRunKey] = useState(0)
  const [internalPlaying, setInternalPlaying] = useState(true)
  const isPlaying = onTogglePlay ? playing : internalPlaying

  const rootRef = useRef(null)
  const actorRef = useRef(null)
  const railFillRef = useRef(null)
  const railHandleRef = useRef(null)
  const timeRef = useRef(null)
  const scrubRef = useRef(null)
  const controlRef = useRef(null)
  const scrubbingRef = useRef(false)
  const wasPlayingRef = useRef(true)

  const settingsRef = useRef({ duration, loop, speed, isPlaying, reduced, path, easing })
  useEffect(() => {
    settingsRef.current = { duration, loop, speed, isPlaying, reduced, path, easing }
  })

  const togglePlay = () => {
    if (onTogglePlay) onTogglePlay()
    else setInternalPlaying((value) => !value)
  }

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const measure = () => {
      const width = root.clientWidth
      const height = root.clientHeight
      if (!width || !height) return
      const next = Number(Math.min(1, Math.max(0.48, width / 640, (height - 120) / 460)).toFixed(3))
      setUnit((previous) => (Math.abs(previous - next) > 0.012 ? next : previous))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const actor = actorRef.current
    if (!actor) return undefined
    controlRef.current?.stop()
    setEnded(false)

    let controls
    try {
      controls = animate(actor, buildKeyframes(path, unit), {
        duration,
        ease: EASES[easing] ?? EASES.Smooth,
        repeat: loop ? Infinity : 0,
        repeatType: 'loop',
        onComplete: () => {
          if (!settingsRef.current.loop) setEnded(true)
        },
      })
    } catch {
      return undefined
    }

    controlRef.current = controls
    controls.speed = settingsRef.current.speed
    if (!settingsRef.current.isPlaying || settingsRef.current.reduced) controls.pause()

    return () => {
      controls.stop()
      if (controlRef.current === controls) controlRef.current = null
    }
  }, [path, duration, easing, loop, unit, runKey, reduced])

  useEffect(() => {
    const controls = controlRef.current
    if (!controls) return
    controls.speed = speed
    if (isPlaying && !ended && !reduced) controls.play()
    else controls.pause()
  }, [isPlaying, speed, ended, reduced, path, duration, easing, loop, unit, runKey])

  useEffect(() => {
    let rafId = 0
    const tick = () => {
      rafId = window.requestAnimationFrame(tick)
      const controls = controlRef.current
      if (!controls) return
      const live = settingsRef.current
      const total = Math.max(0.1, live.duration)
      const raw = Number.isFinite(controls.time) ? controls.time : 0
      const local = live.loop ? ((raw % total) + total) % total : Math.min(Math.max(raw, 0), total)
      const progress = Math.min(1, Math.max(0, local / total))
      if (railFillRef.current) railFillRef.current.style.transform = `scaleX(${progress})`
      if (railHandleRef.current) railHandleRef.current.style.left = `${(progress * 100).toFixed(2)}%`
      if (timeRef.current) timeRef.current.textContent = local.toFixed(2)
      if (!scrubbingRef.current && scrubRef.current) scrubRef.current.value = String(Math.round(progress * 1000))
    }
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const handleToggle = () => {
    if (ended) {
      // A finished Motion animation will not replay reliably from play(), so mount a
      // fresh animation and let its creation effect resume at t = 0.
      setEnded(false)
      setRunKey((key) => key + 1)
      if (!isPlaying) togglePlay()
      return
    }
    togglePlay()
  }

  const handleScrubStart = () => {
    scrubbingRef.current = true
    wasPlayingRef.current = isPlaying
    controlRef.current?.pause()
  }

  const handleScrubChange = (event) => {
    const value = Number(event.target.value) / 1000
    const controls = controlRef.current
    if (!controls) return
    controls.time = value * duration
    if (ended) setEnded(false)
    if (railFillRef.current) railFillRef.current.style.transform = `scaleX(${value})`
    if (railHandleRef.current) railHandleRef.current.style.left = `${(value * 100).toFixed(2)}%`
    if (timeRef.current) timeRef.current.textContent = (value * duration).toFixed(2)
  }

  const handleScrubEnd = () => {
    if (!scrubbingRef.current) return
    scrubbingRef.current = false
    const controls = controlRef.current
    if (!controls) return
    if (wasPlayingRef.current && !reduced) controls.play()
    else controls.pause()
  }

  const playingNow = isPlaying && !ended && !reduced

  return (
    <div ref={rootRef} className={`exp exp-console ${ended ? 'is-ended' : ''}`}>
      <div className="tc-grid" aria-hidden="true" />
      <div className="tc-glow" aria-hidden="true" />
      <div className="tc-orbit" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="tc-hud tc-hud--left">
        <span>MOTION CONSOLE</span>
        <span>KEYFRAME SCRUBBER</span>
      </div>
      <div className="tc-hud tc-hud--right">
        <span>{path.toUpperCase()}</span>
        <span>{easing.toUpperCase()}</span>
      </div>

      {/* Phase 3 Control Panel */}
      <div className="timeline-controls">
        <div className="tc-control-group">
          <span className="tc-control-label">Path</span>
          <select className="tc-path-select" onChange={(e) => {
            // In full impl: update values.path
          }}>
            <option value="Figure 8" {(path === 'Figure 8' && 'selected') || null}>Figure 8</option>
            <option value="Orbit" {(path === 'Orbit' && 'selected') || null}>Orbit</option>
            <option value="Zigzag" {(path === 'Zigzag' && 'selected') || null}>Zigzag</option>
          </select>
        </div>
        <div className="tc-control-group">
          <span className="tc-control-label">Easing</span>
          <select className="tc-easing-select" onChange={(e) => {
            // In full impl: update values.easing
          }}>
            <option value="Smooth" {(easing === 'Smooth' && 'selected') || null}>Smooth</option>
            <option value="Snappy" {(easing === 'Snappy' && 'selected') || null}>Snappy</option>
            <option value="Elastic" {(easing === 'Elastic' && 'selected') || null}>Elastic</option>
          </select>
        </div>
        <div className="tc-control-group">
          <span className="tc-control-label">Duration</span>
          <input
            type="range"
            className="tc-range"
            min={0.5}
            max={10}
            step={0.1}
            value={duration}
            onChange={(e) => {
              // In full impl: update values.duration
            }}
          />
          <span className="tc-value">{duration.toFixed(1)}s</span>
        </div>
        <div className="tc-control-group">
          <span className="tc-control-label">Speed</span>
          <input
            type="range"
            className="tc-range"
            min={0.5}
            max={3}
            step={0.1}
            value={speed}
            onChange={(e) => {
              // In full impl: update values.speed
            }}
          />
          <span className="tc-value">{speed.toFixed(1)}×</span>
        </div>
        <div className="tc-control-group">
          <span className="tc-control-label">Loop</span>
          <select className="tc-loop-select" onChange={(e) => {
            // In full impl: update values.loop
          }}>
            <option value="true" {(loop && 'selected') || null}>On</option>
            <option value="false" {(!loop && 'selected') || null}>Off</option>
          </select>
        </div>
        <div className="tc-control-group">
          <span className="tc-control-label">Reduced Motion</span>
          {reduced ? (
            <span>Paused — respects prefers-reduced-motion</span>
          ) : (
            <span>Active</span>
          )}
        </div>
      </div>

      <div className="tc-panel">
        <button
          type="button"
          className="tc-play"
          onClick={handleToggle}
          aria-label={ended ? 'Replay animation' : playingNow ? 'Pause animation' : 'Play animation'}
        >
          {ended ? <Replay size={17} /> : playingNow ? <Pause size={15} /> : <Play size={15} />}
        </button>

        <div className="tc-times" aria-hidden="true">
          <span ref={timeRef}>0.00</span>
          <span>/ {duration.toFixed(2)}s</span>
        </div>

        <div className="tc-track">
          <div className="tc-rail" aria-hidden="true">
            <span ref={railFillRef} className="tc-rail__fill" />
            <i ref={railHandleRef} className="tc-rail__handle" />
            {[0, 0.25, 0.5, 0.75, 1].map((point) => (
              <b key={point} className="tc-key" style={{ left: `${point * 100}%` }} />
            ))}
          </div>
          <input
            ref={scrubRef}
            type="range"
            min="0"
            max="1000"
            step="1"
            defaultValue="0"
            aria-label="Scrub the animation timeline"
            onPointerDown={handleScrubStart}
            onPointerUp={handleScrubEnd}
            onPointerCancel={handleScrubEnd}
            onBlur={handleScrubEnd}
            onChange={handleScrubChange}
          />
        </div>

        <span className="tc-state" aria-live="off">
          {ended ? 'ENDED' : playingNow ? 'PLAYING' : 'PAUSED'} <i>·</i> {speed}X
        </span>
      </div>

      <span className="tc-hint" aria-hidden="true">
        Drag the rail to scrub every keyframe
      </span>
    </div>
  )
}