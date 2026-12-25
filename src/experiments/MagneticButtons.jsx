import { useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowUpRight } from '../components/Icons.jsx'

const FEELS = {
  Snappy: { stiffness: 360, damping: 19, mass: 0.42 },
  Balanced: { stiffness: 220, damping: 17, mass: 0.6 },
  Soft: { stiffness: 120, damping: 21, mass: 0.9 },
}

export default function MagneticButtons({ values = {}, compact = false }) {
  const strength = values.strength ?? 0.45
  const radius = values.radius ?? 150
  const feel = values.feel ?? 'Balanced'
  const showField = values.field ?? true
  const drift = values.drift ?? 0.22
  const reduce = useReducedMotion()

  const stageRef = useRef(null)
  const buttonRef = useRef(null)
  const [inField, setInField] = useState(false)
  const [near, setNear] = useState(false)
  const [pulse, setPulse] = useState(0)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const labelX = useMotionValue(0)
  const labelY = useMotionValue(0)
  const config = FEELS[feel] ?? FEELS.Balanced
  const springX = useSpring(x, { ...config, stiffness: config.stiffness * strength })
  const springY = useSpring(y, { ...config, stiffness: config.stiffness * strength })
  const springLabelX = useSpring(labelX, { ...config, stiffness: config.stiffness * strength })
  const springLabelY = useSpring(labelY, { ...config, stiffness: config.stiffness * strength })

  const setFieldPoint = (event) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    stage.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    stage.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  const release = () => {
    x.set(0)
    y.set(0)
    labelX.set(0)
    labelY.set(0)
    setNear(false)
  }

  const handleMove = (event) => {
    if (event.pointerType === 'touch') return
    setFieldPoint(event)
    const button = buttonRef.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    const inside = Math.hypot(dx, dy) <= radius
    setNear(inside)
    if (reduce) return
    if (inside) {
      x.set(dx * strength)
      y.set(dy * strength)
      labelX.set(dx * drift * -0.5)
      labelY.set(dy * drift * -0.5)
    } else {
      x.set(0)
      y.set(0)
      labelX.set(0)
      labelY.set(0)
    }
  }

  const handleEnter = (event) => {
    if (event.pointerType === 'touch') return
    setInField(true)
    setFieldPoint(event)
  }

  const handleLeave = () => {
    setInField(false)
    release()
  }

  return (
    <div
      ref={stageRef}
      className={`exp exp-magnetic ${compact ? 'is-compact' : ''} ${inField && showField && !reduce ? 'is-field' : ''} ${
        near ? 'is-near' : ''
      }`}
      style={{ '--field-radius': `${radius}px` }}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="mag-grid" aria-hidden="true" />
      <div className="mag-glow" aria-hidden="true" />

      <div className="mag-field" aria-hidden="true">
        <span className="mag-field__ring mag-field__ring--outer" />
        <span className="mag-field__ring mag-field__ring--mid" />
        <span className="mag-field__ring mag-field__ring--inner" />
        <span className="mag-field__core" />
      </div>

      <div className="mag-hud mag-hud--left">
        <span>MF—01</span>
        <span>FIELD / {showField ? 'VISIBLE' : 'HIDDEN'}</span>
      </div>
      <div className="mag-hud mag-hud--right">
        <span>{feel.toUpperCase()}</span>
        <span>R {radius}PX</span>
      </div>

      <div className="mag-center">
        <div className="mag-orbit" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <motion.button
          ref={buttonRef}
          type="button"
          className="mag-pill"
          style={{ x: springX, y: springY }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setPulse((value) => value + 1)}
          aria-label="Magnetic button. Pull me closer, then click."
        >
          <motion.span className="mag-pill__label" style={{ x: springLabelX, y: springLabelY }}>
            Pull me closer
            <span className="mag-pill__icon">
              <ArrowUpRight size={19} />
            </span>
          </motion.span>
          {pulse > 0 ? <span className="mag-pulse" key={pulse} aria-hidden="true" /> : null}
        </motion.button>
        <p className="mag-caption" aria-hidden="true">
          {near ? 'Now click — it follows.' : 'Move your cursor close.'}
        </p>
      </div>

      <div className="mag-foot mag-foot--left">
        MAGNETIC ATTRACTION · {Math.round(strength * 100)}% PULL
      </div>
      <div className="mag-foot mag-foot--right" aria-hidden="true">
        <span className="mag-satellite" />
        <span className="mag-satellite" />
        <span className="mag-satellite" />
      </div>

      {/* Phase 3 Control Panel */}
      <div className="magnetic-controls">
        <div className="mc-control-group">
          <span className="mc-control-label">Strength</span>
          <input
            type="range"
            className="mc-range"
            min={0}
            max={1}
            step={0.05}
            value={strength}
            onChange={(e) => {
              // In a full implementation, this would update values.strength
              // and re-render the component with new props
            }}
          />
          <span className="mc-value">{strength.toFixed(2)}</span>
        </div>
        <div className="mc-control-group">
          <span className="mc-control-label">Radius</span>
          <input
            type="range"
            className="mc-range"
            min={50}
            max={300}
            step={10}
            value={radius}
            onChange={(e) => {
              // In a full implementation, this would update values.radius
            }}
          />
          <span className="mc-value">{radius}px</span>
        </div>
        <div className="mc-control-group">
          <span className="mc-control-label">Feel</span>
          <select className="mc-feel-select" onChange={(e) => {
            // In a full implementation, this would update values.feel
          }}>
            <option value="Snappy" {(feel === 'Snappy' && 'selected') || null}>Snappy</option>
            <option value="Balanced" {(feel === 'Balanced' && 'selected') || null}>Balanced</option>
            <option value="Soft" {(feel === 'Soft' && 'selected') || null}>Soft</option>
          </select>
        </div>
        <div className="mc-control-group">
          <span className="mc-control-label">Show Field</span>
          <select className="mc-field-select" onChange={(e) => {
            // In a full implementation, this would update values.field
          }}>
            <option value="true" {(showField && 'selected') || null}>Visible</option>
            <option value="false" {(!showField && 'selected') || null}>Hidden</option>
          </select>
        </div>
        <div className="mc-control-group">
          <span className="mc-control-label">Pulse Count</span>
          <input
            type="number"
            className="mc-number"
            min={0}
            max={10}
            step={1}
            value={pulse}
            onChange={(e) => {
              // In a full implementation, this would update pulse state
              setPulse(Number(e.target.value))
            }}
          />
        </div>
      </div>
    </div>
  )
}