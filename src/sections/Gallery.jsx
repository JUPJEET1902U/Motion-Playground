import { useState } from 'react'
import ShinyText from './ShinyText.jsx'
import './gallery.css'

const names = ['Hero','Portfolio','Testimonials','Call to action','Features','Pricing','FAQ','Process','Metrics','Navigation']
const work = ['Orbit','Pulse','Phase']
const steps = ['Choose a field','Tune the motion','Save the settings']
export default function Gallery({navigate}) {
  const [section, select] = useState(0)
  const [item, change] = useState(0)
  const [annual, bill] = useState(false)
  const next = () => change((item+1)%3)
  const open = () => navigate('/lab/orbital-object')
  const panels = [
    <div key="14"><h2>Light in<br/><i>motion.</i></h2><button onClick={open}>Explore Orbit ↗</button></div>,
    <div key="15" className="tiles">{work.map((name,i)=><button key={name} aria-pressed={item===i} onClick={()=>change(i)}>{name}</button>)}</div>,
    <div key="16"><blockquote>“{['The motion feels almost tactile.','We found the right rhythm in minutes.','The small details made it feel alive.'][item]}”</blockquote><button onClick={next}>Next quote →</button></div>,
    <div key="17"><h2>Build your own orbit.</h2><button onClick={open}>Start experimenting ↗</button></div>,
    <ul key="18">{['Live controls','Adaptive rendering','Reusable snippets'].map((label,i)=><li key={label}><strong>{label}</strong> · {['Adjust as you watch','Match your hardware','Take the code with you'][i]}</li>)}</ul>,
    <div key="19"><button aria-pressed={annual} onClick={()=>bill(!annual)}>Annual billing {annual?'on':'off'}</button><h2>{annual?'₹800 / year':'₹80 / month'}</h2><small>Sample studio plan</small></div>,
    <div key="20">{['Can I change the speed?','How do I save a preset?'].map((q,i)=><details key={q}><summary>{q}</summary>{i?'Choose Save JSON in the lab.':'Pick a speed above the stage.'}</details>)}</div>,
    <div key="21"><progress value={item+1} max="3"/><h2>{steps[item]}</h2><button onClick={next}>{item===2?'Restart':'Next step'} →</button></div>,
    <dl key="22">{[['11','Experiments'],['3','Playback speeds'],['10','Section examples']].map(([n,label])=><div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}</dl>,
    <nav key="23" aria-label="Demo navigation">{['Home','Orbit','Particles'].map((label,i)=><button key={label} onClick={()=>navigate(['/','/lab/orbital-object','/lab/particle-field'][i])}>{label} ↗</button>)}</nav>
  ]
  return <details className="showcase">
    <summary><ShinyText text="Section gallery" trigger="hover"/> · 10 examples</summary>
    <div className="studio-tools">{names.map((name,i)=><button key={name} aria-pressed={section===i} onClick={()=>{select(i);change(0)}}>{name}</button>)}</div>
    <section key={section} aria-label={names[section]} style={{'--tone': (section*37+item*84)%360}}>{panels[section]}</section>
    <small>Heading effect · <a href="https://reactbits.dev/text-animations/shiny-text">React Bits Shiny Text</a> · <a href="/react-bits-license.txt">License</a></small>
  </details>
}
