/* V2 Website Sections library, section detail/customiser and Composition Studio browser suite. */
/* This is a generated/test suite file - see scripts/v2-sections-compose.mjs in git history */
import { readFileSync } from 'node:fs'
import { SECTIONS, SECTION_CATEGORIES, defaultContent, defaultDesign, getSection } from '../src/data/sections.js'
import { BASE, check, clickMatch, errorsSince, fill, go, jsClick, key, open, summary } from './v2-lib.mjs'

const TIER_ORDER = { Light: 0, Medium: 1, Heavy: 2 }
const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((section) => [section.id, section]))
const COMPOSE_DEFAULTS = ['hero-aurora', 'showcase-spotlight', 'testimonials-feature', 'pricing-spotlight', 'cta-newsletter']

function matchesSection(item, rawNeedle) {
  const needle = rawNeedle.trim().toLowerCase()
  if (!needle) return true
  const haystack = [item.name, item.description, item.categoryLabel, item.category, ...(item.tags || []), ...(item.bits || [])].join(' ').toLowerCase()
  return needle.split(/\\s+/).filter(Boolean).every((token) => haystack.includes(token))
}
function composeBitsCount(ids) {
  return new Set(ids.flatMap((id) => SECTION_BY_ID[id]?.reactBits.map((bit) => `${bit.name}|${bit.install}`) || [])).size
}

