import { useEffect, useRef } from 'react'
import lottie from 'lottie-web/build/player/lottie_light'
import lottieMark from '../data/lottieMark.js'

/**
 * Small looping Lottie mark. The JSON lives in data/lottieMark.js so the
 * animation ships with the bundle and needs no network request.
 */
export default function LottieMark({ size = 40, className = '', label = 'Live animation' }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animation = lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: !reduced,
      animationData: lottieMark,
      rendererSettings: {
        preserveAspectRatio: 'xMidYMid meet',
        progressiveLoad: false,
      },
    })
    if (reduced) animation.goToAndStop(30, true)
    return () => animation.destroy()
  }, [])

  return (
    <span
      ref={containerRef}
      className={`lottie-mark ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    />
  )
}
