import React, { useRef, useEffect, useState } from 'react'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'

export default function HolographicCards({ reduce }) {
  const containerRef = useRef(null)
  const [tiltX, setTiltX] = useState(0)
  const [tiltY, setTiltY] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      setTiltX((y - 0.5) * 15)
      setTiltY((0.5 - x) * 15)
    }
    container.addEventListener('mousemove', handleMouseMove)
    return () => container.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div
      ref={containerRef}
      className="holographic-cards"
      style={{ transform: `perspective(500px) rotateX(${tiltY}deg) rotateY(${tiltX}deg)` }}
      aria-label="Holographic interface cards"
    >
      {/* Three card panels */}
      <div className="card card--1" aria-label="Card 1" />
      <div className="card card--2" aria-label="Card 2" />
      <div className="card card--3" aria-label="Card 3" />
    </div>
  )
}