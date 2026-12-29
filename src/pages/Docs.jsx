import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext.js'
import { DOCS, DOC_BY_SLUG, DOC_GROUPS } from '../data/docs.js'
import { ArrowLeft, ArrowUpRight, Check, Copy } from '../components/Icons.jsx'
import { SearchIcon } from '../components/Ui.jsx'
import { copyToClipboard } from '../lib/codeExport.js'
import LiquidBackground from '../fx/LiquidBackground.jsx'

function renderInline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>
    return part
  })
}

function CopyButton({ text, label = 'Copy', className = 'btn btn--ghost btn--sm' }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const handle = async () => {
    const ok = await copyToClipboard(text)
    setCopied(ok)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button type="button" className={className} onClick={handle} data-copy-state={copied ? 'copied' : 'idle'}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Copied' : label}
    </button>
  )
}

function Block({ block, index }) {
  if (block.type === 'h') return <h2 className="doc-h">{renderInline(block.text)}</h2>
  if (block.type === 'p') return <p className="doc-p">{renderInline(block.text)}</p>
  if (block.type === 'list') {
    return (
      <ul className="doc-list">
        {block.items.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </ul>
    )
  }
  if (block.type === 'steps') {
    return (
      <ol className="doc-steps">
        {block.items.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </ol>
    )
  }
  if (block.type === 'code') {
    return (
      <div className="doc-code">
        <pre className="sx-code" tabIndex={0}>
          <code>{block.text}</code>
        </pre>
        <CopyButton text={block.text} label="Copy" className="doc-code__copy btn btn--ghost btn--sm" />
      </div>
    )
  }
  if (block.type === 'note') {
    return (
      <p className={`doc-note ${block.tone === 'warn' ? 'doc-note--warn' : ''}`} role="note">
        {renderInline(block.text)}
      </p>
    )
  }
  if (block.type === 'links') {
    return <DocLinks items={block.items} />
  }
  if (block.type === 'table') {
    return (
      <figure className="doc-table">
        {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        <div className="doc-table__scroll" tabIndex={0} role="region" aria-label={block.caption || `Table ${index + 1}`}>
          <table>
            <thead>
              <tr>
                {block.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => {
                    const isCommand = typeof cell === 'string' && /^(npx |npm |node |#)/.test(cell)
                    return cellIndex === 0 ? (
                      <th key={cellIndex} scope="row">
                        {renderInline(cell)}
                      </th>
                    ) : (
                      <td key={cellIndex} className={isCommand ? 'doc-mono' : undefined}>
                        {renderInline(cell)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </figure>
    )
  }
  return null
}

function DocLinks({ items }) {
  const { navigate } = useSite()
  return (
    <div className="doc-links">
      {items.map((item) => (
        <a
          key={item.to}
          href={`#${item.to}`}
          className="doc-link"
          onClick={(event) => {
            event.preventDefault()
            navigate(item.to)
          }}
        >
          {item.label} <ArrowUpRight size={14} />
        </a>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ Index */

function DocsIndex() {
  const { navigate } = useSite()
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const searchRef = useRef(null)
  const tokens = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)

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

  const filtered = useMemo(() => {
    if (!tokens.length) return DOCS
    return DOCS.filter((doc) => {
      const haystack = [
        doc.title,
        doc.summary,
        doc.kicker,
        ...doc.blocks.flatMap((block) => {
          if (block.text) return [block.text]
          if (block.items) return block.items
          if (block.rows) return block.rows.flat()
          if (block.caption) return [block.caption]
          return []
        })
      ]
        .join(' ')
        .toLowerCase()
      return tokens.every((token) => haystack.includes(token))
    })
  }, [tokens])

  const open = (slug) => (event) => {
    event.preventDefault()
    navigate(`/docs/${slug}`)
  }

  return (
    <div className="page page--docs">
      <LiquidBackground className="nx-docs__liquid" />
      <header className="lib-hero container">
        <div className="lib-hero__copy">
          <span className="eyebrow">Documentation · {DOCS.length} chapters</span>
          <h1 className="lib-hero__title">
            Everything, <em>written down.</em>
          </h1>
          <p className="lib-hero__lead">
            How V2 works end to end: the preserved original experiments, the genuine React Bits library, the Animation Studio, the
            Website Sections and Composition Studio, the AI Toolkit, and the performance, accessibility and licensing rules that
            hold it together.
          </p>
          <div className="lib-hero__facts">
            <span>
              <strong>{DOCS.length}</strong> chapters
            </span>
            <span>
              <strong>{DOC_GROUPS.length}</strong> sections
            </span>
            <span>
              <strong>MIT + Commons Clause</strong> React Bits licence
            </span>
          </div>
        </div>
      </header>

      <section className="container doc-index" aria-label="Documentation chapters">
        <label className="lib-search sx-search doc-search">
          <span className="sr-only">Search documentation</span>
          <SearchIcon size={17} />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('')
            }}
            placeholder="Search the docs — try “licence”, “reduced motion”, “export”…"
          />
          <kbd>/</kbd>
        </label>

        <div className="sx-results" role="status" aria-live="polite">
          Showing {filtered.length} of {DOCS.length} chapters
          {deferredQuery.trim() ? ` matching “${deferredQuery.trim()}”` : ''}
        </div>

        {filtered.length === 0 ? (
          <div className="sx-empty" role="status">
            <span className="sx-empty__mark" aria-hidden="true">
              ∅
            </span>
            <h2>No chapter matches that search.</h2>
            <p>Try “export”, “performance”, “sections”, “skills” or clear the search.</p>
            <button
              type="button"
              className="btn btn--accent"
              onClick={() => {
                setQuery('')
                searchRef.current?.focus()
              }}
            >
              Clear search
            </button>
          </div>
        ) : (
          DOC_GROUPS.map((group) => {
            const list = filtered.filter((doc) => doc.group === group.id)
            if (!list.length) return null
            return (
              <div key={group.id} className="doc-group">
                <h2>{group.label}</h2>
                <div className="doc-grid">
                  {list.map((doc) => (
                    <article key={doc.slug} className="doc-card" data-doc-card={doc.slug}>
                      <span>{doc.kicker}</span>
                      <h3>
                        <a href={`#/docs/${doc.slug}`} onClick={open(doc.slug)}>
                          {doc.title}
                        </a>
                      </h3>
                      <p>{doc.summary}</p>
                      <i>
                        Read chapter <ArrowUpRight size={13} />
                      </i>
                    </article>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </section>
    </div>
  )
}

/* ----------------------------------------------------------------- Detail */

function DocsDetail({ slug, navigate }) {
  const doc = DOC_BY_SLUG[slug]
  const articleRef = useRef(null)

  useEffect(() => {
    articleRef.current?.scrollIntoView({ block: 'start' })
  }, [slug])

  if (!doc) {
    return (
      <div className="page page--docs">
        <div className="container sx-missing-page" role="alert">
          <span className="eyebrow">Documentation</span>
          <h1>No chapter matches “{slug}”.</h1>
          <p>Pick a chapter from the documentation index instead.</p>
          <a
            href="#/docs"
            className="btn btn--accent"
            onClick={(event) => {
              event.preventDefault()
              navigate('/docs')
            }}
          >
            Back to documentation <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    )
  }

  const position = DOCS.findIndex((entry) => entry.slug === slug)
  const previous = position > 0 ? DOCS[position - 1] : null
  const next = position < DOCS.length - 1 ? DOCS[position + 1] : null

  return (
    <div className="page page--docs-detail" ref={articleRef}>
      <LiquidBackground className="nx-docs__liquid" />
      <div className="container sx-detail__crumbs">
        <a
          href="#/docs"
          className="sx-back"
          onClick={(event) => {
            event.preventDefault()
            navigate('/docs')
          }}
        >
          <ArrowLeft size={15} /> Documentation
        </a>
        <nav aria-label="Breadcrumb">
          <span>{doc.kicker}</span>
          <i aria-hidden="true">/</i>
          <span aria-current="page">{doc.title}</span>
        </nav>
      </div>

      <div className="container doc-layout">
        <aside className="doc-nav" aria-label="Documentation chapters">
          {DOC_GROUPS.map((group) => (
            <div key={group.id} className="doc-nav__group">
              <span>{group.label}</span>
              {DOCS.filter((entry) => entry.group === group.id).map((entry) => (
                <a
                  key={entry.slug}
                  href={`#/docs/${entry.slug}`}
                  className={entry.slug === slug ? 'is-active' : ''}
                  aria-current={entry.slug === slug ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    navigate(`/docs/${entry.slug}`)
                  }}
                >
                  {entry.title}
                </a>
              ))}
            </div>
          ))}
        </aside>

        <article className="doc-article" data-doc-article={slug}>
          <span className="eyebrow">{doc.kicker}</span>
          <h1>{doc.title}</h1>
          <p className="doc-article__lead">{doc.summary}</p>
          <div className="doc-body">
            {doc.blocks.map((block, index) => (
              <Block key={index} block={block} index={index} />
            ))}
          </div>

          <nav className="doc-pager" aria-label="Chapter navigation">
            {previous ? (
              <a
                href={`#/docs/${previous.slug}`}
                onClick={(event) => {
                  event.preventDefault()
                  navigate(`/docs/${previous.slug}`)
                }}
              >
                <span>Previous chapter</span>
                <strong>
                  <ArrowLeft size={14} /> {previous.title}
                </strong>
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a
                href={`#/docs/${next.slug}`}
                className="doc-pager__next"
                onClick={(event) => {
                  event.preventDefault()
                  navigate(`/docs/${next.slug}`)
                }}
              >
                <span>Next chapter</span>
                <strong>
                  {next.title} <ArrowUpRight size={14} />
                </strong>
              </a>
            ) : null}
          </nav>
        </article>
      </div>
    </div>
  )
}

export default function Docs({ section }) {
  const { navigate } = useSite()
  if (!section) return <DocsIndex />
  return <DocsDetail slug={section} navigate={navigate} />
}
