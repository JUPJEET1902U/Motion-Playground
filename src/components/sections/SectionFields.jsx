import { useId } from 'react'
import { SECTION_CATEGORIES } from '../../data/sections.js'

const FONT_OPTIONS = [
  { value: 'sans', label: 'Manrope — modern sans' },
  { value: 'serif', label: 'Instrument Serif — editorial' },
  { value: 'mono', label: 'JetBrains Mono — technical' }
]

const SWATCHES = ['#07080a', '#0b0d12', '#f2ede2', '#f4f1ea', '#d7ff5f', '#ff6b4a', '#8a78ff', '#6fe3ff']

export function ContentFields({ section, content, onChange, idPrefix }) {
  return (
    <div className="sx-fields" data-sx-fields={section.id}>
      {section.fields.map((field) => {
        const id = `${idPrefix}-${field.key}`
        const value = content[field.key]
        if (field.type === 'select') {
          return (
            <div className="sx-field" key={field.key}>
              <label htmlFor={id}>{field.label}</label>
              <select id={id} value={value} onChange={(event) => onChange({ [field.key]: event.target.value })}>
                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {field.hint ? <span className="sx-field__hint">{field.hint}</span> : null}
            </div>
          )
        }
        const isList = field.type === 'list'
        const textValue = isList ? (Array.isArray(value) ? value.join('\n') : String(value || '')) : String(value ?? '')
        const long = field.type === 'textarea' || isList
        return (
          <div className="sx-field" key={field.key}>
            <label htmlFor={id}>{field.label}</label>
            {long ? (
              <textarea
                id={id}
                value={textValue}
                rows={isList ? Math.min(8, Math.max(3, String(textValue).split('\n').length + 1)) : textValue.length > 90 ? 4 : 2}
                onChange={(event) =>
                  onChange({
                    [field.key]: isList ? event.target.value.split('\n') : event.target.value
                  })
                }
              />
            ) : (
              <input id={id} type="text" value={textValue} onChange={(event) => onChange({ [field.key]: event.target.value })} />
            )}
            {field.hint ? <span className="sx-field__hint">{field.hint}</span> : null}
          </div>
        )
      })}
    </div>
  )
}

export function DesignFields({ design, onChange, idPrefix = 'sx-design' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const base = idPrefix || `sx-design-${uid}`
  const setColor = (key, value) => onChange({ [key]: value })
  return (
    <div className="sx-design">
      <div className="sx-design__colors">
        {[
          { key: 'bg', label: 'Background' },
          { key: 'ink', label: 'Ink' },
          { key: 'accent', label: 'Accent' }
        ].map(({ key, label }) => (
          <div className="sx-design__color" key={key}>
            <label htmlFor={`${base}-${key}`}>{label}</label>
            <div className="sx-design__colorrow">
              <input
                id={`${base}-${key}`}
                type="color"
                value={design[key]}
                onChange={(event) => setColor(key, event.target.value)}
                aria-label={`${label} colour`}
              />
              <code>{design[key]}</code>
            </div>
          </div>
        ))}
      </div>
      <div className="sx-design__themebtns" role="group" aria-label="Quick palettes">
        <button
          type="button"
          className="sx-pillbtn"
          onClick={() => onChange({ bg: '#07080a', ink: '#f4f1ea', accent: '#d7ff5f' })}
        >
          Ink + chartreuse
        </button>
        <button
          type="button"
          className="sx-pillbtn"
          onClick={() => onChange({ bg: '#07080a', ink: '#f4f1ea', accent: '#ff6b4a' })}
        >
          Ink + coral
        </button>
        <button
          type="button"
          className="sx-pillbtn"
          onClick={() => onChange({ bg: '#0b0a1c', ink: '#f4f1ea', accent: '#8a78ff' })}
        >
          Midnight + violet
        </button>
        <button
          type="button"
          className="sx-pillbtn"
          onClick={() => onChange({ bg: '#f2ede2', ink: '#16130f', accent: '#ff5a36' })}
        >
          Ivory + coral
        </button>
      </div>
      <div className="sx-design__swatches" aria-label="Suggested accent swatches">
        {SWATCHES.map((color) => (
          <button
            key={color}
            type="button"
            className="sx-swatch"
            style={{ background: color }}
            aria-label={`Set accent to ${color}`}
            onClick={() => onChange({ accent: color })}
          />
        ))}
      </div>
      <div className="sx-design__row">
        <div className="sx-field">
          <label htmlFor={`${base}-font`}>Display font</label>
          <select id={`${base}-font`} value={design.font} onChange={(event) => onChange({ font: event.target.value })}>
            {FONT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="sx-field">
          <label htmlFor={`${base}-radius`}>
            Corner radius <span className="sx-field__value">{design.radius}px</span>
          </label>
          <input
            id={`${base}-radius`}
            type="range"
            min="0"
            max="40"
            step="2"
            value={design.radius}
            onChange={(event) => onChange({ radius: Number(event.target.value) })}
          />
        </div>
      </div>
    </div>
  )
}

export function CategoryFilter({ categories, value, onChange, counts }) {
  return (
    <div className="sx-catfilter" role="tablist" aria-label="Section categories">
      <button
        type="button"
        role="tab"
        aria-selected={value === 'all'}
        className={value === 'all' ? 'is-active' : ''}
        onClick={() => onChange('all')}
      >
        All <i>{counts.all}</i>
      </button>
      {SECTION_CATEGORIES.filter((category) => categories.includes(category.id)).map((category) => (
        <button
          key={category.id}
          type="button"
          role="tab"
          aria-selected={value === category.id}
          className={value === category.id ? 'is-active' : ''}
          onClick={() => onChange(category.id)}
        >
          {category.label} <i>{counts[category.id] || 0}</i>
        </button>
      ))}
    </div>
  )
}
