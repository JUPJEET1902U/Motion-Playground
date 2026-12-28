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
import './styles/v2.css'
import './styles/sections-base.css'
import './styles/sections-cards.css'
import './styles/sections-commerce.css'
import './styles/v2-pages.css'
import './styles/v2-tools.css'
import { SiteContext } from './context/SiteContext.js'
import { EXPERIMENTS } from './experiments/registry.js'
import { getReactBit } from './reactbits/catalog.js'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'

// Route-level code splitting: every destination is its own chunk, so the
// landing page never downloads the library, studio, sections or toolkit.
const Home = lazy(() => import('./pages/Home.jsx'))
const Lab = lazy(() => import('./pages/Lab.jsx'))
const ReactBits = lazy(() => import('./pages/ReactBits.jsx'))
const ReactBitDetail = lazy(() => import('./pages/ReactBitDetail.jsx'))
const Studio = lazy(() => import('./pages/Studio.jsx'))
const Sections = lazy(() => import('./pages/Sections.jsx'))
const SectionDetail = lazy(() => import('./pages/SectionDetail.jsx'))
const Compose = lazy(() => import('./pages/Compose.jsx'))
const AiToolkit = lazy(() => import('./pages/AiToolkit.jsx'))
const Docs = lazy(() => import('./pages/Docs.jsx'))

gsap.registerPlugin(ScrollTrigger)

const VALID_IDS = new Set(EXPERIMENTS.map((experiment) => experiment.id))
const DEFAULT_SLUG = EXPERIMENTS[0].id
const OVERLAY_COLUMNS = ['#0a0c10', '#0e1117', '#12161d', '#0e1117', '#0a0c10']

const TOP_LEVEL_PAGES = new Set(['react-bits', 'studio', 'sections', 'compose', 'ai-toolkit', 'docs'])

export function parseHash(hash = window.location.hash) {
  const raw = String(hash).replace(/^#\/?/, '')
  const parts = raw
    .split('/')
    .filter(Boolean)
    .map((part) => part.split('?')[0])
  const head = parts[0] || 'home'

  if (head === 'lab') {
    const slug = parts[1] && VALID_IDS.has(parts[1]) ? parts[1] : DEFAULT_SLUG
    return { page: 'lab', slug }
  }
  if (TOP_LEVEL_PAGES.has(head)) {
    const slug = parts[1] ? decodeURIComponent(parts[1]) : null
    return { page: head, slug }
  }
  return { page: 'home', slug: null }
}

function overlayLabelFor(target) {
  if (target.startsWith('/lab/')) {
    const targetId = target.split('/')[2]
    const found = EXPERIMENTS.find((experiment) => experiment.id === targetId)
    return found ? `${found.number} — ${found.title}` : 'The Workbench'
  }
  if (target === '/lab') return 'The Workbench'
  if (target === '/') return 'Motion Playground'
  const [, head, slug] = target.split('/')
  if (head === 'react-bits') {
    const item = slug ? getReactBit(slug) : null
    return item ? `React Bits — ${item.name}` : 'React Bits Library'
  }
  if (head === 'studio') {
    const item = slug ? getReactBit(slug) : null
    return item ? `Animation Studio — ${item.name}` : 'Animation Studio'
  }
  if (head === 'sections') return slug ? 'Website Section' : 'Website Sections'
  if (head === 'compose') return 'Composition Studio'
  if (head === 'ai-toolkit') return 'AI Toolkit'
  if (head === 'docs') return 'Documentation'
  return 'Motion Playground'
}

function pageKey(route) {
  if (route.page === 'home') return 'page-home'
  if (route.page === 'lab') return `page-lab-${route.slug}`
  return `page-${route.page}-${route.slug || 'index'}`
}

function renderRoute(route) {
  switch (route.page) {
    case 'lab':
      return <Lab slug={route.slug} />
    case 'react-bits':
      return route.slug ? <ReactBitDetail id={route.slug} /> : <ReactBits />
    case 'studio':
      return <Studio id={route.slug} />
    case 'sections':
      return route.slug ? <SectionDetail id={route.slug} /> : <Sections />
    case 'compose':
      return <Compose />
    case 'ai-toolkit':
      return <AiToolkit section={route.slug} />
    case 'docs':
      return <Docs section={route.slug} />
    default:
      return <Home />
  }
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
        scrollTo(0, { immediate: target.startsWith('/lab') })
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
      if (label) label.textContent = overlayLabelFor(target)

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
        <main id="main" className="site-main" key={pageKey(route)} tabIndex={-1}>
          <Suspense
            fallback={
              <div className="page-loading" role="status" aria-live="polite">
                <span className="page-loading__bar" aria-hidden="true" />
                <span className="page-loading__text">Loading scene</span>
              </div>
            }
          >
            {renderRoute(route)}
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
