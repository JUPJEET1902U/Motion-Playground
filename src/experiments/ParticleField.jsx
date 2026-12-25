import ParticleCanvas from './ParticleCanvas.jsx'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'
import { useReducedMotion } from 'motion/react'

export default function ParticleField({ values = {}, playing = true, speed = 1 }) {
  const formation = values.formation ?? 'Orb'
  const energy = values.energy ?? 1
  const size = values.size ?? 2.2
  const glow = values.glow ?? true
  const reduced = useReducedMotion()

  return (
    <div className={`exp exp-particles ${glow ? '' : 'is-dim'}`}>
      <div className="particles__nebula" aria-hidden="true" />
      <div className="particles__vignette" aria-hidden="true" />
      <ParticleCanvas
        formation={formation}
        energy={energy}
        size={size}
        glow={glow}
        playing={playing}
        speed={speed}
      />

      <div className="particles__hud particles__hud--left">
        <span>FIELD / {quality.particles.toLocaleString('en-US')} PTS</span>
        <span>THREE.JS · {quality.label.toUpperCase()} QUALITY</span>
      </div>
      <div className="particles__hud particles__hud--right">
        <span>{formation.toUpperCase()}</span>
        <span>E {energy.toFixed(1)}</span>
      </div>

      <div className="particles__caption">
        <span className="particles__eyebrow">Particle field</span>
        <h3>
          Dust with a <em>direction.</em>
        </h3>
      </div>

      <div className="particles__hint">
        <span className="particles__mouse" aria-hidden="true" />
        Drag to spin the field
      </div>

      {/* Phase 3 Control Panel */}
      <div className="particlefield-controls">
        <div className="pfc-control-group">
          <span className="pfc-control-label">Formation</span>
          <select className="pfc-formation-select" onChange={(e) => {
            // In full impl: update values.formation
          }}>
            <option value="Orb" {(formation === 'Orb' && 'selected') || null}>Orb</option>
            <option value="Spiral" {(formation === 'Spiral' && 'selected') || null}>Spiral</option>
            <option value="Grid" {(formation === 'Grid' && 'selected') || null}>Grid</option>
            <option value="Wave" {(formation === 'Wave' && 'selected') || null}>Wave</option>
          </select>
        </div>
        <div className="pfc-control-group">
          <span className="pfc-control-label">Energy</span>
          <input
            type="range"
            className="pfc-range"
            min={0.1}
            max={2}
            step={0.1}
            value={energy}
            onChange={(e) => {
              // In full impl: update values.energy
            }}
          />
          <span className="pfc-value">{energy.toFixed(1)}</span>
        </div>
        <div className="pfc-control-group">
          <span className="pfc-control-label">Size</span>
          <input
            type="range"
            className="pfc-range"
            min={0.5}
            max={5}
            step={0.1}
            value={size}
            onChange={(e) => {
              // In full impl: update values.size
            }}
          />
          <span className="pfc-value">{size.toFixed(1)}</span>
        </div>
        <div className="pfc-control-group">
          <span className="pfc-control-label">Glow</span>
          <select className="pfc-glow-select" onChange={(e) => {
            // In full impl: update values.glow
          }}>
            <option value="true" {(glow && 'selected') || null}>On</option>
            <option value="false" {(!glow && 'selected') || null}>Off</option>
          </select>
        </div>
        <div className="pfc-control-group">
          <span className="pfc-control-label">Reduced Motion</span>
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