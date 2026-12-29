/**
 * Adaptive graphics quality for the WebGL stages (Orbital Object, Particle Field).
 *
 * 1. A starting tier is guessed from device hints: GPU string, core count,
 *    device memory and devicePixelRatio. Integrated graphics (like the Intel
 *    UHD 630 this project targets) start on "medium"; software renderers start
 *    on "low"; discrete GPUs start on "high".
 * 2. While a canvas is actually animating, it reports its frame time. If the
 *    average frame time stays above the budget for two windows in a row, the
 *    tier steps down and the canvases shrink their drawing-buffer scale,
 *    geometry detail and particle draw range without remounting.
 * 3. Quality only ever steps down during a session. That rules out oscillation;
 *    a reload picks a fresh starting tier from the same heuristics.
 */

export const QUALITY_ORDER = ['low', 'medium', 'high']

/**
 * User-facing quality modes. Auto uses the GPU heuristics + live frame monitor;
 * Eco, Balanced and Ultra pin the tier to low, medium and high respectively.
 */
export const QUALITY_MODES = {
  auto: { id: 'auto', label: 'Auto', description: 'Detect the GPU and step down if frames run slow.' },
  eco: { id: 'eco', label: 'Eco', tier: 'low', description: 'Lowest particle count and resolution for integrated graphics and phones.' },
  balanced: { id: 'balanced', label: 'Balanced', tier: 'medium', description: 'Medium detail, tuned for Intel UHD 630 class graphics.' },
  ultra: { id: 'ultra', label: 'Ultra', tier: 'high', description: 'Full particle count, geometry and DPR for discrete GPUs.' },
}

export const QUALITY_MODE_ORDER = ['auto', 'eco', 'balanced', 'ultra']

const MODE_KEY = 'nexora.quality-mode'

function readStoredMode() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'auto'
    const stored = window.localStorage.getItem(MODE_KEY)
    return stored && QUALITY_MODES[stored] ? stored : 'auto'
  } catch {
    return 'auto'
  }
}

export const QUALITY_PROFILES = {
  low: {
    tier: 'low',
    label: 'Low',
    dpr: { orbital: 1, particles: 1 },
    geometry: 0.55,
    particles: 900,
    orbitSegments: 72,
  },
  medium: {
    tier: 'medium',
    label: 'Medium',
    dpr: { orbital: 1.25, particles: 1.15 },
    geometry: 0.78,
    particles: 1350,
    orbitSegments: 104,
  },
  high: {
    tier: 'high',
    label: 'High',
    dpr: { orbital: 1.5, particles: 1.35 },
    geometry: 1,
    particles: 1800,
    orbitSegments: 128,
  },
}

/* ------------------------------------------------------------------ capability probes */

let rendererName = ''
let webglSupport = null

/** Reads the unmasked GPU string once. Returns a lowercase description. */
export function getRendererName() {
  if (rendererName) return rendererName
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) {
      rendererName = 'none'
      return rendererName
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const raw = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    rendererName = String(raw || 'unknown').toLowerCase()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    rendererName = 'unknown'
  }
  return rendererName
}

/** True when the browser can create a WebGL2 context (required by three r163+). */
export function supportsWebGL2() {
  if (webglSupport !== null) return webglSupport
  try {
    const canvas = document.createElement('canvas')
    const probe = canvas.getContext('webgl2')
    webglSupport = Boolean(probe)
    // Release the probe context immediately so it never counts against the tab's context budget.
    probe?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webglSupport = false
  }
  return webglSupport
}

/**
 * Heuristic starting tier from `detail` hints; defaults to the live window/navigator.
 * `detail.renderer` is a lowercase GPU string, e.g. "angle (intel, intel(r) uhd graphics 630)".
 */
export function pickQualityTier({ renderer = getRendererName(), cores = 4, memory = 8, dpr = 1 } = {}) {
  if (!renderer || renderer === 'none' || /swiftshader|llvmpipe|software|basic render/.test(renderer)) return 'low'
  const discrete = /nvidia|geforce|rtx|gtx|radeon|rx \d|arc a\d|apple m\d/.test(renderer)
  if (discrete && cores >= 6 && memory >= 8) return 'high'
  if (cores <= 4 || memory <= 4 || dpr > 2.5) return 'low'
  return 'medium'
}

