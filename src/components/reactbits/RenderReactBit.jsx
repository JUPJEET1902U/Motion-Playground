import { Component, Suspense, lazy, useEffect, useRef } from 'react'
import { getReactBit } from '../../reactbits/catalog.js'
import { getArtSet } from '../../reactbits/artwork.js'

/**
 * Lazy loader map for the 33 genuine React Bits components vendored under
 * src/reactbits/. Each entry becomes its own Vite chunk so a catalogue page
 * never downloads (or executes) a component until its preview is visible.
 */
const LOADERS = {
  'split-text': () => import('../../reactbits/SplitText.jsx'),
  'blur-text': () => import('../../reactbits/BlurText.jsx'),
  'shiny-text': () => import('../../reactbits/ShinyText.jsx'),
  'text-type': () => import('../../reactbits/TextType.jsx'),
  'rotating-text': () => import('../../reactbits/RotatingText.jsx'),
  'count-up': () => import('../../reactbits/CountUp.jsx'),
  'true-focus': () => import('../../reactbits/TrueFocus.jsx'),
  'animated-content': () => import('../../reactbits/AnimatedContent.jsx'),
  'scroll-reveal': () => import('../../reactbits/ScrollReveal.jsx'),
  'scroll-float': () => import('../../reactbits/ScrollFloat.jsx'),
  aurora: () => import('../../reactbits/Aurora.jsx'),
  'light-rays': () => import('../../reactbits/LightRays.jsx'),
  'dot-grid': () => import('../../reactbits/DotGrid.jsx'),
  silk: () => import('../../reactbits/Silk.jsx'),
  'grid-motion': () => import('../../reactbits/GridMotion.jsx'),
  'pixel-blast': () => import('../../reactbits/PixelBlast.jsx'),
  particles: () => import('../../reactbits/Particles.jsx'),
  threads: () => import('../../reactbits/Threads.jsx'),
  'click-spark': () => import('../../reactbits/ClickSpark.jsx'),
  'glare-hover': () => import('../../reactbits/GlareHover.jsx'),
  magnet: () => import('../../reactbits/Magnet.jsx'),
  'star-border': () => import('../../reactbits/StarBorder.jsx'),
  'glow-cursor': () => import('../../reactbits/GlowCursor.jsx'),
  'spotlight-card': () => import('../../reactbits/SpotlightCard.jsx'),
  'tilted-card': () => import('../../reactbits/TiltedCard.jsx'),
  'bounce-cards': () => import('../../reactbits/BounceCards.jsx'),
  'chroma-grid': () => import('../../reactbits/ChromaGrid.jsx'),
  'circular-gallery': () => import('../../reactbits/CircularGallery.jsx'),
  'pill-nav': () => import('../../reactbits/PillNav.jsx'),
  'bubble-menu': () => import('../../reactbits/BubbleMenu.jsx'),
  'staggered-menu': () => import('../../reactbits/StaggeredMenu.jsx'),
  'gooey-nav': () => import('../../reactbits/GooeyNav.jsx'),
  'logo-loop': () => import('../../reactbits/LogoLoop.jsx')
}

const LAZY = Object.fromEntries(Object.entries(LOADERS).map(([id, loader]) => [id, lazy(loader)]))

const WORDS = ['MOTION', 'PLAYGROUND', 'DESIGN', 'STUDIO', 'REACT BITS', 'EXPERIMENTS']

const NAV_ITEMS_PILL = [
  { label: 'Home', href: '#' },
  { label: 'Work', href: '#' },
  { label: 'About', href: '#' },
  { label: 'Contact', href: '#' }
]

const BUBBLE_ITEMS = [
  { label: 'Home', href: '#', ariaLabel: 'Home', rotation: -8, hoverStyles: { bgColor: '#d7ff5f', textColor: '#0b0e06' } },
  { label: 'About', href: '#', ariaLabel: 'About', rotation: 8, hoverStyles: { bgColor: '#6fe3ff', textColor: '#08131a' } },
  { label: 'Work', href: '#', ariaLabel: 'Work', rotation: -5, hoverStyles: { bgColor: '#8a78ff', textColor: '#ffffff' } },
  { label: 'Contact', href: '#', ariaLabel: 'Contact', rotation: 6, hoverStyles: { bgColor: '#ff6b4a', textColor: '#1a0703' } }
]

