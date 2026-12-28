/* Helpers shared by the Motion Playground V2 browser suites. */
import { connect, fixtureDir } from './cdp.mjs'
import { BASE, check, cleanLogs, summary } from './lib.mjs'

export { BASE, check, cleanLogs, summary, fixtureDir }

export const STORAGE_PREFIX = 'mp.v2.'

/** Connect to the shared headless Chrome and start from a clean console. */
export async function open() {
  const cdp = await connect({ preferUrl: 'localhost:5173' })
  await cdp.setViewport(1440, 900)
  cdp.clearLogs()
  return cdp
}

export function errorsSince(cdp) {
  return cleanLogs(cdp).filter((entry) => entry.type === 'error' || entry.type === 'exception' || entry.type === 'log:error')
}

export async function go(cdp, hash, settle = 1100) {
  await cdp.navigate(`${BASE}/?t=${Date.now()}${hash}`, { settle })
}

/** Set a React-controlled input / textarea / select through the native setter. */
export async function fill(cdp, selector, value) {
  const ok = await cdp.evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)})
    if (!el) return false
    const proto = el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : el instanceof HTMLSelectElement
        ? HTMLSelectElement.prototype
        : HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(String(value))})
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  })()`)
  await cdp.wait(140)
  return ok
}

/** Tag the first element matching selector whose trimmed text matches, then real-click it. */
export async function clickMatch(cdp, selector, text, { exact = true, index = 0, wait = 260 } = {}) {
  const tagged = await cdp.evaluate(`(() => {
    document.querySelectorAll('[data-cdp-target]').forEach((el) => el.removeAttribute('data-cdp-target'))
    const wanted = ${JSON.stringify(text)}
    const candidates = [...document.querySelectorAll(${JSON.stringify(selector)})].filter((el) => {
      const value = (el.textContent || '').replace(/\\s+/g, ' ').trim()
      return ${exact ? 'value === wanted' : 'value.includes(wanted)'}
    })
    const el = candidates[${index}]
    if (!el) return false
    el.setAttribute('data-cdp-target', '1')
    return true
  })()`)
  if (!tagged) return false
  await cdp.clickSelector('[data-cdp-target="1"]')
  await cdp.wait(wait)
  return true
}

/** Run a click through the DOM (fine for React onClick handlers). */
export async function jsClick(cdp, selector, { index = 0, wait = 260 } = {}) {
  const ok = await cdp.evaluate(`(() => {
    const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}]
    if (!el) return false
    el.click()
    return true
  })()`)
  if (ok) await cdp.wait(wait)
  return ok
}

export async function key(cdp, keyName, { code = keyName, keyCode = 0, text = '' } = {}) {
  const params = { key: keyName, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode }
  await cdp.send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...params, ...(text ? { text } : {}) })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...params })
  await cdp.wait(120)
}

/** Clear the app's persisted (mp.v2.*) keys plus favourites/studio/compose state. */
export async function clearAppStorage(cdp) {
  await cdp.evaluate(`(() => { Object.keys(localStorage).filter((k) => k.startsWith('${STORAGE_PREFIX}')).forEach((k) => localStorage.removeItem(k)) })()`)
}

export async function text(cdp, selector) {
  return cdp.evaluate(`(document.querySelector(${JSON.stringify(selector)})?.textContent || '').replace(/\\s+/g, ' ').trim()`)
}

export async function count(cdp, selector) {
  return cdp.evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`)
}

export async function disabled(cdp, selector) {
  return cdp.evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)})?.disabled)`)
}

export function finish(cdp) {
  const failed = summary()
  cdp.close()
  process.exit(failed ? 1 : 0)
}
