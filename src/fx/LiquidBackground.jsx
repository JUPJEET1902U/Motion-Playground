import { useEffect, useRef, useState } from 'react'
import { useInViewport } from '../hooks/useInViewport.js'
import { useGraphicsQuality } from '../hooks/useGraphicsQuality.js'
import { useDocumentVisible, useFinePointer, useReducedMotion } from './hooks.js'

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uRipple;
  uniform float uAspect;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = vec2((uv.x - 0.5) * uAspect, uv.y - 0.5);
    vec2 m = vec2((uPointer.x - 0.5) * uAspect, uPointer.y - 0.5);
    float t = uTime * 0.08;

    // Domain-warped liquid flow.
    float n1 = noise(p * 2.2 + vec2(t, -t * 0.7));
    float n2 = noise(p * 3.1 + vec2(-t * 0.6, t) + n1 * 1.4);
    vec2 q = p + vec2(n1 - 0.5, n2 - 0.5) * 0.28;

    // Cursor swirl + ripples.
    vec2 d = q - m;
    float dist = length(d);
    float falloff = exp(-dist * dist * 7.0);
    float angle = uRipple * 0.55 * falloff * (3.0 - dist * 4.0);
    float cs = cos(angle);
    float sn = sin(angle);
    q = m + mat2(cs, -sn, sn, cs) * d;
    float ripple = sin(dist * 46.0 - uTime * 3.2) * uRipple * exp(-dist * 5.5);

    float v = noise(q * 1.55 + vec2(t * 0.2, ripple * 0.8));
    float c = noise(q * 1.15 - vec2(ripple, t * 0.25) + 4.7);

    vec3 col = vec3(0.0196, 0.0235, 0.0392);
    float violet = smoothstep(0.35, 0.95, v + 0.25 * exp(-dist * 2.0));
    float cyan = smoothstep(0.45, 0.98, c) * (0.55 + 0.45 * uRipple);
    col += vec3(0.486, 0.200, 0.965) * violet * 0.26;
    col += vec3(0.133, 0.827, 0.933) * cyan * 0.15;
    col += vec3(0.133, 0.827, 0.933) * abs(ripple) * 0.12;

    gl_FragColor = vec4(col, 1.0);
  }
`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/**
 * LiquidBackground — a full-bleed WebGL fragment shader with cursor ripples and a swirl.
 * Used as a subtle fixed backdrop on the Home and Docs pages.
 *
 * - Resolution scales with the shared quality tier (Eco = 0.4, Balanced = 0.6, Ultra = 0.9).
 * - Pauses off-screen and on hidden tabs; the pointer listener is removed on cleanup.
 * - Reduced motion / missing WebGL renders the static gradient image in /public.
 */
export default function LiquidBackground({ className = '', interactive = true, label = '' }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const loopRef = useRef({ start: () => {}, stop: () => {} })
  const activeRef = useRef(false)
  const reduced = useReducedMotion()
  const finePointer = useFinePointer()
  const documentVisible = useDocumentVisible()
  const quality = useGraphicsQuality()
  const inView = useInViewport(rootRef, { rootMargin: '80px' })
  const [engine, setEngine] = useState('pending')

  useEffect(() => {
    activeRef.current = inView && documentVisible && !reduced
    if (!reduced && activeRef.current) loopRef.current.start()
    else loopRef.current.stop()
  }, [inView, documentVisible, reduced, engine])

  useEffect(() => {
    if (reduced) return undefined
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return undefined

    const gl =
      canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }) ||
      canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' })
    if (!gl) {
      const id = window.setTimeout(() => setEngine('fallback'), 0)
      return () => window.clearTimeout(id)
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    const program = vertex && fragment ? gl.createProgram() : null
    if (!program) {
      if (vertex) gl.deleteShader(vertex)
      if (fragment) gl.deleteShader(fragment)
      const id = window.setTimeout(() => setEngine('fallback'), 0)
      return () => window.clearTimeout(id)
    }
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      const id = window.setTimeout(() => setEngine('fallback'), 0)
      return () => window.clearTimeout(id)
    }

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'aPos')
    const uniforms = {
      time: gl.getUniformLocation(program, 'uTime'),
      pointer: gl.getUniformLocation(program, 'uPointer'),
      ripple: gl.getUniformLocation(program, 'uRipple'),
      aspect: gl.getUniformLocation(program, 'uAspect'),
    }

    const scale = quality.tier === 'low' ? 0.4 : quality.tier === 'medium' ? 0.6 : 0.9
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, ripple: 0 }
    const supportsPointer = interactive && finePointer
    let disposed = false
    let raf = 0
    let last = 0
    let clock = 0
    let visible = true

    const resize = () => {
      const width = Math.max(1, Math.round(Math.min(window.innerWidth, 1920) * scale))
      const height = Math.max(1, Math.round(Math.min(window.innerHeight, 1200) * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, width, height)
      const aspect = Math.max(1, root.clientWidth) / Math.max(1, root.clientHeight)
      gl.useProgram(program)
      gl.uniform1f(uniforms.aspect, aspect)
    }
    resize()

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return
      const nx = event.clientX / Math.max(1, window.innerWidth)
      const ny = 1 - event.clientY / Math.max(1, window.innerHeight)
      const dx = nx - pointer.tx
      const dy = ny - pointer.ty
      pointer.tx = nx
      pointer.ty = ny
      pointer.ripple = Math.min(1, pointer.ripple + Math.min(0.35, Math.hypot(dx, dy) * 3.2))
    }
    if (supportsPointer) window.addEventListener('pointermove', onPointerMove, { passive: true })

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    resizeObserver?.observe(root)

    const renderFrame = (now) => {
      raf = 0
      if (disposed || !visible) return
      const delta = last ? Math.min(64, now - last) : 16
      last = now
      clock += delta / 1000

      pointer.x += (pointer.tx - pointer.x) * 0.08
      pointer.y += (pointer.ty - pointer.y) * 0.08
      pointer.ripple *= 0.962

      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
      gl.uniform1f(uniforms.time, clock)
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y)
      gl.uniform1f(uniforms.ripple, supportsPointer ? 0.16 + pointer.ripple * 0.84 : 0.34)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      if (activeRef.current && !disposed) raf = window.requestAnimationFrame(renderFrame)
    }

    const start = () => {
      if (disposed || raf || !visible) return
      last = 0
      raf = window.requestAnimationFrame(renderFrame)
    }
    const stop = () => {
      if (!raf) return
      window.cancelAnimationFrame(raf)
      raf = 0
    }
    loopRef.current = { start, stop }
    setEngine('webgl')
    if (activeRef.current) start()

    return () => {
      disposed = true
      visible = false
      stop()
      window.removeEventListener('pointermove', onPointerMove)
      resizeObserver?.disconnect()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      loopRef.current = { start: () => {}, stop: () => {} }
    }
  }, [reduced, finePointer, quality.tier, interactive])

  const showStatic = reduced || engine === 'fallback'
  const stateLabel = reduced ? 'reduced-motion' : engine === 'fallback' ? 'fallback' : engine === 'webgl' ? 'webgl' : 'loading'

  return (
    <div
      ref={rootRef}
      className={`nx-liquid ${showStatic ? 'is-static' : ''} ${className}`}
      data-fx="liquid-background"
      data-state={stateLabel}
      data-quality={quality.tier}
      aria-hidden="true"
    >
      {showStatic ? <span className="nx-liquid__fallback" /> : null}
      <canvas ref={canvasRef} className="nx-liquid__canvas" />
      {label ? <span className="sr-only">{label}</span> : null}
    </div>
  )
}
