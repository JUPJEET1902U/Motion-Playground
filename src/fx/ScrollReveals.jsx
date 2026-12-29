import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './hooks.js'

gsap.registerPlugin(ScrollTrigger)

/**
 * ScrollReveals — GSAP ScrollTrigger staggered text and card reveals.
 *
 * Add `data-nx-reveal` to an element for a single fade-up, or `data-nx-stagger`
 * on a container to stagger its direct children. The optional attribute value is
 * a delay in seconds. Content is fully visible without JS or with reduced motion.
 */
export function useScrollReveals(scopeRef, { enabled = true } = {}) {
  const reduced = useReducedMotion()

  useEffect(() => {
    const scope = scopeRef.current
    if (!scope || reduced || !enabled) return undefined

    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-nx-reveal]').forEach((element) => {
        const delay = Number(element.getAttribute('data-nx-reveal')) || 0
        gsap.fromTo(
          element,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            delay,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 90%', once: true },
          },
        )
      })

      gsap.utils.toArray('[data-nx-stagger]').forEach((group) => {
        const children = Array.from(group.children)
        if (!children.length) return
        gsap.fromTo(
          children,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
          },
        )
      })

      ScrollTrigger.refresh()
    }, scope)

    return () => ctx.revert()
  }, [scopeRef, reduced, enabled])
}

export default useScrollReveals
