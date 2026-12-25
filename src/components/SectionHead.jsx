export default function SectionHead({ index, label, title, aside, id }) {
  return (
    <div className="section-head" id={id}>
      <div className="section-head__meta">
        <span className="section-head__index">{index}</span>
        <span className="section-head__rule" aria-hidden="true" />
        <span className="section-head__label">{label}</span>
      </div>
      <div className="section-head__row">
        {title ? <h2 className="section-head__title">{title}</h2> : <span />}
        {aside ? <div className="section-head__aside">{aside}</div> : null}
      </div>
    </div>
  )
}
