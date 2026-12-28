import { useEffect, useRef, useState } from 'react'
import { animate, stagger } from 'animejs'
import { Replay } from '../components/Icons.jsx'

const LINES = [
  { text: 'Make it', accent: false, line: 1 },
  { text: 'move.', accent: true, line: 2 },
]

export default function KineticType({ values = {}, playing = true, speed = 1 }) {
  const style = values.style ?? 'Wave'
  const duration = values.duration ?? 1200
  const staggerMs = values.stagger ?? 55
  const loop = values.loop ?? true

  const titleRef = useRef(null)
  const animationRef = useRef(null)
  const playingRef = useRef(playing)
  const [replayKey, setReplayKey] = useState(0)

  useEffect(() => {
    const title = titleRef.current
    if (!title) return undefined
    const chars = title.querySelectorAll('.kt-char')
    animationRef.current?.revert()
    animationRef.current = null

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      chars.forEach((char) => {
        char.style.opacity = '1'
        char.style.transform = 'none'
      })
      return undefined
    }

    const runDuration = Math.max(240, duration / Math.max(0.25, speed))
    let params
    if (style === 'Flip') {
      params = {
        rotateX: [0, 94, 0],
        y: [0, -10, 0],
        opacity: [1, 0.35, 1],
        duration: runDuration,
        delay: stagger(staggerMs),
        ease: 'inOutQuart',
        loop,
      }
    } else if (style === 'Rise') {
      params = {
        y: ['112%', '0%'],
        rotate: [8, 0],
        opacity: [0, 1],
        duration: runDuration,
        delay: stagger(staggerMs),
        ease: 'outExpo',
        loop,
      }
    } else {
      params = {
        y: [0, -38, 0],
        rotate: [0, -6, 0],
        scale: [1, 1.06, 1],
        duration: runDuration,
        delay: stagger(staggerMs),
        ease: 'inOutQuad',
        loop,
      }
    }

    const animation = animate(chars, params)
    animationRef.current = animation
    if (!playingRef.current) animation.pause()

    return () => {
      animation.revert()
      if (animationRef.current === animation) animationRef.current = null
    }
  }, [style, duration, staggerMs, loop, replayKey, speed])

  useEffect(() => {
    playingRef.current = playing
    const animation = animationRef.current
    if (!animation) return
    if (playing) animation.play()
    else animation.pause()
  }, [playing])

  return (
    <div className="exp exp-kinetic" data-style={style}>
      <div className="kt-grid" aria-hidden="true" />
      <div className="kt-glow" aria-hidden="true" />

      <div className="kt-hud">
        <span>ANIME.JS / V5</span>
        <span>{style.toUpperCase()} · {duration}MS · STAGGER {staggerMs}MS</span>
      </div>

      <div className="kt-stage">
        <span className="kt-pretitle">Kinetic typography</span>
        <h3 ref={titleRef} style={{ '--lime': values.accent, fontSize: values.scale ? 'clamp(2rem, '+(13*values.scale/100)+'cqw, '+(8.2*values.scale/100)+'rem)' : undefined }} className="kt-title" aria-label="Make it move.">
          {LINES.map((line) => (
            <span key={line.line} className={`kt-line ${line.accent ? 'kt-line--accent' : ''}`} aria-hidden="true">
              {line.text.split('').map((char, index) => (
                <span key={`${line.line}-${index}`} className="kt-char">
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h3>
        <div className="kt-foot">
          <p>Twelve characters, one stagger, zero keyframes. Replay it or change the style in the controls.</p>
          <button type="button" className="kt-replay" onClick={() => setReplayKey((key) => key + 1)}>
            <Replay size={15} />
            <span>Replay</span>
          </button>
        </div>
      </div>

      <span className="kt-side kt-side--left" aria-hidden="true">TYPE IN MOTION — VOL. 01</span>
      <span className="kt-side kt-side--right" aria-hidden="true">A—Z / 12 GLYPHS</span>
    </div>
  )
}
