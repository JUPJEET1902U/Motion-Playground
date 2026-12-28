import { Component, Suspense, lazy } from 'react'

// The renderer imports all 23 section compositions and their React Bits
// dependencies. Lazy-loading it keeps the sections index, compose studio and
// other routes from paying for it until a live preview actually mounts.
const SectionRenderer = lazy(() => import('./SectionRenderer.jsx'))

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    this.props.onError?.(error)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="sx-canvas-error" role="alert">
          <strong>This section could not be rendered.</strong>
          <span>{this.state.error.message}</span>
        </div>
      )
    }
    return this.props.children
  }
}

/**
 * Container-query host for one website section. `viewport` controls the
 * simulated device width used by the section container queries; leave it null
 * for a fluid preview (cards, composition canvas at desktop width).
 */
export default function SectionCanvas({
  sectionId,
  section,
  content,
  design,
  reduced = false,
  paused = false,
  viewport = null,
  renderKey = 0,
  className = '',
  interactive = true,
  onError
}) {
  return (
    <div
      className={`sx-frame sx-frame--live ${paused ? 'is-paused' : ''} ${interactive ? '' : 'is-static'} ${className}`}
      data-viewport={viewport || 'fluid'}
      aria-hidden={interactive ? undefined : 'true'}
    >
      <CanvasErrorBoundary key={`${sectionId}-${renderKey}`} onError={onError}>
        <Suspense
          fallback={
            <div className="sx-canvas-loading" role="status" aria-live="polite">
              <span className="sx-canvas-loading__bar" aria-hidden="true" />
              <span>Mounting live section…</span>
            </div>
          }
        >
          <SectionRenderer
            key={renderKey}
            id={sectionId}
            section={section}
            content={content}
            design={design}
            reduced={reduced}
            preview={interactive}
          />
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  )
}
