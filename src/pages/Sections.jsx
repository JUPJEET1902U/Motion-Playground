import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import { SECTIONS, SECTION_CATEGORIES, countSectionsByCategory } from '../data/sections.js'
import SectionCanvas from '../components/sections/SectionCanvas.jsx'
import { CategoryFilter } from '../components/sections/SectionFields.jsx'
import { ArrowUpRight } from '../components/Icons.jsx'
import { SearchIcon } from '../components/Ui.jsx'
import { useInViewport, prefersReducedMotion } from '../hooks/useInViewport.js'

const TIER_ORDER = { Light: 0, Medium: 1, Heavy: 2 }

const SORTS = [
  { id: 'curated', label: 'Curated order' },
  { id: 'az', label: 'A → Z' },
  { id: 'light', label: 'Lightest first' }
]

function matches(item, needle) {
  if (!needle) return true
  const haystack = [
    item.name,
    item.description,
    item.categoryLabel,
    item.category,
    ...(item.tags || []),
    ...(item.bits || [])
  ]
    .join(' ')
    .toLowerCase()
  return needle
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token))
}

function SectionCard({ section, reduced, index, onOpen, onFocusCard }) {
  const stageRef = useRef(null)
  const inView = useInViewport(stageRef, { rootMargin: '180px' })
  const [seen, setSeen] = useState(false)
  if (inView && !seen) setSeen(true)
  // Light/Medium previews stay mounted once first seen; Heavy ones unmount when off-screen.
  const mounted = inView || (section.tier !== 'Heavy' && seen)

  const handleKey = (event) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    onFocusCard(index, event.key)
  }

  const open = (event) => {
    event.preventDefault()
    onOpen(section.id)
  }

  return (
    <article className="sx-card" data-section-card={section.id} data-tier={section.tier}>
      <div className="sx-card__stage" ref={stageRef}>
        {mounted ? (
          <SectionCanvas sectionId={section.id} section={section} reduced={reduced} interactive={false} className="sx-thumb" />
        ) : (
          <div className="sx-card__placeholder" aria-hidden="true">
            <span className="sx-card__placeholder-mark">{section.name.slice(0, 2)}</span>
            <span>{inView ? 'Loading live section…' : section.name}</span>
          </div>
        )}
        <span className="sx-card__cat">{section.categoryLabel}</span>
        <span className="sx-card__tier" data-tier={section.tier}>
          {section.tier}
        </span>
      </div>
      <div className="sx-card__body">
        <div className="sx-card__titlebar">
          <h2>
            <a
              href={`#/sections/${section.id}`}
              onClick={open}
              onKeyDown={handleKey}
              data-section-link={section.id}
              data-index={index}
            >
              {section.name}
            </a>
          </h2>
          <ArrowUpRight size={17} />
        </div>
        <p className="sx-card__desc">{section.description}</p>
        <div className="sx-card__bits" aria-label="React Bits used">
          {section.bits.map((bit) => (
            <span key={bit}>{bit}</span>
          ))}
        </div>
        <div className="sx-card__foot">
          <a
            href={`#/compose?section=${section.id}`}
            className="sx-card__compose"
            onClick={(event) => {
              event.preventDefault()
              onOpen(section.id, true)
            }}
          >
            Add to composition
          </a>
          <span className="sx-card__meta">
            {section.fields.length} editable fields · {section.reactBits.length} bits
          </span>
        </div>
      </div>
    </article>
  )
}