const STAGGERED_ITEMS = [
  { label: 'Projects', ariaLabel: 'Projects', link: '#' },
  { label: 'Studio', ariaLabel: 'Studio', link: '#' },
  { label: 'Journal', ariaLabel: 'Journal', link: '#' },
  { label: 'Contact', ariaLabel: 'Contact', link: '#' }
]

const STAGGERED_SOCIALS = [
  { label: 'GitHub', link: '#' },
  { label: 'Dribbble', link: '#' },
  { label: 'Instagram', link: '#' }
]

const BRAND_WORDS = ['ARCLIGHT', 'NORTHWIND', 'HELIOS', 'MONOGRAM', 'VANTA', 'ORBITAL']

const LOGO_DATA_URI =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 36" width="120" height="36"><text x="0" y="26" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" letter-spacing="-1" fill="#ffffff">MP/26</text></svg>'
  )

function shadeHex(hex, amount) {
  const clean = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex.slice(1) : '14171d'
  const num = parseInt(clean, 16)
  const clamp = (value) => Math.max(0, Math.min(255, value))
  const r = clamp(((num >> 16) & 255) + amount)
  const g = clamp(((num >> 8) & 255) + amount)
  const b = clamp((num & 255) + amount)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

/* ------------------------------------------------------------------ error boundary */

export class PreviewErrorBoundary extends Component {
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
        <div className="rb-error" role="alert">
          <strong>This preview stopped unexpectedly.</strong>
          <span>{String(this.state.error?.message || this.state.error).slice(0, 160)}</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => this.setState({ error: null })}>
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

/* ------------------------------------------------------------------ scroll-driven demos */

function useScrollerStart(ref, ratio = 0.58) {
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const id = window.requestAnimationFrame(() => {
      const max = el.scrollHeight - el.clientHeight
      el.scrollTop = Math.round(max * ratio)
    })
    return () => window.cancelAnimationFrame(id)
  }, [ref, ratio])
}

function ScrollRevealStage({ values, paused }) {
  const ScrollReveal = LAZY['scroll-reveal']
  const scrollRef = useRef(null)
  useScrollerStart(scrollRef, 0.56)
  return (
    <div className="rb-scroller" ref={scrollRef} tabIndex={0} aria-label="Scroll inside this panel to drive the reveal">
      <div className="rb-scroller__pad rb-scroller__pad--top" aria-hidden="true" />
      <div className="rb-scroller__content">
        <ScrollReveal
          scrollContainerRef={scrollRef}
          effect={values.effect}
          baseOpacity={values.baseOpacity}
          blurStrength={values.blurStrength}
          stagger={values.stagger}
          duration={values.duration}
          splitBy={values.splitBy}
          enableBlur={values.enableBlur}
          containerClassName="rb-scrollreveal"
          textClassName="rb-scrollreveal__text"
        >
          {values.paragraph}
        </ScrollReveal>
      </div>
      <div className="rb-scroller__pad rb-scroller__pad--end" aria-hidden="true" />
      <span className="rb-scroller__hint" aria-hidden="true">
        {paused ? 'Paused' : 'Scroll to scrub'}
      </span>
    </div>
  )
}

