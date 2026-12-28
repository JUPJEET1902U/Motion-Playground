// Reusable, standalone React snippets shown (and copied) in the playground code panel.
// Each snippet uses the same library and technique as the live experiment beside it.
export const SOURCES = {
  'magnetic-buttons': String.raw`import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

export default function MagneticButton({ children, strength = 0.45, radius = 150, ...props }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 220, damping: 17, mass: 0.6 })
  const springY = useSpring(y, { stiffness: 220, damping: 17, mass: 0.6 })

  const onMove = (event) => {
    if (reduce || event.pointerType === 'touch') return
    const rect = ref.current.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    const inside = Math.hypot(dx, dy) <= radius
    x.set(inside ? dx * strength : 0)
    y.set(inside ? dy * strength : 0)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.button
      ref={ref}
      style={{ x: springX, y: springY, borderRadius: 999 }}
      whileTap={{ scale: 0.95 }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onBlur={reset}
      {...props}
    >
      {children}
    </motion.button>
  )
}

// Usage: <MagneticButton onClick={...}>Pull me closer</MagneticButton>
// Wrap in a positioned parent if you want to visualise the radius.`,

  'orbital-object': String.raw`import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const VERT = [
  'uniform float uTime;',
  'uniform float uDistortion;',
  'varying vec3 vNormal;',
  'varying float vWave;',
  'void main() {',
  '  float w = sin(position.x * 3.1 + uTime) * cos(position.y * 2.6 - uTime * 0.9);',
  '  w = (w + sin(position.y * 5.6 - uTime * 1.7) * 0.34) * uDistortion * 0.3;',
  '  vWave = w;',
  '  vNormal = normalize(normalMatrix * normal);',
  '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * w, 1.0);',
  '}',
].join('\n')

const FRAG = [
  'uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uDark;',
  'varying vec3 vNormal; varying float vWave;',
  'void main() {',
  '  vec3 N = normalize(vNormal);',
  '  vec3 V = normalize(cameraPosition);',
  '  float light = max(dot(N, normalize(vec3(0.6, 0.9, 0.8))), 0.0);',
  '  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);',
  '  float spec = pow(max(dot(N, normalize(vec3(0.6, 0.9, 0.8) + V)), 0.0), 52.0);',
  '  vec3 iri = mix(uA, uB, smoothstep(-0.6, 0.4, N.x + N.y * 0.45 + vWave));',
  '  iri = mix(iri, uC, smoothstep(0.2, 0.95, N.z * 0.55 + 0.38 + N.y * 0.35));',
  '  vec3 color = mix(uDark, iri, 0.22 + light * 0.78);',
  '  color += uC * fresnel * 0.8 + mix(uA, vec3(1.0), 0.55) * spec * 1.25;',
  '  gl_FragColor = vec4(color, 1.0);',
  '  #include <tonemapping_fragment>',
  '  #include <colorspace_fragment>',
  '}',
].join('\n')

export default function OrbitalObject({ geometry = 'Knot', distortion = 0.28, spin = 0.45 }) {
  const hostRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50)
    camera.position.z = 6.7
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 }, uDistortion: { value: distortion },
        uA: { value: new THREE.Color('#d7ff5f') },
        uB: { value: new THREE.Color('#ff6b4a') },
        uC: { value: new THREE.Color('#7b61ff') },
        uDark: { value: new THREE.Color('#090a12') },
      },
    })
    const kinds = {
      Knot: () => new THREE.TorusKnotGeometry(1.02, 0.32, 200, 28),
      Gem: () => new THREE.IcosahedronGeometry(1.3, 22),
      Ring: () => new THREE.TorusGeometry(1.18, 0.43, 52, 150),
    }
    const mesh = new THREE.Mesh(kinds[geometry](), material)
    scene.add(mesh)

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.position.z = 2.05 / (Math.tan((17 * Math.PI) / 180) * Math.min(1, w / h))
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    let raf = 0
    let time = 0
    let last = performance.now()
    let target = { x: 0.12, y: 0.4 }
    const onDown = (e) => { mesh.userData.drag = { x: e.clientX, y: e.clientY } }
    const onMove = (e) => {
      if (!mesh.userData.drag) return
      target.y += (e.clientX - mesh.userData.drag.x) * 0.008
      target.x += (e.clientY - mesh.userData.drag.y) * 0.006
      mesh.userData.drag = { x: e.clientX, y: e.clientY }
    }
    const onUp = () => { mesh.userData.drag = null }
    renderer.domElement.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      time += dt
      target.y += dt * 0.36 * spin
      mesh.rotation.x += (target.x - mesh.rotation.x) * 0.12
      mesh.rotation.y += (target.y - mesh.rotation.y) * 0.12
      material.uniforms.uTime.value = time
      material.uniforms.uDistortion.value = distortion
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      mesh.geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [geometry, distortion, spin])

  return <div ref={hostRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />
}`,

  'cinematic-scroll': String.raw`import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function CinematicScroll({ depth = 0.6, pace = 1 }) {
  const scrollerRef = useRef(null)
  const pinRef = useRef(null)
  const trackRef = useRef(null)
  const barRef = useRef(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    const pin = pinRef.current
    const track = trackRef.current

    const update = (progress) => {
      if (barRef.current) barRef.current.style.transform = 'scaleX(' + progress + ')'
      const width = pin.clientWidth
      const maxX = track.scrollWidth - width
      track.querySelectorAll('.cine-panel').forEach((panel, index) => {
        const center = (index + 0.5) * width - progress * maxX - width / 2
        panel.style.setProperty('--shift', -(center / width) * depth * 82 + 'px')
      })
    }

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth)
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          scroller,
          trigger: pin,
          start: 'top top',
          end: () => '+=' + (distance() * pace + pin.clientHeight * 0.3),
          scrub: 0.55,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => update(self.progress),
        },
      })
      update(0)
    }, scroller)
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => ctx.revert()
  }, [depth, pace])

  return (
    <div ref={scrollerRef} data-lenis-prevent style={{ height: 520, overflowY: 'auto', position: 'relative' }}>
      <div ref={pinRef} style={{ height: '100%', overflow: 'hidden', position: 'relative' }}>
        <div ref={trackRef} style={{ display: 'flex', height: '100%', willChange: 'transform' }}>
          {[1, 2, 3, 4].map((n) => (
            <article key={n} className="cine-panel" style={{ flex: '0 0 100%', height: '100%', position: 'relative' }}>
              <div style={{ transform: 'translate3d(calc(var(--shift, 0px) * 1.15), 0, 0)' }}>
                <p>Act 0{n}</p>
                <h3>Scene 0{n}</h3>
                <p>Offset the art and copy at different rates to create depth.</p>
              </div>
            </article>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 18, height: 2, background: 'rgba(255,255,255,.15)' }}>
          <span ref={barRef} style={{ display: 'block', height: '100%', background: '#d7ff5f', transformOrigin: 'left' }} />
        </div>
      </div>
    </div>
  )
}

// content wrapper needs: container-type: inline-size; each panel width: 100%; flex: 0 0 100%;
// Use transform: translate3d(calc(var(--shift) * -1.8), 0, 0) on ghost numerals for parallax.`,

  'cursor-field': String.raw`import { useEffect, useRef } from 'react'

const TRAIL = 12

export default function CursorField({ lag = 0.14, trailCount = 10, children }) {
  const stageRef = useRef(null)
  const ringRef = useRef(null)
  const auraRef = useRef(null)
  const trailRefs = useRef([])
  const raw = useRef({ x: 0, y: 0 })
  const ring = useRef({ x: 0, y: 0 })
  const aura = useRef({ x: 0, y: 0 })
  const tail = useRef(Array.from({ length: TRAIL }, () => ({ x: 0, y: 0 })))
  const auto = useRef(true)

  useEffect(() => {
    let raf = 0
    let ready = false
    const tick = (now) => {
      if (!stageRef.current || !ringRef.current || !auraRef.current) return
      raf = requestAnimationFrame(tick)
      const rect = stageRef.current.getBoundingClientRect()
      if (!ready) {
        raw.current = { x: rect.width / 2, y: rect.height / 2 }
        ring.current = { ...raw.current }
        aura.current = { ...raw.current }
        tail.current.forEach((dot) => Object.assign(dot, raw.current))
        ready = true
      }
      if (auto.current) {
        const t = now * 0.00048
        raw.current.x = rect.width / 2 + Math.cos(t * 1.17) * rect.width * 0.27
        raw.current.y = rect.height / 2 + Math.sin(t * 1.73) * rect.height * 0.23
      }
      const ringEase = Math.min(0.32, Math.max(0.08, 0.32 - lag * 0.55))
      const auraEase = ringEase * 0.2
      ring.current.x += (raw.current.x - ring.current.x) * ringEase
      ring.current.y += (raw.current.y - ring.current.y) * ringEase
      aura.current.x += (raw.current.x - aura.current.x) * auraEase
      aura.current.y += (raw.current.y - aura.current.y) * auraEase
      let px = raw.current.x, py = raw.current.y
      tail.current.forEach((dot, i) => {
        const ease = Math.max(0.16, 0.42 - i * 0.018)
        dot.x += (px - dot.x) * ease
        dot.y += (py - dot.y) * ease
        px = dot.x; py = dot.y
        if (trailRefs.current[i]) {
          trailRefs.current[i].style.transform = 'translate3d(' + dot.x + 'px,' + dot.y + 'px,0) translate(-50%,-50%)'
        }
      })
      ringRef.current.style.transform = 'translate3d(' + ring.current.x + 'px,' + ring.current.y + 'px,0) translate(-50%,-50%)'
      auraRef.current.style.transform = 'translate3d(' + aura.current.x + 'px,' + aura.current.y + 'px,0) translate(-50%,-50%)'
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [lag])

  const move = (event) => {
    const rect = stageRef.current.getBoundingClientRect()
    raw.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    auto.current = false
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={move}
      onPointerLeave={() => { auto.current = true }}
      style={{ position: 'relative', overflow: 'hidden', cursor: 'none', minHeight: 420, borderRadius: 24 }}
    >
      {children}
      <div ref={auraRef} style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', filter: 'blur(46px)', background: 'radial-gradient(circle,#d7ff5f,#ff6b4a 45%,transparent 70%)', opacity: 0.55, pointerEvents: 'none' }} />
      {Array.from({ length: TRAIL }, (_, i) => (
        <i key={i} ref={(el) => { trailRefs.current[i] = el }} style={{ position: 'absolute', left: 0, top: 0, width: 9 - i * 0.45, height: 9 - i * 0.45, borderRadius: '50%', background: '#d7ff5f', opacity: i < trailCount ? 1 - i / trailCount : 0, pointerEvents: 'none' }} />
      ))}
      <div ref={ringRef} style={{ position: 'absolute', left: 0, top: 0, width: 54, height: 54, borderRadius: '50%', border: '1.5px solid #f4f1ea', display: 'grid', placeItems: 'center', fontSize: 9, letterSpacing: '.12em', pointerEvents: 'none' }}>
        MOVE
      </div>
    </div>
  )
}`,

  'kinetic-type': String.raw`import { useEffect, useRef } from 'react'
import { animate, stagger } from 'animejs'

const STYLES = {
  Wave: {
    y: [0, -38, 0],
    rotate: [0, -6, 0],
    scale: [1, 1.06, 1],
    ease: 'inOutQuad',
  },
  Flip: {
    rotateX: [0, 94, 0],
    y: [0, -10, 0],
    opacity: [1, 0.35, 1],
    ease: 'inOutQuart',
  },
  Rise: {
    y: ['112%', '0%'],
    rotate: [8, 0],
    opacity: [0, 1],
    ease: 'outExpo',
  },
}

export default function KineticType({ text = 'Make it move.', style = 'Wave', duration = 1200, staggerMs = 55, loop = true }) {
  const titleRef = useRef(null)

  useEffect(() => {
    const chars = titleRef.current.querySelectorAll('.kt-char')
    const animation = animate(chars, {
      ...STYLES[style],
      duration,
      delay: stagger(staggerMs),
      loop,
    })
    return () => animation.revert()
  }, [style, duration, staggerMs, loop])

  return (
    <h2 ref={titleRef} className="kt-word" aria-label={text} style={{ perspective: 900, overflow: 'hidden' }}>
      {text.split('').map((char, index) => (
        <span key={index} className="kt-char" aria-hidden="true" style={{ display: 'inline-block', whiteSpace: 'pre' }}>
          {char}
        </span>
      ))}
    </h2>
  )
}

// anime.js v5: animate(targets, params) returns controls with play(), pause(), revert().
// Keep each character inline-block so transforms apply. Use aria-label for screen readers.`,

  'card-deck': String.raw`import { useRef, useState } from 'react'
import gsap from 'gsap'

const CARDS = ['Aurora', 'Ember', 'Cobalt', 'Monolith']

function slot(slotIndex, layout = 'Stack', depth = 150) {
  if (layout === 'Fan') {
    return { x: slotIndex * 46, y: slotIndex * 6, z: -slotIndex * depth * 0.22, rotationZ: slotIndex * 6, rotationY: -slotIndex * 4 }
  }
  if (layout === 'Tunnel') {
    return { x: slotIndex * 8, y: -slotIndex * 5, z: -slotIndex * depth * 1.55, rotationX: slotIndex * 4, rotationY: slotIndex * 15, rotationZ: slotIndex * 9 }
  }
  return { x: slotIndex * 34, y: -slotIndex * 22, z: -slotIndex * depth, rotationX: slotIndex * 2.2, rotationY: slotIndex * 6.5, rotationZ: -slotIndex * 2 }
}

export default function CardDeck() {
  const [order, setOrder] = useState([0, 1, 2, 3])
  const [moving, setMoving] = useState(false)
  const orderRef = useRef(order)
  const lock = useRef(false)
  const deckRef = useRef(null)
  const cards = useRef([])

  const place = (next, incomingId = null, direction = 1, animate = true) => {
    const width = deckRef.current.clientWidth
    next.forEach((id, index) => {
      const target = slot(index)
      const el = cards.current[id]
      const zIndex = 4 - index
      if (!animate) return gsap.set(el, { ...target, zIndex, opacity: index === 3 ? 0.5 : 1 })
      if (id === incomingId && direction > 0) {
        gsap.set(el, { ...target, x: target.x + width * 0.56, z: target.z - 285, rotationY: 30, opacity: 0, zIndex })
        gsap.to(el, { ...target, opacity: 0.5, duration: 0.72, delay: 0.06, ease: 'power3.out' })
        return
      }
      gsap.set(el, { zIndex })
      gsap.to(el, { ...target, opacity: index === 3 ? 0.5 : 1, duration: 0.8, ease: 'power3.out', overwrite: 'auto' })
    })
  }

  const next = () => {
    if (lock.current) return
    lock.current = true
    setMoving(true)
    const width = deckRef.current.clientWidth
    const current = orderRef.current
    const front = cards.current[current[0]]
    gsap.timeline({ onComplete: () => { lock.current = false; setMoving(false) } })
      .to(front, { x: -width * 1.18, z: 190, rotationY: -112, rotationZ: -14, opacity: 0, duration: 0.4, ease: 'power2.in' })
      .add(() => {
        const nextOrder = [...current.slice(1), current[0]]
        orderRef.current = nextOrder
        setOrder(nextOrder)
        place(nextOrder, current[0], 1, true)
      }, 0.38)
      .to({}, { duration: 0.42 })
  }

  return (
    <div>
      <div ref={deckRef} style={{ position: 'relative', width: 280, height: 373, perspective: 1200, transformStyle: 'preserve-3d' }}>
        {CARDS.map((name, id) => (
          <button
            key={name}
            ref={(el) => { cards.current[id] = el }}
            onClick={next}
            disabled={moving}
            style={{ position: 'absolute', inset: 0, borderRadius: 22, backfaceVisibility: 'hidden', willChange: 'transform' }}
          >
            {name}
          </button>
        ))}
      </div>
      <button onClick={next} disabled={moving}>Next card</button>
      <p>Front: {CARDS[order[0]]}</p>
    </div>
  )
}

// Call place(orderRef.current, null, 1, false) in a layout effect, and on layout/depth changes call place(order, null, 1, true).`,

  'particle-field': String.raw`import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const COUNT = 1800

const VERT = [
  'uniform float uTime; uniform float uMix; uniform float uSize; uniform float uDpr;',
  'attribute vec3 aOrb; attribute vec3 aTorus; attribute vec3 aTide; attribute float aSeed; attribute float aSize;',
  'varying vec3 vColor;',
  'void main() {',
  '  float m01 = clamp(uMix, 0.0, 1.0);',
  '  float m12 = clamp(uMix - 1.0, 0.0, 1.0);',
  '  vec3 p = mix(mix(aOrb, aTorus, m01), aTide, m12);',
  '  p += vec3(sin(uTime + aSeed * 19.0), cos(uTime * 0.8 + aSeed * 13.0), sin(uTime * 0.7 + aSeed * 23.0)) * 0.05;',
  '  vec3 cOrb = mix(vec3(0.84, 1.0, 0.3), vec3(0.48, 0.4, 1.0), aSeed);',
  '  vec3 cTorus = mix(vec3(0.84, 1.0, 0.3), vec3(1.0, 0.4, 0.27), fract(aSeed * 3.7));',
  '  vec3 cTide = mix(vec3(0.4, 0.88, 1.0), vec3(0.48, 0.4, 1.0), fract(aSeed * 5.3));',
  '  vColor = mix(mix(cOrb, cTorus, m01), cTide, m12);',
  '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
  '  float twinkle = 0.65 + 0.35 * sin(uTime * 3.0 + aSeed * 40.0);',
  '  gl_PointSize = uSize * aSize * uDpr * (7.2 / max(1.0, -mv.z)) * twinkle;',
  '  gl_Position = projectionMatrix * mv;',
  '}',
].join('\n')

const FRAG = [
  'varying vec3 vColor;',
  'void main() {',
  '  float d = length(gl_PointCoord - 0.5);',
  '  if (d > 0.5) discard;',
  '  float alpha = smoothstep(0.5, 0.06, d);',
  '  gl_FragColor = vec4(vColor * (1.0 + smoothstep(0.5, 0.0, d)), alpha * 0.9);',
  '}',
].join('\n')

function makeTargets() {
  const orb = new Float32Array(COUNT * 3)
  const torus = new Float32Array(COUNT * 3)
  const tide = new Float32Array(COUNT * 3)
  const seed = new Float32Array(COUNT)
  const size = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    const k = i + 0.5
    const phi = Math.acos(1 - (2 * k) / COUNT)
    const theta = Math.PI * (1 + Math.sqrt(5)) * k
    const r = 1.42
    orb.set([r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)], i * 3)
    const u = (i * 2.399963) % (Math.PI * 2)
    const v = (i * 1.618034) % (Math.PI * 2)
    const ring = 1.17 + 0.38 * Math.cos(v)
    torus.set([ring * Math.cos(u), 0.38 * Math.sin(v), ring * Math.sin(u)], i * 3)
    const x = ((i % 60) / 59 - 0.5) * 4.1
    const z = (Math.floor(i / 60) / 29 - 0.5) * 2.5
    tide.set([x, Math.sin(x * 2.25) * 0.34 + Math.cos(z * 2.05) * 0.28, z], i * 3)
    seed[i] = (i * 0.6180339887) % 1
    size[i] = 0.55 + ((i * 0.754877666) % 1) * 1.1
  }
  return { orb, torus, tide, seed, size }
}

export default function ParticleField({ mix = 0, size = 2.2 }) {
  const hostRef = useRef(null)
  const mixRef = useRef(mix)

  useEffect(() => {
    const host = hostRef.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35))
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60)
    camera.position.z = 6.6

    const t = makeTargets()
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(t.orb, 3))
    geometry.setAttribute('aOrb', new THREE.BufferAttribute(t.orb, 3))
    geometry.setAttribute('aTorus', new THREE.BufferAttribute(t.torus, 3))
    geometry.setAttribute('aTide', new THREE.BufferAttribute(t.tide, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(t.seed, 1))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(t.size, 1))
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uMix: { value: mix }, uSize: { value: size }, uDpr: { value: Math.min(window.devicePixelRatio, 1.35) } },
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    scene.add(points)

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.position.z = 2.25 / (Math.tan((19 * Math.PI) / 180) * Math.min(1, w / h))
      camera.updateProjectionMatrix()
      material.uniforms.uDpr.value = Math.min(window.devicePixelRatio, 1.35)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    let raf = 0
    let time = 0
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      time += 1 / 60
      mixRef.current += (mix - mixRef.current) * 0.06
      material.uniforms.uTime.value = time
      material.uniforms.uMix.value = mixRef.current
      material.uniforms.uSize.value = size
      points.rotation.y += 0.0015
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [mix, size])

  return <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
}

// Formation map: Orb = 0, Torus = 1, Tide = 2. The shader blends adjacent targets.`,

  'slow-scroll': String.raw`import React, { useEffect, useRef } from 'react'
import Lenis from 'lenis'

export default function SlowScroll({ lerp = 0.07, wheelMultiplier = 1, children }) {
  const wrapperRef = useRef(null)
  const contentRef = useRef(null)
  const barRef = useRef(null)
  const lenisRef = useRef(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const content = contentRef.current
    const lenis = new Lenis({
      wrapper,
      content,
      lerp,
      wheelMultiplier,
      smoothWheel: true,
      autoRaf: false,
    })
    lenisRef.current = lenis
    lenis.on('scroll', ({ progress }) => {
      if (barRef.current) barRef.current.style.transform = 'scaleX(' + progress + ')'
    })

    let raf = 0
    const tick = (time) => {
      lenis.raf(time)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [lerp, wheelMultiplier])

  const jumpTo = (target) => {
    lenisRef.current?.scrollTo(target, { duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4) })
  }

  return (
    <div>
      <div
        ref={wrapperRef}
        data-lenis-prevent
        style={{ height: 460, overflow: 'hidden', position: 'relative', borderRadius: 20 }}
      >
        <div ref={contentRef}>
          {children}
        </div>
      </div>
      <div style={{ height: 2, background: 'rgba(255,255,255,.12)' }}>
        <span ref={barRef} style={{ display: 'block', height: '100%', background: '#d7ff5f', transformOrigin: 'left' }} />
      </div>
      <button onClick={() => jumpTo(0)}>Back to top</button>
      {React.Children.count(children) >= 3 && <button onClick={() => jumpTo(contentRef.current.children[2])}>Jump to chapter three</button>}
    </div>
  )
}

// The wrapper needs a fixed height and overflow: hidden while Lenis owns it.
// data-lenis-prevent tells a page-level Lenis instance to ignore wheel events over this frame.
// In a reduced-motion branch, skip Lenis and let the wrapper scroll natively with overflow-y: auto.`,

  'page-wipe': String.raw`import { useRef, useState } from 'react'
import gsap from 'gsap'

const PAGES = [
  { id: 'index', label: 'Index', title: 'Objects for quiet rooms.' },
  { id: 'studio', label: 'Studio', title: 'We shape the unseen.' },
  { id: 'journal', label: 'Journal', title: 'Notes on slow design.' },
]
const COLORS = ['#d7ff5f', '#0b0c10', '#ff6b4a', '#0b0c10', '#d7ff5f']

export default function PageWipe() {
  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const overlayRef = useRef(null)
  const lock = useRef(false)
  const current = PAGES[page]

  const goTo = (index) => {
    if (lock.current || index === page) return
    const overlay = overlayRef.current
    const cols = overlay.querySelectorAll('.wipe-col')
    const total = 1
    lock.current = true
    setBusy(true)
    overlay.style.display = 'block'

    gsap.timeline({
      onComplete: () => {
        overlay.style.display = 'none'
        lock.current = false
        setBusy(false)
      },
    })
      .set(cols, { yPercent: 100 })
      .to(cols, { yPercent: 0, duration: total * 0.42, ease: 'power4.inOut', stagger: total * 0.052 })
      .add(() => setPage(index), total * 0.46)
      .to(cols, { yPercent: -100, duration: total * 0.44, ease: 'power4.inOut', stagger: total * 0.052 }, total * 0.55)
  }

  return (
    <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 24, minHeight: 480 }}>
      <nav style={{ position: 'relative', zIndex: 2, display: 'flex', gap: 12, padding: 24 }}>
        {PAGES.map((item, index) => (
          <button key={item.id} onClick={() => goTo(index)} aria-disabled={busy} aria-current={index === page}>
            {item.label}
          </button>
        ))}
      </nav>
      <h2 style={{ position: 'relative', zIndex: 1, padding: 24, fontSize: 'clamp(2rem, 7cqw, 4rem)' }}>
        {current.title}
      </h2>
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{ display: 'none', position: 'absolute', inset: 0, zIndex: 10, overflow: 'hidden' }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', height: '100%' }}>
          {COLORS.map((color, index) => (
            <span key={index} className="wipe-col" style={{ background: color, height: '100%' }} />
          ))}
        </div>
        <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#d7ff5f', font: 'italic 4rem Georgia, serif' }}>
          Atelier
        </span>
      </div>
    </div>
  )
}

// Swap the column tween for a clip-path sheet to get Sweep (inset) or Iris (circle) variants.
// The route change in the real app uses the same timeline: cover, commit, uncover.`,

  'page-turn': String.raw`import { useRef, useState } from 'react'
import gsap from 'gsap'

const SHEETS = 5
// Each sheet holds two pages: page 2i + 1 is the front of sheet i, page 2i + 2 its back.
// SHEETS sheets therefore show SHEETS + 1 = 6 spreads, from the cover (01) to the endpaper (06).

export default function PageTurn() {
  const [leaf, setLeaf] = useState(0)
  const leafRef = useRef(0)
  const sheetRefs = useRef([])
  const progress = useRef(Array(SHEETS).fill(0))
  const drag = useRef(null)
  const tween = useRef(null)
  const busy = useRef(false)

  const paint = (index, value) => {
    const p = Math.min(1, Math.max(0, value))
    progress.current[index] = p
    const el = sheetRefs.current[index]
    if (!el) return
    const z = p <= 0 ? (SHEETS - index) * 0.8 : p >= 1 ? (index + 1) * 0.8 : 32 + Math.sin(Math.PI * p) * 20
    el.style.transform = 'translate3d(0,0,' + z + 'px) rotateY(' + -180 * p + 'deg)'
    el.style.setProperty('--p', p.toFixed(3))
  }

  const setLeafState = (value) => {
    leafRef.current = value
    setLeaf(value)
  }

  const settle = (index, from, to, cancelled, originLeaf) => {
    tween.current?.kill()
    busy.current = true
    const state = { p: from }
    tween.current = gsap.to(state, {
      p: to,
      duration: 0.8 * (0.45 + 0.55 * Math.abs(to - from)),
      ease: cancelled ? 'power3.out' : 'power2.inOut',
      onUpdate: () => paint(index, state.p),
      onComplete: () => {
        paint(index, to)
        busy.current = false
        if (cancelled) setLeafState(originLeaf)
      },
    })
  }

  const onPointerDown = (event) => {
    if (busy.current || drag.current) return
    const book = event.currentTarget.querySelector('.book')
    const rect = book.getBoundingClientRect()
    const rightSide = event.clientX >= rect.left + rect.width / 2
    const current = leafRef.current
    const direction = rightSide ? (current < SHEETS ? 1 : -1) : current > 0 ? -1 : 1
    const index = direction === 1 ? current : current - 1
    if (index < 0 || index >= SHEETS) return
    const originLeaf = current
    setLeafState(current + direction) // optimistically prepare the page underneath
    drag.current = {
      id: event.pointerId, index, direction, originLeaf, startX: event.clientX,
      startP: progress.current[index], lastX: event.clientX, lastT: performance.now(), v: 0,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    const rect = event.currentTarget.querySelector('.book').getBoundingClientRect()
    const distance = Math.max(110, rect.width * 0.27)
    const now = performance.now()
    d.v = (event.clientX - d.lastX) / Math.max(1, now - d.lastT)
    d.lastX = event.clientX
    d.lastT = now
    paint(d.index, d.startP - (event.clientX - d.startX) / distance)
  }

  const onPointerUp = (event) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    drag.current = null
    const p = progress.current[d.index]
    const projected = p - d.v * 0.16 // flick velocity counts toward the landing decision
    const complete = event.type === 'pointercancel' ? false : d.direction === 1 ? projected > 0.34 : projected < 0.66
    settle(d.index, p, complete ? (d.direction === 1 ? 1 : 0) : d.direction === 1 ? 0 : 1, !complete, d.originLeaf)
  }

  return (
    <div className="turn-stage" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      <div className="book" style={{ perspective: 2400 }}>
        <div className="spread" style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}>
          {Array.from({ length: SHEETS }, (_, i) => (
            <div
              key={i}
              ref={(el) => { sheetRefs.current[i] = el }}
              className="sheet"
              style={{ position: 'absolute', left: '50%', top: 0, width: '50%', height: '100%', transformOrigin: 'left center', transformStyle: 'preserve-3d', willChange: 'transform' }}
            >
              <div className="face face--front" style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: '#f2ebdd' }}>
                Front {2 * i + 1}
                <span className="shade" />
              </div>
              <div className="face face--back" style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: '#f2ebdd' }}>
                Back {2 * i + 2}
                <span className="shade" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// 1. Paint each sheet once on mount and whenever a tween/pointer changes progress.
// 2. Keep two static under-pages beneath the sheets and show the target spread as the sheet lifts.
// 3. CSS: .face { overflow: hidden; border-radius: 0 6px 6px 0 } and back faces use 6px 0 0 6px.
// 4. .shade uses --p for a moving highlight: linear-gradient(90deg, rgba(0,0,0,calc(.08 + var(--p) * .3)), transparent 25%, rgba(255,255,255,calc(var(--p) * .18)) 65%, transparent).
// 5. Add touch-action: pan-y to the stage so vertical page scrolling still works on phones.`,

  'timeline-console': String.raw`import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion'

const EASES = {
  Smooth: [0.65, 0, 0.35, 1],
  Snappy: [0.16, 1, 0.3, 1],
  Elastic: [0.34, 1.42, 0.64, 1],
}

const PATHS = {
  'Figure 8': { x: [0, 128, 0, -128, 0], y: [0, -62, 0, 62, 0], rotate: [0, 28, 0, -28, 0], scale: [1, 1.12, 0.94, 1.12, 1] },
  Orbit: { x: [0, 132, 0, -132, 0], y: [-54, 0, 54, 0, -54], rotate: [0, 90, 180, 270, 360], scale: [1, 1.1, 1, 1.1, 1] },
  Zigzag: { x: [-140, -70, 0, 70, 140, 0, -140], y: [28, -52, 38, -52, 28, -12, 28], rotate: [-16, 16, -16, 16, -16, 16, -16], scale: [1, 1.1, 1, 1.1, 1, 1.06, 1] },
}

export default function TimelineConsole({ path = 'Figure 8', duration = 2.8, easing = 'Smooth', loop = true, speed = 1, reduced = false }) {
  const actorRef = useRef(null)
  const fillRef = useRef(null)
  const thumbRef = useRef(null)
  const timeRef = useRef(null)
  const scrubRef = useRef(null)
  const controlsRef = useRef(null)
  const scrubbing = useRef(false)
  const wasPlaying = useRef(true)
  const [playing, setPlaying] = useState(true)
  const [ended, setEnded] = useState(false)
  // A finished Motion animation does not reliably restart from play(), so bumping
  // runKey mounts a brand-new animate() instance and lets it resume from t = 0.
  const [runKey, setRunKey] = useState(0)

  useEffect(() => {
    const controls = animate(actorRef.current, PATHS[path] ?? PATHS['Figure 8'], {
      duration,
      ease: EASES[easing] ?? EASES.Smooth,
      repeat: loop ? Infinity : 0,
      repeatType: 'loop',
      onComplete: () => { if (!loop) setEnded(true) },
    })
    controlsRef.current = controls
    controls.speed = speed
    controls.pause() // the effect below starts playback only when allowed
    return () => controls.stop()
  }, [path, duration, easing, loop, runKey])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    controls.speed = speed
    // Reduced motion parks the actor on its first keyframe; scrubbing still works.
    if (playing && !ended && !reduced) controls.play()
    else controls.pause()
  }, [playing, speed, ended, reduced, runKey, path, duration, easing, loop])

  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const controls = controlsRef.current
      if (!controls) return
      const local = loop ? ((controls.time % duration) + duration) % duration : Math.max(0, Math.min(controls.time, duration))
      const progress = local / duration
      if (fillRef.current) fillRef.current.style.transform = 'scaleX(' + progress + ')'
      if (thumbRef.current) thumbRef.current.style.left = progress * 100 + '%'
      if (timeRef.current) timeRef.current.textContent = local.toFixed(2)
      if (!scrubbing.current && scrubRef.current) scrubRef.current.value = String(Math.round(progress * 1000))
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [duration, loop])

  const toggle = () => {
    if (ended) {
      setEnded(false)
      setRunKey((key) => key + 1) // fresh animation, which the effect above plays from 0
      if (!playing) setPlaying(true)
      return
    }
    setPlaying((value) => !value)
  }

  const scrub = (event) => {
    const value = Number(event.target.value) / 1000
    controlsRef.current.time = value * duration
    if (ended) setEnded(false)
  }

  const startScrub = () => {
    scrubbing.current = true
    wasPlaying.current = playing
    controlsRef.current.pause()
  }

  const endScrub = () => {
    if (!scrubbing.current) return
    scrubbing.current = false
    if (wasPlaying.current && !reduced) controlsRef.current.play()
  }

  return (
    <div style={{ position: 'relative', minHeight: 480, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
      <div ref={actorRef} className="actor" style={{ width: 86, height: 86, borderRadius: '50%', background: 'radial-gradient(circle at 32% 28%, #fff, #d7ff5f 35%, #ff6b4a 72%, #5b3df5)' }} />
      <div className="transport" style={{ position: 'absolute', left: 24, right: 24, bottom: 20, display: 'flex', alignItems: 'center', gap: 16, padding: 16, borderRadius: 18, background: 'rgba(10,11,15,.8)' }}>
        <button onClick={toggle}>{ended ? 'Replay' : playing ? 'Pause' : 'Play'}</button>
        <span ref={timeRef}>0.00</span><span>/ {duration.toFixed(2)}s</span>
        <div style={{ position: 'relative', flex: 1, height: 20 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 9, height: 2, background: 'rgba(255,255,255,.15)' }}>
            <span ref={fillRef} style={{ display: 'block', height: '100%', background: '#d7ff5f', transformOrigin: 'left' }} />
          </div>
          <span ref={thumbRef} style={{ position: 'absolute', top: 4, width: 12, height: 12, marginLeft: -6, borderRadius: '50%', background: '#d7ff5f' }} />
          <input
            ref={scrubRef} type="range" min="0" max="1000" defaultValue="0" onChange={scrub}
            onPointerDown={startScrub} onPointerUp={endScrub} onPointerCancel={endScrub} onBlur={endScrub}
            aria-label="Scrub timeline"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize' }}
          />
        </div>
      </div>
    </div>
  )
}

// Motion's imperative animate() returns playback controls: play(), pause(), stop(), speed,
// duration and a settable time (in seconds). Seeking while paused updates the actor immediately.
// For reduced motion pass reduced={useReducedMotion()} and pause the controls: the actor stays
// on its first keyframe until the user scrubs the rail by hand.`,
}
