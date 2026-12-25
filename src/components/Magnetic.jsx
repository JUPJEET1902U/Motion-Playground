import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

/**
 * Wraps any button or link with a spring-loaded magnetic pull.
 * Pointer events are tracked on the element itself, so nearby buttons
 * stay independent and nothing listens to the whole document.
 */
export default function Magnetic({
  children,
  strength = 0.32,
  radius = 110,
  stiffness = 240,
  damping = 18,
  className = '',
  as = 'button',
  ...props
}) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness, damping, mass: 0.5 })
  const springY = useSpring(y, { stiffness, damping, mass: 0.5 })
  const Component = motion[as] ?? motion.button

  const handleMove = (event) => {
    if (reduce || event.pointerType === 'touch') return
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    if (Math.hypot(dx, dy) <= radius) {
      x.set(dx * strength)
      y.set(dy * strength)
    } else {
      x.set(0)
      y.set(0)
    }
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <Component
      ref={ref}
      className={`magnetic ${className}`}
      style={{ x: springX, y: springY }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onBlur={reset}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      {...props}
    >
      {children}
    </Component>
  )
}
