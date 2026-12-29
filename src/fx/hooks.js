import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)'
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'

function mediaStore(query) {
  const subscribe = (onChange) => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
    const list = window.matchMedia(query)
    list.addEventListener('change', onChange)
    return () => list.removeEventListener('change', onChange)
  }
  const getSnapshot = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : false
  const getServerSnapshot = () => false
  return { subscribe, getSnapshot, getServerSnapshot }
}

const reduceStore = mediaStore(REDUCE_QUERY)
const finePointerStore = mediaStore(FINE_POINTER_QUERY)

function subscribeVisibility(onChange) {
  if (typeof document === 'undefined') return () => {}
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}
const visibilitySnapshot = () => (typeof document === 'undefined' ? true : document.visibilityState !== 'hidden')

/** Live `prefers-reduced-motion` flag. Shared by every NEXORA effect. */
export function useReducedMotion() {
  return useSyncExternalStore(reduceStore.subscribe, reduceStore.getSnapshot, reduceStore.getServerSnapshot)
}

/** True while the tab is visible. Effects pause their frame loops when hidden. */
export function useDocumentVisible() {
  return useSyncExternalStore(subscribeVisibility, visibilitySnapshot, () => true)
}

/** True on mouse/trackpad devices with hover. Effects that need a cursor opt out on touch. */
export function useFinePointer() {
  return useSyncExternalStore(finePointerStore.subscribe, finePointerStore.getSnapshot, finePointerStore.getServerSnapshot)
}

/**
 * Animated count-up that runs once the element scrolls into view.
 * Reduced motion (or no IntersectionObserver) shows the final value immediately.
 */
export function useCountUp(target, { duration = 1400, reduced = false } = {}) {
  const ref = useRef(null)
  const noObserver = typeof IntersectionObserver === 'undefined'
  const [value, setValue] = useState(() => (reduced || noObserver ? target : 0))

  useEffect(() => {
    if (reduced || noObserver) return undefined
    const node = ref.current
    if (!node) return undefined

    let frame = 0
    let started = false
    const run = () => {
      const t0 = performance.now()
      const tick = (now) => {
        const progress = Math.min(1, (now - t0) / duration)
        const eased = 1 - (1 - progress) ** 3
        setValue(Math.round(target * eased))
        if (progress < 1) frame = window.requestAnimationFrame(tick)
      }
      frame = window.requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries[0]?.isIntersecting) return
        started = true
        observer.disconnect()
        run()
      },
      { threshold: 0.35 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
    }
  }, [target, duration, reduced, noObserver])

  return [ref, reduced || noObserver ? target : value]
}
