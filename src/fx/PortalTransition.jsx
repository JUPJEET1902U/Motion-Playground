import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import gsap from 'gsap'
import LogoMark from '../components/LogoMark.jsx'

const BOOT_KEY = 'nexora.boot-seen'

/**
 * PortalOverlay — cinematic radial zoom / tunnel transition between top-level pages.
 * App calls `play({ label, onMidpoint, onComplete })`: the portal opens, the midpoint
 * callback commits the new hash, then the rings fly past the camera and reveal the
 * destination. Reduced motion skips the whole sequence.
 */
const PortalOverlay = forwardRef(function PortalOverlay(_props, ref) {
  const rootRef = useRef(null)
  const timelineRef = useRef(null)

  useImperativeHandle(ref, () => ({
    play({ label = '', onMidpoint, onComplete } = {}) {
      const root = rootRef.current
      const reduce =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!root || reduce) {
        onMidpoint?.()
        onComplete?.()
        return
      }

      timelineRef.current?.kill()
      const rings = Array.from(root.querySelectorAll('.nx-portal__ring'))
      const labelNode = root.querySelector('.pagex__label')
      const mark = root.querySelector('.nx-portal__mark')
      const core = root.querySelector('.nx-portal__core')
      const beam = root.querySelector('.nx-portal__beam')
      if (labelNode) labelNode.textContent = label

      root.classList.add('is-active')
      root.setAttribute('aria-hidden', 'false')
      root.dataset.state = 'active'
      gsap.killTweensOf([...rings, mark, core, beam])
      gsap.set(rings, { scale: 0.14, opacity: 0 })
      gsap.set(mark, { opacity: 0, scale: 0.78 })
      gsap.set(core, { opacity: 0, scale: 0.3 })
      gsap.set(beam, { opacity: 0, rotate: 0 })

      timelineRef.current = gsap.timeline({
        onComplete: () => {
          root.classList.remove('is-active')
          root.setAttribute('aria-hidden', 'true')
          root.dataset.state = 'idle'
          timelineRef.current = null
          onComplete?.()
        },
      })

      timelineRef.current
        .to(core, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' }, 0)
        .to(beam, { opacity: 0.9, rotate: 90, duration: 0.52, ease: 'power2.inOut' }, 0)
        .to(rings, { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, 0)
        .to(mark, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }, 0.08)
        .add(() => onMidpoint?.(), 0.56)
        .to(mark, { opacity: 0, scale: 0.84, duration: 0.24, ease: 'power2.in' }, 0.66)
        .to(rings, { scale: 3.1, opacity: 0, duration: 0.6, ease: 'power3.in', stagger: 0.03 }, 0.64)
        .to(beam, { scale: 2.2, opacity: 0, duration: 0.6, ease: 'power3.in' }, 0.64)
        .to(core, { scale: 3.6, opacity: 0, duration: 0.6, ease: 'power3.in' }, 0.64)
    },
    cancel() {
      timelineRef.current?.kill()
      timelineRef.current = null
      const root = rootRef.current
      if (root) {
        root.classList.remove('is-active')
        root.setAttribute('aria-hidden', 'true')
        root.dataset.state = 'idle'
      }
    },
  }))

  return (
    <div ref={rootRef} className="pagex nx-portal" aria-hidden="true" data-fx="portal-transition" data-state="idle">
      <div className="nx-portal__stage" aria-hidden="true">
        <span className="nx-portal__vignette" />
        <span className="nx-portal__core" />
        <span className="nx-portal__beam" />
        <span className="nx-portal__ring nx-portal__ring--1" />
        <span className="nx-portal__ring nx-portal__ring--2" />
        <span className="nx-portal__ring nx-portal__ring--3" />
        <span className="nx-portal__ring nx-portal__ring--4" />
        <span className="nx-portal__grid" />
      </div>
      <div className="nx-portal__mark">
        <span className="pagex__eyebrow">NEXORA — entering portal</span>
        <LogoMark size={64} mode="pulse" />
        <strong className="nx-portal__title">Build beyond limits.</strong>
        <span className="pagex__label">NEXORA</span>
      </div>
      <div className="nx-portal__corner nx-portal__corner--tl">
        <span className="pagex__dot" /> NEXORA — 2026
      </div>
      <div className="nx-portal__corner nx-portal__corner--br">Radial portal transition</div>
    </div>
  )
})

/**
 * BootSequence — optional, skippable first-visit branded loading sequence.
 * Shown once per browser session and never under reduced motion. It ignores
 * pointer events (except the Skip button) so content underneath stays usable.
 */
export function BootSequence() {
  const [phase, setPhase] = useState(() => {
    if (typeof window === 'undefined') return 'done'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'
    try {
      return window.sessionStorage.getItem(BOOT_KEY) ? 'done' : 'in'
    } catch {
      return 'done'
    }
  })

  useEffect(() => {
    if (phase !== 'in') return undefined
    try {
      window.sessionStorage.setItem(BOOT_KEY, '1')
    } catch {
      /* storage may be unavailable in private contexts */
    }
    const timer = window.setTimeout(() => setPhase('out'), 1650)
    const onKey = (event) => {
      if (event.key === 'Escape') setPhase('out')
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'out') return undefined
    const timer = window.setTimeout(() => setPhase('done'), 340)
    return () => window.clearTimeout(timer)
  }, [phase])

  if (phase === 'done') return null

  return (
    <div className={`nx-boot ${phase === 'out' ? 'is-leaving' : ''}`} data-fx="boot-sequence" data-state={phase} role="status" aria-live="polite">
      <div className="nx-boot__inner">
        <LogoMark size={82} mode="assemble" />
        <span className="nx-boot__word">NEXORA</span>
        <span className="nx-boot__tag">Build beyond limits</span>
        <span className="nx-boot__bar" aria-hidden="true">
          <i />
        </span>
      </div>
      <button type="button" className="nx-boot__skip" onClick={() => setPhase('out')}>
        Skip intro
      </button>
    </div>
  )
}

export default PortalOverlay
