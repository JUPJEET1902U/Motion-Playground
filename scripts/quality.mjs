/* Adaptive graphics quality: detection, live downgrade, particle draw range, heuristics. */
import { connect } from './cdp.mjs'
import { BASE, check, cleanLogs, stageIntoView, summary } from './lib.mjs'

const cdp = await connect({ preferUrl: 'localhost:5173' })
// Emulate a HiDPI display so the DPR caps are observable.
await cdp.setViewport(1440, 900, { deviceScaleFactor: 2 })

const errors = () => cleanLogs(cdp).filter((l) => l.type === 'error' || l.type === 'exception')

const feed = (frameMs, calls) =>
  cdp.evaluate(`(() => {
    const q = window.__mpQuality
    for (let i = 0; i < ${calls}; i += 1) q.reportFrameDuration(${frameMs})
    return q.getQualityTier()
  })()`)

async function checkRendererAndSetMedium() {
  const result = await cdp.evaluate(`({renderer:window.__mpQuality.getRendererName(),tier:window.__mpQuality.getQualityTier()})`)
  if (/swiftshader|llvmpipe|software/i.test(result.renderer)) {
    check('quality: software renderer starts low', result.tier === 'low', result.renderer)
  } else if (/intel.*uhd/i.test(result.renderer)) {
    check('quality: integrated UHD starts medium', result.tier === 'medium', result.renderer)
  }
  await cdp.evaluate("window.__mpQuality.setQualityTierForTesting('medium')")
  await cdp.wait(450)
}

await cdp.navigate(`${BASE}/?t=${Date.now()}#/lab/orbital-object`, { settle: 2200 })
await stageIntoView(cdp, 700)
await checkRendererAndSetMedium()
{
  const info = await cdp.evaluate(`(() => {
    const q = window.__mpQuality
    const c = document.querySelector('.exp-orbital canvas')
    return {
      tier: q.getQualityTier(),
      renderer: q.getRendererName(),
      hud: document.querySelector('.orbital__hud--tr').textContent.replace(/\\s+/g, ' ').trim(),
      ratio: Number((c.width / c.clientWidth).toFixed(3)),
      canvas: [c.width, c.height, c.clientWidth, c.clientHeight],
    }
  })()`)
  check('quality: medium test profile is active', info.tier === 'medium', `tier=${info.tier} renderer=${info.renderer}`)
  check('quality: orbital HUD announces the tier', /GL \/ MEDIUM/.test(info.hud), info.hud)
  check('quality: orbital DPR capped to the medium profile (1.25)', Math.abs(info.ratio - 1.25) < 0.02, `ratio=${info.ratio} canvas=${info.canvas}`)

  // Restart the monitor so the synthetic frame budget is deterministic.
  await cdp.evaluate(`window.__mpQuality.setQualityTierForTesting('medium')`)
  const warm = await feed(30, 41) // 1230ms of 30ms frames: still warming up
  check('quality: warm-up frames are ignored', warm === 'medium', warm)

  const oneWindow = await feed(30, 56) // 1680ms -> one slow window (~1680/1500)
  check('quality: one slow window does not downgrade yet', oneWindow === 'medium', oneWindow)

  const twoWindows = await feed(30, 110) // 3300ms -> next slow window closes
  check('quality: a second slow window steps medium down to low', twoWindows === 'low', twoWindows)
  await cdp.wait(900)
  const low = await cdp.evaluate(`(() => {
    const c = document.querySelector('.exp-orbital canvas')
    return {
      hud: document.querySelector('.orbital__hud--tr').textContent.replace(/\\s+/g, ' ').trim(),
      ratio: Number((c.width / c.clientWidth).toFixed(3)),
    }
  })()`)
  check('quality: orbital shrinks drawing buffer + HUD after downgrade', /GL \/ LOW/.test(low.hud) && Math.abs(low.ratio - 1) < 0.02, `${low.hud} ratio=${low.ratio}`)

  // Fast frames never promote quality back: downgrades are sticky for the session.
  const fast = await feed(12, 400) // 4800ms = 3 fast windows
  check('quality: fast frames do not re-promote a downgraded tier', fast === 'low', fast)
  check('quality: no console errors while downgrading', errors().length === 0, JSON.stringify(errors().slice(0, 2)))

  // Geometry swap still works after the tier changed (low-detail geometry path).
  await cdp.evaluate(`(() => { const btn = [...document.querySelectorAll('.controls .ctl--select button')].find((b) => b.textContent.trim() === 'Gem'); btn?.click(); return Boolean(btn) })()`)
  await cdp.wait(700)
  const gemHud = await cdp.evaluate(`document.querySelector('.orbital__hud--tl').textContent.replace(/\\s+/g, ' ').trim()`)
  check('quality: geometry swap works on the low tier', /GEM/.test(gemHud) && errors().length === 0, `${gemHud} errors=${errors().length}`)
}

