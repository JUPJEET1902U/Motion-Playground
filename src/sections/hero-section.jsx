import { useReducedMotion } from 'motion/react'

export default function HeroSection({ title = 'Motion Playground', subtitle = 'Animate. Create. Inspire.' }) {
  const reduced = useReducedMotion()

  return (
    <section className="hero-section" aria-label="Hero section">
      <div className="hero-content">
        <h1 className="hero-title">{title}</h1>
        <p className="hero-subtitle">{subtitle}</p>
        {reduced ? (
          <p className="hero-reduced-notice">Reduced motion mode: animations paused</span>
        ) : null}
      </div>
    </section>
  )
}