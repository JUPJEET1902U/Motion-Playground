import { useEffect, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import { EXPERIMENTS } from '../experiments/registry.js'
import Magnetic from './Magnetic.jsx'
import LottieMark from './LottieMark.jsx'
import { ArrowUpRight, CloseIcon, LogoMark, MenuIcon } from './Icons.jsx'

export default function Nav() {
  const { route, navigate, lastSlug, menuOpen, setMenuOpen, closeMenu, lenisRef } = useSite()
  const [scrolled, setScrolled] = useState(false)
  const isHome = route.page === 'home'
  const isLab = route.page === 'lab'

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
    const query = window.matchMedia('(min-width: 861px)')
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

  const go = (to) => {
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
            aria-label="Motion Playground — home"
          >
            <LogoMark size={34} />
            <span className="nav__brand-text">
              Motion <em>Playground</em>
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
          </nav>

          <div className="nav__right">
            <span className="nav__status" aria-hidden="true">
              <LottieMark size={22} label="" />
              11 live experiments
            </span>
            <Magnetic
              as="button"
              type="button"
              className="btn btn--lime btn--sm nav__cta"
              strength={0.26}
              radius={92}
              onClick={() => go(isLab && route.slug ? `/lab/${route.slug}` : `/lab/${lastSlug}`)}
            >
              Open the lab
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
            <LogoMark size={34} />
            <span className="nav__brand-text">
              Motion <em>Playground</em>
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
              <LottieMark size={24} label="" /> Built with Motion, GSAP, Three.js, Lenis, Lottie & Anime.js
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
