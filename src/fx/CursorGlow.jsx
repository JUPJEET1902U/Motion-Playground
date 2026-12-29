import { useEffect, useRef } from 'react'
import { useDocumentVisible, useFinePointer, useReducedMotion } from './hooks.js'

/**
 * CursorGlow — a soft violet/cyan spotlight that trails a mouse cursor.
 * Disabled on touch devices, under reduced motion and while the tab is hidden.
 */
export default function CursorGlow() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const visible = useDocumentVisible()
  const enabled = fine && !reduced && visible

  useEffect(() => {
    const node = ref.current
    if (!node || !enabled) return undefined

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const current = { ...target }
    let raf = 0
    let seen = false

    const onMove = (event) => {
      if (event.pointerType === 'touch') return
      target.x = event.clientX
      target.y = event.clientY
      if (!seen) {
        seen = true
        current.x = target.x
        current.y = target.y
        node.classList.add('is-on')
      }
    }
    const onLeave = () => node.classList.remove('is-on')

    const tick = () => {
      current.x += (target.x - current.x) * 0.14
      current.y += (target.y - current.y) * 0.14
      node.style.transform = `translate3d(${(current.x - 280).toFixed(1)}px, ${(current.y - 280).toFixed(1)}px, 0)`
      raf = window.requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    raf = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      node.classList.remove('is-on')
      node.style.transform = ''
    }
  }, [enabled])

  const state = reduced ? 'reduced-motion' : !fine ? 'disabled-touch' : visible ? 'active' : 'paused'

  return (
    <div
      ref={ref}
      className={`nx-cursor-glow ${enabled ? 'is-enabled' : ''}`}
      data-fx="cursor-glow"
      data-state={state}
      aria-hidden="true"
    />
  )
}
