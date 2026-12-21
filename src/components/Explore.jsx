import { useEffect, useRef, useState } from 'react'
import { roam, useRoam } from '../roam'
import { setHour, useHour } from '../hour'

let told = false // the hint about touching things is given once
const touch = matchMedia('(hover: none), (pointer: coarse)')

function ThumbPad() {
  const ref = useRef(), knob = useRef(), id = useRef(null)
  const set = (e) => { const b = ref.current.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R; const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; roam.stick = [x * 0.8, y]; knob.current.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)` }
  const end = () => { id.current = null; roam.stick = [0, 0]; knob.current.style.transform = '' }
  return <div className="thumb" ref={ref} aria-hidden="true" onPointerDown={(e) => { id.current = e.pointerId; ref.current.setPointerCapture(e.pointerId); set(e) }} onPointerMove={(e) => id.current === e.pointerId && set(e)} onPointerUp={end} onPointerCancel={end}><i ref={knob} /></div>
}

// The two small controls for exploring: walk freely, and the time of day
export default function Explore({ outdoors, things, children }) {
  const r = useRoam(), hour = useHour(), [hint, setHint] = useState(false), [tell, setTell] = useState(false)
  useEffect(() => { document.documentElement.classList.toggle('roaming', r.on); if (!r.on) return; setHint(true); const t = setTimeout(() => setHint(false), 9000); return () => clearTimeout(t) }, [r.on])
  useEffect(() => () => document.documentElement.classList.remove('roaming'), [])
  useEffect(() => { if (!r.ready || !things || told) return; told = true; setTell(true); const t = setTimeout(() => setTell(false), 8000); return () => clearTimeout(t) }, [r.ready, things])
  if (!r.ready) return null
  return (
    <>
      <div className="explore">
        <button className="stroll" aria-pressed={r.on} onClick={(e) => { e.currentTarget.blur(); r.on ? r.stop() : r.start() }}>{r.on ? 'Stop walking' : 'Walk freely'}</button>
        {outdoors && <div className="hours" role="group" aria-label="Time of day">{[['day', 'Day'], ['sunset', 'Sunset'], ['moonlight', 'Moonlight']].map(([k, n]) => <button key={k} aria-pressed={hour === k} onClick={() => setHour(k)}>{n}</button>)}</div>}
      </div>
      {r.on && touch.matches && <ThumbPad />}
      {r.on && <p className="how" data-show={hint || undefined} role="status">{touch.matches ? 'Use the pad to walk. Drag anywhere else to look around.' : 'W A S D or the arrow keys to walk. Drag to look around.'}</p>}
      {!r.on && things && <p className="how hint" data-show={tell || undefined} role="status">{touch.matches ? 'Tap' : 'Click'} the candles, the curtains, the keys. Most things here will answer.</p>}
      {r.on && children}
    </>
  )
}
