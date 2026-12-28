import React, { useEffect, useRef, useState } from 'react'

// Cursor glow – a soft violet/cyan spotlight that follows the pointer
// Disabled on touch devices
export default function CursorGlow({ reduce }) {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  if (reduce || isTouch) return null

  const containerRef = useRef(null)
  const [glowX, setGlowX] = useState(0)
  const [glowY, setGlowY] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let mouseX = 0
    let mouseY = 0

    const updateGlow = () => {
      setGlowX(mouseX)
      setGlowY(mouseY)
    }

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect()
      mouseX = (e.clientX - rect.left) / rect.width
      mouseY = (e.clientY - rect.top) / rect.height
      updateGlow()
    }

    container.addEventListener('mousemove', handleMouseMove)
    container.addEventListener('mouseleave', () => {
      mouseX = 0.5
      mouseY = 0.5
      updateGlow()
    })

    return () => {
      container.removeEventListener('mousemove', handleMouseMove)
    }
  }, [reduce])

  return (
    <div
      ref={containerRef}
      className="cursor-glow"
      aria-label="Cursor glow effect"
      style={{
        left: `${glowX * 100}%`,
        top: `${glowY * 100}%`
      }}
    />
  )
}