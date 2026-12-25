// A tiny hand-authored Lottie animation: two orbiting particles and a breathing core.
// Rendered with lottie-web's lightweight SVG player.
const ease = [
  { i: { x: [0.45], y: [0.05] }, o: { x: [0.55], y: [0.95] }, t: 0, s: [0] },
  { t: 120, s: [360] },
]

const reverseEase = [
  { i: { x: [0.45], y: [0.05] }, o: { x: [0.55], y: [0.95] }, t: 0, s: [360] },
  { t: 120, s: [0] },
]

const pulse = [
  { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 0, s: [72, 72, 100] },
  { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] }, t: 60, s: [118, 118, 100] },
  { t: 120, s: [72, 72, 100] },
]

const dotShape = (size, position) => ({
  ty: 'gr',
  nm: 'Dot',
  it: [
    { ty: 'el', p: { a: 0, k: position }, s: { a: 0, k: [size, size] }, nm: 'Ellipse' },
    {
      ty: 'fl',
      c: { a: 0, k: [0.843, 1, 0.373, 1] },
      o: { a: 0, k: 100 },
      r: 1,
      nm: 'Citrus',
    },
    {
      ty: 'tr',
      p: { a: 0, k: [0, 0] },
      a: { a: 0, k: [0, 0] },
      s: { a: 0, k: [100, 100] },
      r: { a: 0, k: 0 },
      o: { a: 0, k: 100 },
      sk: { a: 0, k: 0 },
      sa: { a: 0, k: 0 },
    },
  ],
})

const ringShape = {
  ty: 'gr',
  nm: 'Ring',
  it: [
    { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [46, 46] }, nm: 'Ellipse' },
    {
      ty: 'st',
      c: { a: 0, k: [0.949, 0.945, 0.918, 1] },
      o: { a: 0, k: 42 },
      w: { a: 0, k: 1.6 },
      lc: 2,
      lj: 2,
      nm: 'Hairline',
    },
    {
      ty: 'tr',
      p: { a: 0, k: [0, 0] },
      a: { a: 0, k: [0, 0] },
      s: { a: 0, k: [100, 100] },
      r: { a: 0, k: 0 },
      o: { a: 0, k: 100 },
      sk: { a: 0, k: 0 },
      sa: { a: 0, k: 0 },
    },
  ],
}

const baseTransform = {
  o: { a: 0, k: 100 },
  r: { a: 0, k: 0 },
  p: { a: 0, k: [32, 32, 0] },
  a: { a: 0, k: [0, 0, 0] },
  s: { a: 0, k: [100, 100, 100] },
}

const lottieMark = {
  v: '5.7.4',
  fr: 60,
  ip: 0,
  op: 120,
  w: 64,
  h: 64,
  nm: 'Motion Orbit',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'Ring',
      sr: 1,
      ks: baseTransform,
      ao: 0,
      shapes: [ringShape],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'Orbit A',
      sr: 1,
      ks: { ...baseTransform, r: { a: 1, k: ease } },
      ao: 0,
      shapes: [dotShape(7, [0, -23])],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'Orbit B',
      sr: 1,
      ks: { ...baseTransform, r: { a: 1, k: reverseEase } },
      ao: 0,
      shapes: [
        {
          ...dotShape(5, [0, 23]),
          it: [
            { ty: 'el', p: { a: 0, k: [0, 23] }, s: { a: 0, k: [5, 5] }, nm: 'Ellipse' },
            {
              ty: 'fl',
              c: { a: 0, k: [1, 0.42, 0.29, 1] },
              o: { a: 0, k: 100 },
              r: 1,
              nm: 'Coral',
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
              sk: { a: 0, k: 0 },
              sa: { a: 0, k: 0 },
            },
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: 'Core',
      sr: 1,
      ks: { ...baseTransform, s: { a: 1, k: pulse } },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          nm: 'Core',
          it: [
            { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [9, 9] }, nm: 'Ellipse' },
            {
              ty: 'fl',
              c: { a: 0, k: [0.957, 0.949, 0.918, 1] },
              o: { a: 0, k: 100 },
              r: 1,
              nm: 'Ivory',
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
              sk: { a: 0, k: 0 },
              sa: { a: 0, k: 0 },
            },
          ],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
    },
  ],
}

export default lottieMark
