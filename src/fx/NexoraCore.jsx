import { useEffect, useRef, useState } from 'react'
import { useInViewport } from '../hooks/useInViewport.js'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'
import { getQualityMode, reportFrameDuration, supportsWebGL2 } from '../graphics/quality.js'
import { useDocumentVisible, useFinePointer, useReducedMotion } from './hooks.js'

const VERTEX_SHADER = /* glsl */ `
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  varying float vMix;

  void main() {
    vec3 p = position;
    float angle = uTime * aSpeed;
    float c = cos(angle);
    float s = sin(angle);
    p.xz = mat2(c, -s, s, c) * p.xz;
    float tilt = 0.38 + uMouse.y * 0.12;
    float tc = cos(tilt);
    float ts = sin(tilt);
    p.xy = mat2(tc, -ts, ts, tc) * p.xy;
    p *= 1.0 + 0.055 * sin(uTime * 1.25 + aPhase);
    vMix = clamp(0.5 + 0.5 * sin(aPhase * 1.7 + uMouse.x * 2.2 + uTime * 0.55) + uMouse.y * 0.18, 0.0, 1.0);
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * uPixelRatio * (1.0 + uMouse.x * 0.12) * (6.4 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  uniform vec3 uViolet;
  uniform vec3 uCyan;
  varying float vMix;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.04, d);
    vec3 color = mix(uViolet, uCyan, vMix);
    gl_FragColor = vec4(color * (0.62 + alpha * 0.7), alpha * 0.88);
  }
`

/**
 * NEXORA Core — an adaptive, mouse-reactive sphere of orbiting particles (Three.js).
 *
 * - Three.js is imported dynamically, so it only downloads when the hero mounts.
 * - Quality tier (Eco/Balanced/Ultra/Auto) drives particle count, DPR and draw range.
 * - The loop pauses when the sphere leaves the viewport or the tab is hidden.
 * - Reduced motion / no WebGL2 renders a static CSS orb with the same silhouette.
 */
