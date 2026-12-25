import ParticleCanvas from './ParticleCanvas.jsx'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'

export default function ParticleField({ values = {}, playing = true, speed = 1 }) {
  const formation = values.formation ?? 'Orb'
  const energy = values.energy ?? 1
  const size = values.size ?? 2.2
  const glow = values.glow ?? true
  const quality = useGraphicsQuality()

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
    </div>
  )
}