function ScrollFloatStage({ values, paused }) {
  const ScrollFloat = LAZY['scroll-float']
  const scrollRef = useRef(null)
  useScrollerStart(scrollRef, 0.5)
  return (
    <div className="rb-scroller" ref={scrollRef} tabIndex={0} aria-label="Scroll inside this panel to float the text">
      <div className="rb-scroller__pad rb-scroller__pad--top" aria-hidden="true" />
      <div className="rb-scroller__content">
        <ScrollFloat
          scrollContainerRef={scrollRef}
          effect={values.effect}
          splitBy={values.splitBy}
          direction={values.direction}
          distance={values.distance}
          stagger={values.stagger}
          animationDuration={values.animationDuration}
          fromColor={values.fromColor}
          containerClassName="rb-scrollfloat"
          textClassName="rb-scrollfloat__text"
        >
          {values.paragraph}
        </ScrollFloat>
      </div>
      <div className="rb-scroller__pad rb-scroller__pad--end" aria-hidden="true" />
      <span className="rb-scroller__hint" aria-hidden="true">
        {paused ? 'Paused' : 'Scroll to scrub'}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ props builders */

function splitList(raw) {
  const list = String(raw || '')
    .split(/[,|]/)
    .map((part) => part.trim())
    .filter(Boolean)
  return list.length ? list : ['motion']
}

function buildNode(item, v, opts) {
  const { paused, mode, renderKey } = opts
  const compact = mode === 'card'
  const dpr = compact ? 1 : undefined
  const id = item.id

  switch (id) {
    case 'split-text': {
      const SplitText = LAZY[id]
      return (
        <SplitText
          key={renderKey}
          text={v.text}
          effect={v.effect}
          splitType={v.splitType}
          trigger={v.trigger}
          hoverEffect={v.hoverEffect}
          delay={v.delay / 1000}
          duration={v.duration}
          loop={v.loop}
          className="rb-split"
        />
      )
    }
    case 'blur-text': {
      const BlurText = LAZY[id]
      return (
        <BlurText
          key={renderKey}
          text={v.text}
          effect={v.effect}
          animateBy={v.animateBy}
          trigger={v.trigger}
          delay={v.delay}
          stepDuration={v.stepDuration}
          blur={v.blur}
          loop={v.loop}
          className="rb-blur"
        />
      )
    }
    case 'shiny-text': {
      const ShinyText = LAZY[id]
      return (
        <ShinyText
          key={renderKey}
          text={v.text}
          color={v.color}
          shineColor={v.shineColor}
          speed={v.speed}
          shineWidth={v.shineWidth}
          glow={v.glow}
          angle={v.angle}
          trigger={v.trigger}
          className="rb-shiny"
        />
      )
    }
    case 'text-type': {
      const TextType = LAZY[id]
      return (
        <TextType
          key={renderKey}
          text={v.text}
          typingSpeed={v.typingSpeed}
          deletingSpeed={v.deletingSpeed}
          pauseDuration={v.pauseDuration}
          initialDelay={v.initialDelay}
          loop={v.loop}
          showCursor={v.showCursor}
          cursorStyle={v.cursorStyle}
          className="rb-typing"
          cursorColor="#d7ff5f"
        />
      )
    }
    case 'rotating-text': {
      const RotatingText = LAZY[id]
      const texts = splitList(v.texts)
      return (
        <p className="rb-rotate" key={renderKey}>
          <span className="rb-rotate__lead">We make </span>
          <RotatingText
            texts={texts}
            effect={v.effect}
            direction={v.direction}
            rotationInterval={v.rotationInterval}
            staggerDuration={v.staggerDuration}
            highlight
            highlightColor={v.highlightColor}
            auto={v.auto && !paused}
            loop={v.loop}
            mainClassName="rb-rotate__word"
          />
        </p>
      )
    }
    case 'count-up': {
      const CountUp = LAZY[id]
      return (
        <CountUp
          key={renderKey}
          to={v.to}
          from={v.from}
          direction={v.direction}
          duration={v.duration}
          delay={v.delay}
          prefix={v.prefix}
          suffix={v.suffix}
          separator={v.separator}
          decimals={v.decimals}
          replayOnHover={v.replayOnHover}
          trigger="load"
          className={compact ? 'rb-countup rb-countup--card' : 'rb-countup'}
        />
      )
    }
    case 'true-focus': {
      const TrueFocus = LAZY[id]
      return (
        <TrueFocus
          key={renderKey}
          sentence={v.sentence}
          focusStyle={v.focusStyle}
          order={v.order}
          blurAmount={v.blurAmount}
          focusScale={v.focusScale}
          borderColor={v.borderColor}
          animationDuration={v.animationDuration}
          pauseBetweenAnimations={v.pauseBetweenAnimations}
        />
      )
    }
    case 'animated-content': {
      const AnimatedContent = LAZY[id]
      return (
        <AnimatedContent
          key={renderKey}
          direction={v.direction}
          distance={v.distance}
          duration={v.duration}
          delay={v.delay}
          scale={v.scale}
          blur={v.blur}
          wipe={v.wipe}
          rotate={v.rotate}
          trigger={mode === 'section' ? 'scroll' : 'mount'}
          className="rb-animated-content"
        >
          <div className="rb-demo-card rb-demo-card--wide">
            <span className="rb-demo-card__eyebrow">AnimatedContent</span>
            <strong>Reveal anything, anywhere.</strong>
            <span>Wraps cards, headlines and media in a GSAP timeline.</span>
          </div>
        </AnimatedContent>
      )
    }
    case 'scroll-reveal':
      return <ScrollRevealStage key={`sr-${renderKey}`} values={v} paused={paused} />
    case 'scroll-float':
      return <ScrollFloatStage key={`sf-${renderKey}`} values={v} paused={paused} />
    case 'aurora': {
      const Aurora = LAZY[id]
      return (
        <Aurora
          key={renderKey}
          colorStops={[v.colorA, v.colorB, v.colorA]}
          amplitude={v.amplitude}
          speed={v.speed}
          blend={v.blend}
          glow={v.glow}
          height={v.height}
          layers={Number(v.layers)}
          mouseInteraction={v.mouseInteraction}
          paused={paused}
          dpr={dpr}
        />
      )
    }
    case 'light-rays': {
      const LightRays = LAZY[id]
      return (
        <LightRays
          key={renderKey}
          raysOrigin={v.raysOrigin}
          raysColor={v.raysColor}
          raysSpeed={v.raysSpeed}
          lightSpread={v.lightSpread}
          rayLength={v.rayLength}
          rayDensity={v.rayDensity}
          glow={v.glow}
          tilt={v.tilt}
          pulsating={v.pulsating}
          followMouse={v.followMouse}
          maxDevicePixelRatio={dpr ?? 2}
        />
      )
    }
    case 'dot-grid': {
      const DotGrid = LAZY[id]
      return (
        <DotGrid
          key={renderKey}
          dotSize={v.dotSize}
          gap={v.gap}
          baseColor={v.baseColor}
          activeColor={v.activeColor}
          proximity={v.proximity}
          strength={v.strength}
          bounce={v.bounce}
          glow={v.glow}
          shape={v.shape}
          clickShock={v.clickShock}
          paused={paused}
          dpr={dpr}
        />
      )
    }
    case 'silk': {
      const Silk = LAZY[id]
      return (
        <Silk
          key={renderKey}
          speed={v.speed}
          scale={v.scale}
          color={v.color}
          sheenColor={v.sheenColor}
          noiseIntensity={v.noiseIntensity}
          sheen={v.sheen}
          depth={v.depth}
          glow={v.glow}
          ripple={v.ripple}
          variation={v.variation}
          paused={paused}
          dpr={dpr}
        />
      )
    }
    case 'grid-motion': {
      const GridMotion = LAZY[id]
      const art = getArtSet('Aurora')
      const items = []
      for (let i = 0; i < 14; i++) {
        if (i % 3 === 1) items.push({ src: art[i % art.length].image, alt: art[i % art.length].title })
        else items.push(WORDS[(i + (compact ? 0 : 2)) % WORDS.length])
      }
      return (
        <GridMotion
          key={renderKey}
          items={items}
          rows={v.rows}
          angle={v.angle}
          speed={v.speed}
          direction={v.direction}
          gap={v.gap}
          radius={v.radius}
          parallax={v.parallax}
          spotlight={v.spotlight}
          dim={v.dim}
          grayscale={v.grayscale}
        />
      )
    }
    case 'pixel-blast': {
      const PixelBlast = LAZY[id]
      return (
        <PixelBlast
          key={renderKey}
          variant={v.variant}
          pixelSize={v.pixelSize}
          color={v.color}
          accentColor={v.accentColor}
          patternScale={v.patternScale}
          patternDensity={v.patternDensity}
          speed={v.speed}
          glow={v.glow}
          twinkle={v.twinkle}
          edgeFade={v.edgeFade}
          enableRipples={v.enableRipples}
          dpr={dpr}
        />
      )
    }
    case 'particles': {
      const Particles = LAZY[id]
      return (
        <Particles
          key={renderKey}
          particleColors={[v.tint]}
          particleCount={compact ? Math.min(v.particleCount, 180) : v.particleCount}
          speed={v.speed}
          particleSpread={v.particleSpread}
          particleBaseSize={v.particleBaseSize}
          glow={v.glow}
          twinkle={v.twinkle}
          connections={v.connections}
          connectionDistance={compact && v.connectionDistance > 100 ? 100 : v.connectionDistance}
          shape={v.shape}
          alphaParticles={v.alphaParticles}
          paused={paused}
          pixelRatio={dpr}
        />
      )
    }
    case 'threads': {
      const Threads = LAZY[id]
      return (
        <Threads
          key={renderKey}
          color={v.color}
          lineCount={compact ? Math.min(v.lineCount, 64) : v.lineCount}
          amplitude={v.amplitude}
          distance={v.distance}
          speed={v.speed}
          thickness={v.thickness}
          softness={v.softness}
          fray={v.fray}
          angle={v.angle}
          enableMouseInteraction={v.enableMouseInteraction}
          paused={paused}
        />
      )
    }
    case 'click-spark': {
      const ClickSpark = LAZY[id]
      return (
        <ClickSpark
          key={renderKey}
          sparkColor={v.sparkColor}
          sparkSize={v.sparkSize}
          sparkRadius={v.sparkRadius}
          sparkCount={v.sparkCount}
          sparkWidth={v.sparkWidth}
          duration={v.duration}
          shape={v.shape}
          glow={v.glow}
          ring={v.ring}
          disabled={v.disabled}
          className="rb-clickspark"
        >
          <div className="rb-clickcard">
            <span className="rb-clickcard__eyebrow">ClickSpark</span>
            <strong>Click anywhere in this panel</strong>
            <span>Sparks follow every press and tap.</span>
          </div>
        </ClickSpark>
      )
    }
    case 'glare-hover': {
      const GlareHover = LAZY[id]
      return (
        <div className="rb-glare-wrap" key={renderKey}>
          <GlareHover
            width="100%"
            height="100%"
            background="linear-gradient(140deg, #171b26 0%, #0b0e14 55%, #1d1730 100%)"
            borderRadius="22px"
            borderColor="rgba(244, 241, 234, 0.12)"
            glareColor={v.glareColor}
            glareOpacity={v.glareOpacity}
            glareAngle={v.glareAngle}
            glareSize={v.glareSize}
            softness={v.softness}
            variant={v.variant}
            mode={v.mode}
            transitionDuration={v.transitionDuration}
            interval={v.interval}
            rimGlint={v.rimGlint}
          >
            <span className="rb-glare-content">
              <i>GlareHover</i>
              <strong>Hover, click or let it sweep</strong>
            </span>
          </GlareHover>
        </div>
      )
    }
    case 'magnet': {
      const Magnet = LAZY[id]
      return (
        <Magnet
          key={renderKey}
          magnetStrength={v.magnetStrength}
          padding={v.padding}
          tilt={v.tilt}
          scale={v.scale}
          axis={v.axis}
          disabled={v.disabled}
          wrapperClassName="rb-magnet"
          innerClassName="rb-magnet__inner"
        >
          <button type="button" className="rb-demo-cta">
            Pull me closer
          </button>
        </Magnet>
      )
    }
    case 'star-border': {
      const StarBorder = LAZY[id]
      return (
        <StarBorder
          key={renderKey}
          color={v.color}
          trailColor={v.trailColor}
          duration={`${v.duration}s`}
          thickness={`${v.thickness}px`}
          radius={`${v.radius}px`}
          stars={v.stars}
          glow={v.glow}
          sparkle={v.sparkle}
          hover={v.hover}
          className="rb-star"
        >
          Reserve your seat
        </StarBorder>
      )
    }
    case 'glow-cursor': {
      const GlowCursor = LAZY[id]
      return (
        <GlowCursor
          key={renderKey}
          color={v.color}
          secondaryColor={v.secondaryColor}
          intensity={v.intensity}
          trailWidth={v.trailWidth}
          linger={v.linger}
          glow={v.glow}
          followSpeed={v.followSpeed}
          quality={compact ? 'medium' : v.quality}
          clickBurst={v.clickBurst}
          maxDevicePixelRatio={dpr ?? 2}
        >
          <div className="rb-cursor-hint">
            <span className="rb-demo-card__eyebrow">GlowCursor</span>
            <strong>Move your pointer</strong>
            <span>Click to release a burst of light.</span>
          </div>
        </GlowCursor>
      )
    }
    case 'spotlight-card': {
      const SpotlightCard = LAZY[id]
      return (
        <SpotlightCard
          key={renderKey}
          spotlightColor={v.spotlightColor}
          intensity={v.intensity}
          spotlightSize={v.spotlightSize}
          softness={v.softness}
          borderGlow={v.borderGlow}
          proximity={v.proximity}
          shape={v.shape}
          theme={v.theme}
          ambient={v.ambient}
          flare={v.flare}
          className="rb-spotlight"
        >
          <div className="rb-demo-card rb-demo-card--clear">
            <span className="rb-demo-card__eyebrow">SpotlightCard</span>
            <strong>Built for feature grids</strong>
            <span>Move the pointer across the card and its neighbours.</span>
          </div>
        </SpotlightCard>
      )
    }
    case 'tilted-card': {
      const TiltedCard = LAZY[id]
      const art = getArtSet(v.art || 'Aurora')[0]
      return (
        <div className="rb-tilted-wrap" key={renderKey}>
          <TiltedCard
            imageSrc={art.image}
            altText={art.title}
            captionText={v.captionText}
            containerHeight="100%"
            containerWidth="100%"
            imageHeight="min(300px, 68vw)"
            imageWidth="min(300px, 68vw)"
            rotateAmplitude={v.rotateAmplitude}
            scaleOnHover={v.scaleOnHover}
            showTooltip={v.showTooltip}
            glare={v.glare}
            radius={`${v.radius}px`}
            shadow={v.shadow}
            floating={v.floating}
            flipOnClick={v.flipOnClick}
            backContent={
              <div className="rb-tilted-back">
                <span className="rb-demo-card__eyebrow">Back face</span>
                <strong>{v.captionText || 'TiltedCard'}</strong>
                <span>Click again to return.</span>
              </div>
            }
          />
        </div>
      )
    }
    case 'bounce-cards': {
      const BounceCards = LAZY[id]
      const art = getArtSet('Citrus')
      const images = art.slice(0, 5).map((entry) => entry.image)
      return (
        <div className="rb-bounce-wrap" key={renderKey}>
          <BounceCards
            images={images}
            containerWidth={340}
            containerHeight={320}
            cardSize={v.cardSize}
            spread={v.spread}
            rotation={v.rotation}
            arc={v.arc}
            pushDistance={v.pushDistance}
            hoverScale={v.hoverScale}
            bounciness={v.bounciness}
            borderWidth={v.borderWidth}
            borderColor="#f4f1ea"
            radius={v.radius}
            shadow={v.shadow}
            enableHover={v.enableHover}
          />
        </div>
      )
    }
    case 'chroma-grid': {
      const ChromaGrid = LAZY[id]
      const art = getArtSet('Aurora')
      const items = art.map((entry) => ({
        image: entry.image,
        title: entry.title,
        subtitle: entry.subtitle,
        accent: entry.accent
      }))
      return (
        <ChromaGrid
          key={renderKey}
          items={items}
          columns={v.columns}
          minCardWidth={v.minCardWidth}
          gap={v.gap}
          radius={v.radius}
          grayscale={v.grayscale}
          dim={v.dim}
          glow={v.glow}
          borderGlow={v.borderGlow}
          cardRadius={v.cardRadius}
          reveal={v.reveal}
          aspectRatio={v.aspectRatio}
          showInfo={v.showInfo}
          frame={v.frame}
        />
      )
    }
    case 'circular-gallery': {
      const CircularGallery = LAZY[id]
      const art = getArtSet(v.art || 'Aurora')
      const items = art.map((entry) => ({ image: entry.image, text: entry.title }))
      return (
        <CircularGallery
          key={renderKey}
          items={items}
          bend={v.bend}
          itemSize={v.itemSize}
          gap={v.gap}
          scrollSpeed={v.scrollSpeed}
          scrollEase={v.scrollEase}
          wave={v.wave}
          fadeEdges={v.fadeEdges}
          shadow={v.shadow}
          autoScroll={v.autoScroll}
          borderRadius={v.borderRadius}
          grayscale={v.grayscale}
          showTitles={v.showTitles}
          snap={v.snap}
          openOnClick={v.openOnClick}
          dpr={dpr}
          className="rb-circular"
        />
      )
    }
    case 'pill-nav': {
      const PillNav = LAZY[id]
      return (
        <div className="rb-navstage" key={renderKey}>
          <PillNav
            logo={<span className="rb-wordmark">MP</span>}
            logoAlt="Motion Playground"
            logoHref="#"
            items={NAV_ITEMS_PILL}
            theme={v.theme}
            layout={v.layout}
            size={v.size}
            surface={v.surface}
            itemStyle={v.itemStyle}
            hoverEffect={v.hoverEffect}
            indicator={v.indicator}
            highlightColor={v.highlightColor}
            bounce={v.bounce}
            stretch={v.stretch}
            intro={v.intro}
            onItemClick={(item, index, event) => event?.preventDefault?.()}
          />
        </div>
      )
    }
    case 'bubble-menu': {
      const BubbleMenu = LAZY[id]
      return (
        <div className="rb-bubblestage" key={renderKey}>
          <BubbleMenu
            logo={<span className="rb-wordmark" style={{ color: v.menuContentColor }}>MP</span>}
            items={BUBBLE_ITEMS}
            menuBg={v.menuBg}
            menuContentColor={v.menuContentColor}
            animationDuration={v.animationDuration}
            staggerDelay={v.staggerDelay}
            animationEase={v.animationEase}
            menuAriaLabel="Open demo menu"
          />
        </div>
      )
    }
    case 'staggered-menu': {
      const StaggeredMenu = LAZY[id]
      return (
        <div className="rb-staggeredstage" key={renderKey}>
          <StaggeredMenu
            position={v.position}
            colors={[v.panelColor, shadeHex(v.panelColor, 26), shadeHex(v.panelColor, -18)]}
            items={STAGGERED_ITEMS}
            socialItems={STAGGERED_SOCIALS}
            displaySocials={v.displaySocials}
            displayItemNumbering={v.displayItemNumbering}
            closeOnClickAway={v.closeOnClickAway}
            logoUrl={LOGO_DATA_URI}
            menuButtonColor={v.menuButtonColor}
            openMenuButtonColor={v.openMenuButtonColor}
            accentColor={v.accentColor}
            changeMenuColorOnOpen
          />
        </div>
      )
    }
    case 'gooey-nav': {
      const GooeyNav = LAZY[id]
      return (
        <div className="rb-gooeystage" key={renderKey}>
          <GooeyNav
            items={NAV_ITEMS_PILL}
            color={v.color}
            size={v.size}
            theme={v.theme}
            animationTime={v.animationTime}
            particleCount={v.particleCount}
            spread={v.spread}
            gooeyness={v.gooeyness}
            wobble={v.wobble}
            frame={v.frame}
            hoverEffect={v.hoverEffect}
          />
        </div>
      )
    }
    case 'logo-loop': {
      const LogoLoop = LAZY[id]
      const logos = BRAND_WORDS.map((word) => ({
        node: <span className="rb-logo-word">{word}</span>,
        title: word
      }))
      return (
        <div className="rb-logostage" key={renderKey}>
          <LogoLoop
            logos={logos}
            speed={v.speed}
            direction={v.direction}
            layout={v.layout}
            logoHeight={v.logoHeight}
            gap={v.gap}
            bend={v.bend}
            fadeOutWidth={v.fadeOutWidth}
            muted={v.muted}
            fadeOut={v.fadeOut}
            pauseOnHover={v.pauseOnHover}
            scaleOnHover={v.scaleOnHover}
            ariaLabel="Demo brand wordmarks"
          />
        </div>
      )
    }
    default:
      return null
  }
}

/* ------------------------------------------------------------------ public component */

export default function RenderReactBit({ id, values, paused = false, mode = 'studio', renderKey = 0, className = '', interceptLinks = true, onError }) {
  const item = getReactBit(id)
  const node = item ? buildNode(item, values, { paused, mode, renderKey }) : null

  const onClickCapture = (event) => {
    if (!interceptLinks) return
    const anchor = event.target?.closest?.('a[href]')
    if (anchor) event.preventDefault()
  }

  if (!item) {
    return (
      <div className="rb-error" role="alert">
        <strong>Unknown component.</strong>
        <span>No React Bits entry matches “{String(id)}”.</span>
      </div>
    )
  }

  return (
    <div
      className={`rb-live rb-live--${item.category} rb-live--${mode} ${className}`}
      data-rb={item.id}
      data-rb-tier={item.tier}
      data-paused={paused ? 'true' : 'false'}
      onClickCapture={onClickCapture}
    >
      <PreviewErrorBoundary key={`${id}-${renderKey}`} onError={onError}>
        <Suspense
          fallback={
            <div className="rb-loading" role="status">
              <span className="rb-loading__dot" aria-hidden="true" />
              Loading {item.name}
            </div>
          }
        >
          {node}
        </Suspense>
      </PreviewErrorBoundary>
    </div>
  )
}
