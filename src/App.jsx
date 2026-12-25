import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import './App.css'
import './styles/shell.css'
import './styles/home.css'
import './styles/lab.css'
import './styles/experiments.css'
import './styles/experiments-b.css'
import './styles/experiments-c.css'
import './styles/experiments-d.css'
import './styles/experiments-e.css'
import { SiteContext } from './context/SiteContext.js'
import { EXPERIMENTS } from './experiments/registry.js'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'

// Route-level code splitting: the home page and the workbench arrive as their
// own chunks after the shell has painted.
const Home = lazy(() => import('./pages/Home.jsx'))
const Lab = lazy(() => import('./pages/Lab.jsx'))

gsap.registerPlugin(ScrollTrigger)

const VALID_IDS = new Set(EXPERIMENTS.map((experiment) => experiment.id))
const DEFAULT_SLUG = EXPERIMENTS[0].id
const OVERLAY_COLUMNS = ['#0a0c10', '#0e1117', '#12161d', '#0e1117', '#0a0c10']

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const parts = raw.split('/').filter(Boolean).map((part) => part.split('?')[0])
  if (parts[0] === 'lab') {
    const slug = parts[1] && VALID_IDS.has(parts[1]) ? parts[1] : DEFAULT_SLUG
    return { page: 'lab', slug }
  }
  return { page: 'home', slug: null }
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const [lastSlug, setLastSlug] = useState(DEFAULT_SLUG)
  const [menuOpen, setMenuOpen] = useState(false)

  const overlayRef = useRef(null)
  const lenisRef = useRef(null)
  const transitioningRef = useRef(false)

  /* ---------- Hash routing ---------- */
  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, '', '#/')
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  /* ---------- Site-wide Lenis, driven by GSAP's ticker ---------- */
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return undefined

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 1,
      autoRaf: false,
    })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  /* ---------- Scroll to top + refresh triggers whenever the view changes ---------- */
  useEffect(() => {
    const lenis = lenisRef.current
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)

    // Wait two frames so freshly mounted pages have laid out before recalculating.
    let second = 0
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    return () => {
      window.cancelAnimationFrame(first)
      window.cancelAnimationFrame(second)
    }
  }, [route.page, route.slug])

  const scrollTo = useCallback((target, options = {}) => {
    const lenis = lenisRef.current
    if (lenis) {
      lenis.scrollTo(target, { offset: -88, duration: 1.3, ...options })
      return
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' })
    } else if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  /* ---------- GSAP page transition: cover, commit the route, uncover ---------- */
  const navigate = useCallback(
    (to) => {
      const target = to.startsWith('/') ? to : `/${to}`
      const targetHash = `#${target}`
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const currentHash = window.location.hash || '#/'

      if (transitioningRef.current) return
      if (currentHash === targetHash) {
        scrollTo(0, { immediate: target === '/lab' })
        return
      }

      const overlay = overlayRef.current
      if (!overlay || reduce) {
        window.location.hash = targetHash
        return
      }

      const cols = overlay.querySelectorAll('.pagex__col')
      const mark = overlay.querySelector('.pagex__mark')
      const label = overlay.querySelector('.pagex__label')
      const targetId = target.startsWith('/lab/') ? target.split('/')[2] : null
      const found = targetId ? EXPERIMENTS.find((experiment) => experiment.id === targetId) : null
      if (label) label.textContent = found ? `${found.number} — ${found.title}` : target.startsWith('/lab') ? 'The Workbench' : 'Motion Playground'

      transitioningRef.current = true
      lenisRef.current?.stop()
      overlay.classList.add('is-active')
      overlay.setAttribute('aria-hidden', 'false')

      gsap.killTweensOf([cols, mark])
      gsap.set(cols, { yPercent: 100 })
      gsap.set(mark, { opacity: 0, y: 22 })

      const timeline = gsap.timeline({
        onComplete: () => {
          overlay.classList.remove('is-active')
          overlay.setAttribute('aria-hidden', 'true')
          transitioningRef.current = false
          lenisRef.current?.start()
        },
      })

      timeline
        .to(cols, { yPercent: 0, duration: 0.56, ease: 'power4.inOut', stagger: 0.055 }, 0)
        .to(mark, { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out' }, 0.26)
        .add(() => {
          window.location.hash = targetHash
          window.scrollTo(0, 0)
        }, 0.7)
        .to(mark, { opacity: 0, y: -18, duration: 0.26, ease: 'power2.in' }, 0.8)
        .to(cols, { yPercent: -100, duration: 0.56, ease: 'power4.inOut', stagger: 0.05 }, 0.88)
    },
    [scrollTo],
  )

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const site = useMemo(
    () => ({ route, navigate, scrollTo, lastSlug, setLastSlug, menuOpen, setMenuOpen, closeMenu, overlayRef, lenisRef }),
    [route, navigate, scrollTo, lastSlug, menuOpen, closeMenu],
  )

  return (
    <SiteContext.Provider value={site}>
      <div className={`site ${menuOpen ? 'menu-is-open' : ''}`}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main" className="site-main" key={route.page === 'home' ? 'page-home' : `page-lab-${route.slug}`}>
          <Suspense
            fallback={
              <div className="page-loading" role="status" aria-live="polite">
                <span className="page-loading__bar" aria-hidden="true" />
                <span className="page-loading__text">Loading scene</span>
              </div>
            }
          >
            {route.page === 'home' ? <Home /> : <Lab slug={route.slug} />}
          </Suspense>
        </main>
        <Footer />

        <div ref={overlayRef} className="pagex" aria-hidden="true">
          <div className="pagex__cols">
            {OVERLAY_COLUMNS.map((color, index) => (
              <span key={index} className="pagex__col" style={{ background: color }}>
                <i />
              </span>
            ))}
          </div>
          <div className="pagex__mark">
            <span className="pagex__eyebrow">Motion Playground — changing scene</span>
            <strong className="pagex__title">
              Turning to <em>the next page.</em>
            </strong>
            <span className="pagex__label">The Workbench</span>
          </div>
          <div className="pagex__corner pagex__corner--tl">
            <span className="pagex__dot" /> MP — 2026
          </div>
          <div className="pagex__corner pagex__corner--br">GSAP overlay transition · 0.56s cover</div>
        </div>
      </div>
    </SiteContext.Provider>
  )
}
