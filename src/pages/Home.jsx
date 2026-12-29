import { Suspense, lazy, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from '../context/SiteContext.js'
import SectionHead from '../components/SectionHead.jsx'
import Magnetic from '../components/Magnetic.jsx'
import LogoMark from '../components/LogoMark.jsx'
import { ArrowUpRight, Spark } from '../components/Icons.jsx'
import { EXPERIMENTS, getExperiment } from '../experiments/registry.js'
import NexoraCore from '../fx/NexoraCore.jsx'
import LiquidBackground from '../fx/LiquidBackground.jsx'
import HolographicCards from '../fx/HolographicCards.jsx'
import QualitySwitch from '../fx/QualitySwitch.jsx'
import { useCountUp, useReducedMotion } from '../fx/hooks.js'
import { useScrollReveals } from '../fx/ScrollReveals.jsx'

// The live lab previews are code-split just like in the workbench.
const MagneticButtons = lazy(() => import('../experiments/MagneticButtons.jsx'))
const OrbitalObject = lazy(() => import('../experiments/OrbitalObject.jsx'))
const KineticType = lazy(() => import('../experiments/KineticType.jsx'))
const PageTurn = lazy(() => import('../experiments/PageTurn.jsx'))
const ParticleField = lazy(() => import('../experiments/ParticleField.jsx'))

function PreviewLoading({ label = '' }) {
  return (
    <div className="preview-loading" aria-hidden="true">
      <span className="preview-loading__ring" />
      {label ? <i className="preview-loading__label">{label}</i> : null}
    </div>
  )
}

/** Suspense boundary for each lazily-loaded live preview, with a fixed-size placeholder. */
function Preview({ children, label = '' }) {
  return <Suspense fallback={<PreviewLoading label={label} />}>{children}</Suspense>
}

gsap.registerPlugin(ScrollTrigger)

const MAG = getExperiment('magnetic-buttons').defaults
const ORB = getExperiment('orbital-object').defaults
const TYPE = getExperiment('kinetic-type').defaults
const TURN = getExperiment('page-turn').defaults
const DUST = getExperiment('particle-field').defaults

const BENTO_BIT_IDS = ['magnetic-buttons', 'orbital-object', 'kinetic-type', 'page-turn', 'particle-field']

const MARQUEE = ['React 19', 'Motion', 'GSAP', 'Three.js', 'Lenis', 'Anime.js', 'Lottie', 'React Bits']

const FEATURES = [
  {
    title: 'React Bits Library',
    meta: 'Library',
    copy: '19 genuinely installed React Bits components across 33 studio presets — each with live controls, source and setup notes.',
    cta: 'Browse library',
    to: '/react-bits',
    stat: '19 components · 33 presets',
  },
  {
    title: 'Animation Studio',
    meta: 'Studio',
    copy: 'A three-panel workbench: pick a preset, tune every property on a live canvas, then copy or export JSX, TSX, config or install steps.',
    cta: 'Open Studio',
    to: '/studio',
    stat: '33 presets · live controls',
  },
  {
    title: 'Website Sections',
    meta: 'Sections',
    copy: '23 complete section blocks with themeable tokens, responsive previews and exportable glue code for your own React project.',
    cta: 'Explore sections',
    to: '/sections',
    stat: '23 sections',
  },
  {
    title: 'Composition Studio',
    meta: 'Compose',
    copy: 'Stack up to 14 sections, share or override design tokens per block, import a config and export the whole landing page as ready-to-run code.',
    cta: 'Open Compose',
    to: '/compose',
    stat: 'Up to 14 sections',
  },
  {
    title: 'AI Toolkit',
    meta: 'Toolkit',
    copy: '12 AI skills and 7 workflows in 3 agent formats — practical playbooks for building with coding agents without losing your design system.',
    cta: 'Open AI Toolkit',
    to: '/ai-toolkit',
    stat: '12 skills · 7 workflows',
  },
  {
    title: 'Documentation',
    meta: 'Docs',
    copy: 'Architecture, React Bits licensing, quality profiles and guides that explain how every layer of NEXORA fits together.',
    cta: 'Read the docs',
    to: '/docs',
    stat: 'MIT + Commons Clause',
  },
]

const STATS = [
  { value: 33, label: 'Studio presets' },
  { value: 19, label: 'React Bits components' },
  { value: 23, label: 'Website sections' },
  { value: 12, label: 'AI skills' },
]

function Stat({ value, label, reduced }) {
  const [ref, current] = useCountUp(value, { duration: 1500, reduced })
  return (
    <div className="nx-stat" ref={ref}>
      <dt>{label}</dt>
      <dd>
        <span className="nx-stat__value">{current}</span>
        <span className="nx-stat__plus" aria-hidden="true">
          +
        </span>
      </dd>
    </div>
  )
}

export default function Home() {
  const { navigate, scrollTo } = useSite()
  const rootRef = useRef(null)
  const heroRef = useRef(null)
  const reduced = useReducedMotion()

  useScrollReveals(rootRef)

  /* Scroll requests coming from the shared nav (e.g. "Experiments" link) */
  useEffect(() => {
    const onScrollTo = (event) => {
      const target = document.getElementById(event.detail)
      if (target) scrollTo(target, { offset: -84, duration: 1.4 })
    }
    window.addEventListener('mp:scroll-to', onScrollTo)
    return () => window.removeEventListener('mp:scroll-to', onScrollTo)
  }, [scrollTo])

  /* Hero entrance — wordmark lines rise, supporting copy fades in. */
  useEffect(() => {
    const scope = heroRef.current
    if (!scope) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      const delay = document.querySelector('.pagex.is-active') ? 0.82 : 0.16
      gsap
        .timeline({ delay })
        .fromTo(
          '.hero__line > span',
          { yPercent: 114, rotate: 2 },
          { yPercent: 0, rotate: 0, duration: 1.15, ease: 'power4.out', stagger: 0.09 },
        )
        .fromTo(
          '[data-hero-fade]',
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 },
          0.3,
        )
    }, scope)

    return () => ctx.revert()
  }, [])

  const openExperiment = (id) => navigate(`/lab/${id}`)

  return (
    <div className="home nx-home" ref={rootRef}>
      <LiquidBackground className="nx-home__liquid" />

      {/* ------------------------------------------------ HERO */}
      <section className="hero nx-hero" id="hero" ref={heroRef}>
        <div className="hero__bg" aria-hidden="true">
          <span className="hero__glow hero__glow--a" />
          <span className="hero__glow hero__glow--b" />
          <span className="hero__grid" />
          <span className="hero__noise" />
        </div>

        <div className="container nx-hero__inner">
          <div className="hero__frame nx-hero__frame">
            <NexoraCore className="exp-orbital nx-hero__core" />

            <div className="nx-hero__content">
              <span className="hero__eyebrow nx-hero__eyebrow" data-hero-fade>
                <LogoMark size={36} mode="assemble" label="NEXORA assembling mark" />
                <span>
                  <strong>The Creative Development Engine</strong>
                  <i>React Bits · Studio · Sections · Compose · AI</i>
                </span>
              </span>

              <h1 className="hero__title nx-hero__title">
                <span className="hero__line">
                  <span>NEXORA</span>
                </span>
              </h1>

              <p className="nx-hero__tagline" data-hero-fade>
                <span aria-hidden="true" />
                Build Beyond Limits
                <span aria-hidden="true" />
              </p>

              <p className="hero__lead nx-hero__lead" data-hero-fade>
                A creative development engine for interface motion: a genuine component library, a three-panel animation
                studio, themeable website sections and an AI toolkit — with custom WebGL and motion effects baked in.
              </p>

              <div className="hero__actions nx-hero__actions" data-hero-fade>
                <Magnetic
                  as="button"
                  type="button"
                  className="btn btn--lime btn--lg"
                  strength={0.3}
                  radius={120}
                  onClick={() => navigate('/studio')}
                >
                  Explore Studio
                  <ArrowUpRight size={18} />
                </Magnetic>
                <Magnetic
                  as="button"
                  type="button"
                  className="btn btn--ghost btn--lg"
                  strength={0.24}
                  radius={110}
                  onClick={() => navigate('/react-bits')}
                >
                  Browse Components
                </Magnetic>
              </div>

              <div className="nx-hero__chips" data-hero-fade>
                <span className="nx-chip">
                  <i aria-hidden="true" /> WebGL + GLSL live in browser
                </span>
                <span className="nx-chip">Live previews · no mockups</span>
                <QualitySwitch compact />
              </div>
            </div>

            <div className="nx-hero__hud nx-hero__hud--tl" aria-hidden="true">
              <span>NEXORA CORE</span>
              <i>orbiting particles · mouse reactive</i>
            </div>
            <div className="nx-hero__hud nx-hero__hud--br" aria-hidden="true">
              <span>SCROLL TO EXPLORE</span>
              <i>NEXORA / 2026</i>
            </div>
          </div>

          <dl className="nx-stats" data-hero-fade aria-label="NEXORA in numbers">
            {STATS.map((stat) => (
              <Stat key={stat.label} value={stat.value} label={stat.label} reduced={reduced} />
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------ LIBRARY MARQUEE */}
      <section className="marquee" aria-label="Libraries and tools used in NEXORA">
        <div className="marquee__track">
          {[0, 1].map((copy) => (
            <div className="marquee__group" key={copy} aria-hidden={copy === 1}>
              {MARQUEE.map((name) => (
                <span className="marquee__item" key={`${copy}-${name}`}>
                  <Spark size={18} />
                  {name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ FEATURE GRID */}
      <section className="nx-features" id="features">
        <div className="container">
          <div data-nx-reveal>
            <SectionHead
              index="01"
              label="Inside the engine"
              title={
                <>
                  Six tools, <em>one creative engine.</em>
                </>
              }
              aside={
                <p>
                  Everything is live and local: genuine React Bits components, a studio that tunes every property, 23
                  themeable sections, a composition builder, AI playbooks and the docs that tie them together.
                </p>
              }
            />
          </div>

          <div data-nx-reveal>
            <HolographicCards items={FEATURES} />
          </div>

          <div className="nx-quality-panel" data-nx-reveal>
            <div>
              <span className="nx-quality-panel__label">Rendering budget</span>
              <h3>Every effect adapts to your machine.</h3>
              <p>
                Eco, Balanced, Ultra or Auto — the whole engine shares one quality tier, pauses off-screen loops and
                falls back to static artwork under reduced motion.
              </p>
            </div>
            <QualitySwitch />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ LIVE EXPERIMENTS (BENTO) */}
      <section className="bento nx-bento" id="experiments">
        <div className="container">
          <div data-nx-reveal>
            <SectionHead
              index="02"
              label="Live workbench previews"
              title={
                <>
                  Eleven experiments, <em>running right now.</em>
                </>
              }
              aside={
                <p>
                  These are not screenshots. Every card below is the real component — hover it, drag it, scroll it. Open
                  any experiment in the workbench to expose its dials and source.
                </p>
              }
            />
          </div>

          <div className="bento__grid">
            <article className="bento__card bento__card--magnetic" data-nx-reveal>
              <div className="bento__stage">
                <Preview label="Loading magnetic buttons">
                  <MagneticButtons values={MAG} compact />
                </Preview>
              </div>
              <footer className="bento__foot">
                <div className="bento__meta">
                  <span className="bento__no">01</span>
                  <div>
                    <h3>Magnetic Buttons</h3>
                    <p>Motion · dual pointer springs</p>
                  </div>
                </div>
                <button type="button" className="bento__open" onClick={() => openExperiment('magnetic-buttons')}>
                  Open in lab <ArrowUpRight size={16} />
                </button>
              </footer>
            </article>

            <article className="bento__card bento__card--orbital" data-nx-reveal>
              <div className="bento__stage">
                <Preview label="Loading orbital object">
                  <OrbitalObject values={ORB} playing speed={1} compact />
                </Preview>
              </div>
              <footer className="bento__foot">
                <div className="bento__meta">
                  <span className="bento__no">02</span>
                  <div>
                    <h3>Orbital Object</h3>
                    <p>Three.js · interactive shader sculpture</p>
                  </div>
                </div>
                <button type="button" className="bento__open" onClick={() => openExperiment('orbital-object')}>
                  Open in lab <ArrowUpRight size={16} />
                </button>
              </footer>
            </article>

            <article className="bento__card bento__card--kinetic" data-nx-reveal>
              <div className="bento__stage">
                <Preview label="Loading kinetic type">
                  <KineticType values={TYPE} playing speed={1} />
                </Preview>
              </div>
              <footer className="bento__foot">
                <div className="bento__meta">
                  <span className="bento__no">05</span>
                  <div>
                    <h3>Kinetic Type</h3>
                    <p>Anime.js v5 · character stagger</p>
                  </div>
                </div>
                <button type="button" className="bento__open" onClick={() => openExperiment('kinetic-type')}>
                  Open in lab <ArrowUpRight size={16} />
                </button>
              </footer>
            </article>

            <article className="bento__card bento__card--turn" data-nx-reveal>
              <div className="bento__stage">
                <Preview label="Loading paper turn">
                  <PageTurn values={TURN} speed={1} compact />
                </Preview>
              </div>
              <footer className="bento__foot">
                <div className="bento__meta">
                  <span className="bento__no">10</span>
                  <div>
                    <h3>Paper Turn</h3>
                    <p>GSAP · drag-driven realistic page turn</p>
                  </div>
                </div>
                <button type="button" className="bento__open" onClick={() => openExperiment('page-turn')}>
                  Open in lab <ArrowUpRight size={16} />
                </button>
              </footer>
            </article>

            <article className="bento__card bento__card--particles" data-nx-reveal>
              <div className="bento__stage">
                <Preview label="Loading particle field">
                  <ParticleField values={DUST} playing speed={1} />
                </Preview>
              </div>
              <footer className="bento__foot">
                <div className="bento__meta">
                  <span className="bento__no">07</span>
                  <div>
                    <h3>Particle Field</h3>
                    <p>Three.js · 1,800 shader points that morph</p>
                  </div>
                </div>
                <button type="button" className="bento__open" onClick={() => openExperiment('particle-field')}>
                  Open in lab <ArrowUpRight size={16} />
                </button>
              </footer>
            </article>
          </div>

          <div className="bento__more" data-nx-reveal>
            <p>
              Six more live in the workbench — cinematic scroll, cursor fields, smooth editorial scroll, page wipes, 3D
              card decks and a full timeline console.
            </p>
            <div className="bento__more-list">
              {EXPERIMENTS.filter((experiment) => !BENTO_BIT_IDS.includes(experiment.id)).map((experiment) => (
                <button type="button" key={experiment.id} onClick={() => openExperiment(experiment.id)}>
                  <i>{experiment.number}</i>
                  {experiment.title}
                  <ArrowUpRight size={13} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ CLOSING CTA */}
      <section className="closing nx-closing" data-nx-reveal>
        <div className="closing__glow" aria-hidden="true" />
        <div className="container closing__inner">
          <LogoMark size={64} mode="assemble" />
          <span className="closing__eyebrow">NEXORA is open</span>
          <h2 className="closing__title">
            Stop reading about it.
            <br />
            <em>Build beyond limits.</em>
          </h2>
          <p>19 React Bits components, 33 studio presets, 23 sections, 12 AI skills — all with reusable source.</p>
          <div className="nx-closing__actions">
            <Magnetic
              as="button"
              type="button"
              className="btn btn--lime btn--lg"
              strength={0.3}
              radius={130}
              onClick={() => navigate('/studio')}
            >
              Open Studio
              <ArrowUpRight size={18} />
            </Magnetic>
            <Magnetic
              as="button"
              type="button"
              className="btn btn--ghost btn--lg"
              strength={0.24}
              radius={110}
              onClick={() => navigate('/docs')}
            >
              Read the docs
            </Magnetic>
          </div>
        </div>
      </section>
    </div>
  )
}
