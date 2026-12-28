import { useEffect, useState } from 'react'

/**
 * Tracks whether an element is near the viewport. Used to mount live previews
 * lazily and to unmount WebGL/canvas previews once they scroll away, keeping
 * the number of simultaneously animating components small.
 */
export function useInViewport(ref, { rootMargin = '160px', once = false, threshold = 0 } = {}) {
  // Without IntersectionObserver (very old browsers / SSR) treat content as visible.
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        setInView(entry.isIntersecting)
        if (once && entry.isIntersecting) observer.disconnect()
      },
      { rootMargin, threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, rootMargin, once, threshold])

  return inView
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
