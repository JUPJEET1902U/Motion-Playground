import React, { useEffect } from 'react'
import { useInViewport } from '../hooks/useInViewport'
import { gsap } from 'gsap'

export default function ScrollReveals({ reduce }) {
  const [itemsRefs] = useState(() => [
    document.querySelector('.home-hero-text'),
    document.querySelector('.bento-card'),
    document.querySelector('.craft__card'),
  ].filter(Boolean))

  useEffect(() => {
    if (reduce) return undefined

    if (!itemsRefs.length) return undefined

    const ctx = gsap.context(() => {
      itemsRefs.forEach((el, i) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out',
          }
        )
      })
    })

    return () => ctx.revert()
  }, [reduce, itemsRefs])

  return null
}