// Particle field: count + DPR respond to the same shared tier.
await cdp.navigate(`${BASE}/?t=${Date.now()}#/lab/particle-field`, { settle: 2200 })
await stageIntoView(cdp, 700)
await checkRendererAndSetMedium()
{
  const info = await cdp.evaluate(`(() => {
    const c = document.querySelector('.exp-particles canvas')
    return {
      hud: document.querySelector('.particles__hud--left').textContent.replace(/\\s+/g, ' ').trim(),
      ratio: Number((c.width / c.clientWidth).toFixed(3)),
    }
  })()`)
  check('quality: particles render on medium (1,350 pts, DPR 1.15)', /FIELD \/ 1,350 PTS/.test(info.hud) && /MEDIUM QUALITY/.test(info.hud) && Math.abs(info.ratio - 1.15) < 0.02, `${info.hud} ratio=${info.ratio}`)
  await cdp.evaluate(`window.__mpQuality.setQualityTierForTesting('medium')`)
  await feed(30, 41)
  const after = await feed(30, 120)
  await cdp.wait(900)
  const low = await cdp.evaluate(`(() => {
    const c = document.querySelector('.exp-particles canvas')
    const exp = document.querySelector('.exp-particles')
    const gl = c.getContext('webgl2')
    return {
      hud: document.querySelector('.particles__hud--left').textContent.replace(/\\s+/g, ' ').trim(),
      ratio: Number((c.width / c.clientWidth).toFixed(3)),
      gl: Boolean(gl),
      cls: exp.className,
    }
  })()`)
  check('quality: particles downgrade to low (900 pts, DPR 1.0)', after === 'low' && /FIELD \/ 900 PTS/.test(low.hud) && /LOW QUALITY/.test(low.hud) && Math.abs(low.ratio - 1) < 0.02 && low.gl, `${after} | ${low.hud} ratio=${low.ratio}`)
  check('quality: no console errors on particle stage', errors().length === 0, JSON.stringify(errors().slice(0, 2)))
}

// Detection heuristics for synthetic device signals.
{
  const heuristics = await cdp.evaluate(`(() => {
    const q = window.__mpQuality
    return {
      intel: q.pickQualityTier({ renderer: 'angle (intel, intel(r) uhd graphics 630', cores: 6, memory: 8, dpr: 1 }),
      intelLowRam: q.pickQualityTier({ renderer: 'angle (intel, intel(r) uhd graphics 630', cores: 4, memory: 4, dpr: 1 }),
      swiftshader: q.pickQualityTier({ renderer: 'swiftshader', cores: 16, memory: 16, dpr: 1 }),
      rtx: q.pickQualityTier({ renderer: 'nvidia geforce rtx 4070', cores: 12, memory: 16, dpr: 1 }),
      apple: q.pickQualityTier({ renderer: 'apple m3 pro', cores: 12, memory: 16, dpr: 2 }),
      hiDprIntel: q.pickQualityTier({ renderer: 'intel iris xe', cores: 8, memory: 16, dpr: 3 }),
      tiers: Object.keys(q.QUALITY_PROFILES).map((k) => [k, q.QUALITY_PROFILES[k].particles, q.QUALITY_PROFILES[k].dpr.orbital, q.QUALITY_PROFILES[k].geometry]),
    }
  })()`)
  check('quality: heuristics handle integrated, software and discrete GPUs', heuristics.intel === 'medium' && heuristics.intelLowRam === 'low' && heuristics.swiftshader === 'low' && heuristics.rtx === 'high' && heuristics.apple === 'high' && heuristics.hiDprIntel === 'low', JSON.stringify(heuristics))
  check('quality: three tiers exposed with decreasing cost', heuristics.tiers.length === 3 && heuristics.tiers[0][1] < heuristics.tiers[1][1] && heuristics.tiers[1][1] < heuristics.tiers[2][1] && heuristics.tiers[0][3] < heuristics.tiers[1][3] && heuristics.tiers[1][3] < heuristics.tiers[2][3], JSON.stringify(heuristics.tiers))
}

process.exitCode = summary() ? 1 : 0
cdp.close()
