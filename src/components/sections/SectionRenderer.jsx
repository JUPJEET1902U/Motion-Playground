import { useEffect, useId, useMemo, useState } from 'react'
import AnimatedContent from '../../reactbits/AnimatedContent.jsx'
import Aurora from '../../reactbits/Aurora.jsx'
import ChromaGrid from '../../reactbits/ChromaGrid.jsx'
import CircularGallery from '../../reactbits/CircularGallery.jsx'
import ClickSpark from '../../reactbits/ClickSpark.jsx'
import CountUp from '../../reactbits/CountUp.jsx'
import GooeyNav from '../../reactbits/GooeyNav.jsx'
import LogoLoop from '../../reactbits/LogoLoop.jsx'
import Magnet from '../../reactbits/Magnet.jsx'
import PillNav from '../../reactbits/PillNav.jsx'
import RotatingText from '../../reactbits/RotatingText.jsx'
import ShinyText from '../../reactbits/ShinyText.jsx'
import Silk from '../../reactbits/Silk.jsx'
import SplitText from '../../reactbits/SplitText.jsx'
import SpotlightCard from '../../reactbits/SpotlightCard.jsx'
import StaggeredMenu from '../../reactbits/StaggeredMenu.jsx'
import StarBorder from '../../reactbits/StarBorder.jsx'
import TiltedCard from '../../reactbits/TiltedCard.jsx'
import DotGrid from '../../reactbits/DotGrid.jsx'
import { getArtSet } from '../../reactbits/artwork.js'
import { SECTION_BY_ID, defaultContent, defaultDesign } from '../../data/sections.js'

const FONTS = { sans: 'var(--font-sans)', serif: 'var(--font-serif)', mono: 'var(--font-mono)' }
const WEIGHTS = { sans: 650, serif: 400, mono: 600 }

