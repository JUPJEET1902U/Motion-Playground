import { connect } from './cdp.mjs'
import { BASE, check, cleanLogs, clickControlButton, clickTagged, summary, controlState, setRange, stageIntoView } from './lib.mjs'

const ids = [
  'magnetic-buttons',
  'orbital-object',
  'cinematic-scroll',
  'cursor-field',
  'kinetic-type',
  'card-deck',
  'particle-field',
  'slow-scroll',
  'page-wipe',
  'page-turn',
  'timeline-console',
]

const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(1440, 900)
let first = true

for (const id of ids) {
  cdp.clearLogs()
  await cdp.navigate(`${BASE}/#/lab/${id}`, { settle: 1100 })
  await stageIntoView(cdp, 300)
  if (first) {
    // Clipboard permission for later copy checks.
    try {
      await cdp.send('Browser.grantPermissions', { origin: BASE, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] })
    } catch (error) {
      console.log('grantPermissions failed', error.message)
    }
    first = false
  }

  const info = await cdp.evaluate(`(() => {
    const wrap = document.querySelector('.stage-wrap')
    const exp = wrap?.firstElementChild
    return {
      title: document.querySelector('.preview-head__title')?.textContent,
      expClass: exp?.className,
      stageH: Math.round(wrap?.getBoundingClientRect().height ?? 0),
      codeName: document.querySelector('.code-panel__name')?.textContent,
      codeLines: document.querySelectorAll('.code-line').length,
      controlsCount: document.querySelectorAll('.controls .ctl').length,
      status: document.querySelector('.transport__status')?.textContent.replace(/\\s+/g, ' ').trim(),
      playLabel: document.querySelector('.transport__play')?.textContent.trim(),
    }
  })()`)
  check(`${id}: renders stage`, Boolean(info.expClass), `${info.title} ${info.expClass}`)
  check(`${id}: code panel populated`, info.codeLines > 20, `${info.codeName}, ${info.codeLines} lines`)

  // ---- Transport ----
  await clickTagged(cdp, '.transport__play', { wait: 250 })
  const paused = await cdp.evaluate(`(() => ({ label: document.querySelector('.transport__play')?.textContent.trim(), status: document.querySelector('.transport__status')?.textContent.replace(/\\s+/g, ' ').trim(), disabled: document.querySelector('.transport__play')?.disabled }))()`)
  await clickTagged(cdp, '.transport__speeds button', { index: 2, wait: 200 })
  const speedState = await cdp.evaluate(`(() => ({ status: document.querySelector('.transport__status')?.textContent.replace(/\\s+/g, ' ').trim(), on: document.querySelector('.transport__speeds button.is-on')?.textContent, disabled: document.querySelector('.transport__speeds button')?.disabled }))()`)
  console.log(`  transport ${id}: play-> ${JSON.stringify(paused)} | speed-> ${JSON.stringify(speedState)}`)

  // ---- Controls ----
  const initial = await controlState(cdp)
  // Ranges: drive to the opposite end of the range.
  const ranges = await cdp.evaluate(`([...document.querySelectorAll('.controls .ctl--range')].map((el) => { const i = el.querySelector('input'); return { key: el.querySelector('.ctl__label')?.textContent, value: i.value, min: i.min, max: i.max, step: i.step }; }))`)
  for (const range of ranges) {
    const target = Number(range.value) === Number(range.max) ? range.min : range.max
    const ok = await setRange(cdp, range.key, target)
    const now = (await controlState(cdp)).values.find((v) => v.key === range.key)
    check(`${id}: range "${range.key}" updates`, ok && now && Number(now.value) === Number(target) && now.output, `${range.value} -> ${now?.value} (${now?.output})`)
  }
  const selects = initial.selects
  for (const select of selects) {
    const options = await cdp.evaluate(`(() => { const wrap = [...document.querySelectorAll('.controls .ctl--select')].find((el) => el.querySelector('.ctl__label')?.textContent === ${JSON.stringify(select.key)}); return [...wrap.querySelectorAll('button')].map((b) => b.textContent.trim()); })()`)
    const targetOption = options.find((option) => option !== select.active) ?? options[0]
    const ok = await clickControlButton(cdp, select.key, targetOption)
    const now = (await controlState(cdp)).selects.find((s) => s.key === select.key)
    check(`${id}: select "${select.key}" updates`, ok && now?.active === targetOption, `${select.active} -> ${now?.active}`)
  }
  for (const toggle of initial.toggles) {
    const ok = await clickControlButton(cdp, toggle.key)
    const now = (await controlState(cdp)).toggles.find((t) => t.key === toggle.key)
    check(`${id}: toggle "${toggle.key}" updates`, ok && now?.checked !== toggle.checked, `${toggle.checked} -> ${now?.checked}`)
  }

  // ---- Copy ----
  await clickTagged(cdp, '.copy-btn', { wait: 350 })
  const copyState = await cdp.evaluate(`(async () => {
    const btn = document.querySelector('.copy-btn')
    let clip = ''
    try { clip = await navigator.clipboard.readText() } catch (error) { clip = 'ERR:' + error.name }
    const code = [...document.querySelectorAll('.code-line')].map((el) => el.textContent).join('')
    return { label: btn?.textContent.trim(), copiedClass: btn?.classList.contains('is-copied'), aria: btn?.getAttribute('aria-label'), clipLen: clip.length, codeLen: code.length, starts: clip.slice(0, 60), same: clip.replace(/\\r\\n/g, '\\n').trimEnd() === code.trimEnd() }
  })()`)
  check(`${id}: copy writes exact source`, copyState.copiedClass && copyState.label === 'Copied' && copyState.same, `${copyState.label}, clip ${copyState.clipLen} vs code ${copyState.codeLen}, same=${copyState.same}`)

  // ---- Reset ----
  await clickTagged(cdp, '.transport__reset', { wait: 500 })
  const afterReset = await controlState(cdp)
  const resetStatus = await cdp.evaluate(`document.querySelector('.transport__status')?.textContent.replace(/\\s+/g, ' ').trim()`)
  console.log(`  reset ${id}: ${JSON.stringify(afterReset)} | ${resetStatus}`)

  const logs = cleanLogs(cdp)
  check(`${id}: console clean`, logs.filter((entry) => entry.type === 'error' || entry.type === 'exception').length === 0, JSON.stringify(logs))
}

process.exitCode = summary() ? 1 : 0
cdp.close()
