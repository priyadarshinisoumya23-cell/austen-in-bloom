import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import BookExperience, { bookmarkOf, measureBook } from './BookExperience'
import Fallback from './Fallback'
import { bindBook } from './covers'
import { reduced } from '../walk'
import { room, swish } from '../audio'
import pride from '../data/prideMoments'
import sense from '../data/senseMoments'

const LibraryScene = lazy(() => import('../scenes/LibraryScene'))
const books = { pride, sense }

export default function Library({ start, sound, setSound, onReady, onReading }) {
  const [bound, setBound] = useState(null)
  const [flat, setFlat] = useState(false)
  const [opening, setOpening] = useState(null) // { id, height, arrived }
  const [reading, setReading] = useState(null)
  const [tip, setTip] = useState(null)
  const hot = useRef(null), pins = useRef({}), begun = useRef(false), last = useRef(null)

  useEffect(() => { let on = true; Promise.all([bindBook(pride), bindBook(sense)]).then(([a, b]) => on && setBound({ pride: a, sense: b })); return () => { on = false } }, [])
  useEffect(() => { room(reading ? (reading === 'sense' ? 'rain' : 'fire') : 'fire'); onReading(!!reading) }, [reading])

  const open = (id) => {
    if (opening || reading) return
    last.current = id; hot.current = null; if (sound) swish()
    if (flat || reduced) { setOpening({ id, arrived: true }); setReading(id) } else setOpening({ id, height: measureBook().single ? measureBook().pw * 1.4 : measureBook().ph, arrived: false })
  }
  const arrived = () => setOpening((o) => { if (o) { setReading(o.id); return { ...o, arrived: true } } return o })
  const closed = () => { setReading(null); setOpening(null); setTimeout(() => pins.current[last.current]?.focus({ preventScroll: true }), 50) }
  const ready = () => { onReady(); if (start && !begun.current) { begun.current = true; setTimeout(() => open(start), reduced ? 0 : 1500) } }
  const goFlat = () => { setFlat(true); setOpening((o) => (o && !o.arrived ? null : o)); ready() }
  const point = (id) => ({ onPointerEnter: () => { hot.current = id; setTip(id) }, onPointerLeave: () => { hot.current = null; setTip(null) }, onFocus: () => { hot.current = id; setTip(id) }, onBlur: () => { hot.current = null; setTip(null) } })

  return (
    <div className={flat ? 'library flat' : 'library'}>
      {bound && (
        <Fallback flat={flat} onFlat={goFlat} plain={<div className="painting shelf" />}>
          <Suspense fallback={null}><LibraryScene bound={bound} hot={hot} pins={pins} opening={opening} onArrive={arrived} onReady={ready} onStruggle={goFlat} reduced={reduced} /></Suspense>
        </Fallback>
      )}
      {bound && (
        <main className="books-on-table" inert={!!reading}>
          <h1 className="unseen">The Library</h1>
          {Object.values(books).map((b) => (
            <button key={b.id + flat /* a fresh button, free of the 3D positions */} ref={(el) => { pins.current[b.id] = el }} className={`volume ${b.id}`} data-hot={tip === b.id || undefined} data-away={!!opening || undefined} aria-label={`Open ${b.title}`} onClick={() => open(b.id)} {...point(b.id)}>
              {flat && <img src={bound[b.id].url} alt="" />}
              <span className="plaque"><strong>{b.title}</strong><em>{bookmarkOf(b.id) ? `Continue at chapter ${bookmarkOf(b.id) + 1}` : 'Open the book'}</em></span>
            </button>
          ))}
        </main>
      )}
      {reading && <BookExperience key={reading} book={books[reading]} bound={bound[reading]} sound={sound} setSound={setSound} onClose={closed} />}
    </div>
  )
}