export default function NexoraCore({ className = '', interactive = true, label = 'NEXORA Core — interactive particle sphere' }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const loopRef = useRef({ start: () => {}, stop: () => {} })
  const activeRef = useRef(false)
  const finePointer = useFinePointer()
  const reduced = useReducedMotion()
  const documentVisible = useDocumentVisible()
  const quality = useGraphicsQuality()
  const inView = useInViewport(rootRef, { rootMargin: '120px' })
  const [engine, setEngine] = useState('pending')

  useEffect(() => {
    activeRef.current = inView && documentVisible && !reduced
    if (!reduced && activeRef.current) loopRef.current.start()
    else loopRef.current.stop()
  }, [inView, documentVisible, reduced, engine])

  useEffect(() => {
    if (reduced) return undefined
    if (!supportsWebGL2()) {
      // No WebGL2: schedule the capability result outside the effect body.
      const id = window.setTimeout(() => setEngine('fallback'), 0)
      return () => window.clearTimeout(id)
    }

    let disposed = false
    let cleanup = () => {}

    const boot = async () => {
      try {
        const THREE = await import('three')
        if (disposed) return
        const canvas = canvasRef.current
        const root = rootRef.current
        if (!canvas || !root) return

        let context = null
        try {
          context = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
        } catch {
          context = null
        }
        if (!context) {
          setEngine('fallback')
          return
        }
        const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: false })
        renderer.setClearColor(0x000000, 0)

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 40)
        camera.position.set(0, 0, 5.6)

        const count = Math.max(360, Math.round(quality.particles))
        const positions = new Float32Array(count * 3)
        const phases = new Float32Array(count)
        const speeds = new Float32Array(count)
        const sizes = new Float32Array(count)
        const golden = Math.PI * (3 - Math.sqrt(5))

        for (let i = 0; i < count; i += 1) {
          const y = 1 - (i / Math.max(1, count - 1)) * 2
          const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y))
          const theta = golden * i
          const shell = 1.72 + (i % 5) * 0.045
          positions[i * 3] = Math.cos(theta) * radiusAtY * shell
          positions[i * 3 + 1] = y * shell
          positions[i * 3 + 2] = Math.sin(theta) * radiusAtY * shell
          phases[i] = (i * 0.61803398875) % (Math.PI * 2)
          speeds[i] = 0.16 + (i % 7) * 0.035
          sizes[i] = 7.5 + (i % 4) * 2.1
        }

        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
        geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

        const uniforms = {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uViolet: { value: new THREE.Color('#8b5cf6') },
          uCyan: { value: new THREE.Color('#22d3ee') },
        }
        const material = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          uniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
        const points = new THREE.Points(geometry, material)
        scene.add(points)

        const targetMouse = { x: 0, y: 0 }
        const smoothMouse = { x: 0, y: 0 }
        const size = { width: 1, height: 1 }

        const resize = () => {
          const width = Math.max(1, root.clientWidth)
          const height = Math.max(1, root.clientHeight)
          size.width = width
          size.height = height
          const dpr = Math.min(window.devicePixelRatio || 1, quality.dpr.orbital)
          renderer.setPixelRatio(dpr)
          renderer.setSize(width, height, false)
          uniforms.uPixelRatio.value = dpr
          camera.aspect = width / height
          camera.updateProjectionMatrix()
        }
        resize()

        const onPointerMove = (event) => {
          if (event.pointerType === 'touch') return
          targetMouse.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
          targetMouse.y = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1)
        }

        const supportsFine = interactive && finePointer && typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
        if (supportsFine) window.addEventListener('pointermove', onPointerMove, { passive: true })

        const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
        resizeObserver?.observe(root)

        let raf = 0
        let last = 0
        let clock = 0
        const autoMode = getQualityMode() === 'auto'

        const renderFrame = (now) => {
          raf = 0
          if (disposed) return
          const delta = last ? Math.min(64, now - last) : 16
          last = now
          clock += delta / 1000
          uniforms.uTime.value = clock

          smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.055
          smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.055
          uniforms.uMouse.value.set(smoothMouse.x, smoothMouse.y)

          points.rotation.y = clock * 0.12 + smoothMouse.x * 0.45
          points.rotation.x = smoothMouse.y * 0.28 - 0.08
          camera.position.x = smoothMouse.x * 0.25
          camera.position.y = smoothMouse.y * 0.18
          camera.lookAt(0, 0, 0)

          renderer.render(scene, camera)
          if (autoMode) reportFrameDuration(delta)
          if (activeRef.current && !disposed) raf = window.requestAnimationFrame(renderFrame)
        }

        const start = () => {
          if (disposed || raf) return
          last = 0
          raf = window.requestAnimationFrame(renderFrame)
        }
        const stop = () => {
          if (!raf) return
          window.cancelAnimationFrame(raf)
          raf = 0
        }
        loopRef.current = { start, stop }

        cleanup = () => {
          stop()
          window.removeEventListener('pointermove', onPointerMove)
          resizeObserver?.disconnect()
          geometry.dispose()
          material.dispose()
          renderer.dispose()
          renderer.forceContextLoss?.()
        }

        setEngine('three')
        if (activeRef.current) start()
      } catch {
        if (!disposed) setEngine('fallback')
      }
    }

    boot()

    return () => {
      disposed = true
      cleanup()
      loopRef.current = { start: () => {}, stop: () => {} }
    }
  }, [reduced, quality.tier, quality.particles, quality.dpr.orbital, finePointer, interactive])

  const showStatic = reduced || engine === 'fallback'
  const stateLabel = reduced ? 'reduced-motion' : engine === 'fallback' ? 'fallback' : engine === 'three' ? 'webgl' : 'loading'

  return (
    <div
      ref={rootRef}
      className={`nx-core ${showStatic ? 'is-static' : ''} ${className}`}
      data-fx="nexora-core"
      data-state={stateLabel}
      data-quality={quality.tier}
      role="img"
      aria-label={label}
    >
      <span className="nx-core__halo" aria-hidden="true" />
      <canvas ref={canvasRef} className="nx-core__canvas" aria-hidden="true" />
      {showStatic ? (
        <span className="nx-core__static" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : null}
    </div>
  )
}
