import { connect } from './cdp.mjs'
import { BASE, stageIntoView, shotStage } from './lib.mjs'

const ids = process.argv[2] ? process.argv[2].split(',') : []
const width = Number(process.argv[3] ?? 1440)
const height = Number(process.argv[4] ?? 900)
const tag = process.argv[5] ?? ''
const cdp = await connect({ preferUrl: 'localhost:5173' })
await cdp.setViewport(width, height, { mobile: width < 600 })
for (const id of ids) {
  cdp.clearLogs()
  await cdp.navigate(`${BASE}/?t=${Date.now()}#/lab/${id}`, { settle: 1700 })
  await stageIntoView(cdp, 700)
  const path = await shotStage(cdp, `stage-${id}${tag ? `-${tag}` : ''}`)
  const errors = cdp.logs.filter((entry) => entry.type === 'error' || entry.type === 'exception')
  console.log(id, path, errors.length ? JSON.stringify(errors) : '')
}
cdp.close()
