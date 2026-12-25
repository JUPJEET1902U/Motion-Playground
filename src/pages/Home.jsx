import { Suspense, lazy, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from '../context/SiteContext.js'
import SectionHead from '../components/SectionHead.jsx'
import Magnetic from '../components/Magnetic.jsx'
import LottieMark from '../components/LottieMark.jsx'
import { ArrowDown, ArrowUpRight, Spark } from '../components/Icons.jsx'
import { EXPERIMENTS, getExperiment } from '../experiments/registry.js'

// The live previews are code-split just like in the workbench.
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

const MARQUEE = ['Motion', 'GSAP', 'Three.js', 'Lenis', 'Lottie', 'Anime.js']

const MANIFESTO = [
  { t: 'Motion' },
  { t: 'is' },
  { t: 'not' },
  { t: 'decoration.' },
  { t: 'It' },
  { t: 'is' },
  { t: 'how' },
  { t: 'an' },
  { t: 'interface' },
  { t: 'tells' },
  { t: 'you' },
  { t: 'where you are,', em: true },
  { t: 'where' },
  { t: 'you' },
  { t: 'came' },
  { t: 'from,' },
  { t: 'and' },
  { t: 'where to look next.', em: true },
  { t: 'So' },
  { t: 'we' },
  { t: 'built' },
  { t: 'a' },
  { t: 'place' },
  { t: 'to' },
  { t: 'practise' },
  { t: 'it' },
  { t: '—' },
  { t: 'slowly,' },
  { t: 'deliberately,' },
  { t: 'one' },
  { t: 'experiment' },
  { t: 'at' },
  { t: 'a' },
  { t: 'time.' },
]

const CRAFT_CARDS = [
  {
    no: 'A',
    title: 'GPU where it matters',
    copy: 'The shader sculpture and 1,800-particle field run in a single draw call each. Matrices and uniforms change; buffers are never rewritten per frame.',
  },
  {
    no: 'B',
    title: 'Sleeps when unseen',
    copy: 'WebGL loops pause the moment a stage leaves the viewport, and the heavy scenes idle when you press pause. Your fans will not notice this site.',
  },
  {
    no: 'C',
    title: 'Motion with manners',
    copy: 'Every transition, scrub and autoplay respects prefers-reduced-motion. Content stays fully usable with animation switched off.',
  },
  {
    no: 'D',
    title: 'Yours to take',
    copy: 'Each experiment ships with a stripped-back standalone component you can copy from the workbench and drop into your own React project.',
  },
]

export default function Home() {
  const { navigate, scrollTo } = useSite()
  const rootRef = useRef(null)
  const heroRef = useRef(null)
  const manifestoRef = useRef(null)

  /* Scroll requests coming from the shared nav (e.g. "Experiments" link) */
  useEffect(() => {
    const onScrollTo = (event) => {
      const target = document.getElementById(event.detail)
      if (target) scrollTo(target, { offset: -84, duration: 1.4 })
    }
    window.addEventListener('mp:scroll-to', onScrollTo)
    return () => window.removeEventListener('mp:scroll-to', onScrollTo)
  }, [scrollTo])

  /* Hero entrance */
  useEffect(() => {
    const scope = heroRef.current
    if (!scope) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      // If we arrived through the page overlay, wait for it to clear before revealing.
      const delay = document.querySelector('.pagex.is-active') ? 0.82 : 0.12
      gsap
        .timeline({ delay })
        .fromTo(
          '.hero__line > span',
          { yPercent: 114, rotate: 2.5 },
          { yPercent: 0, rotate: 0, duration: 1.05, ease: 'power4.out', stagger: 0.09 },
        )
        .fromTo(
          '[data-hero-fade]',
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 },
          0.34,
        )
    }, scope)

    return () => ctx.revert()
  }, [])

  /* Scroll-driven manifesto + reveal-on-enter cards */
  useEffect(() => {
    const scope = rootRef.current
    if (!scope) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      if (manifestoRef.current) {
        gsap.fromTo(
          '.mw',
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            duration: 0.55,
            stagger: 0.12,
            scrollTrigger: {
              trigger: manifestoRef.current,
              start: 'top 78%',
              end: 'bottom 62%',
              scrub: 0.5,
            },
          },
        )
      }

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 46 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
      })
    }, scope)

    return () => ctx.revert()
  }, [])

  const openExperiment = (id) => navigate(`/lab/${id}`)

  return (
    <div className="home" ref={rootRef}>
      {/* ------------------------------------------------ HERO */}
      <section className="hero" ref={heroRef}>
        <div className="hero__bg" aria-hidden="true">
          <span className="hero__glow hero__glow--a" />
          <span className="hero__glow hero__glow--b" />
          <span className="hero__grid" />
          <span className="hero__noise" />
        </div>

        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="hero__eyebrow" data-hero-fade>
              <LottieMark size={30} label="Looping orbited dot mark" />
              <span>
                <strong>Eleven living experiments</strong>
                <i>Six animation libraries · one playground</i>
              </span>
            </span>

            <h1 className="hero__title">
              <span className="hero__line">
                <span>The playground</span>
              </span>
              <span className="hero__line">
                <span>for things that</span>
              </span>
              <span className="hero__line hero__line--accent">
                <span>
                  <em>move.</em>
                  <i className="hero__dot" aria-hidden="true" />
                </span>
              </span>
            </h1>

            <p className="hero__lead" data-hero-fade>
              Eleven interactive studies in interface motion — magnetic pull, WebGL sculptures, scroll cinema, realistic
              paper turns. Play with every dial, pause it, slow it down, then copy the code that makes it run.
            </p>

            <div className="hero__actions" data-hero-fade>
              <Magnetic as="button" type="button" className="btn btn--lime btn--lg" strength={0.3} radius={120} onClick={() => navigate('/lab')}>
                Enter the lab
                <ArrowUpRight size={18} />
              </Magnetic>
              <button
                type="button"
                className="btn btn--ghost btn--lg"
                onClick={() => {
                  const target = document.getElementById('experiments')
                  if (target) scrollTo(target, { offset: -84, duration: 1.4 })
                }}
              >
                See them running
                <ArrowDown size={17} />
              </button>
            </div>

            <dl className="hero__stats" data-hero-fade>
              <div>
                <dt>Experiments</dt>
                <dd>11</dd>
              </div>
              <div>
                <dt>Libraries</dt>
                <dd>06</dd>
              </div>
              <div>
                <dt>Videos or GIFs</dt>
                <dd>00</dd>
              </div>
              <div>
                <dt>Source included</dt>
                <dd>100%</dd>
              </div>
            </dl>
          </div>

          <div className="hero__visual" data-hero-fade>
            <div className="hero__frame">
              <Preview label="Loading sculpture">
                <OrbitalObject values={ORB} playing speed={1} />
              </Preview>
            </div>
            <div className="hero__visual-foot">
              <span className="hero__chip">
                <i aria-hidden="true" /> WebGL · custom ShaderMaterial
              </span>
              <button type="button" className="hero__chip hero__chip--link" onClick={() => openExperiment('orbital-object')}>
                Open experiment 02 <ArrowUpRight size={13} />
              </button>
            </div>
          </div>
        </div>

        <div className="container hero__scroll" data-hero-fade aria-hidden="true">
          <span>Scroll to explore</span>
          <i />
          <span>Playground / 2026</span>
        </div>
      </section>

      {/* ------------------------------------------------ LIBRARY MARQUEE */}
      <section className="marquee" aria-label="Animation libraries used in this playground">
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

      {/* ------------------------------------------------ MANIFESTO */}
      <section className="manifesto" id="manifesto">
        <div className="container">
          <span className="manifesto__label">
            <i aria-hidden="true" /> Why another playground?
          </span>
          <p className="manifesto__text" ref={manifestoRef}>
            {MANIFESTO.map((word, index) => (
              <span key={`${word.t}-${index}`} className={`mw ${word.em ? 'mw--em' : ''}`}>
                {word.t}{' '}
              </span>
            ))}
          </p>
          <div className="manifesto__foot" data-reveal>
            <p>
              Every demo here runs live in your browser. No recorded videos, no static screenshots. Move a slider and the
              stage changes in the same frame.
            </p>
            <div className="manifesto__tags">
              <span>Springs</span>
              <span>ScrollTrigger</span>
              <span>GLSL shaders</span>
              <span>Stagger</span>
              <span>Lerp</span>
              <span>Clip-path</span>
              <span>3D transforms</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ BENTO PREVIEWS */}
      <section className="bento" id="experiments">
        <div className="container">
          <div data-reveal>
            <SectionHead
              index="01"
              label="Live previews"
              title={
                <>
                  Five experiments, <em>running right now.</em>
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
            <article className="bento__card bento__card--magnetic" data-reveal>
              <div className="bento__stage">
                <Preview>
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

            <article className="bento__card bento__card--orbital" data-reveal>
              <div className="bento__stage">
                <Preview>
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

            <article className="bento__card bento__card--kinetic" data-reveal>
              <div className="bento__stage">
                <Preview>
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

            <article className="bento__card bento__card--turn" data-reveal>
              <div className="bento__stage">
                <Preview>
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

            <article className="bento__card bento__card--particles" data-reveal>
              <div className="bento__stage">
                <Preview>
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

          <div className="bento__more" data-reveal>
            <p>
              Six more live in the workbench — cinematic scroll, cursor fields, smooth editorial scroll, page wipes, 3D
              card decks and a full timeline console.
            </p>
            <div className="bento__more-list">
              {EXPERIMENTS.filter((experiment) => !['magnetic-buttons', 'orbital-object', 'kinetic-type', 'page-turn', 'particle-field'].includes(experiment.id)).map((experiment) => (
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

      {/* ------------------------------------------------ CRAFT / PERFORMANCE */}
      <section className="craft" id="craft">
        <div className="container">
          <div data-reveal>
            <SectionHead
              index="02"
              label="Under the hood"
              title={
                <>
                  Serious engineering, <em>light on its feet.</em>
                </>
              }
              aside={
                <p>
                  Six libraries, each doing the job it does best. The whole playground is tuned for integrated graphics —
                  here is exactly how the stack is put together.
                </p>
              }
            />
          </div>

          <div className="craft__grid">
            <div className="craft__stack" data-reveal>
              <div className="craft__stack-head">
                <span>Library</span>
                <span>What it drives here</span>
              </div>
              {[
                ['Motion', 'React springs, gestures, cursor fields & the keyframe console', '01'],
                ['GSAP', 'ScrollTrigger cinema, 3D card dealing, page turns & route transitions', '02'],
                ['Three.js', 'Shader sculpture and the morphing particle field', '03'],
                ['Lenis', 'Site-wide smooth scroll plus a nested magazine scroller', '04'],
                ['Anime.js', 'Staggered character animation in kinetic typography', '05'],
                ['Lottie', 'Hand-authored vector marks in the hero, nav and footer', '06'],
              ].map(([name, role, no]) => (
                <div className="craft__stack-row" key={name}>
                  <span className="craft__stack-no">{no}</span>
                  <strong>{name}</strong>
                  <p>{role}</p>
                </div>
              ))}
              <div className="craft__meter">
                <div className="craft__meter-head">
                  <span>Frame budget</span>
                  <span>60 fps target</span>
                </div>
                <div className="craft__meter-bar" aria-hidden="true">
                  <span />
                </div>
                <p>DPR capped at 1.35–1.5 · off-screen loops paused · transforms and opacity only</p>
              </div>
            </div>

            <div className="craft__cards">
              {CRAFT_CARDS.map((card) => (
                <article className="craft__card" key={card.no} data-reveal>
                  <span className="craft__card-no">{card.no}</span>
                  <h3>{card.title}</h3>
                  <p>{card.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ CLOSING CTA */}
      <section className="closing">
        <div className="closing__glow" aria-hidden="true" />
        <div className="container closing__inner" data-reveal>
          <LottieMark size={56} label="Looping orbited dot mark" />
          <span className="closing__eyebrow">The workbench is open</span>
          <h2 className="closing__title">
            Stop reading about it.
            <br />
            <em>Go play.</em>
          </h2>
          <p>Eleven experiments, dozens of live controls, full reusable source for every one.</p>
          <Magnetic as="button" type="button" className="btn btn--lime btn--lg" strength={0.3} radius={130} onClick={() => navigate('/lab')}>
            Open the workbench
            <ArrowUpRight size={18} />
          </Magnetic>
        </div>
      </section>
    </div>
  )
}
