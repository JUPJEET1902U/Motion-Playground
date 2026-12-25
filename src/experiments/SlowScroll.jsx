import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { useReducedMotion } from 'motion/react'
import { ArrowUp } from '../components/Icons.jsx'

export default function SlowScroll({ values = {} }) {
  const glide = values.glide ?? 0.07
  const multiplier = values.multiplier ?? 1
  const reduced = useReducedMotion()

  const wrapperRef = useRef(null)
  const contentRef = useRef(null)
  const progressRef = useRef(null)
  const percentRef = useRef(null)
  const quoteRef = useRef(null)
  const lenisRef = useRef(null)
  const ratioRef = useRef(0)
  const [glideValue, setGlideValue] = useState(glide)
  const [multiplierValue, setMultiplierValue] = useState(multiplier)

  useEffect(() => {
    setGlideValue(glide)
    setMultiplierValue(multiplier)
  }, [glide, multiplier])

  const wrapperRef = useRef(null)
  const contentRef = useRef(null)
  const progressRef = useRef(null)
  const percentRef = useRef(null)
  const quoteRef = useRef(null)
  const lenisRef = useRef(null)
  const ratioRef = useRef(0)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const content = contentRef.current
    const bar = progressRef.current
    const percent = percentRef.current
    if (!wrapper || !content || !bar || !percent) return undefined

    const update = (value) => {
      const progress = Math.min(1, Math.max(0, value))
      bar.style.transform = `scaleX(${progress})`
      percent.textContent = `${String(Math.round(progress * 100)).padStart(3, '0')}%`
    }

    if (reduced) {
      const onScroll = () => {
        const max = wrapper.scrollHeight - wrapper.clientHeight
        update(max > 0 ? wrapper.scrollTop / max : 0)
      }
      wrapper.addEventListener('scroll', onScroll, { passive: true })
      onScroll()
      return () => wrapper.removeEventListener('scroll', onScroll)
    }

    const lenis = new Lenis({
      wrapper,
      content,
      lerp: glideValue,
      wheelMultiplier: multiplierValue,
      smoothWheel: true,
      autoRaf: false,
    })
    lenisRef.current = lenis
    lenis.on('scroll', ({ progress }) => {
      ratioRef.current = Math.min(1, Math.max(0, progress))
      update(progress)
    })

    const restoreId = window.requestAnimationFrame(() => {
      if (ratioRef.current > 0.005) {
        lenis.scrollTo(ratioRef.current * lenis.limit, { immediate: true, force: true })
      }
    })

    let rafId = 0
    const raf = (time) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.cancelAnimationFrame(restoreId)
      lenis.destroy()
      if (lenisRef.current === lenis) lenisRef.current = null
    }
  }, [glideValue, multiplierValue, reduced])

  const jumpTo = (target) => {
    const wrapper = wrapperRef.current
    const lenis = lenisRef.current
    if (!wrapper) return
    // Resolve the element to an offset inside the scroller ourselves. Lenis adds
    // an HTMLElement target's viewport-relative top to its *current* scroll, so
    // passing an element after the reader has already scrolled would overshoot.
    let top = 0
    if (typeof target === 'number') top = target
    else if (target) {
      top = Math.max(0, target.getBoundingClientRect().top - wrapper.getBoundingClientRect().top + wrapper.scrollTop)
    }
    if (lenis) {
      lenis.scrollTo(top, {
        duration: 1.25,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      })
      return
    }
    wrapper.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <div className="exp exp-slow">
      <div className="slow-frame">
        <div className="slow-chrome">
          <span className="slow-chrome__brand">THE SLOW ISSUE</span>
          <span className="slow-chrome__mid">Nº 08 — Field notes on pace</span>
          <span className="slow-chrome__pct" ref={percentRef}>
            000%
          </span>
        </div>

        <div
          ref={wrapperRef}
          className={`slow-viewport ${reduced ? 'is-native' : ''}`}
          data-lenis-prevent
          tabIndex={0}
          aria-label="Editorial article with smooth scrolling. Scroll inside the frame."
        >
          <div ref={contentRef} className="slow-content">
            <section className="slow-cover">
              <span className="slow-cover__kicker">Issue Nº 08 · The pace papers</span>
              <h3 className="slow-cover__title">
                The art of taking <em>your time.</em>
              </h3>
              <p className="slow-cover__lead">
                Smooth scrolling is not about speed. It is about letting momentum carry an idea a little further than
                your hand expected.
              </p>
              <div className="slow-cover__foot">
                <span>Words — Mira Sol</span>
                <span className="slow-scroll-cue">
                  Scroll <i aria-hidden="true">↓</i>
                </span>
              </div>
              <span className="slow-cover__sun" aria-hidden="true" />
              <span className="slow-cover__num" aria-hidden="true">
                08
              </span>
            </section>

            <section className="slow-section slow-section--ink">
              <span className="slow-section__no">01 / Momentum</span>
              <h4>
                "Slowness is not the absence of motion. It is motion with <em>intention.</em>"
              </h4>
              <p>
                Lenis interpolates each wheel tick into a glide. The frame below never jumps — it eases, settles, and
                hands the page back to you.
              </p>
            </section>

            <section className="slow-section slow-section--paper">
              <span className="slow-section__no">02 / Three notes</span>
              <div className="slow-notes">
                <article>
                  <span>01</span>
                  <h5>Lead the eye</h5>
                  <p>Good motion tells the eye where to land next, then gets out of the way.</p>
                </article>
                <article>
                  <span>02</span>
                  <h5>Keep a little weight</h5>
                  <p>Lerp is the amount of air under the page. Too little feels stiff; too much feels vague.</p>
                </article>
                <article>
                  <span>03</span>
                  <h5>Know when to stop</h5>
                  <p>A glide that never lands is just a delay. Let content arrive before asking for the next action.</p>
                </article>
              </div>
            </section>

            <section ref={quoteRef} className="slow-section slow-section--citrus">
              <span className="slow-section__no">03 / In short</span>
              <h4>
                Smooth is a <em>feeling,</em>
                <br />
                not a setting.
              </h4>
              <p>Try the glide and wheel speed controls, then jump between chapters with the buttons below.</p>
            </section>

            <section className="slow-section slow-section--ink slow-section--end">
              <span className="slow-section__no">04 / Fin</span>
              <h4>
                Take your <em>time.</em>
              </h4>
              <p>The best scroll is the one you never notice — only the story it carried.</p>
              <span className="slow-end-mark" aria-hidden="true">
                ✳
              </span>
            </section>
          </div>
        </div>

        <div className="slow-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </div>

      <div className="slow-jumps">
        <span className="slow-jumps__label">JUMP TO</span>
        <div className="slow-jumps__buttons">
          <button type="button" onClick={() => jumpTo(0)}>
            Cover
          </button>
          <button type="button" onClick={() => jumpTo(quoteRef.current)}>
            The quote
          </button>
          <button type="button" onClick={() => jumpTo(quoteRef.current?.nextElementSibling)}>
            Ending
          </button>
        </div>
        <button type="button" className="slow-top" onClick={() => jumpTo(0)} aria-label="Back to the top of the article">
          <ArrowUp size={15} />
        </button>
      </div>
    </div>

    {/* Phase 3 Control Panel */}
    <div className="slowscroll-controls">
      <div className="ssc-control-group">
        <span className="ssc-control-label">Glide</span>
        <input
          type="range"
          className="ssc-range"
          min={0.01}
          max={0.5}
          step={0.01}
          value={glideValue}
          onChange={(e) => {
            // In full impl: update values.glide
          }}
        />
        <span className="ssc-value">{glideValue.toFixed(2)}</span>
      </div>
      <div className="ssc-control-group">
        <span className="ssc-control-label">Wheel Multiplier</span>
        <input
          type="range"
          className="ssc-range"
          min={0.1}
          max={5}
          step={0.1}
          value={multiplierValue}
          onChange={(e) => {
            // In full impl: update values.multiplier
          }}
        />
        <span className="ssc-value">{multiplierValue.toFixed(1)}×</span>
      </div>
      <div className="ssc-control-group">
        <span className="ssc-control-label">Reduced Motion</span>
        {reduced ? (
          <span>Paused — respects prefers-reduced-motion</span>
        ) : (
          <span>Active</span>
        )}
      </div>
    </div>
  )
}