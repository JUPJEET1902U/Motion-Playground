import { useId } from 'react'

/**
 * NEXORA mark — a geometric “N” assembled from two vertical bars and a diagonal.
 *
 * - `assemble`: fragments converge, a cyan energy pulse runs through the mark,
 *   then a soft violet glow settles. Used for the hero and first-visit loader.
 * - `pulse`: assembled mark with a looping cyan energy pulse (nav, footer, status).
 * - `static`: no motion at all.
 *
 * Gradient, pulse and glow are pure CSS/SVG animations, so the mark is
 * server-render safe, needs no JS timers and stops automatically under
 * `prefers-reduced-motion`.
 */
export default function LogoMark({
  size = 40,
  mode = 'assemble',
  tone = 'gradient',
  className = '',
  label = 'NEXORA',
}) {
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const gradientId = `nx-logo-gradient-${uid}`
  const glowId = `nx-logo-glow-${uid}`
  const mono = tone === 'mono'
  const paint = mono ? 'currentColor' : `url(#${gradientId})`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`nx-logo nx-logo--${mode} ${mono ? 'is-mono' : ''} ${className}`.trim()}
      data-logo={mode}
      data-tone={tone}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <defs>
        <linearGradient id={gradientId} x1="11" y1="8" x2="53" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="0.5" stopColor="#a855f7" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 32) rotate(90) scale(30)">
          <stop offset="0.35" stopColor="#a855f7" stopOpacity="0.38" />
          <stop offset="0.72" stopColor="#22d3ee" stopOpacity="0.12" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      {mono ? null : <circle className="nx-logo__glow" cx="32" cy="32" r="30" fill={`url(#${glowId})`} />}

      <g className="nx-logo__frag nx-logo__frag--left">
        <rect x="13" y="10" width="11" height="44" rx="2.5" fill={paint} />
      </g>
      <g className="nx-logo__frag nx-logo__frag--right">
        <rect x="40" y="10" width="11" height="44" rx="2.5" fill={paint} />
      </g>
      <g className="nx-logo__frag nx-logo__frag--diag">
        <path d="M13 10L24 10L51 54L40 54L13 10Z" fill={paint} />
      </g>

      {mono ? null : (
        <>
          <rect className="nx-logo__cap nx-logo__cap--a" x="13" y="10" width="11" height="4" rx="2" fill="#22d3ee" />
          <rect className="nx-logo__cap nx-logo__cap--b" x="40" y="50" width="11" height="4" rx="2" fill="#22d3ee" />
          <circle className="nx-logo__ring" cx="32" cy="32" r="29" stroke="#22d3ee" strokeWidth="1" />
        </>
      )}

      <path className="nx-logo__beam" d="M21 14L43 50" stroke={mono ? 'currentColor' : '#c9f8ff'} strokeWidth="2.4" strokeLinecap="round" pathLength="100" />
    </svg>
  )
}
