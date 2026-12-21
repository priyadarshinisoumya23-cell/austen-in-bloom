import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Fallback from '../components/Fallback'
import { swatch } from '../components/brushwork'
import { asset } from '../components/covers'
import { reduced } from '../walk'
import { room as air, swish, tune } from '../audio'
import houses from '../data/rooms'
import Explore from '../components/Explore'
import characters from '../data/characters'

const RoomScene = lazy(() => import('../scenes/RoomScene'))
const KEY = 'austen-in-bloom:secrets'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const AIR = { ballroom: 'fire', pictures: 'hush', study: 'fire', parlour: 'hush', elinor: 'rain', meadow: 'garden', lane: 'garden', willows: 'garden' }
let paper

function People({ ids }) {
  const [who, setWho] = useState(ids[0]), c = characters[who]
  return (
    <>
      <div className="shades" role="group" aria-label="Portraits">{ids.map((id) => <button key={id} aria-pressed={id === who} aria-label={characters[id].name} onClick={() => setWho(id)}><img src={asset(`images/portraits/${id}.webp`)} alt="" /></button>)}</div>
      <div aria-live="polite" className="profile">
        <h2>{c.name}</h2><p className="is">{c.is}</p><p>{c.temper}. {c.ties}</p><blockquote>“{c.quote}”<cite>{c.from}</cite></blockquote>
      </div>
    </>
  )
}

function Found({ spot, secrets, keep, sound, setSound }) {
  const has = spot.key && secrets.includes(spot.key), opened = spot.kind === 'lock' && secrets.includes(`${spot.key}-open`), shut = spot.kind === 'lock' && !opened
  useEffect(() => { if (spot.kind === 'key' && !has) keep(spot.key) }, [spot.id])
  const play = () => { if (!sound) { setSound(true); setTimeout(() => tune(spot.tune), 900) } else tune(spot.tune) }
  if (spot.kind === 'people') return <People ids={spot.people} />
  if (shut) return <><h2>{spot.label}</h2>{has ? <><p>The little brass key fits.</p><button className="act" onClick={() => { if (sound) swish(); keep(`${spot.key}-open`) }}>Turn the key</button></> : <p>{spot.hint}</p>}</>
  return (
    <>
      <h2>{spot.title}</h2>
      {spot.quote && <blockquote className={spot.kind === 'letter' ? 'written' : undefined}>“{spot.quote}”<cite>{spot.by}, {spot.from}</cite></blockquote>}
      <p className={spot.kind === 'lock' ? 'written' : undefined}>{spot.text}</p>
      {spot.note && <p className="made">{spot.note}</p>}
      {spot.kind === 'tune' && <button className="act" onClick={play}>{spot.tune === 'harp' ? 'Run a hand along the strings' : 'Play a few bars'}</button>}
    </>
  )
}

export default function House({ id, sound, setSound, onReady, openBook }) {
  const house = houses[id], [n, setN] = useState(0), [active, setActive] = useState(null), [flat, setFlat] = useState(false), [dark, setDark] = useState(false), [secrets, setSecrets] = useState(load)
  const tip = useRef(), pins = useRef({}), card = useRef(), from = useRef(null), first = useRef(true), busy = useRef(false)
  const r = house.rooms[n], spot = r.spots.find((s) => s.id === active)
  const sheet = useMemo(() => (paper ??= swatch(52)), [])
  useEffect(() => air(AIR[r.id]), [r.id])
  useEffect(() => { if (spot) card.current?.focus({ preventScroll: true }) }, [active])
  const ready = () => { if (first.current) { first.current = false; onReady() } setTimeout(() => { setDark(false); busy.current = false }, 120) }
  const enter = (i) => { if (i === n || busy.current) return; setActive(null); if (flat || reduced) { setN(i); return } busy.current = true; setDark(true); setTimeout(() => { pins.current = {}; setN(i) }, 620) }
  const goFlat = () => { setFlat(true); setDark(false); busy.current = false; if (first.current) { first.current = false; onReady() } }
  const keep = (k) => setSecrets((s) => { const next = s.includes(k) ? s : [...s, k]; try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window */ } return next })
  const leave = () => { setActive(null); setTimeout(() => from.current?.focus({ preventScroll: true }), 60) }
  useEffect(() => { const f = (e) => { if (e.key === 'Escape' && active) leave() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) })

  const loud = useRef(sound); loud.current = sound
  const ctx = useMemo(() => ({ visit: (s) => { from.current = pins.current[s]; setActive(s) }, sound: (play) => { if (loud.current) play(); else { loud.current = true; setSound(true); setTimeout(play, 350) } } }), [])
  const outdoors = ['meadow', 'lane', 'willows'].includes(r.id)

  return (
    <div className={`house ${id}${flat ? ' flat' : ''}`} style={{ '--paper': `url(${sheet})` }}>
      <Fallback flat={flat} onFlat={goFlat} plain={<div className="painting still" style={{ backgroundImage: `url(${asset(`images/rooms/${r.id}.webp`)})` }} />}>
        <Suspense fallback={null}><RoomScene id={r.id} active={active} side edge tip={tip} ctx={ctx} opened={r.id === 'study' && secrets.includes('pemberley-open')} pins={pins} onReady={ready} onStruggle={goFlat} reduced={reduced} /></Suspense>
      </Fallback>
      <p className="touch-tip" ref={tip} aria-hidden="true" />
      {!flat && !spot && !dark && <Explore outdoors={outdoors} things={!outdoors} />}
      <main>
        <div className="title-card" data-away={!!spot || undefined}><h1>{r.title}</h1><p>{r.line}</p></div>
        <div className={flat ? 'finds' : 'pins'} data-away={!!spot || undefined} inert={!!spot || dark}>
          {r.spots.map((s) => <button key={r.id + s.id} ref={(el) => { pins.current[s.id] = el }} className={`pin find ${s.kind || ''}`} onClick={(e) => { from.current = e.currentTarget; setActive(s.id) }}><i /><span>{s.label}</span></button>)}
        </div>
        <AnimatePresence>
          {spot && (
            <motion.section key={spot.id} ref={card} tabIndex={-1} className="found" aria-label={spot.label} initial={{ opacity: 0, x: reduced ? 0 : 40 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.7, delay: reduced ? 0 : 0.45 } }} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
              <div className="words-in">
              <Found spot={spot} secrets={secrets} keep={keep} sound={sound} setSound={setSound} />
              <button className="act back" onClick={leave}>Step back</button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
      <nav className="rooms" aria-label={`Rooms at ${house.name}`} data-away={!!spot || undefined}>
        {house.rooms.map((q, i) => <button key={q.id} aria-current={i === n ? 'true' : undefined} onClick={() => enter(i)}>{q.title}</button>)}
        <button className="to-book" onClick={() => openBook(house.book)}>Open the book</button>
      </nav>
      <div className="doorway" data-dark={dark || undefined} />
    </div>
  )
}
