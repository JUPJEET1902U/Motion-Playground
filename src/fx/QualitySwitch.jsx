import { useSyncExternalStore } from 'react'
import { QUALITY_MODES, QUALITY_MODE_ORDER, getQualityMode, setQualityMode, subscribeQualityMode } from '../graphics/quality.js'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'

/**
 * QualitySwitch — Eco / Balanced / Ultra / Auto selector backed by the shared
 * graphics quality store. Every WebGL effect and preview reads the same tier.
 */
export default function QualitySwitch({ compact = false }) {
  const mode = useSyncExternalStore(subscribeQualityMode, getQualityMode, getQualityMode)
  const quality = useGraphicsQuality()
  const active = QUALITY_MODES[mode] || QUALITY_MODES.auto

  return (
    <div
      className={`nx-quality ${compact ? 'is-compact' : ''}`}
      data-fx="quality-switch"
      data-mode={mode}
      data-tier={quality.tier}
    >
      <div className="nx-quality__head">
        <span className="nx-quality__label">Graphics quality</span>
        <span className="nx-quality__status" role="status" aria-live="polite">
          Active tier: {quality.label} · {quality.particles.toLocaleString('en-US')} particles
        </span>
      </div>
      <div className="nx-quality__modes" role="group" aria-label="Graphics quality mode">
        {QUALITY_MODE_ORDER.map((id) => {
          const entry = QUALITY_MODES[id]
          return (
            <button
              key={id}
              type="button"
              className={`nx-quality__btn ${mode === id ? 'is-active' : ''}`}
              aria-pressed={mode === id}
              title={entry.description}
              onClick={() => setQualityMode(id)}
            >
              {entry.label}
            </button>
          )
        })}
      </div>
      {compact ? null : <p className="nx-quality__desc">{active.description}</p>}
    </div>
  )
}