function hexToRgb(hex) {
  const clean = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex.slice(1) : 'd7ff5f'
  const num = parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function shadeHex(hex, amount) {
  const [r, g, b] = hexToRgb(hex)
  const clamp = (value) => Math.max(0, Math.min(255, value))
  return `#${((1 << 24) | (clamp(r + amount) << 16) | (clamp(g + amount) << 8) | clamp(b + amount)).toString(16).slice(1)}`
}

function inkOn(hex) {
  const [r, g, b] = hexToRgb(hex)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62 ? '#0b0e06' : '#ffffff'
}

export function designVars(design) {
  const d = design || {}
  return {
    '--sx-accent': d.accent || '#d7ff5f',
    '--sx-bg': d.bg || '#07080a',
    '--sx-ink': d.ink || '#f4f1ea',
    '--sx-radius': `${Number(d.radius) || 0}px`,
    '--sx-display': FONTS[d.font] || FONTS.sans,
    '--sx-display-weight': WEIGHTS[d.font] || 650,
    '--sx-accent-ink': inkOn(d.accent || '#d7ff5f')
  }
}

/* ------------------------------------------------------------------ parsing */

const lines = (value) =>
  (Array.isArray(value) ? value : String(value ?? '').split('\n')).map((entry) => String(entry).trim()).filter(Boolean)

const pipe = (line) => String(line).split('|').map((part) => part.trim())

const slug = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'item'

function initials(name) {
  return String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

/* ------------------------------------------------------------------ shared UI */

function Btn({ children, variant = 'accent', className = '', ...rest }) {
  return (
    <button type="button" className={`sx-btn sx-btn--${variant} ${className}`} {...rest}>
      {children}
    </button>
  )
}

function Arrow() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function ArrowUpRight() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

function Avatar({ name, accent }) {
  return (
    <span className="sx-avatar" style={{ background: rgba(accent, 0.18), color: accent, borderColor: rgba(accent, 0.4) }} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

const LOGO_DATA_URI =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 36" width="120" height="36"><text x="0" y="26" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" letter-spacing="-1" fill="#ffffff">MP/26</text></svg>'
  )

/* ==========================================================================
   Cinematic heroes
   ========================================================================== */

function HeroAurora({ content, design, reduced }) {
  const stops = [design.accent, design.accent.toLowerCase() === '#6fe3ff' ? '#8a78ff' : '#6fe3ff', design.accent]
  const stats = lines(content.stats).map(pipe)
  return (
    <div className="sx-hero-aurora">
      <div className="sx-hero-aurora__bg" aria-hidden="true">
        <Aurora colorStops={stops} amplitude={1.05} speed={0.8} blend={0.55} glow={1} layers={2} mouseInteraction paused={reduced} dpr={1.5} />
      </div>
      <div className="sx-hero-aurora__scrim" aria-hidden="true" />
      <div className="sx-hero-aurora__inner">
        <ShinyText text={content.eyebrow} className="sx-hero-aurora__eyebrow" speed={3.4} color={rgba(design.ink, 0.72)} shineColor={design.accent} />
        <SplitText
          text={content.title}
          className="sx-hero-aurora__title"
          effect="rise"
          splitType="words"
          trigger="load"
          delay={0.05}
          duration={0.9}
        />
        <p className="sx-hero-aurora__sub">{content.subtitle}</p>
        <div className="sx-hero-aurora__actions">
          <Magnet padding={70} magnetStrength={3.2} disabled={reduced} wrapperClassName="sx-magnet" innerClassName="sx-magnet__inner">
            <button type="button" className="sx-btn sx-btn--accent sx-btn--lg">
              {content.primaryCta} <Arrow />
            </button>
          </Magnet>
          <StarBorder
            color={design.accent}
            trailColor={rgba(design.ink, 0.4)}
            duration="5s"
            thickness="1px"
            radius="999px"
            hover="lap"
            className="sx-starborder"
          >
            {content.secondaryCta}
          </StarBorder>
        </div>
        {stats.length > 0 ? (
          <ul className="sx-hero-aurora__stats">
            {stats.map(([value, label], index) => (
              <li key={`${value}-${index}`}>
                <strong>{value}</strong>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}

function HeroSilk({ content, design, reduced }) {
  const meta = lines(content.meta)
  return (
    <div className="sx-hero-silk">
      <div className="sx-hero-silk__bg" aria-hidden="true">
        <Silk speed={2.6} scale={1.05} color={design.accent} sheenColor={design.ink} noiseIntensity={0.8} sheen={1} depth={1.2} glow={0.7} paused={reduced} />
      </div>
      <div className="sx-hero-silk__scrim" aria-hidden="true" />
      <div className="sx-hero-silk__inner">
        <div className="sx-hero-silk__top">
          <ShinyText text={content.eyebrow} speed={3.6} color={rgba(design.ink, 0.72)} shineColor={design.accent} />
          <span className="sx-chip">MP / 26</span>
        </div>
        <div className="sx-hero-silk__center">
          <h2 className="sx-hero-silk__title">{content.title}</h2>
          <AnimatedContent direction="vertical" distance={26} duration={0.9} delay={0.15} trigger="mount" className="sx-hero-silk__copy">
            <p className="sx-hero-silk__sub">{content.subtitle}</p>
          </AnimatedContent>
          <div className="sx-hero-silk__actions">
            <button type="button" className="sx-btn sx-btn--accent sx-btn--lg">
              {content.primaryCta} <Arrow />
            </button>
            <button type="button" className="sx-btn sx-btn--ghost sx-btn--lg">
              {content.secondaryCta}
            </button>
          </div>
        </div>
        <div className="sx-hero-silk__meta">
          {meta.map((entry, index) => (
            <span key={`${entry}-${index}`}>{entry}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

function HeroEditorial({ content, design, reduced }) {
  const art = getArtSet(content.set || 'Citrus')[0]
  return (
    <div className="sx-hero-editorial">
      <div className="sx-hero-editorial__copy">
        <span className="sx-eyebrow">
          <ShinyText text={content.eyebrow} speed={3.4} color={rgba(design.ink, 0.72)} shineColor={design.accent} />
        </span>
        <h2 className="sx-hero-editorial__title">{content.title}</h2>
        <p className="sx-hero-editorial__body">{content.body}</p>
        <p className="sx-hero-editorial__rotate">
          <span>{content.rotatingLead}</span>
          <RotatingText
            texts={lines(content.rotatingWords)}
            effect="slide"
            direction="up"
            rotationInterval={2200}
            staggerDuration={0.02}
            highlight
            highlightColor={design.accent}
            auto={!reduced}
            loop
            mainClassName="sx-rotate__word"
          />
        </p>
        <div className="sx-hero-editorial__actions">
          <button type="button" className="sx-btn sx-btn--accent sx-btn--lg">
            {content.primaryCta} <Arrow />
          </button>
          <button type="button" className="sx-btn sx-btn--outline-light sx-btn--lg">
            {content.secondaryCta}
          </button>
        </div>
      </div>
      <div className="sx-hero-editorial__art">
        <TiltedCard
          imageSrc={art.image}
          altText={art.title}
          captionText={art.title}
          containerWidth="100%"
          containerHeight="440px"
          imageWidth="min(330px, 82%)"
          imageHeight="400px"
          rotateAmplitude={12}
          scaleOnHover={1.04}
          showTooltip
          radius={`${Math.max(18, Number(design.radius) || 22)}px`}
          shadow
          flipOnClick
          backContent={
            <div className="sx-tilted-back">
              <span className="sx-eyebrow">Studio print</span>
              <strong>{art.title}</strong>
              <span>{content.caption}</span>
            </div>
          }
        />
      </div>
      <div className="sx-hero-editorial__strip">
        <span>{content.caption}</span>
        <span aria-hidden="true">●</span>
        <span>Available for Q3</span>
        <span aria-hidden="true">●</span>
        <span>{art.subtitle}</span>
      </div>
    </div>
  )
}

/* ==========================================================================
   Product showcases
   ========================================================================== */

function ShowcaseSpotlight({ content, design, reduced }) {
  const features = lines(content.features).map((line) => {
    const [num, rest] = line.split('::').map((part) => part.trim())
    const [title, desc] = pipe(rest || '')
    return { num, title, desc }
  })
  return (
    <div className="sx-showcase-spotlight">
      <AnimatedContent direction="vertical" distance={28} duration={0.8} trigger="scroll" className="sx-showcase-spotlight__head">
        <div>
          <span className="sx-eyebrow">{content.eyebrow}</span>
          <h2 className="sx-title">{content.title}</h2>
        </div>
        <p className="sx-lead">{content.body}</p>
      </AnimatedContent>
      <div className="sx-showcase-spotlight__grid">
        {features.map((feature, index) => (
          <SpotlightCard
            key={`${feature.title}-${index}`}
            className="sx-feature-card"
            spotlightColor={rgba(design.accent, 0.32)}
            intensity={0.18}
            spotlightSize={260}
            softness={0.7}
            borderGlow={0.65}
            proximity={90}
          >
            <span className="sx-feature-card__num">{feature.num}</span>
            <h3>{feature.title}</h3>
            <p>{feature.desc}</p>
            <span className="sx-feature-card__line" aria-hidden="true" />
          </SpotlightCard>
        ))}
      </div>
      <div className="sx-showcase-spotlight__foot">
        <button type="button" className="sx-btn sx-btn--outline sx-btn--lg">
          {content.ctaLabel} <Arrow />
        </button>
        <span className="sx-note">Drag your pointer across the cards</span>
      </div>
    </div>
  )
}

function ShowcaseTilted({ content, design }) {
  const art = getArtSet(content.set || 'Night')[1]
  const specs = lines(content.specs).map(pipe)
  return (
    <div className="sx-showcase-tilted">
      <div className="sx-showcase-tilted__media">
        <TiltedCard
          imageSrc={art.image}
          altText={content.badge || art.title}
          captionText={content.badge}
          containerWidth="100%"
          containerHeight="470px"
          imageWidth="min(340px, 80%)"
          imageHeight="420px"
          rotateAmplitude={14}
          scaleOnHover={1.05}
          showTooltip
          radius={`${Math.max(20, Number(design.radius) || 26)}px`}
          shadow
        />
        <span className="sx-showcase-tilted__badge">{content.eyebrow}</span>
      </div>
      <div className="sx-showcase-tilted__copy">
        <span className="sx-eyebrow">{content.badge}</span>
        <h2 className="sx-title">{content.title}</h2>
        <p className="sx-lead">{content.body}</p>
        <dl className="sx-specs">
          {specs.map(([label, value], index) => (
            <div key={`${label}-${index}`}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="sx-showcase-tilted__buy">
          <strong className="sx-price">{content.priceLabel}</strong>
          <StarBorder
            color={design.accent}
            trailColor={rgba(design.ink, 0.4)}
            duration="4.5s"
            thickness="1.5px"
            radius="999px"
            hover="lap"
            className="sx-starborder"
          >
            {content.ctaLabel}
          </StarBorder>
          <Btn variant="ghost">{content.secondaryCta}</Btn>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   Interactive portfolios
   ========================================================================== */

function PortfolioChroma({ content, design }) {
  const art = getArtSet('Aurora')
  const works = lines(content.works).map((line) => {
    const [title, category] = pipe(line)
    return { title: title || 'Untitled', category: category || 'Work' }
  })
  const categories = [...new Set(works.map((work) => work.category))]
  const [active, setActive] = useState('all')
  const current = active !== 'all' && categories.includes(active) ? active : 'all'
  const visible = works.map((work, index) => ({ ...work, art: art[index % art.length] })).filter((work) => current === 'all' || work.category === current)
  return (
    <div className="sx-portfolio-chroma">
      <div className="sx-portfolio-chroma__head">
        <div>
          <span className="sx-eyebrow">{content.eyebrow}</span>
          <h2 className="sx-title">{content.title}</h2>
        </div>
        <div className="sx-portfolio-chroma__aside">
          <p className="sx-lead">{content.body}</p>
          <div className="sx-chips" role="group" aria-label="Filter work by category">
            <button type="button" className={`sx-chipbtn ${current === 'all' ? 'is-active' : ''}`} aria-pressed={current === 'all'} onClick={() => setActive('all')}>
              All <i>{works.length}</i>
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`sx-chipbtn ${current === category ? 'is-active' : ''}`}
                aria-pressed={current === category}
                onClick={() => setActive(category)}
              >
                {category} <i>{works.filter((work) => work.category === category).length}</i>
              </button>
            ))}
          </div>
        </div>
      </div>
      <ChromaGrid
        items={visible.map((work) => ({ image: work.art.image, title: work.title, subtitle: work.category, accent: design.accent }))}
        columns={3}
        minCardWidth={200}
        gap={14}
        radius={300}
        grayscale={0.85}
        dim={0.14}
        glow={0.6}
        borderGlow={0.8}
        cardRadius={18}
        reveal="spotlight"
        aspectRatio="4 / 3"
        showInfo
        frame={false}
      />
      <div className="sx-portfolio-chroma__foot">
        <p className="sx-note" role="status" aria-live="polite">
          Showing {visible.length} of {works.length} projects{current !== 'all' ? ` in ${current}` : ''}
        </p>
        <button type="button" className="sx-btn sx-btn--accent">
          {content.ctaLabel} <Arrow />
        </button>
      </div>
    </div>
  )
}

function PortfolioGlass({ content, design, reduced }) {
  const sets = ['Violet', 'Aurora', 'Citrus', 'Night', 'Nocturne']
  const projects = lines(content.projects).map((line) => {
    const [name, disciplines, year] = pipe(line)
    return { name: name || 'Untitled', disciplines: disciplines || '', year: year || '' }
  })
  return (
    <div className="sx-portfolio-glass">
      <div className="sx-portfolio-glass__head">
        <div>
          <span className="sx-eyebrow">
            <ShinyText text={content.eyebrow} speed={3.8} color={rgba(design.ink, 0.72)} shineColor={design.accent} />
          </span>
          <h2 className="sx-title">{content.title}</h2>
        </div>
        <p className="sx-lead">{content.body}</p>
      </div>
      <div className="sx-portfolio-glass__grid">
        {projects.slice(0, 3).map((project, index) => {
          const art = getArtSet(sets[index % sets.length])[index % 6]
          return (
            <article key={`${project.name}-${index}`} className="sx-case">
              <TiltedCard
                imageSrc={art.image}
                altText={project.name}
                captionText={project.year || project.name}
                containerWidth="100%"
                containerHeight="390px"
                imageWidth="min(290px, 88%)"
                imageHeight="340px"
                rotateAmplitude={12}
                scaleOnHover={1.04}
                showTooltip
                radius={`${Math.max(18, Number(design.radius) || 24)}px`}
                shadow
                flipOnClick
                floating={!reduced && index === 1}
                backContent={
                  <div className="sx-tilted-back">
                    <span className="sx-eyebrow">{project.year}</span>
                    <strong>{project.name}</strong>
                    <span>{project.disciplines}</span>
                    <span className="sx-tilted-back__hint">Click again to return</span>
                  </div>
                }
              />
              <div className="sx-case__meta">
                <h3>{project.name}</h3>
                <span>{project.disciplines}</span>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

/* ==========================================================================
   Animated navigation
   ========================================================================== */

function NavPill({ content, design, reduced }) {
  const items = lines(content.links).map((label) => ({ label, href: `#${slug(label)}` }))
  return (
    <div className="sx-nav-pill">
      <div className="sx-nav-pill__bar">
        <span className="sx-wordmark">{content.brand}</span>
        <div className="sx-nav-pill__nav">
          <PillNav
            logo={<span className="sx-wordmark sx-wordmark--mark">{String(content.brand || 'MP').slice(0, 2).toUpperCase()}</span>}
            logoAlt={content.brand}
            logoHref="#top"
            items={items}
            theme="dark"
            layout="split"
            itemStyle="pill"
            hoverEffect="glide"
            indicator="dot"
            surface="glass"
            size="md"
            highlightColor={design.accent}
            bounce={0.3}
            stretch={0.5}
            intro={!reduced}
            onItemClick={(item, index, event) => event?.preventDefault?.()}
          />
        </div>
        <span className="sx-nav-pill__cta">
          <StarBorder color={design.accent} trailColor={rgba(design.ink, 0.35)} duration="5s" thickness="1px" radius="999px" hover="lap" className="sx-starborder sx-starborder--sm">
            {content.ctaLabel}
          </StarBorder>
        </span>
      </div>
      <div className="sx-nav-pill__hero">
        <span className="sx-eyebrow">PillNav · interactive demo</span>
        <h2 className="sx-title sx-title--xl">{content.title}</h2>
        <p className="sx-lead">{content.subtitle}</p>
      </div>
    </div>
  )
}

function NavStaggered({ content, design }) {
  const menuItems = lines(content.menuItems).map((label) => ({ label, ariaLabel: label, link: `#${slug(label)}` }))
  const socials = lines(content.socials).map((label) => ({ label, link: `#${slug(label)}` }))
  const colors = [design.accent, shadeHex(design.accent, 26), shadeHex(design.accent, -18)]
  return (
    <div className="sx-nav-staggered">
      <div className="sx-nav-staggered__media" aria-hidden="true" />
      <div className="sx-nav-staggered__top">
        <span className="sx-wordmark">{content.brand}</span>
        <span className="sx-note">Menu ↗</span>
      </div>
      <div className="sx-nav-staggered__copy">
        <span className="sx-eyebrow">{content.eyebrow}</span>
        <h2 className="sx-title sx-title--xl">{content.title}</h2>
        <p className="sx-lead">{content.subtitle}</p>
      </div>
      <StaggeredMenu
        position="right"
        colors={colors}
        items={menuItems}
        socialItems={socials}
        displaySocials={socials.length > 0}
        displayItemNumbering
        closeOnClickAway
        logoUrl={LOGO_DATA_URI}
        menuButtonColor={design.ink}
        openMenuButtonColor={shadeHex(design.accent, -120)}
        accentColor={design.ink}
        changeMenuColorOnOpen
        isFixed={false}
      />
    </div>
  )
}

function NavGooey({ content, design }) {
  const items = lines(content.links).map((label) => ({ label, href: `#${slug(label)}` }))
  return (
    <div className="sx-nav-gooey">
      <div className="sx-nav-gooey__bar">
        <span className="sx-wordmark">{content.brand}</span>
        <div className="sx-nav-gooey__nav">
          <GooeyNav
            items={items}
            color={design.accent}
            size="md"
            theme="dark"
            animationTime={600}
            particleCount={14}
            spread={56}
            gooeyness={0.6}
            wobble={0.25}
            frame
            hoverEffect
          />
        </div>
        <span className="sx-nav-gooey__cta">
          <Magnet padding={40} magnetStrength={2.6}>
            <button type="button" className="sx-btn sx-btn--accent sx-btn--sm">
              {content.ctaLabel} <ArrowUpRight />
            </button>
          </Magnet>
        </span>
      </div>
      <div className="sx-nav-gooey__hero">
        <span className="sx-ring" aria-hidden="true" />
        <h2 className="sx-title sx-title--xl">{content.title}</h2>
        <p className="sx-lead">{content.subtitle}</p>
        <div className="sx-nav-gooey__tags" aria-hidden="true">
          <span>Strategy</span>
          <span>Identity</span>
          <span>Web</span>
          <span>Motion</span>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   Pricing
   ========================================================================== */

function parsePlans(raw) {
  return lines(raw).map((line) => {
    const parts = String(line).split('|').map((part) => part.trim())
    const [name, monthly, yearly, blurb, featureList] = parts
    return {
      name: name || 'Plan',
      monthly: Number(monthly) || 0,
      yearly: Number(yearly) || 0,
      blurb: blurb || '',
      features: String(featureList || '')
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
    }
  })
}

function BillingToggle({ yearly, onChange, monthlyLabel, yearlyLabel, note }) {
  return (
    <div className="sx-billing" role="group" aria-label="Billing period">
      <button type="button" className={!yearly ? 'is-active' : ''} aria-pressed={!yearly} onClick={() => onChange(false)}>
        {monthlyLabel || 'Monthly'}
      </button>
      <button type="button" className={yearly ? 'is-active' : ''} aria-pressed={yearly} onClick={() => onChange(true)}>
        {yearlyLabel || 'Yearly'}
      </button>
      {note ? <span className="sx-billing__note">{note}</span> : null}
    </div>
  )
}

function PricingSpotlight({ content, design, reduced }) {
  const plans = parsePlans(content.plans)
  const featured = plans.some((plan) => plan.name === content.featured) ? content.featured : plans[1]?.name || plans[0]?.name
  const [yearly, setYearly] = useState(false)
  return (
    <div className="sx-pricing-spotlight">
      <div className="sx-pricing-spotlight__head">
        <span className="sx-eyebrow">{content.eyebrow}</span>
        <h2 className="sx-title">{content.title}</h2>
        <p className="sx-lead">{content.body}</p>
        <BillingToggle yearly={yearly} onChange={setYearly} monthlyLabel={content.monthlyLabel} yearlyLabel={content.yearlyLabel} note={content.yearlyNote} />
      </div>
      <div className="sx-pricing-spotlight__grid">
        {plans.map((plan) => {
          const isFeatured = plan.name === featured
          const price = yearly ? plan.yearly : plan.monthly
          return (
            <div key={plan.name} className={`sx-plan ${isFeatured ? 'is-featured' : ''}`}>
              <SpotlightCard
                className="sx-plan__card"
                spotlightColor={rgba(isFeatured ? design.accent : design.ink, isFeatured ? 0.3 : 0.14)}
                intensity={isFeatured ? 0.2 : 0.12}
                spotlightSize={260}
                borderGlow={isFeatured ? 0.8 : 0.4}
                proximity={80}
                theme="dark"
              >
                <div className="sx-plan__top">
                  <h3>{plan.name}</h3>
                  {isFeatured ? <span className="sx-plan__tag">Most popular</span> : null}
                </div>
                <p className="sx-plan__blurb">{plan.blurb}</p>
                <p className="sx-plan__price">
                  <span className="sx-plan__currency">$</span>
                  <strong key={`${yearly}-${price}`} className="sx-plan__amount">
                    {price}
                  </strong>
                  <span className="sx-plan__per">/ month</span>
                </p>
                <p className="sx-plan__billing">{yearly ? 'Billed yearly' : 'Billed monthly'}</p>
                <ul className="sx-plan__features">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <Tick /> {feature}
                    </li>
                  ))}
                </ul>
                <div className="sx-plan__action">
                  {isFeatured ? (
                    <StarBorder color={design.accent} trailColor={rgba(design.ink, 0.4)} duration="5s" thickness="1.5px" radius="999px" hover="lap" className="sx-starborder sx-starborder--block">
                      {content.ctaLabel} {plan.name}
                    </StarBorder>
                  ) : (
                    <button type="button" className="sx-btn sx-btn--outline sx-btn--block">
                      {content.ctaLabel} {plan.name}
                    </button>
                  )}
                </div>
              </SpotlightCard>
            </div>
          )
        })}
      </div>
      <p className="sx-note sx-center">{content.footnote}</p>
      {reduced ? <p className="sx-note sx-center">Reduced motion: spotlight drift and border orbit are paused.</p> : null}
    </div>
  )
}

function PricingStarborder({ content, design }) {
  const plans = parsePlans(content.plans)
  const featured = plans.some((plan) => plan.name === content.featured) ? content.featured : plans[plans.length - 1]?.name
  const [yearly, setYearly] = useState(true)
  return (
    <div className="sx-pricing-starborder">
      <div className="sx-pricing-starborder__head">
        <div>
          <span className="sx-eyebrow">{content.eyebrow}</span>
          <h2 className="sx-title">{content.title}</h2>
        </div>
        <div className="sx-pricing-starborder__aside">
          <p className="sx-lead">{content.body}</p>
          <BillingToggle yearly={yearly} onChange={setYearly} monthlyLabel="Pay monthly" yearlyLabel="Pay yearly" note="2 months free" />
        </div>
      </div>
      <div className="sx-pricing-starborder__grid">
        {plans.map((plan) => {
          const isFeatured = plan.name === featured
          const price = yearly ? plan.yearly : plan.monthly
          return (
            <article key={plan.name} className={`sx-planrow ${isFeatured ? 'is-featured' : ''}`}>
              <div className="sx-planrow__main">
                <div className="sx-planrow__title">
                  <h3>{plan.name}</h3>
                  {isFeatured ? <span className="sx-plan__tag">Best value</span> : null}
                </div>
                <p className="sx-planrow__blurb">{plan.blurb}</p>
                <ul className="sx-plan__features">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <Tick /> {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sx-planrow__side">
                <p className="sx-plan__price">
                  <span className="sx-plan__currency">$</span>
                  <strong className="sx-plan__amount">{price}</strong>
                  <span className="sx-plan__per">/ mo</span>
                </p>
                <p className="sx-plan__billing">{yearly ? 'billed yearly' : 'billed monthly'}</p>
                {isFeatured ? (
                  <StarBorder color={design.accent} trailColor={rgba(design.ink, 0.4)} duration="5s" thickness="1.5px" radius="999px" hover="lap" className="sx-starborder sx-starborder--block">
                    {content.ctaLabel} {plan.name}
                  </StarBorder>
                ) : (
                  <button type="button" className="sx-btn sx-btn--outline sx-btn--block">
                    {content.ctaLabel} {plan.name}
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
      <p className="sx-note sx-center">{content.guarantee}</p>
    </div>
  )
}

/* ==========================================================================
   Testimonials
   ========================================================================== */

function parseQuote(line) {
  const [quote, name, role] = pipe(line)
  return { quote: quote || '', name: name || 'Anonymous', role: role || '' }
}

function TestimonialCard({ item, accent, tone }) {
  return (
    <figure className={`sx-quote ${tone ? `sx-quote--${tone}` : ''}`}>
      <span className="sx-quote__mark" aria-hidden="true">
        “
      </span>
      <blockquote>{item.quote}</blockquote>
      <figcaption>
        <Avatar name={item.name} accent={accent} />
        <span>
          <strong>{item.name}</strong>
          <i>{item.role}</i>
        </span>
      </figcaption>
    </figure>
  )
}

function TestimonialsMarquee({ content, design }) {
  const quotes = lines(content.quotes).map(parseQuote)
  const rowA = quotes.filter((_, index) => index % 2 === 0)
  const rowB = quotes.filter((_, index) => index % 2 === 1)
  const secondRow = rowB.length ? rowB : rowA
  const duplicateClass = 'sx-marquee__group sx-marquee__group--clone'
  return (
    <div className="sx-testimonials-marquee">
      <div className="sx-testimonials-marquee__head">
        <span className="sx-eyebrow">{content.eyebrow}</span>
        <h2 className="sx-title">{content.title}</h2>
        <p className="sx-lead">{content.body}</p>
      </div>
      <div className="sx-marquee" role="list" aria-label="Customer testimonials">
        {[rowA, secondRow].map((row, rowIndex) => (
          <div key={rowIndex} className={`sx-marquee__row ${rowIndex === 1 ? 'sx-marquee__row--reverse' : ''}`}>
            <div className="sx-marquee__track">
              <div className="sx-marquee__group">
                {row.map((item, index) => (
                  <div role="listitem" key={`${rowIndex}-a-${index}`}>
                    <TestimonialCard item={item} accent={design.accent} tone="solid" />
                  </div>
                ))}
              </div>
              <div className={duplicateClass} aria-hidden="true">
                {row.map((item, index) => (
                  <div key={`${rowIndex}-b-${index}`}>
                    <TestimonialCard item={item} accent={design.accent} tone="solid" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="sx-note sx-center">Hover or focus to pause · Reduced motion shows a static wall</p>
    </div>
  )
}

function TestimonialsFeature({ content, design, reduced }) {
  const brands = lines(content.brands).map((word) => ({ node: <span className="sx-brandword">{word}</span>, title: word }))
  const quotes = lines(content.quotes).map(parseQuote)
  const metric = Number(String(content.metric).replace(/[^0-9.]/g, '')) || 0
  return (
    <div className="sx-testimonials-feature">
      <div className="sx-testimonials-feature__grid">
        <div className="sx-testimonials-feature__main">
          <span className="sx-eyebrow">{content.eyebrow}</span>
          <h2 className="sx-title">{content.title}</h2>
          <figure className="sx-pullquote">
            <blockquote>{content.quote}</blockquote>
            <figcaption>
              <Avatar name={content.author} accent={design.accent} />
              <span>
                <strong>{content.author}</strong>
                <i>{content.role}</i>
              </span>
            </figcaption>
          </figure>
        </div>
        <aside className="sx-metric" aria-label="Key result">
          <span className="sx-metric__value">
            <CountUp to={metric} from={0} duration={1.8} delay={0.2} suffix={content.metricSuffix} separator="" trigger="load" className="sx-metric__num" />
          </span>
          <p>{content.metricLabel}</p>
          <div className="sx-metric__bars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          {reduced ? <span className="sx-note">Static in reduced motion</span> : null}
        </aside>
      </div>
      <div className="sx-testimonials-feature__strip">
        <LogoLoop logos={brands} speed={reduced ? 0 : 64} direction="left" logoHeight={22} gap={54} fadeOut pauseOnHover={!reduced} scaleOnHover={false} ariaLabel="Customer brands" />
      </div>
      <div className="sx-testimonials-feature__quotes">
        {quotes.map((item, index) => (
          <TestimonialCard key={`${item.name}-${index}`} item={item} accent={design.accent} />
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   Image galleries
   ========================================================================== */

function GalleryCircular({ content, design, reduced }) {
  const art = getArtSet(content.set || 'Aurora')
  const items = art.map((entry) => ({ image: entry.image, text: entry.title }))
  return (
    <div className="sx-gallery-circular">
      <div className="sx-gallery-circular__head">
        <div>
          <span className="sx-eyebrow">{content.eyebrow}</span>
          <h2 className="sx-title">{content.title}</h2>
        </div>
        <div className="sx-gallery-circular__aside">
          <p className="sx-lead">{content.body}</p>
          <span className="sx-chip">{content.hint}</span>
        </div>
      </div>
      <div className="sx-gallery-circular__stage">
        <CircularGallery
          items={items}
          bend={3}
          itemSize={0.92}
          gap={0.2}
          scrollSpeed={reduced ? 0 : 2}
          scrollEase={0.06}
          wave={1}
          fadeEdges={0.12}
          shadow={0.3}
          autoScroll={reduced ? 0 : 0.18}
          borderRadius={0.05}
          grayscale={false}
          showTitles
          snap
          openOnClick
          dpr={1.5}
          className="sx-gallery-circular__canvas"
        />
      </div>
      <p className="sx-note sx-center">{content.hint} · {art.length} frames · click to open</p>
    </div>
  )
}

function GalleryMosaic({ content, design }) {
  const art = getArtSet(content.set || 'Violet')
  const [openIndex, setOpenIndex] = useState(null)
  const dialogLabel = useId()
  useEffect(() => {
    if (openIndex === null) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setOpenIndex(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openIndex])
  const active = openIndex !== null ? art[openIndex] : null
  return (
    <div className="sx-gallery-mosaic">
      <div className="sx-gallery-mosaic__head">
        <div>
          <span className="sx-eyebrow">{content.eyebrow}</span>
          <h2 className="sx-title">{content.title}</h2>
        </div>
        <p className="sx-lead">{content.body}</p>
      </div>
      <div className="sx-mosaic">
        {art.map((entry, index) => (
          <button
            key={entry.title}
            type="button"
            className={`sx-mosaic__tile sx-mosaic__tile--${index + 1}`}
            onClick={() => setOpenIndex(index)}
            aria-label={`Open ${entry.title} in the lightbox`}
          >
            <img src={entry.image} alt={entry.title} loading="lazy" decoding="async" />
            <span className="sx-mosaic__caption">
              <strong>{entry.title}</strong>
              <i>{entry.subtitle}</i>
            </span>
            <span className="sx-mosaic__zoom" aria-hidden="true">
              +
            </span>
          </button>
        ))}
      </div>
      <div className="sx-gallery-mosaic__strip">
        <span className="sx-note">{content.caption}</span>
        <span className="sx-note">{art.length} frames · click any image to enlarge</span>
      </div>
      {active ? (
        <div className="sx-lightbox" role="dialog" aria-modal="true" aria-labelledby={dialogLabel}>
          <button type="button" className="sx-lightbox__backdrop" aria-label="Close lightbox" onClick={() => setOpenIndex(null)} />
          <div className="sx-lightbox__panel" style={{ borderColor: rgba(design.accent, 0.4) }}>
            <img src={active.image} alt={active.title} />
            <div className="sx-lightbox__bar">
              <span id={dialogLabel}>
                <strong>{active.title}</strong> — {active.subtitle}
              </span>
              <button type="button" className="sx-btn sx-btn--accent sx-btn--sm" onClick={() => setOpenIndex(null)} autoFocus>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

/* ==========================================================================
   Business landing pages
   ========================================================================== */

function LandingSaas({ content, design, reduced }) {
  const features = lines(content.features).map((line) => {
    const [title, body] = pipe(line)
    return { title: title || '', body: body || '' }
  })
  const logos = lines(content.logos).map((word) => ({ node: <span className="sx-brandword sx-brandword--muted">{word}</span>, title: word }))
  return (
    <div className="sx-landing-saas">
      <header className="sx-landing-saas__nav">
        <span className="sx-wordmark">{content.brand}</span>
        <nav className="sx-landing-saas__links" aria-label="Landing page navigation">
          {lines(content.navLinks).map((label) => (
            <button key={label} type="button" className="sx-textlink">
              {label}
            </button>
          ))}
        </nav>
        <button type="button" className="sx-btn sx-btn--accent sx-btn--sm">
          {content.primaryCta}
        </button>
      </header>
      <div className="sx-landing-saas__hero">
        <div className="sx-landing-saas__dots" aria-hidden="true">
          <DotGrid dotSize={4} gap={20} baseColor={rgba(design.ink, 0.22)} activeColor={design.accent} proximity={150} strength={1} bounce={0.4} glow={0.4} paused={reduced} dpr={1.5} />
        </div>
        <div className="sx-landing-saas__heroinner">
          <span className="sx-announce">{content.announcement}</span>
          <SplitText
            text={content.title}
            className="sx-landing-saas__title"
            effect="rise"
            splitType="words"
            trigger="load"
            delay={0.04}
            duration={0.8}
          />
          <p className="sx-lead sx-lead--center">{content.subtitle}</p>
          <div className="sx-landing-saas__actions">
            <button type="button" className="sx-btn sx-btn--accent sx-btn--lg">
              {content.primaryCta} <Arrow />
            </button>
            <button type="button" className="sx-btn sx-btn--ghost sx-btn--lg">
              {content.secondaryCta}
            </button>
          </div>
          <p className="sx-note">Free 14-day trial · No credit card required</p>
        </div>
      </div>
      <div className="sx-landing-saas__logos">
        <span className="sx-note">Trusted by product teams at</span>
        <LogoLoop logos={logos} speed={reduced ? 0 : 70} direction="left" logoHeight={24} gap={58} fadeOut pauseOnHover={!reduced} scaleOnHover={false} ariaLabel="Trusted by" />
      </div>
      <div className="sx-landing-saas__features">
        {features.map((feature, index) => (
          <article key={`${feature.title}-${index}`} className="sx-landing-saas__feature">
            <span className="sx-landing-saas__num">0{index + 1}</span>
            <h3>{feature.title}</h3>
            <p>{feature.body}</p>
          </article>
        ))}
      </div>
      <div className="sx-landing-saas__cta">
        <div>
          <h3>{content.ctaTitle}</h3>
          <p className="sx-note">Set up in minutes. Cancel anytime.</p>
        </div>
        <StarBorder color={design.accent} trailColor={rgba(design.ink, 0.4)} duration="5s" thickness="1.5px" radius="999px" hover="lap" className="sx-starborder">
          {content.ctaLabel} <Arrow />
        </StarBorder>
      </div>
    </div>
  )
}

function LandingStudio({ content, design, reduced }) {
  const services = lines(content.services).map((line) => {
    const [title, body] = pipe(line)
    return { title: title || '', body: body || '' }
  })
  const works = lines(content.works).map((line) => {
    const [title, tag] = pipe(line)
    return { title: title || '', tag: tag || '' }
  })
  const art = getArtSet(content.set || 'Citrus')
  const facts = [
    { to: 40, suffix: '+', label: 'Projects shipped' },
    { to: 12, suffix: '', label: 'Awards & mentions' },
    { to: 9, suffix: ' yrs', label: 'In practice' }
  ]
  return (
    <div className="sx-landing-studio">
      <header className="sx-landing-studio__nav">
        <span className="sx-wordmark">{content.brand}</span>
        <nav className="sx-landing-studio__links" aria-label="Studio navigation">
          {lines(content.navLinks).map((label) => (
            <button key={label} type="button" className="sx-textlink">
              {label}
            </button>
          ))}
        </nav>
        <button type="button" className="sx-btn sx-btn--accent sx-btn--sm">
          {content.primaryCta}
        </button>
      </header>
      <div className="sx-landing-studio__hero">
        <div className="sx-landing-studio__copy">
          <span className="sx-eyebrow">
            <ShinyText text={content.eyebrow} speed={3.4} color={rgba(design.ink, 0.66)} shineColor={design.accent} />
          </span>
          <h2 className="sx-landing-studio__title">{content.title}</h2>
          <p className="sx-lead">{content.subtitle}</p>
          <div className="sx-landing-studio__actions">
            <button type="button" className="sx-btn sx-btn--accent sx-btn--lg">
              {content.primaryCta} <Arrow />
            </button>
            <button type="button" className="sx-btn sx-btn--outline-light sx-btn--lg">
              {content.secondaryCta}
            </button>
          </div>
        </div>
        <div className="sx-landing-studio__art">
          <img src={art[0].image} alt={art[0].title} loading="lazy" decoding="async" />
          <img src={art[2].image} alt={art[2].title} loading="lazy" decoding="async" />
        </div>
      </div>
      <dl className="sx-landing-studio__facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>
              <CountUp to={fact.to} from={0} duration={1.8} delay={0.15} suffix={fact.suffix} separator="" trigger="load" className="sx-landing-studio__num" />
            </dt>
            <dd>{fact.label}</dd>
          </div>
        ))}
      </dl>
      <div className="sx-landing-studio__services">
        <span className="sx-eyebrow">What we do</span>
        <div>
          {services.map((service, index) => (
            <article key={`${service.title}-${index}`} className="sx-service">
              <span>0{index + 1}</span>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="sx-landing-studio__works">
        {works.slice(0, 4).map((work, index) => (
          <figure key={`${work.title}-${index}`}>
            <img src={art[(index + 1) % art.length].image} alt={work.title} loading="lazy" decoding="async" />
            <figcaption>
              <strong>{work.title}</strong>
              <span>{work.tag}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="sx-landing-studio__foot">
        <p className="sx-lead">{content.note}</p>
        <button type="button" className="sx-btn sx-btn--accent">
          {content.primaryCta} <Arrow />
        </button>
      </div>
      {reduced ? <p className="sx-note sx-center">Reduced motion: counters show final values and hover motion is disabled.</p> : null}
    </div>
  )
}

/* ==========================================================================
   Creative footers
   ========================================================================== */

function FooterGradient({ content, design, reduced }) {
  const stops = [design.accent, design.accent.toLowerCase() === '#6fe3ff' ? '#8a78ff' : '#6fe3ff', design.accent]
  return (
    <div className="sx-footer-gradient">
      <div className="sx-footer-gradient__glow" aria-hidden="true">
        <Aurora colorStops={stops} amplitude={0.9} speed={0.7} blend={0.55} glow={0.9} layers={2} paused={reduced} dpr={1.2} />
      </div>
      <div className="sx-footer-gradient__top">
        <div className="sx-footer-gradient__brand">
          <span className="sx-wordmark sx-wordmark--lg">{content.brand}</span>
          <p>
            <ShinyText text={content.tagline} speed={3.6} color={rgba(design.ink, 0.78)} shineColor={design.accent} />
          </p>
          <button type="button" className="sx-btn sx-btn--accent sx-btn--lg">
            {content.email} <ArrowUpRight />
          </button>
        </div>
        <div className="sx-footer-gradient__cols">
          <div>
            <span className="sx-col-label">{content.exploreLabel}</span>
            <ul>
              {lines(content.explore).map((link) => (
                <li key={link}>
                  <button type="button" className="sx-footer-link">
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="sx-col-label">{content.followLabel}</span>
            <ul>
              {lines(content.follow).map((link) => (
                <li key={link}>
                  <button type="button" className="sx-footer-link">
                    {link} <ArrowUpRight />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="sx-footer-gradient__word" aria-hidden="true">
        {content.bigWord}
      </div>
      <div className="sx-footer-gradient__bottom">
        <span>{content.note}</span>
        <button type="button" className="sx-textlink">
          Back to top ↑
        </button>
      </div>
    </div>
  )
}

function FooterOrbit({ content, design, reduced }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle')
  const inputId = useId()
  const submit = (event) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error')
      return
    }
    setState('success')
  }
  const logos = lines(content.links).map((label) => ({
    node: <span className="sx-footer-orbit__word">{label}</span>,
    title: label
  }))
  return (
    <div className="sx-footer-orbit">
      <div className="sx-footer-orbit__top">
        <div className="sx-footer-orbit__brand">
          <span className="sx-wordmark sx-wordmark--lg">{content.brand}</span>
          <p>{content.tagline}</p>
        </div>
        <div className="sx-footer-orbit__news">
          <h3>{content.newsletterTitle}</h3>
          <p className="sx-note">{content.newsletterNote}</p>
          {state === 'success' ? (
            <p className="sx-form__success" role="status">
              <Tick /> {content.successMessage}
            </p>
          ) : (
            <form className="sx-form" onSubmit={submit} noValidate>
              <label htmlFor={inputId} className="sr-only">
                Email address
              </label>
              <input
                id={inputId}
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (state === 'error') setState('idle')
                }}
                placeholder={content.placeholder}
                autoComplete="email"
                aria-invalid={state === 'error'}
              />
              <button type="submit" className="sx-btn sx-btn--accent">
                {content.buttonLabel}
              </button>
            </form>
          )}
          {state === 'error' ? (
            <p className="sx-form__error" role="alert">
              Please enter a valid email address.
            </p>
          ) : null}
        </div>
      </div>
      <div className="sx-footer-orbit__loop">
        <LogoLoop
          logos={logos}
          speed={reduced ? 0 : 80}
          direction="left"
          logoHeight={64}
          gap={44}
          fadeOut
          pauseOnHover={!reduced}
          scaleOnHover={!reduced}
          ariaLabel={`${content.brand} links`}
        />
      </div>
      <div className="sx-footer-orbit__bottom">
        <div>
          <span className="sx-col-label">{content.linksLabel}</span>
          <ul>
            {lines(content.links).map((link) => (
              <li key={link}>
                <button type="button" className="sx-footer-link">
                  {link}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <span className="sx-col-label">{content.socialsLabel}</span>
          <ul>
            {lines(content.socials).map((link) => (
              <li key={link}>
                <button type="button" className="sx-footer-link">
                  {link} <ArrowUpRight />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <span className="sx-note sx-footer-orbit__note">{content.note}</span>
      </div>
      <span className="sx-footer-orbit__ring" aria-hidden="true" style={{ borderColor: rgba(design.accent, 0.25) }} />
    </div>
  )
}

/* ==========================================================================
   Calls to action
   ========================================================================== */

function CtaStarborder({ content, design, reduced }) {
  const stops = [design.accent, design.accent.toLowerCase() === '#6fe3ff' ? '#8a78ff' : '#6fe3ff', design.accent]
  return (
    <div className="sx-cta-starborder">
      <div className="sx-cta-starborder__bg" aria-hidden="true">
        <Aurora colorStops={stops} amplitude={1} speed={0.75} blend={0.55} glow={1} layers={2} paused={reduced} dpr={1.4} />
      </div>
      <div className="sx-cta-starborder__scrim" aria-hidden="true" />
      <div className="sx-cta-starborder__inner">
        <span className="sx-eyebrow">{content.eyebrow}</span>
        <h2 className="sx-cta-starborder__title">{content.title}</h2>
        <p className="sx-lead sx-lead--center">{content.body}</p>
        <div className="sx-cta-starborder__actions">
          <Magnet padding={70} magnetStrength={3.4} disabled={reduced} wrapperClassName="sx-magnet" innerClassName="sx-magnet__inner">
            <StarBorder color={design.accent} trailColor={rgba(design.ink, 0.45)} duration="4s" thickness="2px" radius="999px" hover="lap" sparkle className="sx-starborder sx-starborder--lg">
              {content.ctaLabel} <Arrow />
            </StarBorder>
          </Magnet>
          <button type="button" className="sx-textlink sx-textlink--lg">
            {content.secondaryLabel} →
          </button>
        </div>
        <p className="sx-note">{content.note}</p>
      </div>
    </div>
  )
}

function CtaMagnet({ content, design }) {
  const art = getArtSet(content.set || 'Aurora')[1]
  const points = lines(content.points)
  return (
    <div className="sx-cta-magnet">
      <div className="sx-cta-magnet__copy">
        <span className="sx-eyebrow">{content.eyebrow}</span>
        <h2 className="sx-title sx-title--xl">{content.title}</h2>
        <p className="sx-lead">{content.body}</p>
        <ul className="sx-cta-magnet__points">
          {points.map((point) => (
            <li key={point}>
              <Tick /> {point}
            </li>
          ))}
        </ul>
        <div className="sx-cta-magnet__actions">
          <Magnet padding={60} magnetStrength={4.5} tilt={18} wrapperClassName="sx-magnet" innerClassName="sx-magnet__inner">
            <button type="button" className="sx-btn sx-btn--accent sx-btn--pill sx-btn--lg">
              {content.ctaLabel} <Arrow />
            </button>
          </Magnet>
          <StarBorder color={design.accent} trailColor={rgba(design.ink, 0.35)} duration="5s" thickness="1px" radius="999px" hover="lap" className="sx-starborder">
            {content.secondaryLabel}
          </StarBorder>
        </div>
        <p className="sx-note">
          Or email us at <strong>{content.email}</strong>
        </p>
      </div>
      <ClickSpark sparkColor={design.accent} sparkSize={16} sparkRadius={28} sparkCount={10} duration={520} shape="star" glow ring className="sx-cta-magnet__spark">
        <div className="sx-cta-magnet__panel" style={{ backgroundImage: `linear-gradient(180deg, rgba(6,7,10,0.12), rgba(6,7,10,0.78)), url("${art.image}")` }}>
          <span className="sx-panel-label">{content.panelLabel}</span>
          <p>{content.panelText}</p>
          <span className="sx-panel-hint" aria-hidden="true">
            ✦
          </span>
        </div>
      </ClickSpark>
    </div>
  )
}

function CtaNewsletter({ content, design }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle')
  const inputId = useId()
  const submit = (event) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error')
      return
    }
    setState('success')
  }
  return (
    <div className="sx-cta-newsletter">
      <div className="sx-cta-newsletter__band" style={{ background: design.accent, color: design['--sx-accent-ink'] || inkOn(design.accent) }}>
        <AnimatedContent direction="vertical" distance={24} duration={0.8} trigger="mount" className="sx-cta-newsletter__copy">
          <span className="sx-cta-newsletter__eyebrow">{content.eyebrow}</span>
          <h2>{content.title}</h2>
          <p>{content.body}</p>
        </AnimatedContent>
        <div className="sx-cta-newsletter__formwrap">
          {state === 'success' ? (
            <p className="sx-cta-newsletter__success" role="status">
              <Tick /> {content.successMessage}
            </p>
          ) : (
            <form className="sx-cta-newsletter__form" onSubmit={submit} noValidate>
              <label htmlFor={inputId} className="sr-only">
                Email address
              </label>
              <input
                id={inputId}
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (state === 'error') setState('idle')
                }}
                placeholder={content.placeholder}
                autoComplete="email"
                aria-invalid={state === 'error'}
              />
              <button type="submit" className="sx-cta-newsletter__submit">
                {content.buttonLabel} <Arrow />
              </button>
            </form>
          )}
          {state === 'error' ? (
            <p className="sx-cta-newsletter__error" role="alert">
              {content.errorMessage}
            </p>
          ) : (
            <p className="sx-cta-newsletter__note">{content.note}</p>
          )}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ registry */

const COMPONENTS = {
  'hero-aurora': HeroAurora,
  'hero-silk': HeroSilk,
  'hero-editorial': HeroEditorial,
  'showcase-spotlight': ShowcaseSpotlight,
  'showcase-tilted': ShowcaseTilted,
  'portfolio-chroma': PortfolioChroma,
  'portfolio-glass': PortfolioGlass,
  'nav-pill': NavPill,
  'nav-staggered': NavStaggered,
  'nav-gooey': NavGooey,
  'pricing-spotlight': PricingSpotlight,
  'pricing-starborder': PricingStarborder,
  'testimonials-marquee': TestimonialsMarquee,
  'testimonials-feature': TestimonialsFeature,
  'gallery-circular': GalleryCircular,
  'gallery-mosaic': GalleryMosaic,
  'landing-saas': LandingSaas,
  'landing-studio': LandingStudio,
  'footer-gradient': FooterGradient,
  'footer-orbit': FooterOrbit,
  'cta-starborder': CtaStarborder,
  'cta-magnet': CtaMagnet,
  'cta-newsletter': CtaNewsletter
}

export function sectionComponentIds() {
  return Object.keys(COMPONENTS)
}

export default function SectionRenderer({ id, section, content, design, reduced = false, preview = true, className = '' }) {
  const def = section || SECTION_BY_ID[id]
  const resolved = useMemo(() => {
    if (!def) return null
    const nextContent = { ...defaultContent(def), ...(content || {}) }
    const nextDesign = { ...defaultDesign(def), ...(design || {}) }
    return { content: nextContent, design: nextDesign }
  }, [def, content, design])

  if (!def || !resolved || !COMPONENTS[def.id]) {
    return (
      <div className="sx sx-missing" role="alert">
        <strong>Unknown section.</strong>
        <span>No section matches “{String(id || '')}”.</span>
      </div>
    )
  }

  const Comp = COMPONENTS[def.id]
  const guard = (event) => {
    if (!preview) return
    const anchor = event.target?.closest?.('a[href]')
    if (anchor) event.preventDefault()
  }

  return (
    <section
      className={`sx sx--${def.id} ${reduced ? 'is-reduced' : ''} ${className}`}
      data-sx={def.id}
      data-display={resolved.design.font}
      data-reduced={reduced ? 'true' : 'false'}
      style={designVars(resolved.design)}
      aria-label={`${def.name} — live section preview`}
      onClickCapture={guard}
    >
      <Comp content={resolved.content} design={resolved.design} reduced={reduced} />
    </section>
  )
}
