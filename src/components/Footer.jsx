import { useSite } from '../context/SiteContext.js'
import { EXPERIMENTS } from '../experiments/registry.js'
import { ArrowUp, ArrowUpRight, LogoMark } from './Icons.jsx'
import LottieMark from './LottieMark.jsx'

const STACK = [
  ['Motion', 'Springs, gestures & timelines'],
  ['GSAP', 'ScrollTrigger & page transitions'],
  ['Three.js', 'Shader sculpture & particles'],
  ['Lenis', 'Smooth scrolling, site-wide & nested'],
  ['Anime.js', 'Staggered kinetic typography'],
  ['Lottie', 'Vector marks, drawn in code'],
]

export default function Footer() {
  const { navigate, scrollTo } = useSite()

  return (
    <footer className="footer">
      <div className="footer__glow" aria-hidden="true" />
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <a
              className="footer__logo"
              href="#/"
              onClick={(event) => {
                event.preventDefault()
                navigate('/')
              }}
            >
              <LogoMark size={44} />
              <span>
                Motion <em>Playground</em>
              </span>
            </a>
            <p>
              Eleven interactive studies in interface motion. Play with every dial, then take the code with you.
            </p>
            <span className="footer__status">
              <LottieMark size={26} label="Live status animation" />
              <span>
                <strong>All systems moving</strong>
                <i>No videos · no screenshots · everything runs live</i>
              </span>
            </span>
          </div>

          <nav className="footer__col footer__col--exp" aria-label="Experiments">
            <span className="footer__label">Experiments</span>
            <ul>
              {EXPERIMENTS.map((experiment) => (
                <li key={experiment.id}>
                  <button type="button" onClick={() => navigate(`/lab/${experiment.id}`)}>
                    <i>{experiment.number}</i>
                    <span>{experiment.title}</span>
                    <ArrowUpRight size={13} />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col footer__col--stack">
            <span className="footer__label">Built with</span>
            <ul>
              {STACK.map(([name, role]) => (
                <li key={name}>
                  <strong>{name}</strong>
                  <span>{role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 Motion Playground — made for the joy of motion.</span>
          <span className="footer__mid">React 19 · Vite · No paid APIs · No placeholders</span>
          <button type="button" className="footer__top-btn" onClick={() => scrollTo(0, { offset: 0, duration: 1.4 })}>
            Back to top <ArrowUp size={15} />
          </button>
        </div>
      </div>
      <div className="footer__word" aria-hidden="true">
        Motion<em>Playground</em>
      </div>
    </footer>
  )
}
