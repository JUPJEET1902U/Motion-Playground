import { useEffect, useState } from 'react'

/**
 * Tracks whether an element is near the viewport.
 * Used by WebGL stages so off-screen canvases stop rendering.
 */
export function useIsVisible(ref, rootMargin = '120px') {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return visible
}
