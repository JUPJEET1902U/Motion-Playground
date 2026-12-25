/* Shared browser-test helpers built on the tiny CDP driver. */
import { join } from 'node:path'
import { tmpdir } from 'node:os'

export const SHOTS = join(tmpdir(), 'mp-shots')
export const BASE = 'http://localhost:5173'

export const results = []
export function check(name, ok, detail = '') {
  results.push({ name, ok: Boolean(ok), detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`)
}

export function summary() {
  const failed = results.filter((item) => !item.ok)
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
  if (failed.length) {
    console.log('FAILED:')
    failed.forEach((item) => console.log(` - ${item.name}${item.detail ? ` :: ${item.detail}` : ''}`))
  }
  return failed.length
}

export async function stageIntoView(cdp, wait = 500) {
  await cdp.evaluate(`(() => { const el = document.querySelector('.stage-wrap'); if (el) el.scrollIntoView({ block: 'center' }); })()`)
  await cdp.wait(wait)
}

export async function shotStage(cdp, name) {
  const clip = await cdp.evaluate(`(() => {
    const r = document.querySelector('.stage-wrap').getBoundingClientRect()
    const top = Math.max(0, r.y)
    const bottom = Math.min(innerHeight, r.bottom)
    return { x: r.x, y: scrollY + top, width: r.width, height: Math.max(10, bottom - top) }
  })()`)
  return cdp.screenshot(join(SHOTS, `${name}.png`), { clip })
}

export async function setRange(cdp, key, value) {
  const ok = await cdp.evaluate(`(() => {
    const wrap = [...document.querySelectorAll('.controls .ctl--range')].find((el) => el.querySelector('.ctl__label')?.textContent === ${JSON.stringify(key)})
    if (!wrap) return false
    const input = wrap.querySelector('input[type=range]')
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(input, ${JSON.stringify(String(value))})
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  })()`)
  await cdp.wait(220)
  return ok
}

export async function clickControlButton(cdp, key, optionText = null) {
  const tagged = await cdp.evaluate(`(() => {
    const wrap = [...document.querySelectorAll('.controls .ctl')].find((el) => el.querySelector('.ctl__label')?.textContent === ${JSON.stringify(key)})
    if (!wrap) return false
    const buttons = wrap.matches('button') ? [wrap] : [...wrap.querySelectorAll('button')]
    const btn = ${optionText === null ? 'buttons[0]' : `buttons.find((b) => b.textContent.trim() === ${JSON.stringify(optionText)})`}
    if (!btn) return false
    document.querySelectorAll('[data-cdp-target]').forEach((el) => el.removeAttribute('data-cdp-target'))
    btn.setAttribute('data-cdp-target', '1')
    return true
  })()`)
  if (!tagged) return false
  await cdp.clickSelector('[data-cdp-target="1"]')
  await cdp.wait(260)
  return true
}

export async function clickTagged(cdp, selector, { index = 0, wait = 200 } = {}) {
  const ok = await cdp.evaluate(`(() => {
    document.querySelectorAll('[data-cdp-target]').forEach((el) => el.removeAttribute('data-cdp-target'))
    const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}]
    if (!el) return false
    el.setAttribute('data-cdp-target', '1')
    return true
  })()`)
  if (!ok) return false
  await cdp.clickSelector('[data-cdp-target="1"]')
  await cdp.wait(wait)
  return true
}

export async function controlState(cdp) {
  return cdp.evaluate(`(() => ({
    values: [...document.querySelectorAll('.controls .ctl--range')].map((el) => ({
      key: el.querySelector('.ctl__label')?.textContent,
      value: el.querySelector('input[type=range]')?.value,
      output: el.querySelector('.ctl__value')?.textContent,
    })),
    selects: [...document.querySelectorAll('.controls .ctl--select')].map((el) => ({
      key: el.querySelector('.ctl__label')?.textContent,
      active: el.querySelector('button.is-on')?.textContent,
    })),
    toggles: [...document.querySelectorAll('.controls .ctl--toggle')].map((el) => ({
      key: el.querySelector('.ctl__label')?.textContent,
      checked: el.getAttribute('aria-checked'),
    })),
  }))()`)
}

export function cleanLogs(cdp) {
  return cdp.logs.filter((entry) => !/vite|React DevTools|Download the React/.test(entry.text))
}
