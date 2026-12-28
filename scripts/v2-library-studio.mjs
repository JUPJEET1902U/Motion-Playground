/* V2 library, component detail and Animation Studio browser suite. */
import { readFileSync } from 'node:fs'
import { REACT_BITS, getDefaults, getPresetValues } from '../src/reactbits/catalog.js'
import { BASE, check, clickMatch, errorsSince, fill, go, jsClick, key, open, summary } from './v2-lib.mjs'

const cdp = await open()
try {
  await cdp.send('Browser.grantPermissions', { origin: BASE, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => {})
  await go(cdp, '#/react-bits', 1200)
  await cdp.evaluate(`(() => { Object.keys(localStorage).filter((k) => k.startsWith('mp.v2.')).forEach((k) => localStorage.removeItem(k)) })()`)
  await go(cdp, '#/react-bits', 1400)

  const cards = () => cdp.evaluate(`document.querySelectorAll('[data-rb-card]').length`)
  const titles = () => cdp.evaluate(`[...document.querySelectorAll('.rb-card__title a')].map((a) => a.textContent.trim())`)
  const counts = () => cdp.evaluate(`document.querySelector('.lib-results__count')?.textContent.replace(/\\s+/g, ' ').trim()`)

  /* ---------------- Library ---------------- */
  console.log('--- Library')
  check('library: 33 genuine component cards', (await cards()) === 33 && REACT_BITS.length === 33, `${await cards()} cards`)
  check('library: heading and result count', /Genuine React Bits/.test(await cdp.evaluate(`document.querySelector('h1')?.textContent`)) && /Showing 33 of 33/.test(await counts()), await counts())
  await cdp.wait(900)
  const live = await cdp.evaluate(`({ live: document.querySelectorAll('.rb-card__live').length, placeholder: document.querySelectorAll('.rb-card__placeholder').length, firstHasContent: (document.querySelector('.rb-card__live')?.textContent || '').length > 0 || Boolean(document.querySelector('.rb-card__live canvas')) })`)
  check('library: visible cards mount real previews', live.live >= 2 && live.firstHasContent, JSON.stringify(live))

  // Search
  await fill(cdp, '.lib-search input', 'ClickSpark')
  await cdp.wait(350)
  const sparkTitles = await titles()
  check('library: search narrows to matching component', sparkTitles.length === 1 && sparkTitles[0] === 'ClickSpark', `${JSON.stringify(sparkTitles)} :: ${await counts()}`)
  check('library: search reports query in status line', /Showing 1 of 33/.test(await counts()) && /ClickSpark/.test(await counts()), await counts())

  await fill(cdp, '.lib-search input', 'blur')
  await cdp.wait(350)
  const blurTitles = await titles()
  check('library: keyword search matches names, tags and descriptions', blurTitles.length >= 2 && blurTitles.includes('BlurText') && blurTitles.length === (await cards()), `${blurTitles.length} matches :: ${JSON.stringify(blurTitles)}`)

  await fill(cdp, '.lib-search input', 'ClickSpark')
  await cdp.wait(300)
  await cdp.evaluate(`document.querySelector('.lib-search input').focus()`)
  await key(cdp, 'Escape', { code: 'Escape', keyCode: 27 })
  await cdp.wait(350)
  check('library: Escape clears search', (await cards()) === 33 && (await cdp.evaluate(`document.querySelector('.lib-search input').value`)) === '', `${await cards()} cards`)

  await key(cdp, '/', { code: 'Slash', keyCode: 191, text: '/' })
  check('library: "/" focuses the search field', await cdp.evaluate(`document.activeElement === document.querySelector('.lib-search input')`), await cdp.evaluate(`document.activeElement?.tagName`))

  await fill(cdp, '.lib-search input', 'zzzzzz')
  await cdp.wait(350)
  const empty = await cdp.evaluate(`({ shown: Boolean(document.querySelector('.lib-empty')), heading: document.querySelector('.lib-empty h2')?.textContent, cards: document.querySelectorAll('[data-rb-card]').length })`)
  check('library: empty state appears for no matches', empty.shown && empty.cards === 0 && /No components match/.test(empty.heading), JSON.stringify(empty))
  await clickMatch(cdp, '.lib-empty button', 'Clear all filters')
  await cdp.wait(400)
  check('library: empty-state button restores full catalogue', (await cards()) === 33 && (await cdp.evaluate(`document.querySelector('.lib-search input').value`)) === '', `${await cards()} cards`)

  // Category chips
  const textCount = REACT_BITS.filter((item) => item.category === 'text').length
  await clickMatch(cdp, '.lib-chip', 'Text', { exact: false })
  await cdp.wait(350)
  const textTitles = await titles()
  check('library: category chip filters catalogue', textTitles.length === textCount && /in Text/.test(await counts()), `${textTitles.length}/${textCount} :: ${await counts()}`)
  const chipState = await cdp.evaluate(`[...document.querySelectorAll('.lib-chip')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent.replace(/\\s+/g, ' ').trim())`)
  check('library: active category chip is pressed', chipState.length === 1 && /^Text/.test(chipState[0]), JSON.stringify(chipState))
  await clickMatch(cdp, '.lib-toggle--plain', 'Clear filters')
  await cdp.wait(350)
  check('library: clear filters resets category', (await cards()) === 33, `${await cards()} cards`)

  // Engine filter
  const gsapCount = REACT_BITS.filter((item) => item.engine === 'gsap').length
  const setSelect = async (index, value) => {
    const ok = await cdp.evaluate(`(() => {
      const el = document.querySelectorAll('.lib-selects select')[${index}]
      if (!el) return false
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, ${JSON.stringify(value)})
      el.dispatchEvent(new Event('change', { bubbles: true }))
      return true
    })()`)
    await cdp.wait(350)
    return ok
  }
  await go(cdp, '#/react-bits', 1100)
  await setSelect(0, 'gsap')
  check('library: engine filter narrows to GSAP', (await cards()) === gsapCount, `${await cards()}/${gsapCount}`)
  const engineMeta = await cdp.evaluate(`[...document.querySelectorAll('.rb-card__meta')].every((el) => /GSAP/.test(el.textContent))`)
  check('library: engine filter cards all show GSAP', engineMeta, '')
  await setSelect(0, 'all')

  // Tier filter + sort
  const heavyCount = REACT_BITS.filter((item) => item.tier === 'Heavy').length
  await setSelect(1, 'Heavy')
  const heavyTiers = await cdp.evaluate(`[...document.querySelectorAll('[data-rb-card]')].map((el) => el.dataset.tier)`)
  check('library: tier filter shows only Heavy components', heavyTiers.length === heavyCount && heavyTiers.every((tier) => tier === 'Heavy'), `${heavyTiers.length}/${heavyCount}`)
  await setSelect(1, 'all')

  await setSelect(2, 'az')
  const az = await titles()
  const expectedAz = REACT_BITS.map((item) => item.name).sort((a, b) => a.localeCompare(b))
  check('library: A→Z sort orders alphabetically', az.join('|') === expectedAz.join('|'), az.slice(0, 3).join(', '))
  await setSelect(2, 'light')
  const lightTiers = await cdp.evaluate(`[...document.querySelectorAll('[data-rb-card]')].map((el) => el.dataset.tier)`)
  check('library: lightest-first sort starts with Light tier', lightTiers[0] === 'Light' && lightTiers[lightTiers.length - 1] === 'Heavy', `${lightTiers[0]} → ${lightTiers[lightTiers.length - 1]}`)
  await clickMatch(cdp, '.lib-toggle--plain', 'Clear filters')
  await cdp.wait(300)

  // Favourites
  const targetFav = REACT_BITS[5]
  const favCardSel = `[data-rb-card="${targetFav.id}"] .rb-card__fav`
  await jsClick(cdp, favCardSel)
  const favAfter = await cdp.evaluate(`({ stored: JSON.parse(localStorage.getItem('mp.v2.favorites') || '[]'), pressed: document.querySelector(${JSON.stringify(favCardSel)})?.getAttribute('aria-pressed'), label: document.querySelector(${JSON.stringify(favCardSel)})?.getAttribute('aria-label') })`)
  check('library: favourite toggles and persists', favAfter.stored.includes(targetFav.id) && favAfter.pressed === 'true' && /Remove/.test(favAfter.label), JSON.stringify(favAfter))
  await jsClick(cdp, '.lib-toggle')
  await cdp.wait(300)
  check('library: favourites-only shows the favourited card', JSON.stringify(await titles()) === JSON.stringify([targetFav.name]), JSON.stringify(await titles()))
  await setSelect(2, 'favorites')
  check('library: favourites-first sort keeps the favourite first', (await titles())[0] === targetFav.name, (await titles())[0])
  await jsClick(cdp, '.lib-toggle--plain')
  await cdp.wait(300)
  check('library: clear filters restores the full grid after favourites', (await cards()) === 33 && (await cdp.evaluate(`document.querySelectorAll('.lib-results__count strong')[0]?.textContent`)) === '33' && JSON.parse(await cdp.evaluate(`localStorage.getItem('mp.v2.favorites')`)).includes(targetFav.id), `${await cards()} cards`)
  await jsClick(cdp, '.lib-toggle')
  await cdp.wait(300)
  await jsClick(cdp, `.rb-card[data-rb-card="${targetFav.id}"] .rb-card__fav`)
  await cdp.wait(350)
  const emptyFav = await cdp.evaluate(`({ empty: Boolean(document.querySelector('.lib-empty')), text: document.querySelector('.lib-empty p')?.textContent, cards: document.querySelectorAll('[data-rb-card]').length })`)
  check('library: favourites-only empty state explains how to add favourites', emptyFav.empty && emptyFav.cards === 0 && /not favourited any components/.test(emptyFav.text), JSON.stringify(emptyFav))
  await jsClick(cdp, '.lib-empty button')
  await cdp.wait(350)
  check('library: whole-catalogue reset after favourite experiments', (await cards()) === 33 && JSON.stringify(await cdp.evaluate(`JSON.parse(localStorage.getItem('mp.v2.favorites') || '[]')`)) === '[]', `${await cards()}`)

  // Keyboard grid navigation
  const nav = await cdp.evaluate(`(() => { const links = [...document.querySelectorAll('.rb-card__title a')]; links[0].focus(); return links.map((a) => a.textContent.trim()) })()`)
  await key(cdp, 'ArrowRight', { code: 'ArrowRight', keyCode: 39 })
  const afterRight = await cdp.evaluate(`document.activeElement?.textContent.trim()`)
  check('library: ArrowRight moves focus to next card link', afterRight === nav[1], `${nav[0]} → ${afterRight}`)
  await key(cdp, 'End', { code: 'End', keyCode: 35 })
  const afterEnd = await cdp.evaluate(`document.activeElement?.textContent.trim()`)
  check('library: End moves focus to last card link', afterEnd === nav[nav.length - 1], afterEnd)
  await key(cdp, 'Home', { code: 'Home', keyCode: 36 })
  const afterHome = await cdp.evaluate(`document.activeElement?.textContent.trim()`)
  check('library: Home moves focus to first card link', afterHome === nav[0], afterHome)
  await key(cdp, 'ArrowDown', { code: 'ArrowDown', keyCode: 40 })
  const afterDown = await cdp.evaluate(`document.activeElement?.textContent.trim()`)
  check('library: ArrowDown moves focus by one grid row (3 columns)', afterDown === nav[3], `${nav[0]} → ${afterDown}`)
  check('library: console clean', errorsSince(cdp).length === 0, JSON.stringify(errorsSince(cdp)))

  /* ---------------- Detail ---------------- */
  console.log('--- Detail')
  const detailItem = REACT_BITS.find((item) => item.id === 'split-text')
  await go(cdp, '#/react-bits/split-text', 1300)
  const detail = await cdp.evaluate(`(() => ({
    h1: document.querySelector('.detail-head__title')?.textContent,
    rows: document.querySelectorAll('.detail-table tbody tr').length,
    presets: document.querySelectorAll('.detail-preset').length,
    commands: [...document.querySelectorAll('.detail-command code')].map((c) => c.textContent),
    licence: document.querySelector('.detail-side__card--notice')?.textContent,
    commit: document.body.textContent.includes('b63089a93961c5466ed1a9eaa6518e51c7586dad'),
    related: document.querySelectorAll('.detail-related__card').length,
    live: Boolean(document.querySelector('.detail-preview__stage .rb-live, .detail-preview__stage > *')),
    stageText: (document.querySelector('.detail-preview__stage')?.textContent || '').trim().length,
  }))()`)
  check('detail: title and live preview render', detail.h1 === 'SplitText' && detail.live, `${detail.h1} live=${detail.live}`)
  check('detail: properties table lists every studio control', detail.rows === detailItem.controls.length, `${detail.rows}/${detailItem.controls.length}`)
  check('detail: built-in presets render', detail.presets === detailItem.presets.length, `${detail.presets}/${detailItem.presets.length}`)
  check('detail: official install commands shown', detail.commands.some((c) => c === 'npx shadcn@latest add @react-bits/SplitText-JS-CSS') && detail.commands.some((c) => c.includes('SplitText-TS-CSS')), JSON.stringify(detail.commands))
  check('detail: licence notice and upstream commit shown', /MIT \+ Commons Clause/.test(detail.licence) && /David Haz/.test(detail.licence) && /not included/.test(detail.licence) && detail.commit, detail.licence?.slice(0, 60))
  check('detail: related components listed', detail.related >= 1, `${detail.related} related`)

  // Detail pause / replay / favourite
  const playBtn = await cdp.evaluate(`document.querySelector('.detail-preview__controls button')?.textContent.trim()`)
  await jsClick(cdp, '.detail-preview__controls button')
  const pausedBtn = await cdp.evaluate(`({ label: document.querySelector('.detail-preview__controls button')?.textContent.trim(), pressed: document.querySelector('.detail-preview__controls button')?.getAttribute('aria-pressed'), stage: document.querySelector('.detail-preview__stage .rb-live')?.className, paused: document.querySelector('.detail-preview__stage .rb-live')?.getAttribute('data-paused') })`)
  check('detail: pause toggles playback state', playBtn === 'Pause' && pausedBtn.label === 'Play' && pausedBtn.pressed === 'true' && pausedBtn.paused === 'true', `${playBtn} → ${pausedBtn.label} [${pausedBtn.stage} paused=${pausedBtn.paused}]`)
  await jsClick(cdp, '.detail-preview__controls button')
  const replayBefore = await cdp.evaluate(`document.querySelector('.detail-preview__stage').innerHTML.length`)
  await jsClick(cdp, '.detail-preview__controls button', { index: 1 })
  await cdp.wait(250)
  const replayAfter = await cdp.evaluate(`({ label: document.querySelector('.detail-preview__controls button')?.textContent.trim(), replayVisible: Boolean(document.querySelector('.detail-preview__stage .rb-live')), html: document.querySelector('.detail-preview__stage').innerHTML.length })`)
  check('detail: replay restarts preview and keeps it playing', replayAfter.replayVisible && replayAfter.label === 'Pause', `${replayBefore} → ${replayAfter.html}`)

  const favText = await cdp.evaluate(`document.querySelector('.detail-head__actions button')?.textContent.trim()`)
  await jsClick(cdp, '.detail-head__actions button')
  const favDetail = await cdp.evaluate(`({ text: document.querySelector('.detail-head__actions button')?.textContent.trim(), pressed: document.querySelector('.detail-head__actions button')?.getAttribute('aria-pressed'), stored: JSON.parse(localStorage.getItem('mp.v2.favorites') || '[]') })`)
  check('detail: favourite button toggles and persists', /Favourite → Favourited/.test(`${favText} → ${favDetail.text}`) && favDetail.pressed === 'true' && favDetail.stored.includes('split-text'), JSON.stringify(favDetail))
  await jsClick(cdp, '.detail-head__actions button')
  check('detail: favourite button can be toggled back', (await cdp.evaluate(`document.querySelector('.detail-head__actions button')?.textContent.trim()`)) === 'Favourite', '')

  // Install copy button (real pointer click so the browser grants clipboard user activation)
  await cdp.clickSelector('.detail-command .detail-copy')
  await cdp.wait(350)
  const clip = await cdp.evaluate(`navigator.clipboard.readText().catch((e) => 'ERR:' + e.name)`)
  const copyLabel = await cdp.evaluate(`document.querySelector('.detail-command .detail-copy')?.getAttribute('aria-label')`)
  check('detail: copy button writes the install command', clip === 'npx shadcn@latest add @react-bits/SplitText-JS-CSS', `clip=${JSON.stringify(clip)} label=${copyLabel}`)

  // Open in studio
  await jsClick(cdp, '.detail-head__actions a.btn--lime')
  await cdp.wait(900)
  check('detail: "Open in Animation Studio" navigates to studio', (await cdp.evaluate(`location.hash`)) === '#/studio/split-text' && (await cdp.evaluate(`document.querySelector('.studio__title')?.textContent`)) === 'SplitText', await cdp.evaluate(`location.hash`))

  // Back to library -> recent chip
  await go(cdp, '#/react-bits', 1200)
  const recent = await cdp.evaluate(`({ shown: Boolean(document.querySelector('.lib-recent')), chips: [...document.querySelectorAll('.lib-recent__chip')].map((a) => a.textContent.trim()), stored: JSON.parse(localStorage.getItem('mp.v2.recent') || '[]') })`)
  check('library: recently viewed component appears after visiting detail', recent.shown && recent.chips[0] === 'SplitText' && recent.stored[0] === 'split-text', JSON.stringify(recent))
  check('library: recent chip is hidden while filters are active', await (async () => { await fill(cdp, '.lib-search input', 'split'); await cdp.wait(300); const hidden = !(await cdp.evaluate(`Boolean(document.querySelector('.lib-recent'))`)); await fill(cdp, '.lib-search input', ''); await cdp.wait(200); return hidden })())
  await go(cdp, '#/react-bits/nope', 1000)
  check('detail: unknown component shows helpful not-found state', /Component not found/.test(await cdp.evaluate(`document.querySelector('.lib-empty h2')?.textContent`)), await cdp.evaluate(`document.querySelector('.lib-empty h2')?.textContent`))
  check('detail: console clean', errorsSince(cdp).length === 0, JSON.stringify(errorsSince(cdp)))

  /* ---------------- Studio ---------------- */
  console.log('--- Studio')
  await go(cdp, '#/studio', 1100)
  const picker = await cdp.evaluate(`({ cards: document.querySelectorAll('.studio-picker__card').length, h1: document.querySelector('h1')?.textContent.replace(/\\s+/g, ' ').trim() })`)
  check('studio picker: lists all 33 components', picker.cards === 33 && /Tune every property/.test(picker.h1), JSON.stringify(picker))
  await fill(cdp, '.studio-picker input', 'aurora')
  await cdp.wait(300)
  check('studio picker: search filters cards', (await cdp.evaluate(`[...document.querySelectorAll('.studio-picker__card strong')].map((el) => el.textContent.trim()).join('|')`)) === 'Aurora', await cdp.evaluate(`[...document.querySelectorAll('.studio-picker__card strong')].map((el) => el.textContent.trim()).join('|')`))
  await fill(cdp, '.studio-picker input', 'zzzz')
  await cdp.wait(300)
  check('studio picker: empty search message', /No component matches/.test(await cdp.evaluate(`document.querySelector('.studio-picker__empty')?.textContent || ''`)), await cdp.evaluate(`document.querySelector('.studio-picker__empty')?.textContent`))

  const studioItem = REACT_BITS.find((item) => item.id === 'split-text')
  await go(cdp, '#/studio/split-text', 1400)
  await cdp.waitFor(`Boolean(document.querySelector('.studio__stage .rb-live'))`, 8000).catch(() => {})
  const st = await cdp.evaluate(`(() => ({
    h1: document.querySelector('.studio__title')?.textContent,
    live: Boolean(document.querySelector('.studio__stage .rb-live')),
    liveText: (document.querySelector('.studio__stage .rb-live')?.textContent || '').trim().length,
    controls: document.querySelectorAll('.studio__controls [data-control]').length,
    pixels: (() => { const c = document.querySelector('.studio__stage canvas'); return c ? [c.width, c.height] : null })(),
    panelSub: document.querySelector('.studio__panel-sub')?.textContent.replace(/\\s+/g, ' ').trim(),
  }))()`)
  check('studio: opens component with live preview', st.h1 === 'SplitText' && st.live && st.liveText > 0, JSON.stringify(st))
  check('studio: renders one control per catalog control', st.controls === studioItem.controls.length && new RegExp(`${studioItem.controls.length} live controls`).test(st.panelSub), `${st.controls}/${studioItem.controls.length} :: ${st.panelSub}`)

  const setRangeControl = async (keyName, value) => {
    const ok = await cdp.evaluate(`(() => {
      const el = document.querySelector('.studio__controls [data-control="${keyName}"]')
      if (!el) return false
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${JSON.stringify(String(value))})
      el.dispatchEvent(new Event('input', { bubbles: true }))
      el.dispatchEvent(new Event('change', { bubbles: true }))
      return true
    })()`)
    await cdp.wait(300)
    return ok
  }
  await setRangeControl('duration', 2)
  const modified = await cdp.evaluate(`({ output: document.querySelector('.studio__controls [data-control="duration"]')?.closest('.ctl')?.querySelector('output')?.textContent, sub: document.querySelector('.studio__panel-sub')?.textContent.replace(/\\s+/g, ' ').trim(), resetDisabled: document.querySelector('[data-studio-action="reset"]')?.disabled, code: document.querySelector('#studio-code code')?.textContent })`)
  check('studio: range control updates output and dirty state', modified.output === '2s' && /modified/.test(modified.sub) && modified.resetDisabled === false, JSON.stringify({ output: modified.output, sub: modified.sub, resetDisabled: modified.resetDisabled }))
  check('studio: usage code reflects the changed value', /duration=\{2\}/.test(modified.code), modified.code.match(/duration=\{[^}]+\}/)?.[0])

  // Presets
  const preset = studioItem.presets[0]
  await clickMatch(cdp, '.studio__preset', preset.name)
  await cdp.wait(350)
  const afterPreset = await cdp.evaluate(`({ output: document.querySelector('.studio__controls [data-control="duration"]')?.closest('.ctl')?.querySelector('output')?.textContent, msg: document.querySelector('.studio__message')?.textContent })`)
  const expectedPreset = getPresetValues(studioItem, preset)
  check('studio: built-in preset applies values and flashes message', afterPreset.output === `${expectedPreset.duration}s` && afterPreset.msg === `Applied “${preset.name}”.`, JSON.stringify(afterPreset))

  await fill(cdp, '#studio-preset-name', 'My QA look')
  await jsClick(cdp, '[data-studio-action="save-preset"]')
  await cdp.wait(300)
  const savedPreset = await cdp.evaluate(`({ stored: JSON.parse(localStorage.getItem('mp.v2.studio.presets.split-text') || '[]').map((p) => p.name), listed: [...document.querySelectorAll('.studio__saved-load')].map((b) => b.textContent.trim()), msg: document.querySelector('.studio__message')?.textContent })`)
  check('studio: custom preset saves to this device', savedPreset.stored.includes('My QA look') && savedPreset.listed.includes('My QA look') && /Saved “My QA look”/.test(savedPreset.msg), JSON.stringify(savedPreset))
  await clickMatch(cdp, '.studio__preset', studioItem.presets[1].name)
  await cdp.wait(300)
  await clickMatch(cdp, '.studio__saved-load', 'My QA look')
  await cdp.wait(300)
  check('studio: saved preset re-applies its values', (await cdp.evaluate(`document.querySelector('.studio__controls [data-control="duration"]')?.closest('.ctl')?.querySelector('output')?.textContent`)) === `${expectedPreset.duration}s`, await cdp.evaluate(`document.querySelector('.studio__controls [data-control="duration"]')?.closest('.ctl')?.querySelector('output')?.textContent`))
  await jsClick(cdp, '.studio__saved-del')
  await cdp.wait(250)
  const deletedPreset = await cdp.evaluate(`({ stored: JSON.parse(localStorage.getItem('mp.v2.studio.presets.split-text') || '[]').length, listed: document.querySelectorAll('.studio__saved-load').length, msg: document.querySelector('.studio__message')?.textContent })`)
  check('studio: saved preset can be deleted', deletedPreset.stored === 0 && deletedPreset.listed === 0 && /Deleted “My QA look”/.test(deletedPreset.msg), JSON.stringify(deletedPreset))

  // Reset
  await jsClick(cdp, '[data-studio-action="reset"]')
  await cdp.wait(350)
  check('studio: reset restores defaults', (await cdp.evaluate(`document.querySelector('.studio__controls [data-control="duration"]')?.closest('.ctl')?.querySelector('output')?.textContent`)) === `${getDefaults(studioItem).duration}s` && /defaults/.test(await cdp.evaluate(`document.querySelector('.studio__panel-sub')?.textContent`)), '')

  // Export tabs + copy + download
  const tabs = ['jsx', 'tsx', 'config', 'install']
  for (const tab of tabs) {
    await jsClick(cdp, `#studio-tab-${tab}`)
    const data = await cdp.evaluate(`({ tab: document.querySelector('#studio-code')?.dataset.exportTab, text: document.querySelector('#studio-code code')?.textContent || '' })`)
    let ok = data.tab === tab && data.text.length > 20
    if (tab === 'jsx') ok = ok && /import SplitText from '\.\/reactbits\/SplitText'/.test(data.text) && !/SplitText\.css/.test(data.text) && /export default function SplitTextExample\(\)/.test(data.text) && /React Bits/.test(data.text)
    if (tab === 'tsx') ok = ok && /export default function SplitTextExample\(\): React\.ReactElement/.test(data.text) && /-TS-CSS/.test(data.text)
    if (tab === 'config') {
      let parsed = null
      try { parsed = JSON.parse(data.text) } catch { parsed = null }
      ok = ok && parsed?.id === 'split-text' && parsed?.component === 'SplitText' && parsed?.values?.duration === getDefaults(studioItem).duration && parsed?.upstreamCommit === 'b63089a93961c5466ed1a9eaa6518e51c7586dad'
    }
    if (tab === 'install') ok = ok && /npx shadcn@latest add @react-bits\/SplitText-JS-CSS/.test(data.text) && /npx shadcn@latest add @react-bits\/SplitText-TS-CSS/.test(data.text) && /npm install gsap@\^3\.13\.0 @gsap\/react@\^2\.1\.2/.test(data.text)
    check(`studio: ${tab} export tab shows real, complete output`, ok, data.text.slice(0, 90).replace(/\n/g, ' '))
  }
  // Copy active (install) tab with a real pointer click
  await cdp.clickSelector('.studio__actions [data-copy-state]')
  await cdp.wait(350)
  const copyStudio = await cdp.evaluate(`(async () => ({ state: document.querySelector('.studio__actions [data-copy-state]')?.dataset.copyState, clip: await navigator.clipboard.readText().catch((e) => 'ERR:' + e.name), code: document.querySelector('#studio-code code')?.textContent }))()`)
  check('studio: copy writes the exact active export', copyStudio.state === 'copied' && copyStudio.clip.replace(/\r\n/g, '\n') === copyStudio.code, `${copyStudio.state} clip=${copyStudio.clip.length} code=${copyStudio.code.length}`)

  // Download capture
  const downloads = await cdp.evaluate(`(async () => {
    const original = URL.createObjectURL
    const blobs = []
    const names = []
    const click = HTMLAnchorElement.prototype.click
    try {
      URL.createObjectURL = (blob) => { blobs.push(blob); return original.call(URL, blob) }
      HTMLAnchorElement.prototype.click = function () { names.push(this.download) }
      const codeBefore = document.querySelector('#studio-code code')?.textContent
      const buttons = [...document.querySelectorAll('.studio__actions button')]
      buttons.find((b) => /Download/.test(b.textContent)).click()
      buttons.find((b) => b.dataset.studioAction === 'export-config').click()
      const texts = await Promise.all(blobs.map((blob) => blob.text()))
      return { names, texts, codeBefore, msg: document.querySelector('.studio__message')?.textContent, tab: document.querySelector('#studio-code')?.dataset.exportTab }
    } finally { URL.createObjectURL = original; HTMLAnchorElement.prototype.click = click }
  })()`)
  check('studio: download writes the active export file', downloads.names[0] === 'split-text-install.txt' && downloads.texts[0] === downloads.codeBefore, JSON.stringify(downloads.names))
  check('studio: export-config downloads JSON and switches to config tab', downloads.names[1] === 'split-text.config.json' && JSON.parse(downloads.texts[1]).id === 'split-text' && downloads.tab === 'config', JSON.stringify(downloads.names))

  // Import config
  await jsClick(cdp, '[data-studio-action="toggle-import"]')
  await cdp.wait(250)
  const importOpen = await cdp.evaluate(`({ expanded: document.querySelector('[data-studio-action="toggle-import"]')?.getAttribute('aria-expanded'), textarea: Boolean(document.querySelector('#studio-import-text')) })`)
  check('studio: import panel opens with textarea', importOpen.expanded === 'true' && importOpen.textarea, JSON.stringify(importOpen))
  const validConfig = JSON.stringify({ id: 'split-text', values: { duration: 2.2, effect: 'fade', bogus: 1 } })
  await fill(cdp, '#studio-import-text', validConfig)
  await jsClick(cdp, '[data-studio-action="apply-import"]')
  await cdp.wait(400)
  const imported = await cdp.evaluate(`({ effect: document.querySelector('.studio__controls [data-control="effect"]')?.value, output: document.querySelector('.studio__controls [data-control="duration"]')?.closest('.ctl')?.querySelector('output')?.textContent, msg: document.querySelector('.studio__message')?.textContent, open: document.querySelector('[data-studio-action="toggle-import"]')?.getAttribute('aria-expanded') })`)
  check('studio: valid imported config applies known values and reports ignored keys', imported.effect === 'fade' && imported.output === '2.2s' && imported.msg === 'Imported 2 properties · 1 ignored.' && imported.open === 'false', JSON.stringify(imported))
  await jsClick(cdp, '[data-studio-action="toggle-import"]')
  await cdp.wait(200)
  await fill(cdp, '#studio-import-text', '{"id":"split-text","values":{"duration":')
  await jsClick(cdp, '[data-studio-action="apply-import"]')
  await cdp.wait(300)
  const badImport = await cdp.evaluate(`({ error: document.querySelector('.studio__import-error')?.textContent, role: document.querySelector('.studio__import-error')?.getAttribute('role'), open: Boolean(document.querySelector('#studio-import-text')) })`)
  check('studio: invalid JSON shows an inline alert and keeps the panel open', badImport.error === 'That file is not valid JSON.' && badImport.role === 'alert' && badImport.open, JSON.stringify(badImport))
  await fill(cdp, '#studio-import-text', '{"id":"blur-text","values":{"text":"x"}}')
  await jsClick(cdp, '[data-studio-action="apply-import"]')
  await cdp.wait(300)
  check('studio: config for another component is rejected', /belongs to "blur-text", not "split-text"/.test(await cdp.evaluate(`document.querySelector('.studio__import-error')?.textContent || ''`)), await cdp.evaluate(`document.querySelector('.studio__import-error')?.textContent`))
  await jsClick(cdp, '[data-studio-action="toggle-import"]')
  await cdp.wait(200)
  await jsClick(cdp, '[data-studio-action="reset"]')
  await cdp.wait(300)

  // Viewports, background, grid
  await clickMatch(cdp, '.studio__toolbar [data-viewport], .studio__group button', 'Tablet', { exact: false })
  await cdp.wait(300)
  const tablet = await cdp.evaluate(`({ vp: document.querySelector('.studio__viewport')?.dataset.viewport, w: Math.round(document.querySelector('.studio__viewport')?.getBoundingClientRect().width || 0), dims: document.querySelector('.studio__dims')?.textContent })`)
  check('studio: tablet viewport constrains preview to 768px', tablet.vp === 'tablet' && Math.abs(tablet.w - 768) <= 2 && /768 px/.test(tablet.dims), JSON.stringify(tablet))
  await clickMatch(cdp, '.studio__group button', 'Mobile', { exact: false })
  await cdp.wait(300)
  const mobile = await cdp.evaluate(`({ vp: document.querySelector('.studio__viewport')?.dataset.viewport, w: Math.round(document.querySelector('.studio__viewport')?.getBoundingClientRect().width || 0), stage: Math.round(document.querySelector('.studio__stage')?.getBoundingClientRect().width || 0) })`)
  check('studio: mobile viewport constrains preview and stage to 390px', mobile.vp === 'mobile' && mobile.w === 390 && mobile.stage <= 390, JSON.stringify(mobile))
  await clickMatch(cdp, '.studio__group button', 'Desktop', { exact: false })
  await cdp.wait(300)

  await jsClick(cdp, '.studio__swatch:nth-of-type(3)')
  await cdp.wait(250)
  const bg = await cdp.evaluate(`({ bg: document.querySelector('.studio__stage')?.dataset.bg, style: document.querySelector('.studio__stage')?.style.getPropertyValue('--stage-bg'), active: document.querySelectorAll('.studio__swatch.is-active').length })`)
  check('studio: stage background swatch updates the stage', bg.bg === '#f4f1ea' && bg.active === 1, JSON.stringify(bg))
  const gridBefore = await cdp.evaluate(`document.querySelector('.studio__stage')?.classList.contains('has-grid')`)
  await jsClick(cdp, '.studio__stagebar .lib-toggle')
  await cdp.wait(200)
  check('studio: grid toggle flips has-grid', gridBefore === true && (await cdp.evaluate(`document.querySelector('.studio__stage')?.classList.contains('has-grid')`)) === false, '')

  // Play/pause + replay
  const playState = await cdp.evaluate(`({ label: document.querySelector('[data-studio-action="toggle-play"]')?.textContent.trim(), pressed: document.querySelector('[data-studio-action="toggle-play"]')?.getAttribute('aria-pressed') })`)
  await jsClick(cdp, '[data-studio-action="toggle-play"]')
  await cdp.wait(300)
  const pausedState = await cdp.evaluate(`({ label: document.querySelector('[data-studio-action="toggle-play"]')?.textContent.trim(), pressed: document.querySelector('[data-studio-action="toggle-play"]')?.getAttribute('aria-pressed'), livePaused: /is-paused/.test(document.querySelector('.studio__stage .rb-live')?.className || '') || document.querySelector('.studio__stage .rb-live')?.getAttribute('data-paused') === 'true' })`)
  check('studio: pause toggles Play state and pauses the live stage', playState.label === 'Pause' && pausedState.label === 'Play' && pausedState.pressed === 'true' && pausedState.livePaused, JSON.stringify({ playState, pausedState }))
  await jsClick(cdp, '[data-studio-action="replay"]')
  await cdp.wait(400)
  check('studio: replay resumes and remounts the preview', (await cdp.evaluate(`document.querySelector('[data-studio-action="toggle-play"]')?.textContent.trim()`)) === 'Pause' && (await cdp.evaluate(`Boolean(document.querySelector('.studio__stage .rb-live'))`)), '')

  // Fullscreen (real pointer click). Headless Chrome rejects native requestFullscreen()
  // with "TypeError: not granted" even with user activation, so assert the graceful
  // fallback there and exercise the fullscreenchange wiring with a stubbed element.
  await cdp.clickSelector('[data-studio-action="fullscreen"]')
  await cdp.wait(600)
  const fs = await cdp.evaluate(`({ active: document.fullscreenElement === document.querySelector('.studio__preview'), cls: document.querySelector('.studio__canvas')?.className, pressed: document.querySelector('[data-studio-action="fullscreen"]')?.getAttribute('aria-pressed'), msg: document.querySelector('.studio__message')?.textContent })`)
  if (fs.active) {
    check('studio: fullscreen enters fullscreen on the preview', /is-fullscreen/.test(fs.cls) && fs.pressed === 'true', JSON.stringify(fs))
    await cdp.evaluate(`document.exitFullscreen()`)
  } else {
    check('studio: headless-blocked fullscreen fails gracefully with a message', fs.msg === 'Fullscreen was blocked by the browser.' && !/is-fullscreen/.test(fs.cls) && fs.pressed === 'false', JSON.stringify(fs))
    await cdp.evaluate(`(() => {
      const el = document.querySelector('.studio__preview')
      const original = { req: el.requestFullscreen, exit: document.exitFullscreen }
      let fsEl = null
      Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => fsEl })
      el.requestFullscreen = async () => { fsEl = el; document.dispatchEvent(new Event('fullscreenchange')) }
      document.exitFullscreen = async () => {
        fsEl = null
        document.dispatchEvent(new Event('fullscreenchange'))
        el.requestFullscreen = original.req
        document.exitFullscreen = original.exit
        delete document.fullscreenElement
      }
    })()`)
    await cdp.clickSelector('[data-studio-action="fullscreen"]')
    await cdp.wait(300)
    const fake = await cdp.evaluate(`({ cls: document.querySelector('.studio__canvas')?.className, pressed: document.querySelector('[data-studio-action="fullscreen"]')?.getAttribute('aria-pressed'), buttonActive: document.querySelector('[data-studio-action="fullscreen"]')?.classList.contains('is-active'), msg: document.querySelector('.studio__message')?.textContent })`)
    check('studio: fullscreenchange marks the preview fullscreen and updates the button', /is-fullscreen/.test(fake.cls) && fake.pressed === 'true' && fake.buttonActive, JSON.stringify(fake))
    await cdp.clickSelector('[data-studio-action="fullscreen"]')
    await cdp.wait(300)
  }
  await cdp.wait(300)
  check('studio: exiting fullscreen restores the page', (await cdp.evaluate(`!document.fullscreenElement && !/is-fullscreen/.test(document.querySelector('.studio__canvas')?.className) && document.querySelector('[data-studio-action="fullscreen"]')?.getAttribute('aria-pressed') === 'false'`)), '')
  check('studio: console clean', errorsSince(cdp).length === 0, JSON.stringify(errorsSince(cdp)))

  // Unknown id -> picker
  await go(cdp, '#/studio/nope', 900)
  check('studio: unknown id falls back to the studio picker', (await cdp.evaluate(`document.querySelectorAll('.studio-picker__card').length`)) === 33, '')

  // A second, non-CSS component to verify export CSS import rule and GL stage
  await go(cdp, '#/studio/aurora', 1500)
  await cdp.waitFor(`Boolean(document.querySelector('.studio__stage canvas'))`, 6000).catch(() => {})
  const aurora = await cdp.evaluate(`({ live: Boolean(document.querySelector('.studio__stage .rb-live')), canvas: (() => { const c = document.querySelector('.studio__stage canvas'); return c ? [c.width, c.height] : null })(), controls: document.querySelectorAll('.studio__controls [data-control]').length })`)
  await jsClick(cdp, '#studio-tab-jsx')
  const auroraCode = await cdp.evaluate(`document.querySelector('#studio-code code')?.textContent || ''`)
  check('studio: WebGL (Aurora) component renders a live canvas', aurora.live && aurora.canvas && aurora.canvas[0] > 100 && aurora.canvas[1] > 100, JSON.stringify(aurora))
  check('studio: component with a stylesheet imports its CSS in usage code', /import Aurora from '\.\/reactbits\/Aurora'\nimport '\.\/reactbits\/Aurora\.css'/.test(auroraCode), auroraCode.split('\n').filter((l) => l.startsWith('import')).join(' | '))
  const localAurora = readFileSync(new URL('../src/reactbits/Aurora.jsx', import.meta.url), 'utf8')
  check('studio: exported usage code is not upstream source', !auroraCode.includes(localAurora.slice(0, 240)) && auroraCode.length < localAurora.length && /Component source is not included|install it with the official/.test(auroraCode + ' '), `${auroraCode.length} vs ${localAurora.length} chars`)
} finally {
  const failed = summary()
  cdp.close()
  process.exit(failed ? 1 : 0)
}
