import React, { useEffect, useState } from 'react'

// Simple portal transition using GSAP
// On route change, play a radial zoom-out / zoom-in animation

const transitionState = {
  isTransitioning: false,
  fromScale: 1,
  toScale: 1,
  completed: false
}

export default function PortalTransition({ children, onComplete }) {
  const [state, setState] = useState({ ...transitionState })

  // Trigger transition when children change
  useEffect(() => {
    if (state.isTransitioning) return

    setState({ ...state, isTransitioning: true, fromScale: 1 })
    
    const tl = gsap.timeline({
      onComplete: () => {
        setState({
          ...state,
          toScale: 1,
          completed: true
        })
        if (onComplete) onComplete()
      }
    })

    tl.fromTo(
      '.portal-overlay',
      { scale: 1, opacity: 1 },
      { scale: 0.8, opacity: 0 },
      { duration: 0.4 }
    )
    
    // reveal after zoom out
    tl.to(
      '.portal-overlay',
      { scale: 1, opacity: 1 },
      { duration: 0.4, delay: 0.4 }
    )
  }, [children])

  return (
    <div
      className="portal-container"
      onClick={() => setState({ ...transitionState, isTransitioning: false })}
      role="button"
      aria-label="Portal transition area"
    >
      <div className="portal-overlay" />
      {children}
    </div>
  )
}