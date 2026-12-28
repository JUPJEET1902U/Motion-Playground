import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import { CATEGORIES, ENGINES, REACT_BITS, TIERS, UPSTREAM, getDefaults } from '../reactbits/catalog.js'
import RenderReactBit from '../components/reactbits/RenderReactBit.jsx'
import { ArrowUpRight, ArrowRight, CloseIcon } from '../components/Icons.jsx'
import { HeartIcon, SearchIcon } from '../components/Ui.jsx'
import { useInViewport } from '../hooks/useInViewport.js'
import { useStoredState, readStore } from '../hooks/useStoredState.js'

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((category) => [category.id, category.label]))
const ENGINE_LABEL = Object.fromEntries(ENGINES.map((engine) => [engine.id, engine.label]))
const TIER_ORDER = { Light: 0, Medium: 1, Heavy: 2 }

const SORTS = [
  { id: 'curated', label: 'Curated order' },
  { id: 'az', label: 'A → Z' },
  { id: 'light', label: 'Lightest first' },
  { id: 'heavy', label: 'Heaviest first' },
  { id: 'favorites', label: 'Favourites first' }
]

function matchesText(item, needle) {
  if (!needle) return true
  const haystack = [item.name, item.description, item.category, CATEGORY_LABEL[item.category], item.engine, ...(item.tags || [])]
    .join(' ')
    .toLowerCase()
  return needle
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token))
}

function PreviewCard({ item, favorites, onToggleFavorite, onOpen }) {
  const stageRef = useRef(null)
  const inView = useInViewport(stageRef, { rootMargin: '140px' })
  const [mounted, setMounted] = useState(false)
  const [failed, setFailed] = useState(false)
  const fav = favorites.includes(item.id)
  const values = useMemo(() => getDefaults(item), [item])

  useEffect(() => {
    // Mount when the card approaches the viewport; unmount canvas previews once
    // they leave it so at most a handful of live animations run at once.
    if (inView) setMounted(true)
    else if (item.tier === 'Heavy' || item.engine === 'webgl') setMounted(false)
  }, [inView, item.tier, item.engine])

  return (
    <article className="rb-card" data-rb-card={item.id} data-tier={item.tier}>
      <div className="rb-card__stage" ref={stageRef}>
        {mounted && !failed ? (
          <RenderReactBit
            id={item.id}
            values={values}
            mode="card"
            className="rb-card__live"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="rb-card__placeholder" aria-hidden="true">
            <span className="rb-card__placeholder-mark">{item.name.slice(0, 2)}</span>
            <span>{failed ? 'Preview unavailable — open details' : inView ? 'Loading preview…' : item.name}</span>
          </div>
        )}
        <span className="rb-card__badge" data-tier={item.tier}>
          {item.tier}
        </span>
        <button
          type="button"
          className={`rb-card__fav ${fav ? 'is-active' : ''}`}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`}
          onClick={() => onToggleFavorite(item.id)}
        >
          <HeartIcon size={16} filled={fav} />
        </button>
      </div>

      <div className="rb-card__body">
        <div className="rb-card__meta">
          <span>{CATEGORY_LABEL[item.category]}</span>
          <span className="rb-dot" aria-hidden="true" />
          <span>{ENGINE_LABEL[item.engine]}</span>
        </div>
        <h3 className="rb-card__title">
          <a
            href={`#/react-bits/${item.id}`}
            onClick={(event) => {
              event.preventDefault()
              onOpen(`/react-bits/${item.id}`)
            }}
          >
            {item.name}
          </a>
        </h3>
        <p className="rb-card__desc">{item.description}</p>
        <div className="rb-card__foot">
          <span className="rb-card__deps">{item.deps.length ? item.deps.join(' · ') : 'No extra deps'}</span>
          <span className="rb-card__actions">
            <a
              href={`#/studio/${item.id}`}
              className="rb-linkbtn"
              onClick={(event) => {
                event.preventDefault()
                onOpen(`/studio/${item.id}`)
              }}
            >
              Studio
            </a>
            <a
              href={`#/react-bits/${item.id}`}
              className="rb-linkbtn rb-linkbtn--strong"
              aria-label={`Open ${item.name} details`}
              onClick={(event) => {
                event.preventDefault()
                onOpen(`/react-bits/${item.id}`)
              }}
            >
              Details <ArrowRight size={14} />
            </a>
          </span>
        </div>
      </div>
    </article>
  )
}

