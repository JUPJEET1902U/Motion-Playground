import { lazy } from 'react'
import { SOURCES } from '../data/sources.js'

// Every experiment is code-split into its own chunk (with shared vendor chunks
// for the libraries it uses), so the home page and workbench only download the
// experiments they actually show.
const MagneticButtons = lazy(() => import('./MagneticButtons.jsx'))
const OrbitalObject = lazy(() => import('./OrbitalObject.jsx'))
const CinematicScroll = lazy(() => import('./CinematicScroll.jsx'))
const CursorField = lazy(() => import('./CursorField.jsx'))
const KineticType = lazy(() => import('./KineticType.jsx'))
const CardDeck = lazy(() => import('./CardDeck.jsx'))
const ParticleField = lazy(() => import('./ParticleField.jsx'))
const SlowScroll = lazy(() => import('./SlowScroll.jsx'))
const PageWipe = lazy(() => import('./PageWipe.jsx'))
const PageTurn = lazy(() => import('./PageTurn.jsx'))
const TimelineConsole = lazy(() => import('./TimelineConsole.jsx'))

export const EXPERIMENTS = [
  {
    id: 'magnetic-buttons',
    number: '01',
    title: 'Magnetic Buttons',
    short: 'Magnetic pull',
    category: 'Pointer',
    library: 'Motion',
    file: 'MagneticButton.jsx',
    tagline: 'A spring-loaded pull that makes a button feel alive.',
    description:
      'Pointer distance is converted into a pull vector, then handed to two Motion springs. The pill follows the cursor through a stiff spring while its label drifts through a softer one, creating a subtle parallax depth.',
    notes: ['Two springs, one pointer listener', 'Label parallax is offset by a softer spring', 'Touch devices fall back to a pure press state'],
    defaults: { strength: 0.45, radius: 150, feel: 'Balanced', drift: 0.22, field: true, pulses: 1 },
    controls: [
      { type: 'range', key: 'strength', label: 'Magnetic pull', min: 0, max: 1, step: 0.05, unit: '×' },
      { type: 'range', key: 'radius', label: 'Field radius', min: 50, max: 300, step: 10, unit: 'px' },
      { type: 'select', key: 'feel', label: 'Spring feel', options: ['Snappy', 'Balanced', 'Soft'] },
      { type: 'range', key: 'drift', label: 'Label drift', min: 0, max: 0.5, step: 0.02, unit: '' },
      { type: 'toggle', key: 'field', label: 'Show field rings' },
      { type: 'range', key: 'pulses', label: 'Pulse count', min: 1, max: 5, step: 1 },
    ],
    component: MagneticButtons,
  },
  {
    id: 'orbital-object',
    number: '02',
    title: 'Orbital Object',
    short: 'Interactive 3D',
    category: '3D',
    library: 'Three.js',
    file: 'OrbitalObject.jsx',
    tagline: 'An iridescent sculpture you can turn with your hand.',
    description:
      'A custom ShaderMaterial bends the geometry with layered sine waves, mixes three palette colours by normal and height, and adds a fresnel rim with two specular lobes. Pointer drag adjusts target rotation; the render loop eases toward it and idles when off-screen.',
    notes: ['Single WebGL context, DPR capped at 1.5', 'Frame loop sleeps off-screen and when paused', 'Shader displacement needs no vertex updates on the CPU'],
    defaults: { geometry: 'Knot', distortion: 0.28, spin: 0.45, palette: 'Aurora' },
    controls: [
      { type: 'select', key: 'geometry', label: 'Geometry', options: ['Knot', 'Gem', 'Ring'] },
      { type: 'select', key: 'palette', label: 'Palette', options: ['Aurora', 'Solar', 'Prism', 'Coral', 'Violet', 'Cyan'] },
      { type: 'range', key: 'distortion', label: 'Distortion', min: 0, max: 1.2, step: 0.02, unit: '' },
      { type: 'range', key: 'spin', label: 'Auto-spin', min: 0, max: 1.4, step: 0.05, unit: '×' },
    ],
    component: OrbitalObject,
  },
  {
    id: 'cinematic-scroll',
    number: '03',
    title: 'Cinematic Scroll',
    short: 'Cinematic scroll',
    category: 'Scroll',
    library: 'GSAP',
    file: 'CinematicScroll.jsx',
    tagline: 'A pinned, scrubbed four-act story inside one stage.',
    description:
      'A nested scroller keeps the page still while ScrollTrigger pins the viewport and scrubs a horizontal track. Each panel reads its distance from centre and offsets art, ghost numerals and copy at different rates for depth.',
    notes: ['Nested scroller uses data-lenis-prevent', 'Pace changes the scroll distance, not the geometry', 'Layer depth is a single CSS custom property'],
    defaults: { pace: 'Balanced', depth: 0.6, vignette: true },
    controls: [
      { type: 'select', key: 'pace', label: 'Scroll length', options: ['Brisk', 'Balanced', 'Slow'] },
      { type: 'range', key: 'depth', label: 'Layer depth', min: 0, max: 2, step: 0.05, unit: '' },
      { type: 'toggle', key: 'vignette', label: 'Film vignette' },
    ],
    component: CinematicScroll,
  },
  {
    id: 'cursor-field',
    number: '04',
    title: 'Cursor Field',
    short: 'Mouse follower',
    category: 'Pointer',
    library: 'Motion',
    file: 'CursorField.jsx',
    tagline: 'A cursor aura with lag, a chasing ring and a comet tail.',
    description:
      'One transform-only RAF loop moves three layers toward the pointer at different rates: a slow aura, a quick ring and an eighteen-point trail. When the pointer leaves, an autopilot path takes over so the stage never feels empty.',
    notes: ['All position updates use translate3d', 'Autopilot resumes after pointer leave or touch idle', 'Click spawns a rippling ring at the pointer'],
    defaults: { lag: 0.14, trail: 10, mode: 'Aura', blend: true, autopilot: true },
    controls: [
      { type: 'range', key: 'lag', label: 'Lag', min: 0.01, max: 0.5, step: 0.01, unit: '' },
      { type: 'range', key: 'trail', label: 'Trail length', min: 0, max: 18, step: 1, unit: 'dots' },
      { type: 'select', key: 'mode', label: 'Mode', options: ['Aura', 'Minimal', 'X-Ray'] },
      { type: 'toggle', key: 'blend', label: 'Difference ring' },
      { type: 'toggle', key: 'autopilot', label: 'Autopilot' },
    ],
    component: CursorField,
  },
  {
    id: 'kinetic-type',
    number: '05',
    title: 'Kinetic Type',
    short: 'Animated type',
    category: 'Typography',
    library: 'Anime.js',
    file: 'KineticType.jsx',
    tagline: 'Twelve characters, one stagger, three distinct moods.',
    description:
      'Anime.js v5 animates each character span directly. Wave bobs through a sine keyframe arc, Flip tumbles characters on the X axis, and Rise clips them up from below. Stagger and duration are live parameters of the same tween.',
    notes: ['Characters are plain inline-block spans', 'Wave and Flip return to rest; Rise snaps cleanly on loop', 'Animation instances are reverted before every rebuild'],
    defaults: { style: 'Wave', duration: 1200, stagger: 55, scale: 100, accent: "#d7ff5f", loop: true },
    controls: [
      { type: 'select', key: 'style', label: 'Style', options: ['Wave', 'Flip', 'Rise'] },
      { type: 'range', key: 'duration', label: 'Duration', min: 600, max: 2200, step: 100, unit: 'ms' },
      { type: 'range', key: 'stagger', label: 'Stagger', min: 20, max: 120, step: 5, unit: 'ms' },
      { type: 'toggle', key: 'loop', label: 'Loop' },
      { type: 'range', key: 'scale', label: 'Type size', min: 60, max: 115, step: 5, unit: '%' },
      { type: 'color', key: 'accent', label: 'Accent color' },
    ],
    component: KineticType,
  },
  {
    id: 'card-deck',
    number: '06',
    title: 'Deck Flow',
    short: '3D card transitions',
    category: '3D',
    library: 'GSAP',
    file: 'CardDeck.jsx',
    tagline: 'Collectible member passes that deal themselves in 3D.',
    description:
      'Cards never move in the DOM. Each pass is tweened to the transform of its slot, and a GSAP timeline locks input while the front card exits, rotates through Z and rejoins the back of the stack. Switch Stack, Fan or Tunnel to reshape every slot at once.',
    notes: ['Slot math is pure; GSAP only animates the difference', 'Previous re-enters from the right with a reveal', 'Depth slider scales Z distance without new CSS'],
    defaults: { layout: 'Stack', depth: 150, duration: 0.8, spin: true },
    controls: [
      { type: 'select', key: 'layout', label: 'Layout', options: ['Stack', 'Fan', 'Tunnel'] },
      { type: 'range', key: 'depth', label: 'Depth', min: 40, max: 300, step: 10, unit: 'px' },
      { type: 'range', key: 'duration', label: 'Morph time', min: 0.1, max: 2, step: 0.05, unit: 's' },
      { type: 'toggle', key: 'spin', label: 'Spin exit' },
    ],
    component: CardDeck,
  },
  {
    id: 'particle-field',
    number: '07',
    title: 'Particle Field',
    short: 'Particle effects',
    category: '3D',
    library: 'Three.js',
    file: 'ParticleField.jsx',
    tagline: '1,800 points that morph from orb to torus to tide.',
    description:
      'Three target buffers live on the GPU. A single uniform blends between orb, torus and tide formations while twinkle, drift and colour pick their attributes in the vertex shader. No per-frame CPU position writes are needed.',
    notes: ['Additive points, depth writes disabled', 'One draw call for all 1,800 particles', 'DPR capped at 1.35 and rendering pauses off-screen'],
    defaults: { formation: 'Orb', energy: 1, size: 2.2, glow: true },
    controls: [
      { type: 'select', key: 'formation', label: 'Formation', options: ['Orb', 'Torus', 'Tide'] },
      { type: 'range', key: 'energy', label: 'Energy', min: 0.2, max: 2, step: 0.1, unit: '' },
      { type: 'range', key: 'size', label: 'Particle size', min: 1, max: 4.5, step: 0.25, unit: '' },
      { type: 'toggle', key: 'glow', label: 'Additive glow' },
    ],
    component: ParticleField,
  },
  {
    id: 'slow-scroll',
    number: '08',
    title: 'Slow Scroll',
    short: 'Smooth scrolling',
    category: 'Scroll',
    library: 'Lenis',
    file: 'SlowScroll.jsx',
    tagline: 'A magazine you scroll with momentum, not a scrollbar.',
    description:
      'A dedicated Lenis instance drives an overflow-hidden wrapper and translates its inner content. The slider maps directly to lerp, while wheel speed scales each wheel tick. Chapter buttons use Lenis.scrollTo for eased jumps.',
    notes: ['The nested viewport opts out of the site-wide Lenis', 'Reduced-motion users get native scrolling', 'Scroll progress writes the DOM directly, no re-renders'],
    defaults: { glide: 0.07, multiplier: 1 },
    controls: [
      { type: 'range', key: 'glide', label: 'Glide (lerp)', min: 0.01, max: 0.5, step: 0.01, unit: '' },
      { type: 'range', key: 'multiplier', label: 'Wheel speed', min: 0.1, max: 5, step: 0.1, unit: '×' },
    ],
    component: SlowScroll,
  },
  {
    id: 'page-wipe',
    number: '09',
    title: 'Page Wipe',
    short: 'Page transitions',
    category: 'System',
    library: 'GSAP',
    file: 'PageWipe.jsx',
    tagline: 'A tiny three-page site wrapped in a cinematic wipe.',
    description:
      'Three buttons swap the content of a miniature studio site. A GSAP timeline drives coloured columns, a clipped sheet or an iris to cover the viewport, swaps the page exactly at midpoint, then uncovers the new page. The same idea powers the real route change on this website.',
    notes: ['Page content swaps at the timeline midpoint', 'Columns, Sweep and Iris share one timeline contract', 'Input is locked until the overlay completes'],
    defaults: { style: 'Columns', duration: 1000, palette: 'Citrus' },
    controls: [
      { type: 'select', key: 'style', label: 'Transition', options: ['Columns', 'Sweep', 'Iris'] },
      { type: 'select', key: 'palette', label: 'Palette', options: ['Citrus', 'Ember', 'Mono'] },
      { type: 'range', key: 'duration', label: 'Wipe time', min: 200, max: 3000, step: 100, unit: 'ms' },
    ],
    component: PageWipe,
  },
  {
    id: 'page-turn',
    number: '10',
    title: 'Paper Turn',
    short: 'Page-turn animation',
    category: '3D',
    library: 'GSAP',
    file: 'PageTurn.jsx',
    tagline: 'Five physical sheets, a live spine and a drag handle on every corner.',
    description:
      'Each leaf is a real 3D sheet with a front and back face. Dragging computes a progress value from pointer distance and velocity; releasing hands that value to a GSAP tween that either lands the page or lets it fall back. Under-pages, cast shadows and glossy sheen update in sync with the rotation.',
    notes: ['Drag distance and release velocity decide the landing', 'Backface-hidden faces keep each sheet two-sided', 'Only transforms, opacity and CSS variables animate'],
    defaults: { perspective: 2400, weight: 'Art Paper', paper: 'Ivory' },
    controls: [
      { type: 'range', key: 'perspective', label: 'Perspective', min: 800, max: 3600, step: 100, unit: 'px' },
      { type: 'select', key: 'weight', label: 'Paper weight', options: ['Light', 'Art Paper', 'Heavy'] },
      { type: 'select', key: 'paper', label: 'Stock', options: ['Ivory', 'Archive', 'Blueprint'] },
    ],
    component: PageTurn,
  },
  {
    id: 'timeline-console',
    number: '11',
    title: 'Timeline Console',
    short: 'Playback controls',
    category: 'Controls',
    library: 'Motion',
    file: 'TimelineConsole.jsx',
    tagline: 'Play, pause, scrub and reshape a Motion keyframe path.',
    description:
      'Motion\u2019s imperative animate() drives a multi-property keyframe set on the orb. The transport above the stage and the mirrored console inside it share the same playback state, while the rail seeks by setting the animation time directly.',
    notes: ['One animation instance, many controls', 'Scrubbing pauses playback and resumes on release', 'Easing is a cubic-bezier array passed straight to Motion'],
    defaults: { path: 'Figure 8', duration: 2.8, easing: 'Smooth', loop: true },
    controls: [
      { type: 'select', key: 'path', label: 'Path', options: ['Figure 8', 'Orbit', 'Zigzag'] },
      { type: 'range', key: 'duration', label: 'Duration', min: 1.2, max: 4, step: 0.1, unit: 's' },
      { type: 'select', key: 'easing', label: 'Easing', options: ['Smooth', 'Snappy', 'Elastic'] },
      { type: 'toggle', key: 'loop', label: 'Loop' },
    ],
    component: TimelineConsole,
  },
].map((experiment) => ({
  ...experiment,
  code: SOURCES[experiment.id] ?? '',
}))

export function getExperiment(id) {
  return EXPERIMENTS.find((experiment) => experiment.id === id) ?? EXPERIMENTS[0]
}