export default function Sections() {
  const { navigate } = useSite()
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [category, setCategory] = useState('all')
  const [tier, setTier] = useState('all')
  const [sort, setSort] = useState('curated')
  const [reduced, setReduced] = useState(() => prefersReducedMotion())
  const gridRef = useRef(null)
  const searchRef = useRef(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const categoryCounts = useMemo(() => ({ all: SECTIONS.length, ...countSectionsByCategory() }), [])
  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase()
    let list = SECTIONS.filter((section) => {
      if (category !== 'all' && section.category !== category) return false
      if (tier !== 'all' && section.tier !== tier) return false
      return matches(section, needle)
    })
    if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'light') {
      list = [...list].sort((a, b) => (TIER_ORDER[a.tier] ?? 1) - (TIER_ORDER[b.tier] ?? 1))
    }
    return list
  }, [deferredQuery, category, tier, sort])

  const focusCard = (fromIndex, key) => {
    const cards = Array.from(gridRef.current?.querySelectorAll('[data-section-link]') || [])
    if (!cards.length) return
    const current = cards.findIndex((node) => Number(node.dataset.index) === fromIndex)
    let next = current
    if (key === 'Home') next = 0
    else if (key === 'End') next = cards.length - 1
    else {
      const columns = window.innerWidth >= 1180 ? 3 : window.innerWidth >= 760 ? 2 : 1
      const step = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : key === 'ArrowDown' ? columns : -columns
      next = Math.min(cards.length - 1, Math.max(0, (current < 0 ? 0 : current) + step))
    }
    const target = cards[next]
    target?.focus()
  }

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setTier('all')
    setSort('curated')
    searchRef.current?.focus()
  }

  return (
    <div className="page page--sections">
      <header className="lib-hero container">
        <div className="lib-hero__copy">
          <span className="eyebrow">Website Sections · {SECTIONS.length} compositions</span>
          <h1 className="lib-hero__title">
            Ten categories. <em>One section library.</em>
          </h1>
          <p className="lib-hero__lead">
            Production-ready section compositions built on genuine React Bits. Every card below is a live render, every section
            has editable copy and design tokens, and every export ships only our glue plus the official install commands.
          </p>
          <div className="lib-hero__facts">
            <span>
              <strong>{SECTION_CATEGORIES.length}</strong> categories
            </span>
            <span>
              <strong>{SECTIONS.length}</strong> live sections
            </span>
            <span>
              <strong>{new Set(SECTIONS.flatMap((section) => section.bits)).size}</strong> React Bits composed
            </span>
            <span>
              <strong>0</strong> fake screenshots
            </span>
          </div>
        </div>
      </header>

      <section className="container sx-library" aria-label="Section library">
        <div className="sx-toolbar">
          <label className="lib-search sx-search">
            <span className="sr-only">Search sections</span>
            <SearchIcon size={17} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setQuery('')
              }}
              placeholder="Search by name, use case or React Bit…"
            />
            <kbd>/</kbd>
          </label>
          <div className="sx-toolbar__selects">
            <label className="sx-select">
              <span>Performance</span>
              <select value={tier} onChange={(event) => setTier(event.target.value)}>
                <option value="all">All tiers</option>
                <option value="Light">Light</option>
                <option value="Medium">Medium</option>
                <option value="Heavy">Heavy</option>
              </select>
            </label>
            <label className="sx-select">
              <span>Sort</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                {SORTS.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="sx-toolbar__row">
          <CategoryFilter
            categories={SECTION_CATEGORIES.map((entry) => entry.id)}
            value={category}
            onChange={setCategory}
            counts={categoryCounts}
          />
          <label className="sx-check">
            <input type="checkbox" checked={reduced} onChange={(event) => setReduced(event.target.checked)} />
            <span>Reduced motion previews</span>
          </label>
        </div>

        <div className="sx-results" role="status" aria-live="polite">
          Showing {filtered.length} of {SECTIONS.length} sections
          {category !== 'all' ? ` in ${SECTION_CATEGORIES.find((entry) => entry.id === category)?.label}` : ''}
          {query.trim() ? ` matching “${query.trim()}”` : ''}
        </div>

        {filtered.length === 0 ? (
          <div className="sx-empty" role="status">
            <span className="sx-empty__mark" aria-hidden="true">
              ∅
            </span>
            <h2>No sections match those filters.</h2>
            <p>Try a broader search term, another category, or clear the filters to see all {SECTIONS.length} sections.</p>
            <button type="button" className="btn btn--accent" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="sx-grid" ref={gridRef}>
            {filtered.map((section, index) => (
              <SectionCard
                key={section.id}
                section={section}
                index={index}
                reduced={reduced}
                onOpen={(id, compose = false) => navigate(compose ? `/compose?section=${id}` : `/sections/${id}`)}
                onFocusCard={focusCard}
              />
            ))}
          </div>
        )}
      </section>

      <section className="container sx-strip">
        <div>
          <span className="eyebrow">Composition Studio</span>
          <h2 className="sx-strip__title">Stack sections into a full page.</h2>
          <p className="lib-hero__lead">
            Pick sections, reorder them, edit each one with shared design tokens, preview desktop, tablet and mobile, then save
            the composition locally or export it as config and JSX.
          </p>
        </div>
        <a
          href="#/compose"
          className="btn btn--accent"
          onClick={(event) => {
            event.preventDefault()
            navigate('/compose')
          }}
        >
          Open Composition Studio <ArrowUpRight size={15} />
        </a>
      </section>
    </div>
  )
}
