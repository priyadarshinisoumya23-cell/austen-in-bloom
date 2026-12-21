import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import Fallback from '../components/Fallback'
import Letter from '../components/Letter'
import Journal from '../components/Journal'
import Novels from '../components/Novels'
import { drawEdge, swatch } from '../components/brushwork'
import { flowers } from '../data/garden'
import { reduced, walk } from '../walk'
import { room } from '../audio'
import { roam } from '../roam'
import Explore from '../components/Explore'

const GardenScene = lazy(() => import('../scenes/GardenScene'))
const KEY = 'austen-in-bloom:flowers'
const load = () => { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter((id) => flowers.some((f) => f.id === id)) } catch { return [] } }
let papers

export default function Home({ stop, leaving, go, enter, onReady }) {
  const [phase, setPhase] = useState('blank') // blank, painting, done, flat
  const [strokes, setStrokes] = useState(0)
  const [panel, setPanel] = useState(null)
  const [found, setFound] = useState(load)
  const pins = useRef({}), edge = useRef(), [door, setDoor] = useState(false)
  const paper = useMemo(() => (papers ??= [4, 11, 23, 37].map(swatch)), [])

  useEffect(() => {
    const size = () => { walk.collect(); drawEdge(edge.current); walk.invalidate?.() }, turn = () => walk.invalidate?.()
    walk.leave = 0; size(); room('garden'); document.fonts?.ready.then(() => walk.collect())
    addEventListener('resize', size); addEventListener('scroll', turn, { passive: true })
    const ro = new ResizeObserver(() => walk.collect()); ro.observe(document.querySelector('main'))
    scrollTo(0, stop ? walk.stops[stop] : 0)
    return () => { removeEventListener('resize', size); removeEventListener('scroll', turn); ro.disconnect(); walk.tween?.kill() }
  }, [])
  useEffect(() => { if (phase !== 'blank') onReady() }, [phase === 'blank'])

  const pickFlower = (id) => {
    const next = found.includes(id) ? found : [...found, id]
    setFound(next); setPanel({ kind: 'journal', open: id })
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window */ }
  }
  const pin = (k) => (el) => { pins.current[k] = el }
  const leaf = (i) => ({ '--paper': `url(${paper[i]})` })
  const flat = phase === 'flat' // no rings to find or water to touch, so the words and journal change to suit
  const journal = <button className="act" onClick={() => setPanel({ kind: 'journal' })}>{flat ? 'Read what each one means' : found.length ? `Open the journal, ${found.length} of 5 found` : 'Open the journal'}</button>

  return (
    <div className={`phase-${phase}${leaving ? ' leaving' : ''}`}>
      <Fallback flat={flat} onFlat={() => setPhase('flat')} plain={<div className="painting flat" />}>
        <Suspense fallback={null}>
          <GardenScene pins={pins} reduced={reduced} onReady={(n) => { setStrokes(n); setPhase('painting') }} onPainted={() => setPhase('done')} onStruggle={() => { roam.scene(false); setPhase('flat') }} onDoor={setDoor} />
        </Suspense>
      </Fallback>
      <canvas ref={edge} className="edge" aria-hidden="true" />
      <div className="pins">
        <button ref={pin('letter')} className="pin post" onClick={() => setPanel({ kind: 'letter' })}><span>a letter for you</span></button>
        {flowers.map((f) => <button key={f.id} ref={pin(f.id)} className={found.includes(f.id) ? 'pin ring got' : 'pin ring'} aria-label={`Pick the ${f.name.toLowerCase()}`} onClick={() => pickFlower(f.id)}><i /></button>)}
      </div>

      {!leaving && <Explore outdoors>{door && <button className="go-in" onClick={() => { roam.stop(); go('library') }}>Go in at the front door</button>}</Explore>}

      <main className="walk">
        <section id="gate" data-stop className="gate">
          <div className="title"><h1>Austen in Bloom</h1><p className="tag">Where stories bloom, paintings breathe, and love lives forever.</p></div>
          <div className="way">
            <button className="enter" onClick={enter}>Enter the Library</button>
            <button className="wander" onClick={() => walk.to(1, 5)}>or walk through the garden</button>
            <button className="flat-letter" onClick={() => setPanel({ kind: 'letter' })}>Read the letter by the gate</button>
          </div>
        </section>
        <section data-stop>
          <div className="leaf" style={leaf(0)}>
            <h2>The rose walk</h2>
            <blockquote>“Is there a felicity in the world superior to this?”<cite>Marianne, out walking in Sense and Sensibility</cite></blockquote>
            <p>{flat ? 'Five flowers grow between here and the bridge.' : 'Five flowers between here and the bridge can be picked. Each is marked with a small ring, and each goes into your journal with its meaning.'}</p>
            {journal}
          </div>
        </section>
        <section data-stop className="right">
          <div className="leaf" style={leaf(1)}>
            <h2>The water garden</h2>
            <p>The footbridge, the willows and the trailing wisteria come from Claude Monet’s garden at Giverny.{flat ? '' : ' Draw your hand across the pond and the water will answer.'}</p>
            <button className="act" onClick={() => go('gallery')}>See the pictures in the Art Gallery</button>
          </div>
        </section>
        <section id="novels" data-stop><div className="leaf" style={leaf(2)}><Novels flat={flat} read={(id) => go('library', id)} visit={go} /></div></section>
        <section id="about-text" data-stop className="end">
          <div className="leaf" style={leaf(3)}>
            <h2>Every garden holds a secret</h2>
            <p>Austen in Bloom is a place to wander after closing one of her novels. Jane Austen published <em>Sense and Sensibility</em> in 1811 and <em>Pride and Prejudice</em> in 1813.</p>
            <p>{strokes ? `The garden is ${(Math.round(strokes / 1000) * 1000).toLocaleString('en-GB')} separate brushstrokes, laid down when you arrive. ` : ''}The book covers and chapter pictures were made for this site and are not film stills. Quotations are Austen’s own, except for one line from each film, marked where it appears and written by Deborah Moggach (2005) and Emma Thompson (1995); the reflections beside them are ours, and so are the pairings in the gallery. The flower meanings are Kate Greenaway’s, from 1884.</p>
            <button className="act" onClick={() => go('home')}>Walk back to the gate</button>
          </div>
          <p className="maker">Created by Soumya</p>
        </section>
      </main>
      {panel?.kind === 'letter' && <Letter onClose={() => setPanel(null)} />}
      {panel?.kind === 'journal' && <Journal found={flat ? flowers.map((f) => f.id) : found} open={panel.open} onClose={() => setPanel(null)} />}
    </div>
  )
}
