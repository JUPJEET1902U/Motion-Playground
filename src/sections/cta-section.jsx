import { useReducedMotion } from 'motion/react'

export default function CTAMission({ title = 'Get Started', description = 'Begin your animation journey today.', primaryCTA = 'Get Started', secondaryCTA = 'Learn More' }) {
  const reduced = useReducedMotion()

  return (
    <section className="cta-section" aria-label="Call to action">
      <div className="cta-content">
        <h2 className="cta-title">{title}</h2>
        <p className="cta-description">{description}</p>
        <div className="cta-buttons">
          <button className="cta-primary">{primaryCTA}</button>
          <button className="cta-secondary">{secondaryCTA}</button>
        </div>
      </div>
      {reduced ? (
        <p className="cta-reduced-notice">Reduced motion mode: button animations paused</span>
      ) : null}
    </section>
  )
}