export default function ReactBits() {
  const { navigate } = useSite()
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [category, setCategory] = useState('all')
  const [engine, setEngine] = useState('all')
  const [tier, setTier] = useState('all')
  const [sort, setSort] = useState('curated')
  const [favOnly, setFavOnly] = useState(false)
  const [favorites, setFavorites] = useStoredState('favorites', [])
  const [recent, setRecent] = useState(() => readStore('recent', []))
  const searchRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    setRecent(readStore('recent', []))
  }, [])

  /* "/" focuses search, Escape clears it — unless the user is typing somewhere else. */
  useEffect(() => {
    const onKey = (event) => {
      const tag = document.activeElement?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable
      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const needle = deferredQuery.trim().toLowerCase()

  /* Filters other than category — category counts are derived from this set. */
  const baseFiltered = useMemo(() => {
    return REACT_BITS.filter((item) => {
      if (!matchesText(item, needle)) return false
      if (engine !== 'all' && item.engine !== engine) return false
      if (tier !== 'all' && item.tier !== tier) return false
      if (favOnly && !favorites.includes(item.id)) return false
      return true
    })
  }, [needle, engine, tier, favOnly, favorites])

  const categoryCounts = useMemo(() => {
    const counts = { all: baseFiltered.length }
    for (const entry of CATEGORIES) counts[entry.id] = 0
    for (const item of baseFiltered) counts[item.category] = (counts[item.category] || 0) + 1
    return counts
  }, [baseFiltered])

  const filtered = useMemo(() => {
    const list = baseFiltered.filter((item) => category === 'all' || item.category === category)
    const sorted = [...list]
    if (sort === 'az') sorted.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'light') sorted.sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier])
    else if (sort === 'heavy') sorted.sort((a, b) => TIER_ORDER[b.tier] - TIER_ORDER[a.tier])
    else if (sort === 'favorites') {
      sorted.sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)))
    }
    return sorted
  }, [baseFiltered, category, sort, favorites])

  const hasFilters = Boolean(needle) || category !== 'all' || engine !== 'all' || tier !== 'all' || favOnly || sort !== 'curated'

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setEngine('all')
    setTier('all')
    setFavOnly(false)
    setSort('curated')
  }

  const toggleFavorite = (id) => {
    setFavorites((previous) => (previous.includes(id) ? previous.filter((entry) => entry !== id) : [id, ...previous]))
  }

  const open = (to) => navigate(to)

  const onGridKeyDown = (event) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    const cards = Array.from(gridRef.current?.querySelectorAll('[data-rb-card] a.rb-card__title') || [])
    const current = cards.indexOf(document.activeElement)
    if (current === -1) return
    const columns = window.innerWidth >= 1180 ? 3 : window.innerWidth >= 720 ? 2 : 1
    let next = current
    if (event.key === 'ArrowRight') next = current + 1
    else if (event.key === 'ArrowLeft') next = current - 1
    else if (event.key === 'ArrowDown') next = current + columns
    else if (event.key === 'ArrowUp') next = current - columns
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = cards.length - 1
    if (next < 0 || next >= cards.length || next === current) return
    event.preventDefault()
    cards[next].focus()
    cards[next].scrollIntoView({ block: 'nearest' })
  }

  const recentItems = recent
    .map((id) => REACT_BITS.find((item) => item.id === id))
    .filter(Boolean)

  const enginesPresent = Object.keys(ENGINE_LABEL).filter((id) => id !== 'all')

  return (
    <div className="page page--library rb-index">
      <header className="lib-hero container">
        <div className="lib-hero__copy">
          <span className="eyebrow">React Bits Library · {UPSTREAM.variant}</span>
          <h1 className="lib-hero__title">
            Genuine React Bits, <em>ready to play.</em>
          </h1>
          <p className="lib-hero__lead">
            {REACT_BITS.length} upstream components installed with the official shadcn CLI, wrapped in a live library and
            Animation Studio. Every preview below is the real component — search, filter and open any of them in the studio.
          </p>
          <div className="lib-hero__facts">
            <span>
              <strong>{REACT_BITS.length}</strong> live components
            </span>
            <span>
              <strong>{CATEGORIES.length}</strong> categories
            </span>
            <span>
              <strong>{UPSTREAM.commit.slice(0, 10)}</strong> upstream commit
            </span>
            <span>
              <strong>MIT + Commons Clause</strong> licence
            </span>
          </div>
        </div>
        <div className="lib-hero__cards" aria-hidden="true">
          {enginesPresent.slice(0, 4).map((id, index) => (
            <div key={id} className={`lib-hero__tile lib-hero__tile--${index + 1}`}>
              <span>{String(REACT_BITS.filter((item) => item.engine === id).length).padStart(2, '0')}</span>
              <strong>{ENGINE_LABEL[id]}</strong>
            </div>
          ))}
        </div>
      </header>

      <section className="lib-toolbar container" aria-label="Library filters">
        <div className="lib-search">
          <SearchIcon size={18} />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                setQuery('')
              }
            }}
            placeholder="Search components, effects, engines…"
            aria-label="Search React Bits components"
            autoComplete="off"
            spellCheck="false"
          />
          {query ? (
            <button type="button" className="lib-search__clear" onClick={() => setQuery('')} aria-label="Clear search">
              <CloseIcon size={15} />
            </button>
          ) : (
            <kbd className="lib-search__kbd" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        <div className="lib-toolbar__row">
          <div className="lib-selects">
            <label className="lib-field">
              <span>Library / engine</span>
              <select value={engine} onChange={(event) => setEngine(event.target.value)}>
                {ENGINES.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="lib-field">
              <span>Performance</span>
              <select value={tier} onChange={(event) => setTier(event.target.value)}>
                <option value="all">All tiers</option>
                {TIERS.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </select>
            </label>
            <label className="lib-field">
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
          <div className="lib-toggles">
            <button
              type="button"
              className={`lib-toggle ${favOnly ? 'is-active' : ''}`}
              aria-pressed={favOnly}
              onClick={() => setFavOnly((value) => !value)}
            >
              <HeartIcon size={14} filled={favOnly} /> Favourites only
              <span>{favorites.length}</span>
            </button>
            {hasFilters ? (
              <button type="button" className="lib-toggle lib-toggle--plain" onClick={clearFilters}>
                Clear filters
              </button>
            ) : null}
          </div>
        </div>

        <div className="lib-chips" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`lib-chip ${category === 'all' ? 'is-active' : ''}`}
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
          >
            All <i>{categoryCounts.all || 0}</i>
          </button>
          {CATEGORIES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`lib-chip ${category === entry.id ? 'is-active' : ''}`}
              aria-pressed={category === entry.id}
              onClick={() => setCategory(entry.id)}
              disabled={!categoryCounts[entry.id]}
            >
              {entry.label} <i>{categoryCounts[entry.id] || 0}</i>
            </button>
          ))}
        </div>

        {recentItems.length > 0 && !needle && category === 'all' && engine === 'all' && tier === 'all' && !favOnly ? (
          <div className="lib-recent" aria-label="Recently viewed components">
            <span className="lib-recent__label">Recently viewed</span>
            <div className="lib-recent__list">
              {recentItems.map((item) => (
                <a
                  key={item.id}
                  href={`#/react-bits/${item.id}`}
                  className="lib-recent__chip"
                  onClick={(event) => {
                    event.preventDefault()
                    open(`/react-bits/${item.id}`)
                  }}
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="lib-results container" aria-label="Component catalogue">
        <div className="lib-results__head">
          <p role="status" aria-live="polite" className="lib-results__count">
            Showing <strong>{filtered.length}</strong> of {REACT_BITS.length} components
            {category !== 'all' ? ` in ${CATEGORY_LABEL[category]}` : ''}
            {needle ? ` for “${deferredQuery.trim()}”` : ''}
          </p>
          <span className="lib-results__hint">Use arrow keys to move between cards · press / to search</span>
        </div>

        {filtered.length === 0 ? (
          <div className="lib-empty" role="status">
            <span className="lib-empty__mark" aria-hidden="true">
              0
            </span>
            <h2>No components match those filters</h2>
            <p>
              {favOnly && favorites.length === 0
                ? 'You have not favourited any components yet. Tap the heart on a card to keep it here.'
                : 'Try a shorter search term, another category, or clear the filters to see the whole collection again.'}
            </p>
            <button type="button" className="btn btn--lime btn--sm" onClick={clearFilters}>
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="rb-grid" ref={gridRef} onKeyDown={onGridKeyDown}>
            {filtered.map((item) => (
              <PreviewCard
                key={item.id}
                item={item}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                onOpen={open}
              />
            ))}
          </div>
        )}

        <div className="lib-note">
          <div>
            <h2>How this library is built</h2>
            <p>
              Components are installed from the official React Bits registry (<code>https://reactbits.dev/r/&lt;Name&gt;-JS-CSS.json</code>)
              with <code>npx shadcn@latest add</code> and kept unmodified under <code>src/reactbits/</code>. Motion Playground
              only adds wrappers for live previews and the studio. The React Bits licence (MIT + Commons Clause v1.0) permits
              use in apps and websites with attribution; it does not permit selling or redistributing the components themselves,
              which is why code export here contains usage examples, not component source.
            </p>
          </div>
          <a className="btn btn--ghost btn--sm" href="#/docs">
            Read the integration notes <ArrowUpRight size={14} />
          </a>
        </div>
      </section>
    </div>
  )
}
