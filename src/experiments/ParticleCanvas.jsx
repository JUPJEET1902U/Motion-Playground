import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'motion/react'
import { useIsVisible } from '../hooks/useIsVisible.js'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'
import { reportFrameDuration, supportsWebGL2 } from '../graphics/quality.js'

/** Upper bound of particles the geometry is built for; tiers draw a prefix via drawRange. */
const COUNT = 1800
const FORMATIONS = { Orb: 0, Torus: 1, Tide: 2 }

function mulberry32(seed) {
  let value = seed
  return () => {
    value |= 0
    value = (value + 0x6d2b79f5) | 0
    let t = Math.imul(value ^ (value >>> 15), 1 | value)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildAttributes() {
  const random = mulberry32(202604)
  const orb = new Float32Array(COUNT * 3)
  const torus = new Float32Array(COUNT * 3)
  const tide = new Float32Array(COUNT * 3)
  const seed = new Float32Array(COUNT)
  const sizes = new Float32Array(COUNT)

  for (let i = 0; i < COUNT; i += 1) {
    const index = i * 3
    const golden = i + 0.5
    const phi = Math.acos(1 - (2 * golden) / COUNT)
    const theta = Math.PI * (1 + Math.sqrt(5)) * golden
    const radius = 1.42 + (random() - 0.5) * 0.18
    orb[index] = radius * Math.sin(phi) * Math.cos(theta)
    orb[index + 1] = radius * Math.cos(phi) * 0.94
    orb[index + 2] = radius * Math.sin(phi) * Math.sin(theta)

    const u = random() * Math.PI * 2
    const v = random() * Math.PI * 2
    const bigR = 1.17
    const smallR = 0.38 + (random() - 0.5) * 0.08
    const ring = bigR + smallR * Math.cos(v)
    torus[index] = ring * Math.cos(u)
    torus[index + 1] = smallR * Math.sin(v) + Math.sin(u * 3) * 0.05
    torus[index + 2] = ring * Math.sin(u)

    const tx = (random() * 2 - 1) * 2.05
    const tz = (random() * 2 - 1) * 1.25
    tide[index] = tx
    tide[index + 1] = Math.sin(tx * 2.25) * 0.34 + Math.cos(tz * 2.05) * 0.28 + Math.sin((tx + tz) * 1.7) * 0.16 - 0.08
    tide[index + 2] = tz

    seed[i] = random()
    sizes[i] = 0.55 + random() * 1.1
  }

  return { orb, torus, tide, seed, sizes }
}

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMix;
  uniform float uEnergy;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uLime;
  uniform vec3 uCoral;
  uniform vec3 uViolet;
  uniform vec3 uCyan;

  attribute vec3 aOrb;
  attribute vec3 aTorus;
  attribute vec3 aTide;
  attribute float aSeed;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float m01 = clamp(uMix, 0.0, 1.0);
    float m12 = clamp(uMix - 1.0, 0.0, 1.0);
    vec3 target = mix(mix(aOrb, aTorus, m01), aTide, m12);

    float t = uTime * (0.35 + uEnergy * 0.5);
    float phase = aSeed * 6.2831853;
    vec3 drift = vec3(
      sin(t + phase * 3.0 + target.y * 2.2),
      cos(t * 0.83 + phase * 2.3 + target.x * 1.7),
      sin(t * 0.67 + phase * 4.1 + target.z * 2.1)
    );
    vec3 p = target + drift * (0.035 + uEnergy * 0.045);

    float twinkle = 0.6 + 0.4 * sin(t * 3.1 + phase * 9.0);
    vec3 colorOrb = mix(uLime, uViolet, smoothstep(0.1, 0.9, aSeed));
    vec3 colorTorus = mix(uLime, uCoral, smoothstep(0.15, 0.95, fract(aSeed * 3.7)));
    vec3 colorTide = mix(uCyan, uViolet, smoothstep(0.1, 0.95, fract(aSeed * 5.3)));
    vColor = mix(mix(colorOrb, colorTorus, m01), colorTide, m12);

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * aSize * uPixelRatio * (7.2 / max(1.0, -mvPosition.z)) * (0.7 + twinkle * 0.42);
    vAlpha = 0.55 + twinkle * 0.45;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const FRAGMENT = /* glsl */ `
  uniform float uIntensity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.06, d);
    float glow = smoothstep(0.5, 0.0, d);
    vec3 color = vColor * (0.7 + glow * 1.15) * uIntensity;
    gl_FragColor = vec4(color, core * vAlpha);
    #include <colorspace_fragment>
  }
`

export default function ParticleCanvas({ formation = 'Orb', energy = 1, size = 2.2, glow = true, playing = true, speed = 1 }) {
  const hostRef = useRef(null)
  const visible = useIsVisible(hostRef, '100px')
  const reduce = useReducedMotion()
  const quality = useGraphicsQuality()
  const [failed, setFailed] = useState(() => !supportsWebGL2())

  const liveRef = useRef({ formation, energy, size, glow, playing, speed, visible, reduce: Boolean(reduce), quality })
  useEffect(() => {
    liveRef.current = { formation, energy, size, glow, playing, speed, visible, reduce: Boolean(reduce), quality }
  }, [formation, energy, size, glow, playing, speed, visible, reduce, quality])

  const rendererRef = useRef(null)
  const geometryRef = useRef(null)
  const materialRef = useRef(null)
  const needsRenderRef = useRef(true)
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0 })
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, rotX: 0, rotY: 0 })
  const mixRef = useRef(FORMATIONS[formation] ?? 0)

  useEffect(() => {
    const host = hostRef.current
    if (!host || failed) return undefined

    // Acquire the context ourselves first: if the tab's WebGL budget is exhausted,
    // fall back quietly instead of letting THREE log a context-creation error.
    const canvas = document.createElement('canvas')
    let context = null
    try {
      context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      context = null
    }
    if (!context) {
      queueMicrotask(() => setFailed(true))
      return undefined
    }
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
    } catch {
      // Flip to the CSS fallback outside the effect pass; WebGL2 was probed up front.
      queueMicrotask(() => setFailed(true))
      return undefined
    }

    const initial = liveRef.current
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)
    renderer.setClearColor(0x000000, 0)
    const initialRatio = Math.min(window.devicePixelRatio || 1, initial.quality.dpr.particles)
    renderer.setPixelRatio(initialRatio)
    rendererRef.current = renderer

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60)
    camera.position.set(0, 0, 6.6)

    const attrs = buildAttributes()
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(attrs.orb, 3))
    geometry.setAttribute('aOrb', new THREE.BufferAttribute(attrs.orb, 3))
    geometry.setAttribute('aTorus', new THREE.BufferAttribute(attrs.torus, 3))
    geometry.setAttribute('aTide', new THREE.BufferAttribute(attrs.tide, 3))
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(attrs.seed, 1))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(attrs.sizes, 1))
    geometry.setDrawRange(0, initial.quality.particles)
    geometryRef.current = geometry

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMix: { value: FORMATIONS[formation] ?? 0 },
        uEnergy: { value: energy },
        uSize: { value: size },
        uPixelRatio: { value: initialRatio },
        uIntensity: { value: glow ? 1 : 0.72 },
        uLime: { value: new THREE.Color('#d7ff5f') },
        uCoral: { value: new THREE.Color('#ff6b4a') },
        uViolet: { value: new THREE.Color('#8a78ff') },
        uCyan: { value: new THREE.Color('#6fe3ff') },
      },
    })
    materialRef.current = material

    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    const group = new THREE.Group()
    group.add(points)
    scene.add(group)

    const resize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return
      const aspect = width / height
      const ratio = Math.min(window.devicePixelRatio || 1, liveRef.current.quality.dpr.particles)
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      camera.aspect = aspect
      camera.position.z = 2.25 / (Math.tan((19 * Math.PI) / 180) * Math.min(1, aspect))
      camera.updateProjectionMatrix()
      material.uniforms.uPixelRatio.value = ratio
      needsRenderRef.current = true
    }

    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    let rafId = 0
    let elapsed = 0
    let autoRotation = 0
    let last = performance.now()

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick)
      const frameMs = now - last
      const delta = Math.min(frameMs / 1000, 0.05)
      last = now
      const live = liveRef.current
      if (!live.visible || document.hidden) {
        needsRenderRef.current = true
        return
      }

      // Reduced motion: hold a still frame; pointer parallax, dragging and
      // control changes still request individual frames through needsRender.
      const animating = live.playing && !live.reduce
      const targetMix = FORMATIONS[live.formation] ?? 0
      if (animating) {
        elapsed += delta * live.speed
        autoRotation += delta * 0.13 * live.speed
        mixRef.current += (targetMix - mixRef.current) * Math.min(1, delta * 3.2)
      } else {
        mixRef.current = targetMix
      }

      const pointer = pointerRef.current
      const pointerMoved = Math.abs(pointer.x - pointer.sx) + Math.abs(pointer.y - pointer.sy) > 0.002
      pointer.sx += (pointer.x - pointer.sx) * (animating ? Math.min(1, delta * 3.5) : 1)
      pointer.sy += (pointer.y - pointer.sy) * (animating ? Math.min(1, delta * 3.5) : 1)
      if (pointerMoved) needsRenderRef.current = true
      const drag = dragRef.current
      group.rotation.x = 0.18 + pointer.sy * 0.26 + drag.rotX
      group.rotation.y = autoRotation + pointer.sx * 0.42 + drag.rotY

      material.uniforms.uTime.value = elapsed
      material.uniforms.uMix.value = mixRef.current
      material.uniforms.uEnergy.value = live.energy
      material.uniforms.uSize.value = live.size

      const settling = Math.abs(targetMix - mixRef.current) > 0.002
      if (animating || needsRenderRef.current || settling) {
        renderer.render(scene, camera)
        needsRenderRef.current = false
        if (animating) reportFrameDuration(frameMs)
      }
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      geometry.dispose()
      material.dispose()
      scene.clear()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      geometryRef.current = null
      rendererRef.current = null
      materialRef.current = null
    }
    // Scene setup runs once; changing controls flows through liveRef and the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    needsRenderRef.current = true
  }, [formation, energy, size, playing, speed, visible])

  // Apply adaptive quality changes without remounting the scene.
  useEffect(() => {
    const renderer = rendererRef.current
    const geometry = geometryRef.current
    const material = materialRef.current
    const host = hostRef.current
    if (!renderer || !geometry || !material || !host) return
    const ratio = Math.min(window.devicePixelRatio || 1, quality.dpr.particles)
    renderer.setPixelRatio(ratio)
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    material.uniforms.uPixelRatio.value = ratio
    geometry.setDrawRange(0, quality.particles)
    needsRenderRef.current = true
  }, [quality])

  useEffect(() => {
    const material = materialRef.current
    if (!material) return
    material.blending = glow ? THREE.AdditiveBlending : THREE.NormalBlending
    material.uniforms.uIntensity.value = glow ? 1 : 0.72
    material.needsUpdate = true
    needsRenderRef.current = true
  }, [glow])

  const pointFromEvent = (event) => {
    const rect = hostRef.current.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: -(((event.clientY - rect.top) / rect.height) * 2 - 1),
    }
  }

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const drag = dragRef.current
    drag.active = true
    drag.lastX = event.clientX
    drag.lastY = event.clientY
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* pointer capture is best-effort */
    }
  }

  const handlePointerMove = (event) => {
    if (dragRef.current.active || event.pointerType !== 'touch') {
      const point = pointFromEvent(event)
      pointerRef.current.x = point.x
      pointerRef.current.y = point.y
    }
    const drag = dragRef.current
    if (!drag.active) return
    const dx = event.clientX - drag.lastX
    const dy = event.clientY - drag.lastY
    drag.lastX = event.clientX
    drag.lastY = event.clientY
    drag.rotY += dx * 0.006
    drag.rotX = THREE.MathUtils.clamp(drag.rotX + dy * 0.004, -0.65, 0.65)
    needsRenderRef.current = true
  }

  const endDrag = (event) => {
    const drag = dragRef.current
    if (!drag.active) return
    drag.active = false
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      /* the pointer may already be released */
    }
  }

  const handlePointerLeave = () => {
    pointerRef.current.x = 0
    pointerRef.current.y = 0
    needsRenderRef.current = true
  }

  return (
    <div
      ref={hostRef}
      className={`particle-canvas ${failed ? 'is-failed' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={handlePointerLeave}
    />
  )
}
