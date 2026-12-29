import { useEffect, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import { EXPERIMENTS } from '../experiments/registry.js'
import Magnetic from './Magnetic.jsx'
import LogoMark from './LogoMark.jsx'
import { ArrowUpRight, CloseIcon, MenuIcon } from './Icons.jsx'

const LIBRARY_LINKS = [
  { label: 'React Bits Library', to: '/react-bits', hint: '33 genuine components' },
  { label: 'Website Sections', to: '/sections', hint: 'Premium section blocks' },
  { label: 'Composition Studio', to: '/compose', hint: 'Arrange sections together' },
  { label: 'AI Toolkit', to: '/ai-toolkit', hint: 'Skills for coding agents' },
  { label: 'Documentation', to: '/docs', hint: 'Guides and references' },
]

const LIBRARY_PAGES = new Set(['react-bits', 'sections', 'compose', 'ai-toolkit', 'docs'])

export default function Nav() {
  const { route, navigate, lastSlug, menuOpen, setMenuOpen, closeMenu, lenisRef } = useSite()
  const [scrolled, setScrolled] = useState(false)
  const routeKey = `${route.page}/${route.slug || ''}`
  const [libOpen, setLibOpen] = useState(false)
  const [libRouteKey, setLibRouteKey] = useState(routeKey)
  const moreRef = useRef(null)
  if (libRouteKey !== routeKey) {
    // Close the Library dropdown whenever the route changes (navigation, back/forward, manual hash edits).
    setLibRouteKey(routeKey)
    setLibOpen(false)
  }
  const isHome = route.page === 'home'
  const isLab = route.page === 'lab'
  const isStudio = route.page === 'studio'
  const isLibrary = LIBRARY_PAGES.has(route.page)

  /* Pause the smooth scroller while the mobile menu covers the page */
  useEffect(() => {
    const lenis = lenisRef?.current
    if (!lenis) return undefined
    if (menuOpen) {
      lenis.stop()
      return undefined
    }
    const id = window.setTimeout(() => {
      if (!document.querySelector('.pagex.is-active')) lenis.start()
    }, 80)
    return () => window.clearTimeout(id)
  }, [menuOpen, lenisRef])

  /* The menu closes whichever way the viewport changes (e.g. rotating a phone) */
  useEffect(() => {
    const query = window.matchMedia('(min-width: 901px)')
    const onChange = (event) => {
      if (event.matches) closeMenu()
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [closeMenu])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen, closeMenu])

  useEffect(() => {
    if (!libOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setLibOpen(false)
        moreRef.current?.querySelector('button')?.focus()
      }
    }
    const onPointer = (event) => {
      if (!moreRef.current?.contains(event.target)) setLibOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [libOpen])

  const go = (to) => {
    setLibOpen(false)
    closeMenu()
    navigate(to)
  }

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'is-menu-open' : ''}`}>
        <div className="nav__inner container">
          <a
            className="nav__brand"
            href="#/"
            onClick={(event) => {
              event.preventDefault()
              go('/')
            }}
            aria-label="NEXORA — home"
          >
            <LogoMark size={34} mode="pulse" />
            <span className="nav__brand-text">
              NEXORA
              <i>Build beyond limits</i>
            </span>
          </a>

          <nav className="nav__links" aria-label="Primary">
            <button
              type="button"
              className={isHome ? 'is-active' : ''}
              aria-current={isHome ? 'page' : undefined}
              onClick={() => go('/')}
            >
              Home
            </button>
            <button
              type="button"
              className={isLab ? 'is-active' : ''}
              aria-current={isLab ? 'page' : undefined}
              onClick={() => go('/lab')}
            >
              Workbench
            </button>
            <a className="nav__anchor" href="#experiments" onClick={(event) => {
              event.preventDefault()
              setLibOpen(false)
              closeMenu()
              if (isHome) {
                const target = document.getElementById('experiments')
                if (target) window.dispatchEvent(new CustomEvent('mp:scroll-to', { detail: 'experiments' }))
              } else {
                navigate('/')
                window.setTimeout(() => window.dispatchEvent(new CustomEvent('mp:scroll-to', { detail: 'experiments' })), 1700)
              }
            }}>
              Experiments
            </a>

            <div className={`nav__more ${libOpen ? 'is-open' : ''}`} ref={moreRef}>
              <button
                type="button"
                className={isLibrary ? 'is-active nav__more-btn' : 'nav__more-btn'}
                aria-haspopup="true"
                aria-expanded={libOpen}
                aria-controls="nav-library-menu"
                onClick={() => setLibOpen((value) => !value)}
              >
                Library
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <div id="nav-library-menu" className="nav__dropdown" role="menu" aria-label="Library">
                {LIBRARY_LINKS.map((link) => (
                  <a
                    key={link.to}
                    role="menuitem"
                    href={`#${link.to}`}
                    className={`nav__dropdown-item ${route.page === link.to.slice(1) ? 'is-current' : ''}`}
                    onClick={(event) => {
                      event.preventDefault()
                      go(link.to)
                    }}
                  >
                    <span>
                      <strong>{link.label}</strong>
                      <i>{link.hint}</i>
                    </span>
                    <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
            </div>

            <button
              type="button"
              className={isStudio ? 'is-active' : ''}
              aria-current={isStudio ? 'page' : undefined}
              onClick={() => go('/studio')}
            >
              Studio
            </button>
          </nav>

          <div className="nav__right">
            <span className="nav__status" aria-hidden="true">
              <LogoMark size={22} mode="pulse" label="" />
              12 AI skills · 11 live experiments
            </span>
            <Magnetic
              as="button"
              type="button"
              className="btn btn--lime nav__cta"
              strength={0.26}
              radius={92}
              onClick={() => go(isLab && route.slug ? `/lab/${route.slug}` : `/lab/${lastSlug}`)}
            >
              Open the Lab
              <ArrowUpRight size={15} />
            </Magnetic>
            <button
              type="button"
              className="nav__menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <MenuIcon size={22} />
            </button>
          </div>
        </div>
        <span className="nav__progress" aria-hidden="true" />
      </header>

      <div id="mobile-menu" className={`mmenu ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <div className="mmenu__top container">
          <span className="nav__brand">
            <LogoMark size={34} mode="assemble" />
            <span className="nav__brand-text">
              NEXORA
              <i>Build beyond limits</i>
            </span>
          </span>
          <button type="button" className="nav__menu-btn is-close" onClick={closeMenu} aria-label="Close menu">
            <CloseIcon size={22} />
          </button>
        </div>

        <div className="mmenu__body container">
          <nav className="mmenu__primary" aria-label="Mobile primary">
            <button type="button" className={isHome ? 'is-active' : ''} onClick={() => go('/')}>
              <span>01</span> Home <em>↗</em>
            </button>
            <button type="button" className={isLab ? 'is-active' : ''} onClick={() => go(`/lab/${lastSlug}`)}>
              <span>02</span> Workbench <em>↗</em>
            </button>
          </nav>

          <div className="mmenu__list mmenu__lib">
            <span className="mmenu__label">Library &amp; studio</span>
            <div className="mmenu__libgrid">
              {LIBRARY_LINKS.concat([{ label: 'Animation Studio', to: '/studio', hint: 'Tune any React Bit live' }]).map((link, index) => (
                <button
                  key={link.to}
                  type="button"
                  className={route.page === link.to.slice(1) ? 'is-active' : ''}
                  onClick={() => go(link.to)}
                >
                  <i>{String(index + 1).padStart(2, '0')}</i>
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mmenu__list">
            <span className="mmenu__label">Jump to an experiment</span>
            <div className="mmenu__grid">
              {EXPERIMENTS.map((experiment) => (
                <button
                  key={experiment.id}
                  type="button"
                  className={isLab && route.slug === experiment.id ? 'is-active' : ''}
                  onClick={() => go(`/lab/${experiment.id}`)}
                >
                  <i>{experiment.number}</i>
                  {experiment.title}
                </button>
              ))}
            </div>
          </div>

          <div className="mmenu__foot">
            <span>
              <LogoMark size={24} mode="pulse" label="" /> Built with Motion, GSAP, Three.js, Lenis, Lottie & Anime.js
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
