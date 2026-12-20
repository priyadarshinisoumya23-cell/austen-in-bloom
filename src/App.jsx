import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import gsap from 'gsap'
import Navbar from './components/Navbar'
import LoadingScreen from './components/LoadingScreen'
import Home from './pages/Home'
import { canPaint } from './components/Fallback'
import { reduced, walk } from './walk'
import { sound as playSound } from './audio'

const Library = lazy(() => import('./components/Library'))
const House = lazy(() => import('./pages/House'))
const Gallery = lazy(() => import('./pages/Gallery'))
const STOPS = { home: 0, novels: 3, about: 4 }
const WAIT = { home: 'Opening the garden gate', library: 'Lighting the candles', gallery: 'Drawing back the curtains', pemberley: 'Announcing you at Pemberley', barton: 'Taking the lane to Barton' }
const ROOMS = ['library', 'gallery', 'pemberley', 'barton']
const read = () => { const h = location.hash.slice(1); return ROOMS.includes(h) || h in STOPS ? h : 'home' }

export default function App() {
  const [place, setPlace] = useState(read)
  const [room, setRoom] = useState(() => { const h = read(); return h in STOPS ? 'home' : h }) // which view is mounted
  const [veil, setVeil] = useState(() => (room === 'home' ? null : room)) // name of the room being prepared
  const [leaving, setLeaving] = useState(false), [start, setStart] = useState(null), [reading, setReading] = useState(false)
  const [sound, setSoundState] = useState(false)
  const busy = useRef(false)

  const setSound = (on) => { setSoundState(on); playSound(on).catch(() => setSoundState(false)) }
  const ready = useCallback(() => { setTimeout(() => setVeil(null), 250); busy.current = false }, [])
  const change = (id, next) => { setPlace(id); setVeil(next); setTimeout(() => { setRoom(next); setLeaving(false) }, reduced ? 0 : 950) }

  const go = (id, book = null) => {
    if (busy.current) return
    const next = id in STOPS ? 'home' : id
    try { history.replaceState(null, '', `#${id}`) } catch { /* sandboxed */ }
    if (next === room) { setPlace(id); if (next === 'home') walk.to(STOPS[id]); return }
    busy.current = true; setStart(book); change(id, next)
  }
  // The grand entrance: down the rose walk, over the bridge, across the lawn and in at the door
  const enter = () => {
    if (busy.current) return
    if (!sound) setSound(true)
    if (reduced || !canPaint() || document.querySelector('.phase-flat')) return go('library')
    busy.current = true; setStart(null); setLeaving(true); walk.tween?.kill()
    import('./components/Library')
    try { history.replaceState(null, '', '#library') } catch { /* sandboxed */ }
    gsap.fromTo(walk, { leave: 0 }, { leave: 1, duration: 5.4, ease: 'power1.in', onUpdate: () => walk.invalidate?.() })
    setTimeout(() => change('library', 'library'), 4750)
  }
  useEffect(() => { const f = () => { const h = read(); if (h !== place) go(h) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) })
  useEffect(() => { // the menu marks where you are standing in the garden
    if (room !== 'home') return
    const f = () => { const s = walk.measure(); setPlace((p) => (s > 3.6 ? 'about' : p === 'about' || p === 'novels' ? 'home' : p)) }
    addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [room])

  return (
    <MotionConfig reducedMotion="user">
      {!reading && !leaving && <Navbar go={go} place={place === 'novels' ? 'home' : place} sound={sound} setSound={setSound} />}
      <Suspense fallback={null}>
        {room === 'home' && <Home key="home" stop={STOPS[place] || 0} leaving={leaving} go={go} enter={enter} onReady={ready} />}
        {room === 'library' && <Library key="library" start={start} sound={sound} setSound={setSound} onReady={ready} onReading={setReading} />}
        {room === 'gallery' && <Gallery key="gallery" onReady={ready} />}
        {(room === 'pemberley' || room === 'barton') && <House key={room} id={room} sound={sound} setSound={setSound} onReady={ready} openBook={(b) => go('library', b)} />}
      </Suspense>
      <AnimatePresence>{veil && <LoadingScreen key="veil" text={WAIT[veil]} />}</AnimatePresence>
    </MotionConfig>
  )
}
