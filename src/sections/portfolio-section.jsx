import { useReducedMotion } from 'motion/react'

export default function PortfolioSection({ items = [], title = 'Portfolio' }) {
  const reduced = useReducedMotion()

  return (
    <section className="portfolio-section" aria-label={title}>
      <div className="portfolio-content">
        <h2 className="portfolio-title">{title}</h2>
        <div className="portfolio-grid">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="portfolio-item"
              style={{ animationDelay: `${index * 0.1}s` }}
              aria-label={item.label}
            >
              <h3 className="portfolio-item-title">{item.title}</h3>
              <p className="portfolio-item-description">{item.description}</p>
            </div>
          ))}
        </div>
        {reduced ? (
          <p className="portfolio-reduced-notice">Reduced motion mode: reduced animation effects</span>
        ) : null}
      </div>
    </section>
  )
}