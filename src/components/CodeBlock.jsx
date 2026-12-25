import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from './Icons.jsx'

const TOKEN_RE =
  /(\/\/.*$)|(`[^`]*`|'[^']*'|"[^"]*")|(\b(?:import|from|export|default|function|const|let|var|return|if|else|for|while|new|true|false|null|undefined|async|await|typeof|of|in)\b)|(\b\d+(?:\.\d+)?\b)|(<\/?[A-Z][\w.]*)/g

function highlightLine(line) {
  const nodes = []
  let lastIndex = 0
  let match
  TOKEN_RE.lastIndex = 0
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) nodes.push(line.slice(lastIndex, match.index))
    const [text, comment, string, keyword, number, tag] = match
    let type = 'plain'
    if (comment) type = 'comment'
    else if (string) type = 'string'
    else if (keyword) type = 'keyword'
    else if (number) type = 'number'
    else if (tag) type = 'tag'
    nodes.push(
      <span key={`${match.index}-${text.length}`} className={`tok-${type}`}>
        {text}
      </span>,
    )
    lastIndex = match.index + text.length
  }
  if (lastIndex < line.length) nodes.push(line.slice(lastIndex))
  return nodes
}

export default function CodeBlock({ code, file, library, lineCount }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)
  const lines = code.replace(/\n$/, '').split('\n')

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const copy = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(code)
      ok = true
    } catch {
      const area = document.createElement('textarea')
      area.value = code
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      ok = document.execCommand('copy')
      document.body.removeChild(area)
    }
    if (!ok) return
    setCopied(true)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="code-panel">
      <div className="code-panel__bar">
        <div className="code-panel__file">
          <span className="code-panel__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="code-panel__name">{file}</span>
        </div>
        <div className="code-panel__tools">
          <span className="code-panel__meta">
            {library} · {lineCount ?? lines.length} lines
          </span>
          <button
            type="button"
            className={`copy-btn ${copied ? 'is-copied' : ''}`}
            onClick={copy}
            aria-label={copied ? 'Source copied to clipboard' : `Copy ${file} source code`}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <div className="code-panel__body" tabIndex={0} aria-label={`Source code for ${file}`}>
        <pre>
          <code>
            {lines.map((line, index) => (
              <span className="code-line" key={index}>
                {highlightLine(line)}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
      </div>
      <div className="code-panel__foot">
        <span className="code-panel__live">
          <i aria-hidden="true" /> Standalone · React 19 · no build step required beyond Vite
        </span>
      </div>
    </div>
  )
}
