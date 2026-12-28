import { useEffect, useRef } from 'react'

/**
 * NEXORA Logo mark – a geometric “N” built from two vertical bars and a diagonal,
 * with a violet-to-cyan gradient and a subtle cyan highlight at the bar ends.
 * 
 * Two animation modes:
 *  – ‘assemble’ (default): the N builds from illuminated fragments,
 *                       then a cyan energy pulse runs through it,
 *                       followed by a soft violet glow.
 *  – ‘pulse’: just the cyan energy pulse loop.
 */
export default function LogoMark({ size = 40, mode = 'assemble', className = '', label = 'NEXORA' }) {
  const svgRef = useRef(null)
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      // static fallback: just show the final N in violet/cyan
      svg.innerHTML = ''
      return undefined
    }

    const namespace = 'http://www.w3.org/2000/svg'
    const width = Number(size)
    const height = Number(size)

    // If we're in assemble mode, create the animated segments;
    // otherwise just draw the static N.
    if (mode === 'assemble') {
      // cleanup
      svg.innerHTML = ''
      const g = document.createElementNS(namespace, 'g')
      svg.appendChild(g)

      // bar 1 (left) – fades in violet
      const bar1 = document.createElementNS(namespace, 'rect')
      bar1.setAttribute('x', Math.round(width * 0.15) - 2)
      bar1.setAttribute('y', 0)
      bar1.setAttribute('width', Math.round(width * 0.12))
      bar1.setAttribute('height', height)
      bar1.setAttribute('fill', 'var(--violet)')
      bar1.setAttribute('opacity', 0)
      g.appendChild(bar1)

      // bar 2 (right) – fades in cyan
      const bar2 = document.createElementNS(namespace, 'rect')
      bar2.setAttribute('x', Math.round(width * 0.55) - 2)
      bar2.setAttribute('y', 0)
      bar2.setAttribute('width', Math.round(width * 0.12))
      bar2.setAttribute('height', height)
      bar2.setAttribute('fill', 'var(--cyan)')
      bar2.setAttribute('opacity', 0)
      g.appendChild(bar2)

      // diagonal – starts invisible, then draws
      const diag = document.createElementNS(namespace, 'path')
      diag.setAttribute('fill', 'none')
      diag.setAttribute('stroke', 'var(--cyan)')
      diag.setAttribute('stroke-width', Math.max(2, Math.round(width * 0.02)))
      g.appendChild(diag)

      // animate bars in
      bar1.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' })
      bar2.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' }, 600)

      // draw the diagonal after a short delay
      setTimeout(() => {
        const d = `M ${Math.round(width * 0.15)} ${height / 2}
                   L ${Math.round(width * 0.85)} ${height / 2}`
        diag.setAttribute('d', d)
      }, 800)

      // cyan energy pulse after bars are visible
      setTimeout(() => {
        const pulse = document.createElementNS(namespace, 'circle')
        pulse.setAttribute('cx', width / 2)
        pulse.setAttribute('cy', height / 2)
        pulse.setAttribute('r', 0)
        pulse.setAttribute('fill', 'var(--cyan)')
        pulse.setAttribute('opacity', 0.4)
        g.appendChild(pulse)
        pulse.animate(
          [{ opacity: 0.4, r: 0 }, { opacity: 0, r: width / 2 + 20 }],
          { duration: 1200, easing: 'ease-out' }
        )
      }, 1400)
    } else {
      // static pulse mode – just violet N with a cyan edge glow simulated via rects
      svg.innerHTML = ''
      const g = document.createElementNS(namespace, 'g')
      svg.appendChild(g)

      // violet bar 1
      const bar1 = document.createElementNS(namespace, 'rect')
      bar1.setAttribute('x', Math.round(width * 0.15) - 2)
      bar1.setAttribute('y', 0)
      bar1.setAttribute('width', Math.round(width * 0.12))
      bar1.setAttribute('height', height)
      bar1.setAttribute('fill', 'var(--violet)')
      g.appendChild(bar1)

      // cyan bar 2
      const bar2 = document.createElementNS(namespace, 'rect')
      bar2.setAttribute('x', Math.round(width * 0.55) - 2)
      bar2.setAttribute('y', 0)
      bar2.setAttribute('width', Math.round(width * 0.12))
      bar2.setAttribute('height', height)
      bar2.setAttribute('fill', 'var(--cyan)')
      g.appendChild(bar2)

      // diagonal
      const diag = document.createElementNS(namespace, 'path')
      const d = `M ${Math.round(width * 0.15)} ${height / 2}
                 L ${Math.round(width * 0.85)} ${height / 2}`
      diag.setAttribute('fill', 'none')
      diag.setAttribute('stroke', 'var(--cyan)')
      diag.setAttribute('stroke-width', Math.max(2, Math.round(width * 0.02)))
      g.appendChild(diag)
    }
  }, [])

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 {width} {height}"
      className={className}
      aria-label={label}
    >
      <title>{label}</title>
    </svg>
  )
}