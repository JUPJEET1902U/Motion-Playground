import OrbitalCanvas from './OrbitalCanvas.jsx'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'
import { useReducedMotion } from 'motion/react'

export default function OrbitalObject({ values = {}, playing = true, speed = 1, compact = false, chrome = true }) {
  const geometry = values.geometry ?? 'Knot'
  const distortion = values.distortion ?? 0.28
  const spin = values.spin ?? 0.45
  const palette = values.palette ?? 'Aurora'
  const reduced = useReducedMotion()

  return (
    <div className={`exp exp-orbital ${compact ? 'is-compact' : ''} ${chrome ? '' : 'is-bare'}`}>
      <div className="orbital__halo" aria-hidden="true" />
      <div className="orbital__floor" aria-hidden="true" />
      <div className="orbital__grid" aria-hidden="true" />
      <OrbitalCanvas
        geometry={geometry}
        distortion={distortion}
        spin={spin}
        palette={palette}
        playing={playing}
        speed={speed}
      />
      {chrome ? (
        <>
          <div className="orbital__hud orbital__hud--tl">
            <i aria-hidden="true" />
            OBJ—01 / {geometry.toUpperCase()}
          </div>
          <div className="orbital__hud orbital__hud--tr">
            <span>{palette.toUpperCase()}</span>
            <span>GL / {reduced ? 'REDUCED' : 'LIVE'}</span>
          </div>
          <div className="orbital__hud orbital__hud--bl">
            <span>DISTORT</span>
            <span>{Math.round(distortion * 100)}%</span>
          </div>
          <div className="orbital__hint">
            <span className="orbital__hint-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M8 11V7.5a1.5 1.5 0 0 1 3 0V10m0-.5V6a1.5 1.5 0 0 1 3 0v4m0-.5V7a1.5 1.5 0 0 1 3 0v4m0-.5V7a1.5 1.5 0 0 1 3 0v5.5m0-1.5a1.5 1.5 0 0 1 3 0V15c0 3.3-2.7 6-6 6h-1.4a6 6 0 0 1-4.6-2.16L5 14.5a1.55 1.55 0 0 1 2.2-2.2L8 13" />
              </svg>
            </span>
            Drag to rotate · double-click to reset
          </div>
          {/* Phase 3 Control Panel */}
          <div className="orbital-controls">
            <div className="oc-control-group">
              <span className="oc-control-label">Geometry</span>
              <select className="oc-geometry-select" onChange={(e) => {
                // In full impl: update values.geometry
              }}>
                <option value="Knot" {(geometry === 'Knot' && 'selected') || null}>Knot</option>
                <option value="Gem" {(geometry === 'Gem' && 'selected') || null}>Gem</option>
                <option value="Ring" {(geometry === 'Ring' && 'selected') || null}>Ring</option>
                <option value="Torus" {(geometry === 'Torus' && 'selected') || null}>Torus</option>
              </select>
            </div>
            <div className="oc-control-group">
              <span className="oc-control-label">Distortion</span>
              <input
                type="range"
                className="oc-range"
                min={0}
                max={1}
                step={0.05}
                value={distortion}
                onChange={(e) => {
                  // In full impl: update values.distortion
                }}
              />
              <span className="oc-value">{distortion.toFixed(2)}</span>
            </div>
            <div className="oc-control-group">
              <span className="oc-control-label">Spin</span>
              <input
                type="range"
                className="oc-range"
                min={0}
                max={1}
                step={0.01}
                value={spin}
                onChange={(e) => {
                  // In full impl: update values.spin
                }}
              />
              <span className="oc-value">{spin.toFixed(2)}×</span>
            </div>
            <div className="oc-control-group">
              <span className="oc-control-label">Palette</span>
              <select className="oc-palette-select" onChange={(e) => {
                // In full impl: update values.palette
              }}>
                <option value="Aurora" {(palette === 'Aurora' && 'selected') || null}>Aurora</option>
                <option value="Coral" {(palette === 'Coral' && 'selected') || null}>Coral</option>
                <option value="Violet" {(palette === 'Violet' && 'selected') || null}>Violet</option>
                <option value="Cyan" {(palette === 'Cyan' && 'selected') || null}>Cyan</option>
              </select>
            </div>
            <div className="oc-control-group">
              <span className="oc-control-label">Speed</span>
              <input
                type="range"
                className="oc-range"
                min={0.5}
                max={2}
                step={0.1}
                value={speed}
                onChange={(e) => {
                  // In full impl: update values.speed
                }}
              />
              <span className="oc-value">{speed.toFixed(1)}×</span>
            </div>
            {reduced ? (
              <div className="oc-reduced-notice">
                Reduced motion: animation paused. Drag to interact.
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  )
}