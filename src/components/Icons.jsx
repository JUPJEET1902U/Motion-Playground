const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
}

export function ArrowUpRight({ size = 18, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </svg>
  )
}

export function ArrowRight({ size = 18, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="M4 12h16m-6.5-6.5L20 12l-6.5 6.5" />
    </svg>
  )
}

export function ArrowLeft({ size = 18, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="M20 12H4m6.5-6.5L4 12l6.5 6.5" />
    </svg>
  )
}

export function ArrowDown({ size = 18, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="M12 4v16m-6.5-6.5L12 20l6.5-6.5" />
    </svg>
  )
}

export function ArrowUp({ size = 18, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="M12 20V4m-6.5 6.5L12 4l6.5 6.5" />
    </svg>
  )
}

export function ChevronLeft({ size = 18, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="m14.5 5-7 7 7 7" />
    </svg>
  )
}

export function ChevronRight({ size = 18, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="m9.5 5 7 7-7 7" />
    </svg>
  )
}

export function Play({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M7.5 4.8v14.4a.8.8 0 0 0 1.22.68l11.3-7.2a.8.8 0 0 0 0-1.36L8.72 4.12A.8.8 0 0 0 7.5 4.8Z" />
    </svg>
  )
}

export function Pause({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <rect x="6" y="4.5" width="4.2" height="15" rx="1.1" />
      <rect x="13.8" y="4.5" width="4.2" height="15" rx="1.1" />
    </svg>
  )
}

export function Replay({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.46L4.5 8.8M4.5 4.5v4.3h4.3" />
    </svg>
  )
}

export function Copy({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2.2" />
      <path d="M15.5 8.5v-1a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1" />
    </svg>
  )
}

export function Check({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="m5 12.5 4.6 4.6L19 7.5" />
    </svg>
  )
}

export function CursorIcon({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="m5 3 14 8-6.2 1.6L9.5 19 5 3Z" />
    </svg>
  )
}

export function MenuIcon({ size = 20, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="M4 8.5h16M4 15.5h16" />
    </svg>
  )
}

export function CloseIcon({ size = 20, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

export function Spark({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M12 1.8c.55 5.5 4.7 9.65 10.2 10.2-5.5.55-9.65 4.7-10.2 10.2C11.45 16.7 7.3 12.55 1.8 12 7.3 11.45 11.45 7.3 12 1.8Z" />
    </svg>
  )
}

export function LogoMark({ size = 34, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden focusable="false" {...props}>
      <circle cx="18" cy="18" r="15.25" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.2" />
      <circle cx="18" cy="18" r="10.5" stroke="var(--lime)" strokeOpacity=".45" strokeWidth="1.1" strokeDasharray="2.5 5.2" />
      <path
        d="M10 24V12l8 8 8-8v12"
        stroke="var(--lime)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
