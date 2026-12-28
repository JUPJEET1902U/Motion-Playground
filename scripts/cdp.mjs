/* Minimal Chrome DevTools Protocol driver (no dependencies, Node 22+ global WebSocket). */
import { writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'

const HOST = process.env.CDP_HOST ?? '127.0.0.1:9222'

export async function connect({ preferUrl = 'about:blank' } = {}) {
  const targets = await (await fetch(`http://${HOST}/json/list`)).json()
  const pages = targets.filter((target) => target.type === 'page')
  const target = pages.find((page) => page.url.includes(preferUrl)) ?? pages[0]
  if (!target) throw new Error('No page target found')

  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true })
    ws.addEventListener('error', reject, { once: true })
  })

  let seq = 0
  const pending = new Map()
  const listeners = new Map()
  const logs = []

  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    if (message.id) {
      const entry = pending.get(message.id)
      if (!entry) return
      if (message.error) entry.reject(new Error(`${entry.method}: ${message.error.message}`))
      else entry.resolve(message.result)
      return
    }
    const handlers = listeners.get(message.method) ?? []
    handlers.forEach((handler) => handler(message.params))
    if (message.method === 'Runtime.consoleAPICalled') {
      const { type, args = [] } = message.params
      logs.push({ type, text: args.map((arg) => arg.value ?? arg.description ?? '').join(' ') })
    } else if (message.method === 'Runtime.exceptionThrown') {
      const details = message.params.exceptionDetails
      logs.push({ type: 'exception', text: details.exception?.description ?? details.text })
    } else if (message.method === 'Log.entryAdded') {
      const entry = message.params.entry
      logs.push({ type: `log:${entry.level}`, text: `${entry.text}${entry.url ? ` (${entry.url})` : ''}` })
    }
  })

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq
      pending.set(id, { resolve, reject, method })
      ws.send(JSON.stringify({ id, method, params }))
    })

  const on = (method, handler) => {
    const handlers = listeners.get(method) ?? []
    handlers.push(handler)
    listeners.set(method, handlers)
    return () => listeners.set(method, handlers.filter((item) => item !== handler))
  }

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Log.enable')

  const evaluate = async (expression, options = {}) => {
    const result = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
      ...options,
    })
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text)
    }
    return result.result.value
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  const waitFor = async (expression, { timeout = 12000, interval = 100 } = {}) => {
    const start = Date.now()
    while (Date.now() - start < timeout) {
      try {
        const value = await evaluate(expression)
        if (value) return value
      } catch {
        /* page may be navigating */
      }
      await wait(interval)
    }
    throw new Error(`waitFor timed out: ${expression}`)
  }

  const navigate = async (url, { settle = 900, ready = true } = {}) => {
    await send('Page.navigate', { url })
    if (ready) {
      await waitFor('document.readyState === "complete"', { timeout: 20000 })
      await waitFor('Boolean(document.querySelector("#root")?.children.length)', { timeout: 20000 })
    }
    await wait(settle)
  }

  const screenshot = async (path, { fullPage = false, clip: fixedClip } = {}) => {
    let clip = fixedClip
    if (fullPage) {
      const metrics = await send('Page.getLayoutMetrics')
      const size = metrics.cssContentSize
      clip = { x: 0, y: 0, width: size.width, height: size.height, scale: 1 }
      if (clip.height > 7000) clip.height = 7000
    }
    if (clip) clip = { x: Math.round(clip.x), y: Math.round(clip.y), width: Math.round(clip.width), height: Math.round(clip.height), scale: 1 }
    const result = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: fullPage,
      ...(clip ? { clip } : {}),
    })
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, Buffer.from(result.data, 'base64'))
    return path
  }

  const setViewport = async (width, height, { mobile = false, deviceScaleFactor = 1 } = {}) => {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor,
      mobile,
      screenWidth: width,
      screenHeight: height,
    })
    await send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: mobile ? 5 : 1 })
    await wait(250)
  }

  const mouse = async (type, x, y, { button = 'left', buttons = 0, clickCount = 1 } = {}) => {
    await send('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount })
  }

  const click = async (x, y) => {
    await mouse('mouseMoved', x, y)
    await mouse('mousePressed', x, y, { buttons: 1, clickCount: 1 })
    await mouse('mouseReleased', x, y, { clickCount: 1 })
  }

  const clickSelector = async (selector) => {
    const rect = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; el.scrollIntoView({ block: 'center', inline: 'center' }); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`)
    if (!rect) throw new Error(`clickSelector: not found: ${selector}`)
    await wait(350)
    let fresh = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`)
    // Elements inside tall sticky columns can stay outside the viewport after a single
    // scrollIntoView because the sticky box pins to its top edge. Nudge the window until
    // the target's centre is actually on screen before dispatching pointer events.
    const vp = await evaluate('({ w: innerWidth, h: innerHeight })')
    if (fresh.y < 8 || fresh.y > vp.h - 8 || fresh.x < 4 || fresh.x > vp.w - 4) {
      await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return; const r = el.getBoundingClientRect(); window.scrollBy(0, r.top + r.height / 2 - innerHeight / 2); })()`)
      await wait(450)
      fresh = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`)
    }
    await click(fresh.x, fresh.y)
    await wait(120)
    return fresh
  }

  const wheel = async (x, y, deltaY, { deltaX = 0 } = {}) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX, deltaY })
  }

  const drag = async (x1, y1, x2, y2, { steps = 12, hold = 16 } = {}) => {
    await mouse('mouseMoved', x1, y1)
    await mouse('mousePressed', x1, y1, { buttons: 1, clickCount: 1 })
    for (let i = 1; i <= steps; i += 1) {
      await mouse('mouseMoved', x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, { buttons: 1 })
      await wait(hold)
    }
    await mouse('mouseReleased', x2, y2, { clickCount: 1 })
  }

  const key = async (keyName, { code = keyName, keyCode = 0 } = {}) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code, windowsVirtualKeyCode: keyCode })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code, windowsVirtualKeyCode: keyCode })
    await wait(120)
  }

  const clearLogs = () => {
    logs.length = 0
  }

  const close = () => ws.close()

  return { send, on, evaluate, wait, waitFor, navigate, screenshot, setViewport, mouse, click, clickSelector, wheel, drag, key, logs, clearLogs, close }
}

export const fixtureDir = new URL('../.test-artifacts/', import.meta.url)
