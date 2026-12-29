import { useRef } from 'react'
import Magnetic from '../components/Magnetic.jsx'
import { ArrowUpRight } from '../components/Icons.jsx'
import { useSite } from '../context/SiteContext.js'
import { useInViewport } from '../hooks/useInViewport.js'
import { useReducedMotion } from './hooks.js'

/**
 * HolographicCards — glass interface cards with 3D tilt, a cursor-following border light,
 * animated scan lines and a magnetic CTA. Effects pause when the grid leaves the viewport
 * and collapse to a static card under prefers-reduced-motion.
 */
export default function HolographicCards({ items = [], className = '' }) {
  const gridRef = useRef(null)
  const reduced = useReducedMotion()
  const inView = useInViewport(gridRef, { rootMargin: '100px' })
  const { navigate } = useSite()
  const idle = reduced || !inView

  const handleMove = (event) => {
    if (event.pointerType === 'touch') return
    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    if (reduced) return
    card.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`)
    card.style.setProperty('--rx', `${((0.5 - py) * 9).toFixed(2)}deg`)
  }

  const handleLeave = (event) => {
    const card = event.currentTarget
    card.style.setProperty('--rx', '0deg')
    card.style.setProperty('--ry', '0deg')
    card.style.setProperty('--mx', '50%')
    card.style.setProperty('--my', '0%')
  }

  return (
    <div
      ref={gridRef}
      className={`nx-holo-grid ${idle ? 'is-idle' : ''} ${className}`}
      data-fx="holo-cards"
      data-state={reduced ? 'reduced-motion' : inView ? 'active' : 'paused'}
    >
      {items.map((item, index) => (
        <article
          key={item.title}
          className="nx-holo-card"
          data-holo-card={item.to}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
        >
          <span className="nx-holo-card__border" aria-hidden="true" />
          <span className="nx-holo-card__scan" aria-hidden="true" />
          <div className="nx-holo-card__head">
            <span className="nx-holo-card__no">{String(index + 1).padStart(2, '0')}</span>
            <span className="nx-holo-card__meta">{item.meta}</span>
          </div>
          <h3 className="nx-holo-card__title">{item.title}</h3>
          <p className="nx-holo-card__copy">{item.copy}</p>
          <div className="nx-holo-card__foot">
            <Magnetic
              as="a"
              href={`#${item.to}`}
              className="btn btn--grad btn--sm nx-holo-card__cta"
              strength={0.24}
              radius={110}
              onClick={(event) => {
                event.preventDefault()
                navigate(item.to)
              }}
            >
              {item.cta}
              <ArrowUpRight size={15} />
            </Magnetic>
            {item.stat ? <span className="nx-holo-card__stat">{item.stat}</span> : null}
          </div>
        </article>
      ))}
    </div>
  )
}
