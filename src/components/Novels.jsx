import { useState } from 'react'
import gsap from 'gsap'
import { novels } from '../data/garden'
import { U } from '../garden/paint'
import { reduced, walk } from '../walk'

const light = (x, y, z, d = 1.6) => gsap.to(U.uMood.value, { x, y, z, duration: reduced ? 0 : d, ease: 'sine.inOut', overwrite: true, onUpdate: () => walk.invalidate?.() })

export default function Novels({ flat, read, visit }) {
  const [book, setBook] = useState(null)
  const [heart, setHeart] = useState(50)
  const feel = (v, d = 0.4) => { setHeart(v); const m = v / 100; light(0, (1 - m) ** 0.8, m ** 0.8, d) }
  const choose = (b) => {
    const next = b === book ? null : b
    setBook(next)
    if (next === 'pride') light(1, 0, 0); else if (next === 'sense') feel(20, 1.6); else light(0, 0, 0)
  }
  const n = book && novels[book]
  const said = book === 'sense' ? (heart < 50 ? n.elinor : n.marianne) : n
  return (
    <>
      <h2>Two novels, two worlds</h2>
      <p>{flat ? 'Choose one to step closer.' : 'Choose one and the garden takes on its light.'}</p>
      <div className="books">
        {Object.entries(novels).map(([k, v]) => (
          <button key={k} aria-pressed={book === k} onClick={() => choose(k)}><strong>{v.title}</strong><span>{v.world}, {v.year}</span></button>
        ))}
      </div>
      {n && (
        <div className="chosen" aria-live="polite">
          {book === 'sense' && (
            <label className="scale">
              <span>Elinor’s sense</span><span>Marianne’s sensibility</span>
              <input id="sense-scale" type="range" min="0" max="100" value={heart} onChange={(e) => feel(+e.target.value)} aria-label="From Elinor’s sense to Marianne’s sensibility" />
            </label>
          )}
          <blockquote>“{said.quote}”<cite>{said.by}</cite></blockquote>
          <button className="act" onClick={() => visit(book === 'pride' ? 'pemberley' : 'barton')}>{book === 'pride' ? 'Go inside Pemberley' : 'Travel to Barton Cottage'}</button>
          <button className="act" onClick={() => read(book)}>Open the book in the library</button>
        </div>
      )}
    </>
  )
}
