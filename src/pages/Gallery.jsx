import { Fragment, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Dialog from '../components/Dialog'
import Fallback from '../components/Fallback'
import { asset } from '../components/covers'
import { reduced } from '../walk'
import { room } from '../audio'
import { roam } from '../roam'
import Explore from '../components/Explore'
import paintings from '../data/paintings'

const RoomScene = lazy(() => import('../scenes/RoomScene'))

function Wall({ open, setOpen }) {
  const wall = useRef(), [end, setEnd] = useState({ l: true, r: false })
  useEffect(() => edges(), [])
  const edges = () => { const w = wall.current; if (w) setEnd({ l: w.scrollLeft < 8, r: w.scrollLeft > w.scrollWidth - w.clientWidth - 8 }) }
  const step = (d) => {
    const w = wall.current, f = [...w.querySelectorAll('.hung')], mid = w.scrollLeft + w.clientWidth / 2
    const i = f.reduce((b, el, k) => (Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid) < Math.abs(f[b].offsetLeft + f[b].offsetWidth / 2 - mid) ? k : b), 0)
    f[Math.max(0, Math.min(f.length - 1, i + d))].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' })
  }
  const tilt = (e) => { if (reduced) return; const b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - 0.5) * 9}deg`); e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - b.top) / b.height) * 7}deg`) }
  const rest = (e) => { e.currentTarget.style.setProperty('--ry', '0deg'); e.currentTarget.style.setProperty('--rx', '0deg') }
  return (
    <>
      <div className="wall" ref={wall} onScroll={edges} tabIndex={0} aria-label="The gallery wall" onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1) } }}>
        <div className="room">
          <div className="intro"><h1>The Gallery of Feelings</h1><p>Old masters and our own garden, each hung beside someone from the novels. Choose a picture to step closer.</p></div>
          {paintings.map((q, i) => (
            <Fragment key={q.src}>
            {(i === 2 || i === 5) && <i className="window" aria-hidden="true" style={{ '--out': `url(${asset('images/backgrounds/library-window.webp')})` }}><b /></i>}
            <figure className="hung">
              <button className="frame" style={{ '--ar': q.w / q.h }} onClick={() => setOpen(i)} onPointerMove={tilt} onPointerLeave={rest} aria-label={`Step closer to ${q.title}, ${q.artist}`}><span><img src={asset(q.src)} alt="" loading="lazy" draggable="false" /></span></button>
              <figcaption><strong>{q.title}</strong>{q.artist}{q.year && `, ${q.year}`}</figcaption>
            </figure>
            </Fragment>
          ))}
          <i className="sun a" /><i className="sun b" /><i className="sun c" />
        </div>
      </div>
      <div className="along"><button onClick={() => step(-1)} disabled={end.l}>Back along the wall</button><button onClick={() => step(1)} disabled={end.r}>Further along</button></div>
    </>
  )
}

function Closer({ open, setOpen }) {
  const p = paintings[open], move = (d) => setOpen((i) => (i + d + paintings.length) % paintings.length)
  return (
        <Dialog label={p.title} className="closer" onClose={() => setOpen(null)}>
          <AnimatePresence mode="wait">
            <motion.div key={p.src} className="look" initial={reduced ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
              <div className="canvas-view"><img src={asset(p.src)} alt={`${p.title} by ${p.artist}`} /></div>
              <div className="about-picture">
                <h2>{p.title}</h2><p className="who">{p.artist}{p.year && `, ${p.year}`}</p><p>{p.text}</p><p className="pair">{p.pair}</p>{p.note && <p className="note">{p.note}</p>}
                <div className="acts"><button className="act" onClick={() => move(-1)}>Previous</button><button className="act" onClick={() => move(1)}>Next</button><button className="act" onClick={() => setOpen(null)}>Step back</button></div>
              </div>
            </motion.div>
          </AnimatePresence>
        </Dialog>
  )
}

// The museum room. On devices without 3D the same pictures hang along a flat wall.
export default function Gallery({ onReady }) {
  const [flat, setFlat] = useState(false), [open, setOpen] = useState(null), [near, setNear] = useState(null)
  const pins = useRef({}), n = paintings.length, order = walkOrder(n), at = near === null ? -1 : order.indexOf(near), p = near === null ? null : paintings[near]
  useEffect(() => room('hush'), [])
  const step = (d) => { const i = at + d; setNear(i < 0 ? null : order[Math.min(n - 1, i)]) }
  const goFlat = () => { setFlat(true); onReady() }
  const wheel = useRef(0)
  const roll = (e) => { if (roam.on || flat || open !== null) return; const t = Date.now(); if (t - wheel.current < 900 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 12) return; wheel.current = t; step(e.deltaY + e.deltaX > 0 ? 1 : -1) }
  const keys = (e) => { if (roam.on || flat || open !== null) return; if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1); else if (e.key === 'Escape') setNear(null) }
  useEffect(() => { addEventListener('keydown', keys); return () => removeEventListener('keydown', keys) })
  return (
    <main className={flat ? 'gallery' : 'gallery deep'} onWheel={roll}>
      <Fallback flat={flat} onFlat={goFlat} plain={<Wall open={open} setOpen={setOpen} />}>
        <Suspense fallback={null}><RoomScene id="gallery" active={near} pins={pins} onReady={onReady} onStruggle={goFlat} reduced={reduced} /></Suspense>
      </Fallback>
      {!flat && <>
        {open === null && near === null && <Explore />}
        <div className="pins">{paintings.map((q, i) => <button key={q.src} ref={(el) => { pins.current[i] = el }} className="pin hang" data-near={near === i || undefined} aria-label={near === i ? `Step closer to ${q.title}` : `Walk to ${q.title}, ${q.artist}`} onClick={() => (near === i ? setOpen(i) : setNear(i))}>{near === i ? null : <span>{q.title}</span>}</button>)}</div>
        <div className="title-card" data-away={near !== null || undefined}><h1>The Gallery of Feelings</h1><p>Old masters and our own garden, each hung beside someone from the novels. Walk along the room, or choose a picture.</p></div>
        {p && <div className="label-card" key={p.src}><strong>{p.title}</strong><span>{p.artist}{p.year && `, ${p.year}`}</span><button className="act" onClick={() => setOpen(near)}>Look closer</button></div>}
        <div className="along"><button onClick={() => step(-1)} disabled={at < 0}>{at === 0 ? 'Back to the door' : 'Back'}</button><button onClick={() => step(1)} disabled={at === n - 1}>{at < 0 ? 'Walk along the room' : 'Further along'}</button></div>
      </>}
      {open !== null && <Closer open={open} setOpen={setOpen} />}
    </main>
  )
}
// nearest pictures first, then the one on the end wall
const walkOrder = (n) => [...Array(n - 1).keys()].concat(n - 1)