/** Heuristic starting tier for the current browser window. */
export function detectQualityTier() {
  if (typeof window === 'undefined') return 'medium'
  return pickQualityTier({
    renderer: getRendererName(),
    cores: window.navigator.hardwareConcurrency || 4,
    memory: window.navigator.deviceMemory || 8,
    dpr: window.devicePixelRatio || 1,
  })
}

/* ------------------------------------------------------------------ live store */

let currentMode = readStoredMode()
let currentTier = QUALITY_MODES[currentMode]?.tier || detectQualityTier()
const listeners = new Set()
const modeListeners = new Set()

export function getQuality() {
  return QUALITY_PROFILES[currentTier]
}

export function getQualityTier() {
  return currentTier
}

export function subscribeQuality(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/* ------------------------------------------------------------------ quality modes */

export function getQualityMode() {
  return currentMode
}

export function subscribeQualityMode(listener) {
  modeListeners.add(listener)
  return () => modeListeners.delete(listener)
}

function applyTier(next) {
  resetMonitor()
  if (next === currentTier) {
    listeners.forEach((listener) => listener())
    return
  }
  currentTier = next
  listeners.forEach((listener) => listener())
}

/**
 * Switch between Auto / Eco / Balanced / Ultra. The choice is remembered on this device.
 * Auto re-runs GPU detection; the other modes pin low / medium / high.
 */
export function setQualityMode(mode) {
  if (!QUALITY_MODES[mode]) return
  currentMode = mode
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (mode === 'auto') window.localStorage.removeItem(MODE_KEY)
      else window.localStorage.setItem(MODE_KEY, mode)
    }
  } catch {
    /* storage may be unavailable */
  }
  applyTier(mode === 'auto' ? detectQualityTier() : QUALITY_MODES[mode].tier)
  modeListeners.forEach((listener) => listener())
}

function setTier(next) {
  if (next === currentTier) return
  currentTier = next
  resetMonitor()
  listeners.forEach((listener) => listener())
}

/* ------------------------------------------------------------------ frame monitor */

const WARMUP_MS = 1200 // ignore shader-compile hitch right after mount
const WINDOW_MS = 1500
const SLOW_FRAME_MS = 23 // sustained slower than ~43 fps
const SLOW_WINDOWS_BEFORE_STEP = 2

let warmupMs = 0
let windowMs = 0
let windowFrames = 0
let slowWindows = 0

function resetMonitor() {
  warmupMs = 0
  windowMs = 0
  windowFrames = 0
  slowWindows = 0
}

/**
 * Called by a canvas once per rendered frame with the measured frame time.
 * Ignores bogus samples (tab switches, long stalls) and a short warm-up.
 */
export function reportFrameDuration(frameMs) {
  if (!Number.isFinite(frameMs) || frameMs <= 0 || frameMs > 120) return
  if (warmupMs < WARMUP_MS) {
    warmupMs += frameMs
    return
  }

  windowMs += frameMs
  windowFrames += 1
  if (windowMs < WINDOW_MS) return

  const average = windowMs / windowFrames
  windowMs = 0
  windowFrames = 0

  const index = QUALITY_ORDER.indexOf(currentTier)
  if (average > SLOW_FRAME_MS && index > 0) {
    slowWindows += 1
    if (slowWindows >= SLOW_WINDOWS_BEFORE_STEP) setTier(QUALITY_ORDER[index - 1])
  } else {
    slowWindows = 0
  }
}

/** Test seam: force a tier and reset the monitor. */
export function setQualityTierForTesting(tier) {
  if (!QUALITY_PROFILES[tier]) throw new Error(`Unknown quality tier: ${tier}`)
  currentTier = tier
  resetMonitor()
  listeners.forEach((listener) => listener())
}

// Dev-only handle so the browser test scripts can drive the real module instance
// (a dynamic import() would create a second copy when Vite appends HMR timestamps).
if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.__mpQuality = {
    QUALITY_PROFILES,
    QUALITY_MODES,
    getQuality,
    getQualityTier,
    getQualityMode,
    setQualityMode,
    reportFrameDuration,
    detectQualityTier,
    pickQualityTier,
    getRendererName,
    setQualityTierForTesting,
  }
}
