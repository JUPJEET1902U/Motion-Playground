import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'motion/react'
import { useIsVisible } from '../hooks/useIsVisible.js'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'
import { reportFrameDuration, supportsWebGL2 } from '../graphics/quality.js'

const PALETTES = {
  Aurora: { a: '#d7ff5f', b: '#ff6b4a', c: '#7b61ff', dark: '#090a12' },
  Coral: { a: '#ffcca6', b: '#ff675e', c: '#c21a66', dark: '#170708' },
  Violet: { a: '#e5cfff', b: '#983cff', c: '#491ab3', dark: '#100823' },
  Cyan: { a: '#aaffff', b: '#00ddee', c: '#1759ea', dark: '#01141d' },
  Solar: { a: '#ffd166', b: '#ff5a36', c: '#a13bff', dark: '#110a08' },
  Prism: { a: '#7df9ff', b: '#ff7ac8', c: '#9273ff', dark: '#080b16' },
}

/** Segment counts scale with the adaptive quality tier (1 = high, 0.55 = low). */
function makeGeometry(kind, detail = 1) {
  const d = Math.min(1, Math.max(0.4, detail))
  if (kind === 'Gem') return new THREE.IcosahedronGeometry(1.3, Math.max(8, Math.round(22 * d)))
  if (kind === 'Ring') return new THREE.TorusGeometry(1.18, 0.43, Math.max(22, Math.round(52 * d)), Math.max(72, Math.round(150 * d)))
  return new THREE.TorusKnotGeometry(1.02, 0.32, Math.max(96, Math.round(200 * d)), Math.max(16, Math.round(28 * d)))
}

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uDistortion;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    float t = uTime;
    float flow = sin(position.x * 3.1 + t * 1.15) * cos(position.y * 2.6 - t * 0.9) * sin(position.z * 2.9 + t * 0.7);
    float ripple = sin(position.y * 5.6 - t * 1.7 + position.x * 2.0) * 0.34;
    float wave = (flow + ripple) * uDistortion * 0.3;

    vec3 displaced = position + normal * wave;
    vec3 bentNormal = normalize(
      normal + vec3(
        cos(position.y * 4.0 + t * 0.8),
        sin(position.z * 4.2 - t * 0.7),
        cos(position.x * 3.6 + t * 0.6)
      ) * uDistortion * 0.12
    );

    vec4 world = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * bentNormal);
    vWave = wave;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uC;
  uniform vec3 uDark;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L1 = normalize(vec3(0.58 + uPointer.x * 0.35, 0.92 + uPointer.y * 0.3, 0.78));
    vec3 L2 = normalize(vec3(-0.8, 0.15, 0.45));

    float diffuse = max(dot(N, L1), 0.0);
    float fill = max(dot(N, L2), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);
    float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 52.0);
    float sheen = pow(max(dot(N, normalize(L2 + V)), 0.0), 18.0);

    float bands = smoothstep(-0.35, 0.4, sin(vWorldPos.y * 2.1 + vWave * 4.5 + vWorldPos.x * 1.1 + uTime * 0.22));
    vec3 iridescence = mix(uA, uB, smoothstep(-0.65, 0.35, N.x + N.y * 0.45 + vWave * 0.9));
    iridescence = mix(iridescence, uC, smoothstep(0.2, 0.95, N.z * 0.55 + 0.38 + N.y * 0.35));

    vec3 base = mix(uDark, iridescence, 0.22 + diffuse * 0.78 + bands * 0.14);
    base += uC * fresnel * 0.8;
    base += mix(uA, vec3(1.0), 0.55) * spec * 1.25;
    base += uA * sheen * 0.22;
    base += uB * fill * 0.26;

    gl_FragColor = vec4(base, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/**
 * The WebGL half of the Orbital experiment. Reused by the landing hero,
 * the bento gallery and the playground workbench.
 */
export default function OrbitalCanvas({
  geometry = 'Knot',
  distortion = 0.28,
  spin = 0.45,
  palette = 'Aurora',
  playing = true,
  speed = 1,
  interactive = true,
}) {
  const containerRef = useRef(null)
  const visible = useIsVisible(containerRef, '100px')
  const reduce = useReducedMotion()
  const quality = useGraphicsQuality()
  const [failed, setFailed] = useState(() => !supportsWebGL2())
  const [dragging, setDragging] = useState(false)

  const rendererRef = useRef(null)
  const meshRef = useRef(null)
  const materialRef = useRef(null)
  const needsRenderRef = useRef(true)
  const visibleRef = useRef(visible)
  const draggingRef = useRef(false)
  const rotationRef = useRef({ x: 0.12, y: 0.4 })
  const targetRef = useRef({ x: 0.12, y: 0.4 })
  const pointerRef = useRef({ x: 0, y: 0 })
  const pointerTargetRef = useRef({ x: 0, y: 0 })
  const lastEventRef = useRef({ x: 0, y: 0 })

  const liveRef = useRef({
    geometry,
    distortion,
    spin,
    palette,
    playing,
    speed,
    interactive,
    reduce: Boolean(reduce),
    visible,
    quality,
  })
  useEffect(() => {
    liveRef.current = {
      geometry,
      distortion,
      spin,
      palette,
      playing,
      speed,
      interactive,
      reduce: Boolean(reduce),
      visible,
      quality,
    }
  }, [geometry, distortion, spin, palette, playing, speed, interactive, reduce, visible, quality])

  useEffect(() => {
    const container = containerRef.current
    if (!container || failed) return undefined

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
    // A freshly created canvas keeps StrictMode remounts and route changes safe.
    renderer.domElement.setAttribute('role', 'img')
    renderer.domElement.setAttribute('aria-label', 'Interactive iridescent 3D sculpture. Drag to rotate.')
    container.appendChild(renderer.domElement)
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, initial.quality.dpr.orbital))
    rendererRef.current = renderer

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60)
    camera.position.set(0, 0, 6.7)

    const group = new THREE.Group()
    scene.add(group)

    const colors = PALETTES[palette] ?? PALETTES.Aurora
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uDistortion: { value: distortion },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uA: { value: new THREE.Color(colors.a) },
        uB: { value: new THREE.Color(colors.b) },
        uC: { value: new THREE.Color(colors.c) },
        uDark: { value: new THREE.Color(colors.dark) },
      },
    })
    materialRef.current = material

    const initialKind = initial.geometry
    const mesh = new THREE.Mesh(makeGeometry(initialKind, initial.quality.geometry), material)
    mesh.userData.kind = `${initialKind}|${initial.quality.geometry}`
    mesh.frustumCulled = false
    group.add(mesh)
    meshRef.current = mesh

    const orbitMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color('#d7ff5f'),
      transparent: true,
      opacity: 0.26,
    })
    const orbitGeometries = []
    const orbitSteps = initial.quality.orbitSegments
    ;[
      [1.85, 1.16, 0.25],
      [2.02, 1.32, -0.4],
    ].forEach(([radius, tiltX, tiltY]) => {
      const points = []
      for (let i = 0; i <= orbitSteps; i += 1) {
        const angle = (i / orbitSteps) * Math.PI * 2
        points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0))
      }
      const orbitGeometry = new THREE.BufferGeometry().setFromPoints(points)
      orbitGeometries.push(orbitGeometry)
      const orbit = new THREE.Line(orbitGeometry, orbitMaterial)
      orbit.rotation.set(tiltX, tiltY, 0)
      group.add(orbit)
    })

    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      const aspect = width / height
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, liveRef.current.quality.dpr.orbital))
      renderer.setSize(width, height, false)
      camera.aspect = aspect
      camera.position.z = 2.05 / (Math.tan((17 * Math.PI) / 180) * Math.min(1, aspect))
      camera.updateProjectionMatrix()
      needsRenderRef.current = true
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    let rafId = 0
    let elapsed = 0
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

      // Reduced motion: hold a still frame. Pointer parallax, dragging and
      // control changes still request individual frames through needsRender.
      const animating = live.playing && !live.reduce
      if (animating) {
        elapsed += delta * live.speed
        if (!draggingRef.current) {
          targetRef.current.y += delta * 0.36 * live.spin * live.speed
        }
      }

      const rot = rotationRef.current
      const target = targetRef.current
      const ease = animating ? Math.min(1, delta * 8) : 1
      rot.x += (target.x - rot.x) * ease
      rot.y += (target.y - rot.y) * ease
      group.rotation.set(rot.x, rot.y, 0)

      const pointer = pointerRef.current
      pointer.x += (pointerTargetRef.current.x - pointer.x) * 0.08
      pointer.y += (pointerTargetRef.current.y - pointer.y) * 0.08

      material.uniforms.uTime.value = elapsed
      if (material.uniforms.uDistortion.value !== live.distortion) {
        material.uniforms.uDistortion.value = live.distortion
        needsRenderRef.current = true
      }
      material.uniforms.uPointer.value.set(pointer.x, pointer.y)

      const settling = Math.abs(target.x - rot.x) + Math.abs(target.y - rot.y) > 0.0004
      if (animating || needsRenderRef.current || settling) {
        renderer.render(scene, camera)
        needsRenderRef.current = false
        if (animating) reportFrameDuration(frameMs)
      }
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      mesh.geometry.dispose()
      material.dispose()
      orbitGeometries.forEach((item) => item.dispose())
      orbitMaterial.dispose()
      scene.clear()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      rendererRef.current = null
      meshRef.current = null
      materialRef.current = null
    }
    // The scene is intentionally created once; live props are read through liveRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    visibleRef.current = visible
    needsRenderRef.current = true
  }, [visible])

  // Rebuild the sculpture when the geometry kind or the quality tier's detail changes.
  useEffect(() => {
    const mesh = meshRef.current
    const key = `${geometry}|${quality.geometry}`
    if (!mesh || mesh.userData.kind === key) return
    mesh.geometry.dispose()
    mesh.geometry = makeGeometry(geometry, quality.geometry)
    mesh.userData.kind = key
    needsRenderRef.current = true
  }, [geometry, quality])

  // Re-scale the drawing buffer when the adaptive tier changes (no remount).
  useEffect(() => {
    const renderer = rendererRef.current
    const container = containerRef.current
    if (!renderer || !container) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.dpr.orbital))
    renderer.setSize(container.clientWidth, container.clientHeight, false)
    needsRenderRef.current = true
  }, [quality])

  useEffect(() => {
    const material = materialRef.current
    if (!material) return
    const colors = PALETTES[palette] ?? PALETTES.Aurora
    material.uniforms.uA.value.set(colors.a)
    material.uniforms.uB.value.set(colors.b)
    material.uniforms.uC.value.set(colors.c)
    material.uniforms.uDark.value.set(colors.dark)
    needsRenderRef.current = true
  }, [palette])

  const handlePointerDown = (event) => {
    if (!interactive || event.button !== 0) return
    draggingRef.current = true
    setDragging(true)
    lastEventRef.current = { x: event.clientX, y: event.clientY }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* pointer capture is best-effort */
    }
  }

  const handlePointerMove = (event) => {
    if (!interactive) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) {
      pointerTargetRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointerTargetRef.current.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
      needsRenderRef.current = true
    }
    if (!draggingRef.current) return
    const dx = event.clientX - lastEventRef.current.x
    const dy = event.clientY - lastEventRef.current.y
    lastEventRef.current = { x: event.clientX, y: event.clientY }
    targetRef.current.y += dx * 0.0075
    targetRef.current.x = THREE.MathUtils.clamp(targetRef.current.x + dy * 0.006, -0.85, 0.85)
    needsRenderRef.current = true
  }

  const endDrag = (event) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    setDragging(false)
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      /* the pointer may already be released */
    }
  }

  const handlePointerLeave = () => {
    pointerTargetRef.current.x = 0
    pointerTargetRef.current.y = 0
    needsRenderRef.current = true
  }

  const handleDoubleClick = () => {
    targetRef.current.x = 0.12
    targetRef.current.y = Math.round(targetRef.current.y / (Math.PI * 2)) * Math.PI * 2 + 0.4
    needsRenderRef.current = true
  }

  if (failed) {
    return (
      <div ref={containerRef} className="orbital-fallback" role="img" aria-label="WebGL is unavailable in this browser">
        <span />
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`orbital-canvas ${dragging ? 'is-dragging' : ''} ${interactive ? 'is-interactive' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={handleDoubleClick}
    />
  )
}
