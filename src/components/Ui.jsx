/* Small stroke icon set used across the V2 library, studio, sections and toolkit. */

const base = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false
})

export function HeartIcon({ size = 18, filled = false, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.9c0 5.6-7.5 10.2-7.5 10.2Z" fill={filled ? 'currentColor' : 'none'} />
    </svg>
  )
}

export function SearchIcon({ size = 18, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  )
}

export function DownloadIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 4v11" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M5 19.5h14" />
    </svg>
  )
}

export function UploadIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 19V8" />
      <path d="m7.5 12.5 4.5-4.5 4.5 4.5" />
      <path d="M5 4.5h14" />
    </svg>
  )
}

export function TrashIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M5 7h14" />
      <path d="M9.5 7V4.5h5V7" />
      <path d="M7 7l.8 12h8.4L17 7" />
    </svg>
  )
}

export function ExpandIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M9 4H4v5" />
      <path d="M15 4h5v5" />
      <path d="M9 20H4v-5" />
      <path d="M15 20h5v-5" />
    </svg>
  )
}

export function MonitorIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="3" y="4.5" width="18" height="12" rx="1.6" />
      <path d="M9 20h6" />
      <path d="M12 16.5V20" />
    </svg>
  )
}

export function TabletIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="5.5" y="3" width="13" height="18" rx="2" />
      <path d="M11 17.5h2" />
    </svg>
  )
}

export function PhoneIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="7.5" y="2.5" width="9" height="19" rx="2.2" />
      <path d="M11 18.2h2" />
    </svg>
  )
}

export function CodeIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="m8.5 8-4 4 4 4" />
      <path d="m15.5 8 4 4-4 4" />
      <path d="m13.5 5.5-3 13" />
    </svg>
  )
}

export function SparkIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 3.5c.6 3.8 2.7 5.9 6.5 6.5-3.8.6-5.9 2.7-6.5 6.5-.6-3.8-2.7-5.9-6.5-6.5 3.8-.6 5.9-2.7 6.5-6.5Z" />
      <path d="M18.5 15.5c.3 1.7 1.3 2.7 3 3-1.7.3-2.7 1.3-3 3-.3-1.7-1.3-2.7-3-3 1.7-.3 2.7-1.3 3-3Z" />
    </svg>
  )
}

export function InfoIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.6h.01" />
    </svg>
  )
}

export function PlusIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  )
}

export function MinusIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M5 12h14" />
    </svg>
  )
}

export function ArrowDownIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 5v14" />
      <path d="m6.5 13.5 5.5 5.5 5.5-5.5" />
    </svg>
  )
}

export function ArrowUpIcon({ size = 16, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 19V5" />
      <path d="m6.5 10.5 5.5-5.5 5.5 5.5" />
    </svg>
  )
}
