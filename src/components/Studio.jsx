import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './studio.css'

function save(file, data) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([data], {type:'text/plain;charset=utf-8'}))
  link.download = file
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}

export default function Studio({experiment, values, speed, playing, children}) {
  const [open, show] = useState(false)
  const dialog = useRef(null)
  const [width, resize] = useState(0)
  const [target, mount] = useState(null)
  const [status, report] = useState('')
  const json = JSON.stringify({version:1, experiment:experiment.id, values, speed, playing}, null, 2)
  async function copy() {
    try {
      await navigator.clipboard.writeText(json)
      report('Configuration copied')
    } catch {
      save(experiment.id+'.json', json)
      report('Clipboard unavailable. Saved JSON instead.')
    }
  }
  function prepare(event) {
    const doc = event.target.contentDocument
    document.querySelectorAll('style,link[rel=stylesheet]').forEach(node => doc.head.append(node.cloneNode(true)))
    doc.body.style.margin = '0'
    doc.addEventListener('keydown', event => {
      if (event.key === 'Escape') dialog.current?.close()
    })
    mount(doc.body)
  }
  return <>
    <div className="studio-tools">
      <button onClick={()=>{show(true);dialog.current.showModal()}}>⛶ Fullscreen</button>
      <button onClick={copy}>Copy settings</button>
      <button onClick={()=>save(experiment.id+'.json', json)}>Save JSON</button>
      <button onClick={()=>save(experiment.file, experiment.code)}>Download JSX</button>
      <small className="motion-notice">Reduced motion enabled</small>
      <small role="status">{status}</small>
    </div>
    {!target && children}
    <dialog className="studio-screen" ref={dialog} onClose={()=>{show(false);mount(null);resize(0)}}>
      <div className="studio-tools">
        {Object.entries({Fit:0,Phone:390,Tablet:820,Desktop:1280}).map(([name,w])=>
          <button key={name} aria-pressed={width===w} onClick={()=>resize(w)}>{name} {w||''}</button>)}
        <button onClick={()=>dialog.current.close()}>Close ×</button>
      </div>
      <div className="studio-scroll" data-lenis-prevent="">
        {open && <iframe title="Experiment preview" style={{width:width||'100%'}} onLoad={prepare} srcDoc="<!doctype html><body></body>" />}
      </div>
      {target && createPortal(children,target)}
    </dialog>
  </>
}