const cdp = await open()
try {
  await cdp.send('Browser.grantPermissions', { origin: BASE, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch((error) => console.log('grantPermissions failed:', error.message))
  await go(cdp, '#/', 800)
  await cdp.evaluate(`(() => { Object.keys(localStorage).filter((k) => k.startsWith('mp.v2.')).forEach((k) => localStorage.removeItem(k)) })()`)

  const captureDownloads = (actionJs) =>
    cdp.evaluate(`(async () => {
      const original = URL.createObjectURL
      const blobs = []
      const names = []
      const click = HTMLAnchorElement.prototype.click
      try {
        URL.createObjectURL = (blob) => { blobs.push(blob); return original.call(URL, blob) }
        HTMLAnchorElement.prototype.click = function () { names.push(this.download) }
        ${actionJs}
        const texts = await Promise.all(blobs.map((blob) => blob.text()))
        return { names, texts }
      } finally { URL.createObjectURL = original; HTMLAnchorElement.prototype.click = click }
    })()`)
  const copyViaClick = async (selector) => {
    await cdp.clickSelector(selector)
    await cdp.wait(320)
    return cdp.evaluate(`navigator.clipboard.readText().catch((e) => 'ERR:' + e.name)`)
  }
  const setSelectValue = async (selector, value) => {
    const ok = await cdp.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)})
      if (!el) return false
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, ${JSON.stringify(String(value))})
      el.dispatchEvent(new Event('change', { bubbles: true }))
      return true
    })()`)
    await cdp.wait(280)
    return ok
  }

  /* =========================================================== Sections index */
  console.log('--- Sections library')
  await go(cdp, '#/sections', 1800)
  await cdp.waitFor(`Boolean(document.querySelector('.sx-card .sx, .sx-card .sx-frame .sx'))`, 9000).catch(() => {})
  const library = await cdp.evaluate(`({\n    cards: document.querySelectorAll('[data-section-card]').length,\n    catTabs: document.querySelectorAll('.sx-catfilter button').length,\n    h1: document.querySelector('h1')?.textContent.replace(/\\\\s+/g, ' ').trim(),\n    facts: [...document.querySelectorAll('.lib-hero__facts span')].map((el) => el.textContent.replace(/\\\\s+/g, ' ').trim()),\n    results: document.querySelector('.sx-results')?.textContent.replace(/\\\\s+/g, ' ').trim(),\n    frames: document.querySelectorAll('.sx-card .sx-frame .sx').length,\n    placeholders: document.querySelectorAll('.sx-card__placeholder').length,\n    firstText: (document.querySelector('.sx-card .sx')?.textContent || '').trim().length,\n  })`)
  check('sections: all 23 section cards render', library.cards === 23 && SECTIONS.length === 23, `${library.cards} cards`)
  check('sections: category filter shows All + 10 categories', library.catTabs === SECTION_CATEGORIES.length + 1 && SECTION_CATEGORIES.length === 10, `${library.catTabs} tabs`)
  check('sections: heading, hero facts and result line', /Ten categories/.test(library.h1) && library.facts.some((f) => /^23 live sections$/.test(f)) && library.facts.some((f) => /^10 categories$/.test(f)) && library.facts.some((f) => /^0 fake screenshots$/.test(f)) && /^Showing 23 of 23 sections$/.test(library.results), `${library.results} | ${library.facts.join(' ; ')}`)
  check('sections: in-view cards mount real live previews lazily', library.frames >= 2 && library.firstText > 20 && library.frames + library.placeholders === 23, `frames=${library.frames} placeholders=${library.placeholders} firstText=${library.firstText}`)

  // \"/\" focuses search
  await key(cdp, '/', { code: 'Slash', keyCode: 191, text: '/' })
  check('sections: \"/\" focuses the search field', await cdp.evaluate(`document.activeElement === document.querySelector('.sx-search input')`), await cdp.evaluate(`document.activeElement?.tagName`))

  // Search with deterministic expectation
  await fill(cdp, '.sx-search input', 'gallery')
  await cdp.wait(400)
  const searchTitles = await cdp.evaluate(`[...document.querySelectorAll('[data-section-card] .sx-card__titlebar a')].map((a) => a.textContent.trim())`)
  const expectedGallery = SECTIONS.filter((s) => matchesSection(s, 'gallery')).map((s) => s.name)
  check('sections: search filters cards by name, tags and React Bits', searchTitles.length === expectedGallery.length && searchTitles.every((t) => expectedGallery.includes(t)) && searchTitles.length > 0, `${searchTitles.length}/${expectedGallery.length} :: ${JSON.stringify(searchTitles)}`)
  check('sections: result status reports query', new RegExp(`^Showing ${expectedGallery.length} of 23 sections matching “gallery”$`).test(await cdp.evaluate(`document.querySelector('.sx-results')?.textContent.replace(/\\\\s+/g, ' ').trim()`)), await cdp.evaluate(`document.querySelector('.sx-results')?.textContent.replace(/\\\\s+/g, ' ').trim()`))
  await cdp.evaluate(`document.querySelector('.sx-search input').focus()`)
  await key(cdp, 'Escape', { code: 'Escape', keyCode: 27 })
  await cdp.wait(400)
  check('sections: Escape clears search', (await cdp.evaluate(`document.querySelectorAll('[data-section-card]').length`)) === 23, '')
  await fill(cdp, '.sx-search input', 'zzzzzz')
  await cdp.wait(400)
  const empty = await cdp.evaluate(`({ shown: Boolean(document.querySelector('.sx-empty')), heading: document.querySelector('.sx-empty h2')?.textContent, cards: document.querySelectorAll('[data-section-card]').length, role: document.querySelector('.sx-empty')?.getAttribute('role') })`)
  check('sections: empty state with clear-filters button', empty.shown && empty.cards === 0 && /No sections match/.test(empty.heading) && empty.role === 'status', JSON.stringify(empty))
  await clickMatch(cdp, '.sx-empty button', 'Clear filters')
  await cdp.wait(450)
  check('sections: clear filters restores all 23 cards', (await cdp.evaluate(`document.querySelectorAll('[data-section-card]').length`)) === 23 && (await cdp.evaluate(`document.querySelector('.sx-search input').value`)) === '', '')
  // Category filter
  await clickMatch(cdp, '.sx-catfilter button', 'Pricing', { exact: false })
  await cdp.wait(400)
  const pricing = SECTIONS.filter((s) => s.category === 'pricing')
  const pricingState = await cdp.evaluate(`({ ids: [...document.querySelectorAll('[data-section-card]')].map((el) => el.dataset.sectionCard), results: document.querySelector('.sx-results')?.textContent.replace(/\\\\s+/g, ' ').trim(), pressed: [...document.querySelectorAll('.sx-catfilter button')].filter((b) => b.getAttribute('aria-selected') === 'true').map((b) => b.textContent.replace(/\\\\s+/g, ' ').trim()) })`)
  check('sections: category tab filters to pricing sections', pricingState.ids.length === pricing.length && pricingState.ids.every((id) => pricing.some((s) => s.id === id)) && /in Pricing/.test(pricingState.results), `${pricingState.ids.length}/${pricing.length} :: ${pricingState.results}`)
  check('sections: active category tab is selected', pricingState.pressed.length === 1 && /^Pricing/.test(pricingState.pressed[0]), JSON.stringify(pricingState.pressed))
  await clickMatch(cdp, '.sx-catfilter button', 'All', { exact: false })
  await cdp.wait(400)

  // Tier + sort
  await setSelectValue('.sx-toolbar__selects select', 'Heavy')
  const heavy = SECTIONS.filter((s) => s.tier === 'Heavy')
  const heavyTiers = await cdp.evaluate(`[...document.querySelectorAll('[data-section-card]')].map((el) => el.dataset.tier)`)
  check('sections: tier filter shows only Heavy sections', heavyTiers.length === heavy.length && heavyTiers.every((t) => t === 'Heavy'), `${heavyTiers.length}/${heavy.length}`)
  await setSelectValue('.sx-toolbar__selects select', 'all')
  await setSelectValue('.sx-toolbar__selects label:nth-child(2) select', 'az')
  // the selects are nested in labels; use the JS-set value via the second select element instead
  await setSelectValue('.sx-toolbar__selects label:nth-child(2) select', 'az')
  const az = await cdp.evaluate(`[...document.querySelectorAll('[data-section-card] .sx-card__titlebar a')].map((a) => a.textContent.trim())`)
  const expectedAz = SECTIONS.map((s) => s.name).sort((a, b) => a.localeCompare(b))
  check('sections: A → Z sort orders sections alphabetically', az.join('|') === expectedAz.join('|'), az.slice(0, 3).join(', '))
  await setSelectValue('.sx-toolbar__selects label:nth-child(2) select', 'light')
  const lightOrder = await cdp.evaluate(`[...document.querySelectorAll('[data-section-card]')].map((el) => el.dataset.tier)`)
  check('sections: lightest-first sort orders Light → Medium → Heavy', lightOrder.every((t, i) => i === 0 || TIER_ORDER[lightOrder[i - 1]] <= TIER_ORDER[t]), lightOrder.slice(0, 4).join(' → '))
  await setSelectValue('.sx-toolbar__selects label:nth-child(2) select', 'curated')
  await cdp.wait(300)

  // Keyboard grid navigation
  const titles = await cdp.evaluate(`(() => { const links = [...document.querySelectorAll('[data-section-link]')]; links[0].focus(); return links.map((a) => a.textContent.trim()) })()`)
  await key(cdp, 'ArrowRight', { code: 'ArrowRight', keyCode: 39 })
  check('sections: ArrowRight moves focus to the next card link', (await cdp.evaluate(`document.activeElement?.textContent.trim()`)) === titles[1], `${titles[0]} → ${await cdp.evaluate(`document.activeElement?.textContent.trim()`)}`)
  await key(cdp, 'End', { code: 'End', keyCode: 35 })
  check('sections: End focuses the last card link', (await cdp.evaluate(`document.activeElement?.textContent.trim()`)) === titles[titles.length - 1], await cdp.evaluate(`document.activeElement?.textContent.trim()`))
  await key(cdp, 'Home', { code: 'Home', keyCode: 36 })
  check('sections: Home focuses the first card link', (await cdp.evaluate(`document.activeElement?.textContent.trim()`)) === titles[0], await cdp.evaluate(`document.activeElement?.textContent.trim()`))
  await key(cdp, 'ArrowDown', { code: 'ArrowDown', keyCode: 40 })
  check('sections: ArrowDown moves focus by one 3-column row', (await cdp.evaluate(`document.activeElement?.textContent.trim()`)) === titles[3], `${titles[0]} → ${await cdp.evaluate(`document.activeElement?.textContent.trim()`)}`)

  // Reduced motion previews checkbox
  await cdp.evaluate(`document.querySelector('.sx-toolbar__row .sx-check input').click()`)
  await cdp.wait(500)
  const reducedList = await cdp.evaluate(`({ checked: document.querySelector('.sx-toolbar__row .sx-check input')?.checked, reducedFrames: document.querySelectorAll('.sx-card .sx[data-reduced="true"]').length, frames: document.querySelectorAll('.sx-card .sx').length })`)
  check('sections: reduced-motion previews flag every mounted card section', reducedList.checked && reducedList.frames > 0 && reducedList.reducedFrames === reducedList.frames, JSON.stringify(reducedList))
  await cdp.evaluate(`document.querySelector('.sx-toolbar__row .sx-check input').click()`)
  await cdp.wait(300)

  // Add to composition from a card
  await jsClick(cdp, '[data-section-card="gallery-mosaic"] .sx-card__compose')
  await cdp.wait(1500)
  check('sections: "Add to composition" opens Composition Studio with the section', (await cdp.evaluate(`location.hash`)) === '#/compose?section=gallery-mosaic' && (await cdp.evaluate(`Boolean(document.querySelector('.compose-stage [data-compose-item="gallery-mosaic"]'))`)), await cdp.evaluate(`location.hash`))
  check('sections: console clean', errorsSince(cdp).length === 0, JSON.stringify(errorsSince(cdp)))

  /* =========================================================== Section detail */
  console.log('--- Section detail')
  const hero = getSection('hero-aurora')
  const heroDefaults = defaultContent(hero)
  const heroDesign = defaultDesign(hero)
  await go(cdp, '#/sections/hero-aurora', 1700)
  await cdp.waitFor(`Boolean(document.querySelector('.sx-detail__preview .sx[data-sx="hero-aurora"]))`, 9000).catch(() => {})
  const detail = await cdp.evaluate(`({\n    h1: document.querySelector('.sx-detail__head h1')?.textContent,\n    frame: Boolean(document.querySelector('.sx-detail__preview .sx[data-sx="hero-aurora"]')),\n    liveText: (document.querySelector('.sx-detail__preview .sx')?.textContent || '').trim().length,\n    caption: document.querySelector('.sx-stage__caption')?.textContent.replace(/\\\\s+/g, ' ').trim(),\n    tabs: [...document.querySelectorAll('.sx-workbench__tabs button')].map((b) => b.textContent.trim()),\n    fields: document.querySelectorAll('#sx-panel .sx-field').length,\n    eyebrow: document.querySelector('#sx-content-eyebrow')?.value,\n    draft: JSON.parse(localStorage.getItem('mp.v2.section.draft.hero-aurora') || 'null'),\n    error: Boolean(document.querySelector('.sx-canvas-error')),\n  })`)
  check('section detail: heading, preview and caption render', detail.h1 === 'Aurora Cinematic' && detail.frame && detail.liveText > 50 && /Live render/.test(detail.caption) && /Aurora, SplitText, ShinyText, Magnet, StarBorder/.test(detail.caption) && !detail.error, JSON.stringify({ h1: detail.h1, liveText: detail.liveText, err: detail.error }))
  check('section detail: four customiser tabs and every content field render', JSON.stringify(detail.tabs) === JSON.stringify(['Content', 'Design', 'Code & export', 'Docs']) && detail.fields === hero.fields.length && detail.eyebrow === heroDefaults.eyebrow, `${detail.tabs.join(', ')} | ${detail.fields}/${hero.fields.length}`)

  // Viewports
  await clickMatch(cdp, '.sx-viewports button', 'Tablet', { exact: false })
  const tablet = await cdp.evaluate(`({ vp: document.querySelector('.sx-stage')?.dataset.viewport, width: document.querySelector('.sx-device')?.style.width, pressed: [...document.querySelectorAll('.sx-viewports button')].find((b) => b.getAttribute('aria-pressed') === 'true')?.textContent.trim() })`)
  check('section detail: tablet viewport sets the device to 768px', tablet.vp === 'tablet' && tablet.width === '768px' && /Tablet/.test(tablet.pressed), JSON.stringify(tablet))
  await clickMatch(cdp, '.sx-viewports button', 'Mobile', { exact: false })
  check('section detail: mobile viewport sets the device to 390px', (await cdp.evaluate(`document.querySelector('.sx-device')?.style.width`)) === '390px' && (await cdp.evaluate(`document.querySelector('.sx-stage')?.dataset.viewport`)) === 'mobile', '')
  await clickMatch(cdp, '.sx-viewports button', 'Desktop', { exact: false })

  // Pause / play / replay
  await clickMatch(cdp, '.sx-stage__tools button', 'Pause', { exact: true })
  const paused = await cdp.evaluate(`({ label: document.querySelector('.sx-stage__tools button')?.textContent.trim(), pressed: document.querySelector('.sx-stage__tools button')?.getAttribute('aria-pressed'), stagePaused: document.querySelector('.sx-stage')?.classList.contains('is-paused'), framePaused: document.querySelector('.sx-detail__preview .sx-frame')?.classList.contains('is-paused') })`)
  check('section detail: Pause pauses the stage and preview frame', paused.label === 'Play' && paused.pressed === 'true' && paused.stagePaused && paused.framePaused, JSON.stringify(paused))
  await clickMatch(cdp, '.sx-stage__tools button', 'Replay', { exact: false })
  await cdp.wait(600)
  check('section detail: Replay remounts the live preview', await cdp.evaluate(`Boolean(document.querySelector('.sx-detail__preview .sx')) && !document.querySelector('.sx-detail__preview .sx-canvas-error')`, ''))
  await clickMatch(cdp, '.sx-stage__tools button', 'Play', { exact: true })
  check('section detail: Play resumes the preview', (await cdp.evaluate(`!document.querySelector('.sx-stage')?.classList.contains('is-paused')`)) && (await cdp.evaluate(`document.querySelector('.sx-stage__tools button')?.textContent.trim()`)) === 'Pause', '')

  // Reduced motion
  await cdp.evaluate(`document.querySelector('.sx-stage__tools .sx-check input').click()`)
  await cdp.wait(500)
  const reducedDetail = await cdp.evaluate(`({ stage: document.querySelector('.sx-stage')?.dataset.reduced, frame: document.querySelector('.sx-detail__preview .sx')?.dataset.reduced, cls: document.querySelector('.sx-detail__preview .sx')?.className })`)
  check('section detail: reduced motion reaches the rendered section', reducedDetail.stage === 'true' && reducedDetail.frame === 'true' && /is-reduced/.test(reducedDetail.cls), JSON.stringify(reducedDetail))
  await cdp.evaluate(`document.querySelector('.sx-stage__tools .sx-check input').click()`)
  await cdp.wait(350)

  // Content editing
  await fill(cdp, '#sx-content-eyebrow', 'QA Eyebrow')
  await cdp.wait(500)
  const edited = await cdp.evaluate(`({ field: document.querySelector('#sx-content-eyebrow')?.value, previewHas: (document.querySelector('.sx-detail__preview .sx')?.textContent || '').includes('QA Eyebrow'), draft: JSON.parse(localStorage.getItem('mp.v2.section.draft.hero-aurora') || 'null'), saved: document.querySelector('.sx-saved')?.textContent.trim() })`)
  check('section detail: editing a field re-renders the preview and saves a draft', edited.field === 'QA Eyebrow' && edited.previewHas && edited.draft?.content?.eyebrow === 'QA Eyebrow' && /Draft saved locally/.test(edited.saved), JSON.stringify({ field: edited.field, previewHas: edited.previewHas, draft: edited.draft?.content?.eyebrow, saved: edited.saved }))
  const listFieldValue = await cdp.evaluate(`document.querySelector('#sx-content-stats')?.value`)
  await fill(cdp, '#sx-content-stats', '120+ | Launches shipped\n40 | Design awards')
  await cdp.wait(450)
  check('section detail: list fields edit line by line', (await cdp.evaluate(`document.querySelector('.sx-detail__preview .sx')?.textContent || ''`)).includes('Design awards') && (await cdp.evaluate(`JSON.parse(localStorage.getItem('mp.v2.section.draft.hero-aurora')).content.stats.length`)) === 2, `${JSON.stringify(listFieldValue)}`)

  // Design tab
  await jsClick(cdp, '#sx-tab-design', { wait: 400 })
  check('section detail: Design tab shows token controls', (await cdp.evaluate(`document.querySelectorAll('#sx-panel .sx-design__color').length`)) === 3 && (await cdp.evaluate(`document.querySelector('.sx-design__themebtns')?.querySelectorAll('button').length`)) === 4, '')
  await clickMatch(cdp, '.sx-design__themebtns .sx-pillbtn', 'Ivory + coral')
  await cdp.wait(400)
  const palette = await cdp.evaluate(`(() => { const sx = document.querySelector('.sx-detail__preview .sx'); const cs = sx?.style; return { bg: cs?.getPropertyValue('--sx-bg').trim(), ink: cs?.getPropertyValue('--sx-ink').trim(), accent: cs?.getPropertyValue('--sx-accent').trim(), draft: JSON.parse(localStorage.getItem('mp.v2.section.draft.hero-aurora') || 'null')?.design } })()`)
  check('section detail: quick palette re-themes the live section', palette.bg === '#f2ede2' && palette.ink === '#16130f' && palette.accent === '#ff5a36' && palette.draft?.bg === '#f2ede2' && palette.draft?.accent === '#ff5a36', JSON.stringify(palette))
  await jsClick(cdp, '#sx-panel .sx-swatch[aria-label="Set accent to #8a78ff"]', { wait: 350 })
  const swatchAccent = await cdp.evaluate(`document.querySelector('.sx-detail__preview .sx')?.style.getPropertyValue('--sx-accent').trim()`)
  check('section detail: accent swatch updates --sx-accent', swatchAccent === '#8a78ff', swatchAccent)
  await setSelectValue('#sx-design-font', 'serif')
  await cdp.evaluate(`(() => { const el = document.querySelector('#sx-design-radius'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '36'); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })) })()`)
  await cdp.wait(400)
  const fontRadius = await cdp.evaluate(`({ display: document.querySelector('.sx-detail__preview .sx')?.dataset.display, radius: document.querySelector('.sx-detail__preview .sx')?.style.getPropertyValue('--sx-radius').trim(), label: document.querySelector('#sx-design-radius')?.closest('.sx-field')?.querySelector('.sx-field__value')?.textContent })`)
  check('section detail: font and radius tokens update the section', fontRadius.display === 'serif' && fontRadius.radius === '36px' && fontRadius.label === '36px', JSON.stringify(fontRadius))

  // Code & export tab
  await jsClick(cdp, '#sx-tab-code', { wait: 450 })
  const codeTabs = [
    { label: 'JSX', id: 'jsx', ext: 'jsx' },
    { label: 'TSX', id: 'tsx', ext: 'tsx' },
    { label: 'Tokens CSS', id: 'css', ext: 'css' },
    { label: 'Config JSON', id: 'config', ext: 'json' },
    { label: 'Install', id: 'install', ext: 'txt' },
    { label: 'Licence notice', id: 'notice', ext: 'txt' }
  ]
  const codeTexts = {}
  for (const tab of codeTabs) {
    await clickMatch(cdp, '.sx-code__tabs button', tab.label)
    const data = await cdp.evaluate(`({ id: document.querySelector('.sx-code[data-code-tab]')?.dataset.codeTab, text: document.querySelector('.sx-code[data-code-tab] code')?.textContent || '', downloadLabel: document.querySelector('.sx-code__actions button.btn--accent')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
    codeTexts[tab.id] = data.text
    let ok = data.id === tab.id && data.text.length > 30 && data.downloadLabel === `Download .${tab.ext}`
    if (tab.id === 'jsx') ok = ok && /import SectionRenderer from '\\.\\/sections\\/SectionRenderer\\.jsx'/.test(data.text) && /import '\\.\\/sections\\.css'/.test(data.text) && /export default function AuroraCinematicSection\\(\\)/.test(data.text) && data.text.includes('QA Eyebrow') && data.text.includes('Design awards') && /React Bits component source is not included/.test(data.text)
    if (tab.id === 'tsx') ok = ok && /TypeScript note for Aurora Cinematic/.test(data.text) && /@react-bits\\/Aurora-TS-CSS/.test(data.text) && data.text.includes('QA Eyebrow')
    if (tab.id === 'css') ok = ok && /--sx-accent: #8a78ff;/.test(data.text) && /--sx-bg: #f2ede2;/.test(data.text) && /--sx-ink: #16130f;/.test(data.text) && /--sx-radius: 36px;/.test(data.text) && /Instrument Serif/.test(data.text)
    if (tab.id === 'config') {
      let parsed = null
      try { parsed = JSON.parse(data.text) } catch { parsed = null }
      ok = ok && parsed?.kind === 'website-section' && parsed?.id === 'hero-aurora' && parsed?.content?.eyebrow === 'QA Eyebrow' && parsed?.design?.accent === '#8a78ff' && parsed?.design?.bg === '#f2ede2' && parsed?.design?.radius === 36 && parsed?.reactBits?.length === 5 && parsed?.reactBits?.every((bit) => /^npx shadcn@latest add @react-bits\\//.test(bit.install)) && /b63089a93961c5466ed1a9eaa6518e51c7586dad/.test(parsed?.upstreamCommit || '')
    }
    if (tab.id === 'install') ok = ok && hero.reactBits.every((bit) => data.text.includes(bit.install)) && /npm install gsap @gsap\\/react/.test(data.text) && /# 3\\. Copy our glue code/.test(data.text)
    if (tab.id === 'notice') ok = ok && /MIT \\+ Commons Clause/.test(data.text) && /David Haz/.test(data.text) && data.text.includes('Aurora Cinematic') && /not part of this export/.test(data.text)
    check(`section detail: ${tab.label} export is complete and reflects edits`, ok, data.text.slice(0, 110).replace(/\\\\n/g, ' '))
  }
  const localAurora = readFileSync(new URL('../src/reactbits/Aurora.jsx', import.meta.url), 'utf8')
  check('section detail: JSX export contains no upstream component source', codeTexts.jsx.length < 6000 && !codeTexts.jsx.includes(localAurora.slice(0, 240)) && !codeTexts.jsx.includes('gl_FragColor'), `${codeTexts.jsx.length} chars vs Aurora ${localAurora.length}`)

  // Copy + download code
  await clickMatch(cdp, '.sx-code__tabs button', 'Licence notice')
  const codeClipboard = await copyViaClick('.sx-code__actions [data-copy-state]')
  const noticeText = codeTexts.notice
  check('section detail: copy writes the exact active export', codeClipboard.replace(/\\r\\n/g, '\\n') === noticeText, `${codeClipboard.length} vs ${noticeText.length}`)
  const codeDownload = await captureDownloads(`document.querySelector('.sx-code__actions button.btn--accent').click()`)
  check('section detail: download writes the active export file', codeDownload.names[0] === 'section-hero-aurora.txt' && codeDownload.texts[0] === noticeText, JSON.stringify(codeDownload.names))

  // Glue downloads
  const glueDownload = await captureDownloads(`document.querySelectorAll('.sx-files__grid .sx-file').forEach((file) => file.querySelector('button').click())`)
  const glueExpected = ['sections/SectionRenderer.jsx', 'sections/sections.css', 'sections/hero-aurora.example.jsx', 'sections/hero-aurora.config.json']
  check('section detail: glue files download with the documented names', JSON.stringify(glueDownload.names) === JSON.stringify(glueExpected), JSON.stringify(glueDownload.names))
  check('section detail: downloaded glue matches our renderer and stylesheet', /export default function SectionRenderer/.test(glueDownload.texts[0]) && /from '\\.\\.\\/\\.\\.\\/reactbits\\//.test(glueDownload.texts[0]) && glueDownload.texts[1].includes('.sx-frame') && glueDownload.texts[1].includes('@container sx'), `${glueDownload.texts[0].length} + ${glueDownload.texts[1].length} chars`)
  check('section detail: downloaded example and config match the Code tab', glueDownload.texts[2] === codeTexts.jsx && glueDownload.texts[3] === codeTexts.config, `${glueDownload.texts[2].length} / ${glueDownload.texts[3].length}`)
  await clickMatch(cdp, '.sx-files__grid .sx-file:first-child .btn--ghost', 'Copy', { exact: true })
  check('section detail: glue copy button switches to Copied', (await cdp.evaluate(`document.querySelector('.sx-files__grid .sx-file:first-child .btn--ghost')?.textContent.trim()`)) === 'Copied', await cdp.evaluate(`document.querySelector('.sx-files__grid .sx-file:first-child .btn--ghost')?.textContent.trim()`))

  // Import config
  await jsClick(cdp, '#sx-tab-content', { wait: 400 })
  await fill(cdp, '#sx-import-text', '{\"id\":')
  await clickMatch(cdp, '.sx-import__actions button', 'Apply config', { exact: true })
  const badJson = await cdp.evaluate(`({ text: document.querySelector('#sx-panel .sx-import__msg--error')?.textContent, role: document.querySelector('#sx-panel .sx-import__msg--error')?.getAttribute('role') })`)
  check('section detail: invalid import JSON shows an alert', badJson.text === 'That file is not valid JSON.' && badJson.role === 'alert', JSON.stringify(badJson))
  await fill(cdp, '#sx-import-text', '{\"id\":\"hero-silk\",\"content\":{\"eyebrow\":\"x\"}}')
  await clickMatch(cdp, '.sx-import__actions button', 'Apply config', { exact: true })
  check('section detail: import for another section id is rejected', /belongs to \"hero-silk\", not \"hero-aurora\"/.test(await cdp.evaluate(`document.querySelector('#sx-panel .sx-import__msg--error')?.textContent || ''`)), await cdp.evaluate(`document.querySelector('#sx-panel .sx-import__msg--error')?.textContent`))
  await fill(cdp, '#sx-import-text', '{\"kind\":\"motion-playground-composition\",\"content\":{\"eyebrow\":\"x\"}}')
  await clickMatch(cdp, '.sx-import__actions button', 'Apply config', { exact: true })
  check('section detail: non-section JSON is rejected', (await cdp.evaluate(`document.querySelector('#sx-panel .sx-import__msg--error')?.textContent`)) === 'That JSON is not a Motion Playground section config.', await cdp.evaluate(`document.querySelector('#sx-panel .sx-import__msg--error')?.textContent`))
  await fill(cdp, '#sx-import-text', '{\"id\":\"hero-aurora\",\"content\":{\"unknown\":\"x\"}}')
  await clickMatch(cdp, '.sx-import__actions button', 'Apply config', { exact: true })
  check('section detail: JSON without recognised fields is rejected', /No recognised content fields or design tokens/.test(await cdp.evaluate(`document.querySelector('#sx-panel .sx-import__msg--error')?.textContent || ''`)), '')
  await fill(cdp, '#sx-import-text', JSON.stringify({ id: 'hero-aurora', content: { eyebrow: 'Imported eyebrow', stats: ['10 | Metric'] }, design: { accent: '#6fe3ff' } }))
  await clickMatch(cdp, '.sx-import__actions button', 'Apply config', { exact: true })
  await cdp.wait(500)
  const imported = await cdp.evaluate(`({ msg: document.querySelector('#sx-panel .sx-import__msg--ok')?.textContent, eyebrow: document.querySelector('#sx-content-eyebrow')?.value, accent: document.querySelector('.sx-detail__preview .sx')?.style.getPropertyValue('--sx-accent').trim(), previewHas: (document.querySelector('.sx-detail__preview .sx')?.textContent || '').includes('Imported eyebrow'), textarea: document.querySelector('#sx-import-text')?.value })`)
  check('section detail: valid config import updates content and design', imported.msg === 'Imported 3 values into this section.' && imported.eyebrow === 'Imported eyebrow' && imported.accent === '#6fe3ff' && imported.previewHas && imported.textarea === '', JSON.stringify(imported))

  // Reset to defaults
  await clickMatch(cdp, '#sx-panel .sx-workbench__actions button', 'Reset to defaults', { exact: false })
  await cdp.wait(450)
  const reset = await cdp.evaluate(`({ eyebrow: document.querySelector('#sx-content-eyebrow')?.value, accent: document.querySelector('.sx-detail__preview .sx')?.style.getPropertyValue('--sx-accent').trim(), msg: document.querySelector('#sx-panel .sx-import__msg--ok')?.textContent, previewDefault: (document.querySelector('.sx-detail__preview .sx')?.textContent || '').includes(${JSON.stringify(heroDefaults.eyebrow)}) })`)
  check('section detail: reset to defaults restores original content and tokens', reset.eyebrow === heroDefaults.eyebrow && reset.accent === heroDesign.accent && reset.previewDefault && /Restored the original content and design tokens/.test(reset.msg), JSON.stringify(reset))

  // Docs tab
  await jsClick(cdp, '#sx-tab-docs', { wait: 400 })
  const docsTab = await cdp.evaluate(`({ heading: document.querySelector('.sx-doc h2')?.textContent, bits: document.querySelectorAll('.sx-doc__bit').length, install: document.querySelector('.sx-doc pre')?.textContent || '', text: document.querySelector('.sx-doc')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
  check('section detail: Docs tab lists React Bits, install commands and licence', docsTab.bits === hero.reactBits.length && hero.reactBits.every((bit) => docsTab.install.includes(bit.install)) && /MIT \\+ Commons Clause/.test(docsTab.text) && /David Haz/.test(docsTab.text) && /Reduced motion & accessibility/.test(docsTab.text), `${docsTab.bits} bits`)

  // Related sections
  const related = SECTIONS.filter((s) => s.category === hero.category && s.id !== hero.id).slice(0, 3)
  const relatedState = await cdp.evaluate(`({ cards: document.querySelectorAll('.sx-related__card').length, heading: document.querySelector('.sx-related__head h2')?.textContent })`)
  check('section detail: related sections render for the same category', relatedState.cards === related.length && /More cinematic hero/i.test(relatedState.heading), JSON.stringify(relatedState))
  await jsClick(cdp, '.sx-related__card')
  await cdp.wait(900)
  check('section detail: related card navigates to another section', /^#\\/sections\\/[a-z-]+$/.test(await cdp.evaluate(`location.hash`)) && (await cdp.evaluate(`location.hash`)) !== '#/sections/hero-aurora', await cdp.evaluate(`location.hash`))

  // Unknown section id
  await go(cdp, '#/sections/nope', 900)
  const missing = await cdp.evaluate(`({ role: document.querySelector('.sx-missing-page')?.getAttribute('role'), h1: document.querySelector('.sx-missing-page h1')?.textContent })`)
  check('section detail: unknown section id shows a helpful alert', missing.role === 'alert' && missing.h1 === 'That section does not exist.', JSON.stringify(missing))

  // Add to composition from detail
  await go(cdp, '#/sections/hero-silk', 1500)
  await cdp.waitFor(`Boolean(document.querySelector('.sx-detail__preview .sx'))`, 8000).catch(() => {})
  await clickMatch(cdp, '.sx-detail__headactions a.btn--accent', 'Add to composition', { exact: false })
  await cdp.wait(1600)
  const added = await cdp.evaluate(`({ hash: location.hash, item: Boolean(document.querySelector('.compose-stage [data-compose-item="hero-silk"]')), msg: document.querySelector('.compose-builder__savenav .sx-import__msg')?.textContent })`)
  check('section detail: "Add to composition" adds the section in Composition Studio', added.hash === '#/compose?section=hero-silk' && added.item && /hero-silk|Silk Monolith/.test(added.msg || ''), JSON.stringify(added))
  check('section detail: console clean', errorsSince(cdp).length === 0, JSON.stringify(errorsSince(cdp)))

  /* =========================================================== Composition Studio */
  console.log('--- Composition Studio')
  await go(cdp, '#/', 700)
  await cdp.evaluate(`(() => { Object.keys(localStorage).filter((k) => k.startsWith('mp.v2.')).forEach((k) => localStorage.removeItem(k)) })()`)
  await go(cdp, '#/compose', 1900)
  await cdp.waitFor(`document.querySelectorAll('.compose-stage [data-compose-item] .sx').length >= 5`, 12000).catch(() => {})
  const initial = await cdp.evaluate(`({\n    items: [...document.querySelectorAll('.compose-stage [data-compose-item]')].map((el) => el.dataset.composeItem),\n    rows: [...document.querySelectorAll('.compose-list__item')].map((el) => el.dataset.composeRow),\n    name: document.querySelector('#compose-name')?.value,\n    frames: document.querySelectorAll('.compose-stage [data-compose-item] .sx').length,\n    emptyFrames: [...document.querySelectorAll('.compose-stage [data-compose-item] .sx')].filter((el) => (el.textContent || '').trim().length < 10).length,\n    errors: document.querySelectorAll('.sx-canvas-error').length,\n    meta: document.querySelector('.compose-head__meta')?.textContent.replace(/\\\\s+/g, ' ').trim(),\n    caption: document.querySelector('.sx-stage__caption')?.textContent.replace(/\\\\s+/g, ' ').trim(),\n    tabs: [...document.querySelectorAll('.compose-builder__tabs button')].map((b) => b.textContent.replace(/\\\\s+/g, ' ').trim()),\n  })`)
  check('compose: opens with the five-section starter composition', JSON.stringify(initial.items) === JSON.stringify(COMPOSE_DEFAULTS) && JSON.stringify(initial.rows) === JSON.stringify(COMPOSE_DEFAULTS) && initial.name === 'Untitled composition' && initial.tabs.length === 4, JSON.stringify(initial.items))
  check('compose: all five starter sections render live previews without errors', initial.frames === 5 && initial.emptyFrames === 0 && initial.errors === 0, `frames=${initial.frames} empty=${initial.emptyFrames} errors=${initial.errors}`)
  const expectedBits = composeBitsCount(COMPOSE_DEFAULTS)
  check('compose: header summary counts sections, React Bits and saved items', new RegExp(`^5 sections ${expectedBits} React Bits 0 saved locally$`).test(initial.meta) && /5 sections · desktop preview · full motion · shared tokens #d7ff5f on #07080a/.test(initial.caption), `${initial.meta} | ${initial.caption}`)

  // Add section
  await fill(cdp, '#sx-compose-add', 'gallery-mosaic')
  await clickMatch(cdp, '.sx-picker button', 'Add section', { exact: true })
  await cdp.wait(900)
  const addedSection = await cdp.evaluate(`({ items: [...document.querySelectorAll('.compose-stage [data-compose-item]')].map((el) => el.dataset.composeItem), msg: document.querySelector('.compose-builder__savenav .sx-import__msg')?.textContent, active: document.querySelector('.compose-list__item.is-active')?.dataset.composeRow, rows: document.querySelectorAll('.compose-list__item').length })`)
  check('compose: adding a section appends it and makes it active', addedSection.items.length === 6 && addedSection.items[5] === 'gallery-mosaic' && addedSection.active === 'gallery-mosaic' && /^Added Editorial Mosaic/.test(addedSection.msg || ''), JSON.stringify({ n: addedSection.items.length, active: addedSection.active, msg: addedSection.msg }))

  // Reorder
  await jsClick(cdp, '[data-compose-row="gallery-mosaic"] button[title="Move up"]')
  await cdp.wait(450)
  const movedUp = await cdp.evaluate(`[...document.querySelectorAll('.compose-list__item')].map((el) => el.dataset.composeRow)`)
  check('compose: Move up reorders builder rows and preview together', movedUp[4] === 'gallery-mosaic' && movedUp[5] === 'cta-newsletter' && (await cdp.evaluate(`[...document.querySelectorAll('.compose-stage [data-compose-item]')].map((el) => el.dataset.composeItem)`))[4] === 'gallery-mosaic', JSON.stringify(movedUp.slice(3)))
  const firstUpDisabled = await cdp.evaluate(`document.querySelector('.compose-list__item:first-child button[title="Move up"]')?.disabled`)
  const lastDownDisabled = await cdp.evaluate(`document.querySelector('.compose-list__item:last-child button[title="Move down"]')?.disabled`)
  check('compose: move buttons disable at the ends of the list', firstUpDisabled === true && lastDownDisabled === true, `firstUp=${firstUpDisabled} lastDown=${lastDownDisabled}`)
  await jsClick(cdp, '[data-compose-row="gallery-mosaic"] button[title="Move down"]')
  await cdp.wait(400)
  check('compose: Move down restores the order', (await cdp.evaluate(`[...document.querySelectorAll('.compose-list__item')].map((el) => el.dataset.composeRow)`))[5] === 'gallery-mosaic', '')

  // Remove
  await jsClick(cdp, '[data-compose-row="gallery-mosaic"] button[title="Remove"]')
  await cdp.wait(500)
  const removed = await cdp.evaluate(`({ items: [...document.querySelectorAll('.compose-stage [data-compose-item]')].map((el) => el.dataset.composeItem), rows: document.querySelectorAll('.compose-list__item').length, active: document.querySelector('.compose-list__item.is-active')?.dataset.composeRow })`)
  check('compose: removing a section drops it from rows and preview', !removed.items.includes('gallery-mosaic') && removed.items.length === 5 && removed.rows === 5 && Boolean(removed.active), JSON.stringify({ n: removed.items.length, active: removed.active }))

  // Save / load / delete named composition
  await fill(cdp, '#compose-name', 'QA Landing')
  await clickMatch(cdp, '.compose-builder__namerow button', 'Save', { exact: true })
  await cdp.wait(400)
  const savedState = await cdp.evaluate(`({ saved: JSON.parse(localStorage.getItem('mp.v2.compose.saved') || '{}'), options: [...document.querySelectorAll('#compose-load option')].map((o) => o.textContent.trim()), loadValue: document.querySelector('#compose-load')?.value, msg: document.querySelector('.compose-builder__savenav .sx-import__msg')?.textContent, meta: document.querySelector('.compose-head__meta')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
  check('compose: Save stores a named snapshot locally', Boolean(savedState.saved['QA Landing']) && savedState.saved['QA Landing'].items.length === 5 && savedState.options.includes('QA Landing (5 sections)') && savedState.loadValue === 'QA Landing' && savedState.msg === 'Saved "QA Landing" to this browser (5 sections).' && /1 saved locally/.test(savedState.meta), JSON.stringify({ msg: savedState.msg, options: savedState.options }))
  await fill(cdp, '#compose-name', 'Throwaway')
  await jsClick(cdp, '[data-compose-row="hero-aurora"] button[title="Remove"]')
  await cdp.wait(350)
  await fill(cdp, '#compose-load', 'QA Landing')
  await clickMatch(cdp, '.compose-builder__loadrow button', 'Load', { exact: true })
  await cdp.wait(1200)
  const loadedState = await cdp.evaluate(`({ name: document.querySelector('#compose-name')?.value, items: [...document.querySelectorAll('.compose-stage [data-compose-item]')].map((el) => el.dataset.composeItem), msg: document.querySelector('.compose-builder__savenav .sx-import__msg')?.textContent, loadValue: document.querySelector('#compose-load')?.value })`)
  check('compose: Load restores the saved name, items and reports it', loadedState.name === 'QA Landing' && JSON.stringify(loadedState.items) === JSON.stringify(COMPOSE_DEFAULTS) && loadedState.msg === 'Loaded "QA Landing" from local storage.' && loadedState.loadValue === 'QA Landing', JSON.stringify({ name: loadedState.name, n: loadedState.items.length, msg: loadedState.msg }))
  await jsClick(cdp, '.compose-builder__loadrow button[aria-label="Delete selected saved composition"]')
  await cdp.wait(400)
  const deletedState = await cdp.evaluate(`({ saved: JSON.parse(localStorage.getItem('mp.v2.compose.saved') || '{}'), options: [...document.querySelectorAll('#compose-load option')].map((o) => o.textContent.trim()), loadValue: document.querySelector('#compose-load')?.value, msg: document.querySelector('.compose-builder__savenav .sx-import__msg')?.textContent, loadDisabled: document.querySelector('.compose-builder__loadrow button')?.disabled })`)
  check('compose: deleting a saved snapshot clears it and resets the picker', Object.keys(deletedState.saved).length === 0 && deletedState.options[0] === 'No saved compositions yet' && deletedState.loadValue === '' && deletedState.msg === 'Deleted saved composition "QA Landing".' && deletedState.loadDisabled === true, JSON.stringify(deletedState))

  // Content tab + shared token override
  await clickMatch(cdp, '.compose-builder__tabs button', 'Content', { exact: false })
  await cdp.wait(400)
  const contentTab = await cdp.evaluate(`({ active: document.querySelector('.compose-active strong')?.textContent, fields: Boolean(document.querySelector('#compose-content-eyebrow')), note: document.querySelector('.compose-builder__panel .sx-note')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
  check('compose: Content tab edits the active section with the shared field controls', contentTab.active === 'Aurora Cinematic' && contentTab.fields && /inherits the composition's shared colours/.test(contentTab.note || ''), JSON.stringify(contentTab))
  await fill(cdp, '#compose-content-eyebrow', 'Compose QA eyebrow')
  await cdp.wait(700)
  const contentEdited = await cdp.evaluate(`({ previewHas: (document.querySelector('.compose-stage [data-compose-item="hero-aurora"] .sx')?.textContent || '').includes('Compose QA eyebrow'), stored: JSON.parse(localStorage.getItem('mp.v2.compose.current') || 'null')?.items?.[0]?.content?.eyebrow, secondHas: (document.querySelector('.compose-stage [data-compose-item="showcase-spotlight"]')?.textContent || '').includes('Compose QA eyebrow') })`)
  check('compose: content edits update only the active section preview and auto-save the draft', contentEdited.previewHas && contentEdited.stored === 'Compose QA eyebrow' && !contentEdited.secondHas, JSON.stringify(contentEdited))

  await cdp.evaluate(`document.querySelector('.compose-active .sx-check input').click()`)
  await cdp.wait(500)
  const override = await cdp.evaluate(`({ overrides: Boolean(document.querySelector('.compose-overrides')), accent: document.querySelector('.compose-stage [data-compose-item="hero-aurora"] .sx')?.style.getPropertyValue('--sx-accent').trim(), rowLabel: document.querySelector('[data-compose-row="hero-aurora"] .compose-list__main i')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
  check('compose: switching off shared tokens reveals per-section overrides', override.overrides && override.accent === '#d7ff5f', JSON.stringify(override))
  await cdp.evaluate(`(() => { const el = document.querySelector('#compose-item-design-accent'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '#8a78ff'); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })) })()`)
  await cdp.wait(500)
  const overrideAccent = await cdp.evaluate(`({ hero: document.querySelector('.compose-stage [data-compose-item="hero-aurora"] .sx')?.style.getPropertyValue('--sx-accent').trim(), other: document.querySelector('.compose-stage [data-compose-item="showcase-spotlight"] .sx')?.style.getPropertyValue('--sx-accent').trim(), stored: JSON.parse(localStorage.getItem('mp.v2.compose.current') || 'null')?.items?.[0]?.design?.accent })`)
  check('compose: section override changes only that section', overrideAccent.hero === '#8a78ff' && overrideAccent.other === '#d7ff5f' && overrideAccent.stored === '#8a78ff', JSON.stringify(overrideAccent))
  await clickMatch(cdp, '.compose-builder__panel .sx-workbench__sectionhead button', 'Reset override', { exact: true })
  await cdp.wait(450)
  check('compose: Reset override restores the section defaults', (await cdp.evaluate(`document.querySelector('.compose-stage [data-compose-item="hero-aurora"] .sx')?.style.getPropertyValue('--sx-accent').trim()`)) === '#d7ff5f', '')

  await cdp.evaluate(`document.querySelector('.compose-active .sx-check input').click()`)
  await cdp.wait(450)

  // Shared tokens tab
  await clickMatch(cdp, '.compose-builder__tabs button', 'Shared tokens', { exact: false })
  await cdp.wait(400)
  const tokensPanel = await cdp.evaluate(`({ note: document.querySelector('.compose-builder__panel .sx-workbench__sectionhead p')?.textContent.replace(/\\\\s+/g, ' ').trim(), palette: document.querySelectorAll('.compose-builder__panel .sx-design__themebtns button').length, legend: document.querySelector('.compose-tokens__legend')?.textContent.replace(/\\\\s+/g, ' ').trim().length > 50 })`)
  check('compose: Shared tokens tab explains inheritance and shows palettes', /5 of 5/.test(tokensPanel.note || '') && tokensPanel.palette === 4 && tokensPanel.legend, JSON.stringify(tokensPanel))
  await clickMatch(cdp, '.compose-builder__panel .sx-design__themebtns .sx-pillbtn', 'Midnight + violet')
  await cdp.wait(700)
  const tokensApplied = await cdp.evaluate(`({ bg: document.querySelector('#compose-shared-bg')?.value, accent: document.querySelector('#compose-shared-accent')?.value, frameBg: document.querySelector('.compose-stage [data-compose-item="hero-aurora"] .sx')?.style.getPropertyValue('--sx-bg').trim(), frameAccent: document.querySelector('.compose-stage [data-compose-item="cta-newsletter"] .sx')?.style.getPropertyValue('--sx-accent').trim(), framesAll: [...document.querySelectorAll('.compose-stage [data-compose-item] .sx')].every((el) => el.style.getPropertyValue('--sx-bg').trim() === '#0b0a1c'), caption: document.querySelector('.sx-stage__caption')?.textContent.replace(/\\\\s+/g, ' ').trim(), stored: JSON.parse(localStorage.getItem('mp.v2.compose.current') || 'null')?.tokens })`)
  check('compose: shared palette updates tokens, every shared section and the caption', tokensApplied.bg === '#0b0a1c' && tokensApplied.accent === '#8a78ff' && tokensApplied.frameBg === '#0b0a1c' && tokensApplied.frameAccent === '#8a78ff' && tokensApplied.framesAll && /shared tokens #8a78ff on #0b0a1c/.test(tokensApplied.caption) && tokensApplied.stored?.bg === '#0b0a1c', JSON.stringify({ bg: tokensApplied.bg, frameBg: tokensApplied.frameBg, framesAll: tokensApplied.framesAll }))
  await setSelectValue('#compose-shared-font', 'mono')
  await cdp.wait(400)
  check('compose: shared font token switches display font on every frame', await cdp.evaluate(`[...document.querySelectorAll('.compose-stage [data-compose-item] .sx')].every((el) => el.dataset.display === 'mono')`), await cdp.evaluate(`document.querySelector('.compose-stage [data-compose-item="hero-aurora"] .sx')?.dataset.display`))
  await clickMatch(cdp, '.compose-builder__panel .sx-workbench__sectionhead button', 'Reset', { exact: true })
  await cdp.wait(600)
  const tokensReset = await cdp.evaluate(`({ bg: document.querySelector('#compose-shared-bg')?.value, accent: document.querySelector('#compose-shared-accent')?.value, font: document.querySelector('#compose-shared-font')?.value, msg: document.querySelector('.compose-builder__savenav .sx-import__msg')?.textContent, frameBg: document.querySelector('.compose-stage [data-compose-item="hero-aurora"] .sx')?.style.getPropertyValue('--sx-bg').trim() })`)
  check('compose: Reset restores Motion Playground token defaults', tokensReset.bg === '#07080a' && tokensReset.accent === '#d7ff5f' && tokensReset.font === 'sans' && tokensReset.frameBg === '#07080a' && /Restored the shared design tokens/.test(tokensReset.msg || ''), JSON.stringify(tokensReset))

  // Preview viewports, pause, reduced motion, replay, fullscreen
  await clickMatch(cdp, '.compose-preview .sx-viewports button', 'Tablet', { exact: false })
  const vpTablet = await cdp.evaluate(`({ vp: document.querySelector('.compose-stage')?.dataset.viewport, width: document.querySelector('.sx-compose__page')?.style.width, caption: document.querySelector('.sx-stage__caption')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
  check('compose: Tablet preview constrains the composed page to 768px', vpTablet.vp === 'tablet' && vpTablet.width === '768px' && /tablet preview/.test(vpTablet.caption), JSON.stringify(vpTablet))
  await clickMatch(cdp, '.compose-preview .sx-viewports button', 'Mobile', { exact: false })
  check('compose: Mobile preview constrains the composed page to 390px', (await cdp.evaluate(`document.querySelector('.sx-compose__page')?.style.width`)) === '390px' && (await cdp.evaluate(`document.querySelector('.compose-stage')?.dataset.viewport`)) === 'mobile', '')
  await clickMatch(cdp, '.compose-preview .sx-viewports button', 'Desktop', { exact: false })
  check('compose: Desktop preview returns to fluid width', (await cdp.evaluate(`document.querySelector('.sx-compose__page')?.style.width`)) === '100%', '')

  await clickMatch(cdp, '.compose-preview .sx-stage__tools button', 'Pause', { exact: true })
  const composePaused = await cdp.evaluate(`({ stage: document.querySelector('.compose-stage')?.classList.contains('is-paused'), label: document.querySelector('.compose-preview .sx-stage__tools button')?.textContent.trim(), frames: document.querySelectorAll('.compose-stage .sx-frame.is-paused').length })`)
  check('compose: Pause halts every composed section and toggles to Resume', composePaused.stage && composePaused.label === 'Resume' && composePaused.frames === 5, JSON.stringify(composePaused))
  await clickMatch(cdp, '.compose-preview .sx-stage__tools button', 'Resume', { exact: true })
  check('compose: Resume restarts every composed section', !(await cdp.evaluate(`document.querySelector('.compose-stage')?.classList.contains('is-paused')`)) && (await cdp.evaluate(`document.querySelectorAll('.compose-stage .sx-frame.is-paused').length`)) === 0, '')

  await cdp.evaluate(`document.querySelector('.compose-preview .sx-stage__tools .sx-check input').click()`)
  await cdp.wait(650)
  const composeReduced = await cdp.evaluate(`({ checked: document.querySelector('.compose-preview .sx-stage__tools .sx-check input')?.checked, reduced: document.querySelectorAll('.compose-stage [data-compose-item] .sx[data-reduced="true"]').length, total: document.querySelectorAll('.compose-stage [data-compose-item] .sx').length, caption: document.querySelector('.sx-stage__caption')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
  check('compose: Reduced motion reaches all composed sections', composeReduced.checked && composeReduced.total === 5 && composeReduced.reduced === 5 && /reduced motion/.test(composeReduced.caption), JSON.stringify(composeReduced))
  await cdp.evaluate(`document.querySelector('.compose-preview .sx-stage__tools .sx-check input').click()`)
  await cdp.wait(450)

  await clickMatch(cdp, '.compose-preview .sx-stage__tools button', 'Replay', { exact: false })
  await cdp.wait(900)
  check('compose: Replay remounts all composed previews cleanly', (await cdp.evaluate(`document.querySelectorAll('.compose-stage [data-compose-item] .sx').length`)) === 5 && (await cdp.evaluate(`document.querySelectorAll('.sx-canvas-error').length`)) === 0, '')

  await clickMatch(cdp, '.compose-preview .sx-stage__tools button', 'Fullscreen', { exact: false })
  await cdp.wait(500)
  const fsState = await cdp.evaluate(`({ active: Boolean(document.fullscreenElement), pressed: document.querySelector('.compose-preview .sx-stage__tools button[aria-pressed]')?.getAttribute('aria-pressed'), msg: document.querySelector('.compose-builder__savenav .sx-import__msg')?.textContent })`)
  if (fsState.active) {
    check('compose: Fullscreen requests fullscreen on the composed preview', fsState.active, JSON.stringify(fsState))
    await cdp.evaluate(`document.exitFullscreen()`)
    await cdp.wait(400)
  } else {
    check('compose: headless-blocked Fullscreen reports gracefully', fsState.msg === 'Fullscreen is not available in this browser context.' && fsState.pressed === 'false', JSON.stringify(fsState))
  }

  // Export tab
  await clickMatch(cdp, '.compose-builder__tabs button', 'Export', { exact: false })
  await cdp.wait(500)
  const exportTabs = [
    { label: 'Composition JSX', id: 'jsx', ext: 'jsx' },
    { label: 'Config JSON', id: 'config', ext: 'json' },
    { label: 'Install commands', id: 'install', ext: 'txt' },
    { label: 'Licence notices', id: 'notice', ext: 'txt' }
  ]
  const exportTexts = {}
  for (const tab of exportTabs) {
    await clickMatch(cdp, '.compose-builder__panel .sx-code__tabs button', tab.label)
    const data = await cdp.evaluate(`({ id: document.querySelector('[data-compose-code]')?.dataset.composeCode, text: document.querySelector('[data-compose-code] code')?.textContent || '', download: document.querySelector('.compose-builder__exportactions button.btn--accent')?.textContent.replace(/\\\\s+/g, ' ').trim() })`)
    exportTexts[tab.id] = data.text
    let ok = data.id === tab.id && data.text.length > 40 && data.download === `Download .${tab.ext}`
    if (tab.id === 'jsx') ok = ok && /import SectionRenderer from '\\.\\/sections\\/SectionRenderer\\.jsx'/.test(data.text) && /import '\\.\\/sections\\.css'/.test(data.text) && /export default function QALanding\\(\\)/.test(data.text) && /const sections = \\[/.test(data.text) && data.text.includes('\"id\": \"hero-aurora\"') && data.text.includes('\"id\": \"cta-newsletter\"') && data.text.includes('Compose QA eyebrow') && /MIT \\+ Commons Clause/.test(data.text) && /David Haz/.test(data.text) && /React Bits used in this composition/.test(data.text)
    if (tab.id === 'config') {
      let parsed = null
      try { parsed = JSON.parse(data.text) } catch { parsed = null }
      ok = ok && parsed?.kind === 'motion-playground-composition' && parsed?.name === 'QA Landing' && parsed?.sharedTokens?.bg === '#07080a' && parsed?.sharedTokens?.accent === '#d7ff5f' && parsed?.sections?.length === 5 && parsed?.sections?.[0]?.id === 'hero-aurora' && parsed?.sections?.[0]?.content?.eyebrow === 'Compose QA eyebrow' && parsed?.sections?.[0]?.useSharedTokens === true && parsed?.reactBits?.length === expectedBits && parsed?.reactBits?.every((bit) => bit.name && /^npx shadcn@latest add @react-bits\\//.test(bit.install))
    }
    if (tab.id === 'install') ok = ok && /# Install React Bits for this composition/.test(data.text) && /npm install gsap @gsap\\/react motion/.test(data.text) && [...new Set(COMPOSE_DEFAULTS.flatMap((id) => SECTION_BY_ID[id].reactBits.map((bit) => bit.install)))].every((cmd) => data.text.includes(cmd)) && /# 3\\. Copy our glue code/.test(data.text)
    if (tab.id === 'notice') ok = ok && /COMPOSITION LICENCE NOTICE — QA Landing/.test(data.text) && /MIT \\+ Commons Clause/.test(data.text) && /David Haz/.test(data.text) && data.text.includes('Aurora Cinematic') && data.text.includes('Newsletter Band')
    check(`compose: ${tab.label} export is complete and reflects the composition`, ok, data.text.slice(0, 100).replace(/\\\\n/g, ' '))
  }
  const composeGlue = readFileSync(new URL('../src/components/sections/SectionRenderer.jsx', import.meta.url), 'utf8')
  check('compose: JSX export contains glue references but no upstream component source', !exportTexts.jsx.includes(composeGlue.slice(0, 300)) && exportTexts.jsx.length < 12000 && !exportTexts.jsx.includes('gl_FragColor'), `${exportTexts.jsx.length} chars`)

  await clickMatch(cdp, '.compose-builder__panel .sx-code__tabs button', 'Config JSON')
  const composeCopy = await copyViaClick('.compose-builder__exportactions [data-copy-state]')
  check('compose: copy writes the exact active export', composeCopy.replace(/\\r\\n/g, '\\n') === exportTexts.config, `${composeCopy.length} vs ${exportTexts.config.length}`)
  const composeDownload = await captureDownloads(`document.querySelector('.compose-builder__exportactions button.btn--accent').click()`)
  check('compose: download writes the active export file', composeDownload.names[0] === 'composition-qa-landing.json' && composeDownload.texts[0] === exportTexts.config, JSON.stringify(composeDownload.names))
  const glueFiles = await captureDownloads(`document.querySelectorAll('.compose-builder__files button').forEach((button) => button.click())`)
  check('compose: SectionRenderer.jsx and sections.css glue downloads are real files', JSON.stringify(glueFiles.names) === JSON.stringify(['sections/SectionRenderer.jsx', 'sections/sections.css']) && /export default function SectionRenderer/.test(glueFiles.texts[0]) && glueFiles.texts[1].includes('.sx-frame') && glueFiles.texts[1].includes('@container sx'), JSON.stringify(glueFiles.names))
  const glueCopy = await copyViaClick('.compose-import .sx-import__actions [data-copy-state]')
  check('compose: Copy current config copies the config JSON', glueCopy.replace(/\\r\\n/g, '\\n') === exportTexts.config, `${glueCopy.length} vs ${exportTexts.config.length}`)

  // Import composition config
  await fill(cdp, '#compose-import-text', '{\"kind\":')
  await clickMatch(cdp, '.compose-import .sx-import__actions button', 'Apply config', { exact: true })
  const importErrors = {}
  importErrors.badJson = await cdp.evaluate(`({ text: document.querySelector('.compose-import .sx-import__msg--error')?.textContent, role: document.querySelector('.compose-import .sx-import__msg--error')?.getAttribute('role'), items: document.querySelectorAll('.compose-stage [data-compose-item]').length })`)
  await fill(cdp, '#compose-import-text', '{\"kind\":\"website-section\",\"sections\":[]}')
  await clickMatch(cdp, '.compose-import .sx-import__actions button', 'Apply config', { exact: true })
  importErrors.kind = await cdp.evaluate(`document.querySelector('.compose-import .sx-import__msg--error')?.textContent`)
  await fill(cdp, '#compose-import-text', '{\"kind\":\"motion-playground-composition\",\"name\":\"x\"}')
  await clickMatch(cdp, '.compose-import .sx-import__actions button', 'Apply config', { exact: true })
  importErrors.noSections = await cdp.evaluate(`document.querySelector('.compose-import .sx-import__msg--error')?.textContent`)
  await fill(cdp, '#compose-import-text', '{\"kind\":\"motion-playground-composition\",\"sections\":[{\"id\":\"nope\"}]}')
  await clickMatch(cdp, '.compose-import .sx-import__actions button', 'Apply config', { exact: true })
  importErrors.unknown = await cdp.evaluate(`document.querySelector('.compose-import .sx-import__msg--error')?.textContent`)
  check('compose: invalid import JSON shows an alert and changes nothing', importErrors.badJson.text === 'That file is not valid JSON.' && importErrors.badJson.role === 'alert' && importErrors.badJson.items === 5, JSON.stringify(importErrors.badJson))
  check('compose: non-composition JSON is rejected', importErrors.kind === 'That JSON is not a Motion Playground composition config.', importErrors.kind)
  check('compose: composition without sections is rejected', importErrors.noSections === 'No "sections" list was found in that composition config.', importErrors.noSections)
  check('compose: composition with only unknown sections is rejected', importErrors.unknown === 'No recognised sections were found in that composition config.', importErrors.unknown)
  check('compose: rejected imports leave the existing composition untouched', (await cdp.evaluate(`document.querySelectorAll('.compose-stage [data-compose-item]').length`)) === 5 && (await cdp.evaluate(`document.querySelector('#compose-name')?.value`)) === 'QA Landing', '')

  const validImport = {
    kind: 'motion-playground-composition',
    name: 'Imported QA',
    sharedTokens: { bg: '#f2ede2', ink: '#16130f', accent: '#ff6b4a', font: 'serif', radius: 10 },
    sections: [
      { id: 'cta-newsletter', useSharedTokens: true, content: { eyebrow: 'Imported eyebrow' }, design: { bg: '#07080a', accent: '#d7ff5f' } },
      { id: 'does-not-exist', useSharedTokens: true, content: {} },
      { id: 'footer-orbit', useSharedTokens: false, content: { brand: 'QA Brand' }, design: { accent: '#8a78ff' } }
    ]
  }
  await fill(cdp, '#compose-import-text', JSON.stringify(validImport))
  await clickMatch(cdp, '.compose-import .sx-import__actions button', 'Apply config', { exact: true })
  await cdp.wait(1600)
  const importedCompose = await cdp.evaluate(`({\n    msg: document.querySelector('.compose-import .sx-import__msg--ok')?.textContent,\n    name: document.querySelector('#compose-name')?.value,\n    items: [...document.querySelectorAll('.compose-stage [data-compose-item]')].map((el) => el.dataset.composeItem),\n    rows: [...document.querySelectorAll('.compose-list__item')].map((el) => el.dataset.composeRow),\n    activeTab: document.querySelector('.compose-builder__tabs button[aria-selected=\"true\"]')?.textContent.replace(/\\\\s+/g, ' ').trim(),\n    textarea: document.querySelector('#compose-import-text')?.value,\n    sharedBg: document.querySelector('.compose-stage [data-compose-item="cta-newsletter"] .sx')?.style.getPropertyValue('--sx-bg').trim(),\n    sharedAccent: document.querySelector('.compose-stage [data-compose-item="cta-newsletter"] .sx')?.style.getPropertyValue('--sx-accent').trim(),\n    sharedText: (document.querySelector('.compose-stage [data-compose-item="cta-newsletter"] .sx')?.textContent || '').includes('Imported eyebrow'),\n    customAccent: document.querySelector('.compose-stage [data-compose-item="footer-orbit"] .sx')?.style.getPropertyValue('--sx-accent').trim(),\n    customBg: document.querySelector('.compose-stage [data-compose-item="footer-orbit"] .sx')?.style.getPropertyValue('--sx-bg').trim(),\n    customText: (document.querySelector('.compose-stage [data-compose-item="footer-orbit"] .sx')?.textContent || '').includes('QA Brand'),\n    stored: JSON.parse(localStorage.getItem('mp.v2.compose.current') || 'null'),\n    meta: document.querySelector('.compose-head__meta')?.textContent.replace(/\\\\s+/g, ' ').trim(),\n  })`)
  check('compose: valid import replaces the composition, reports skipped sections and selects Arrange', importedCompose.msg === 'Imported composition "Imported QA" with 2 sections · 1 skipped.' && importedCompose.name === 'Imported QA' && JSON.stringify(importedCompose.items) === JSON.stringify(['cta-newsletter', 'footer-orbit']) && JSON.stringify(importedCompose.rows) === JSON.stringify(['cta-newsletter', 'footer-orbit']) && /Arrange$/.test(importedCompose.activeTab || '') && importedCompose.textarea === '', JSON.stringify({ msg: importedCompose.msg, name: importedCompose.name, items: importedCompose.items, tab: importedCompose.activeTab }))
  check('compose: imported shared tokens and per-section overrides render in the preview', importedCompose.sharedBg === '#f2ede2' && importedCompose.sharedAccent === '#ff6b4a' && importedCompose.sharedText && importedCompose.customAccent === '#8a78ff' && importedCompose.customBg !== '#f2ede2' && importedCompose.customText && importedCompose.stored?.name === 'Imported QA' && importedCompose.stored?.tokens?.accent === '#ff6b4a' && /^2 sections/.test(importedCompose.meta || ''), JSON.stringify({ sharedBg: importedCompose.sharedBg, sharedAccent: importedCompose.sharedAccent, customAccent: importedCompose.customAccent, customBg: importedCompose.customBg, text: importedCompose.sharedText }))
  check('compose: imported sections carry validated content and design', await cdp.evaluate(`(() => { const stored = JSON.parse(localStorage.getItem('mp.v2.compose.current') || 'null'); const first = stored?.items?.[0]; const second = stored?.items?.[1]; return first?.content?.eyebrow === 'Imported eyebrow' && first?.content?.buttonLabel === ${JSON.stringify(defaultContent(getSection('cta-newsletter')).buttonLabel)} && first?.useShared === true && second?.useShared === false && second?.design?.accent === '#8a78ff' && second?.content?.brand === 'QA Brand' })()`), '')

  // 14 section cap on import
  const sixteen = { kind: 'motion-playground-composition', name: 'Sixteen', sections: Array.from({ length: 16 }, (_, i) => ({ id: SECTIONS[i % SECTIONS.length].id, useSharedTokens: true, content: {}, design: {} })) }
  await clickMatch(cdp, '.compose-builder__tabs button', 'Export', { exact: false })
  await cdp.wait(350)
  await fill(cdp, '#compose-import-text', JSON.stringify(sixteen))
  await clickMatch(cdp, '.compose-import .sx-import__actions button', 'Apply config', { exact: true })
  await cdp.wait(1800)
  const capped = await cdp.evaluate(`({ msg: document.querySelector('.compose-import .sx-import__msg--ok')?.textContent, items: document.querySelectorAll('.compose-stage [data-compose-item]').length, rows: document.querySelectorAll('.compose-list__item').length, name: document.querySelector('#compose-name')?.value })`)
  check('compose: import caps compositions at 14 sections and reports the rest as skipped', /^Imported composition "Sixteen" with 14 sections · 2 skipped\.$/.test(capped.msg || '') && capped.items === 14 && capped.rows === 14 && capped.name === 'Sixteen', JSON.stringify({ msg: capped.msg, items: capped.items, rows: capped.rows }))
  check('compose: console clean', errorsSince(cdp).length === 0, JSON.stringify(errorsSince(cdp)))
} finally {
  const failed = summary()
  cdp.close()
  process.exit(failed ? 1 : 0)
}