import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { motion } from 'motion/react'
import BookCover from './BookCover'
import PageTurn from './PageTurn'
import MusicToggle from './MusicToggle'
import { ScenePage, TextPage } from './BookPage'
import { parchment } from './covers'
import { swish } from '../audio'
import { reduced } from '../walk'

// Page size in pixels. Wide screens get a two-page spread; narrow ones get one page holding picture and words.
export function measureBook() {
  const w = innerWidth, h = innerHeight
  const ph = Math.min(h * 0.79 - 24, ((w * 0.9) / 2) * 1.4)
  if (ph >= 500) return { single: false, ph, pw: ph / 1.4 }
  const pw = Math.min(w * 0.9, (h - 168) / 1.52, 520)
  return { single: true, pw, ph: pw * 1.52 }
}
const KEY = (id) => `austen-in-bloom:bookmark:${id}`
export const bookmarkOf = (id) => { try { const n = +localStorage.getItem(KEY(id)); return n >= 0 && n < 12 ? n : 0 } catch { return 0 } }
const saved = (id) => { try { const v = localStorage.getItem(KEY(id)); return v === null ? -1 : +v } catch { return -1 } }

const papers = {}
export default function BookExperience({ book, bound, sound, setSound, onClose }) {
  const [size, setSize] = useState(measureBook)
  const [mark, setMark] = useState(() => saved(book.id))
  const [at, setAt] = useState(() => { const n = bookmarkOf(book.id); return { left: n, right: n } })
  const [turn, setTurn] = useState(null)
  const [phase, setPhase] = useState('opening') // opening, open, closing
  const root = useRef(), cover = useRef(), spread = useRef(), touch = useRef(null), busy = useRef(true)
  const n = book.moments.length, now = turn ? turn.to : at.right
  const paper = useMemo(() => (papers[book.id] ??= [parchment(31, book.id === 'pride' ? '#f1e6cb' : '#f0e6da'), parchment(57, book.id === 'pride' ? '#eee2c5' : '#ece1d8')]), [book.id])
  const { single, pw, ph } = size

  useEffect(() => { const f = () => setSize(measureBook()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  useEffect(() => { for (const i of [now - 1, now + 1, now + 2]) if (book.moments[i]) new Image().src = `${import.meta.env.BASE_URL}images/${book.id}/${book.moments[i].image}` }, [now, book])

  // The cover swings open and the book slides across so that the spread ends up centred
  const swing = useCallback((open, done) => {
    const d = reduced ? 0 : open ? 1.7 : 1.25, shift = single ? 0 : -50
    const tl = gsap.timeline({ onComplete: done })
    tl.fromTo(cover.current, { rotateY: open ? 0 : -180 }, { rotateY: open ? -180 : 0, duration: d, ease: 'power2.inOut' }, open && !reduced ? 0.25 : 0)
    tl.fromTo(spread.current, { xPercent: open ? shift : 0 }, { xPercent: open ? 0 : shift, duration: d, ease: 'power2.inOut' }, '<')
    if (single) tl.fromTo(cover.current, { opacity: open ? 1 : 0 }, { opacity: open ? 0 : 1, duration: d * 0.35, ease: 'none' }, open ? `>-${d * 0.45}` : 0)
    return tl
  }, [single])
  useLayoutEffect(() => { const tl = swing(true, () => { busy.current = false; setPhase('open') }); root.current.focus({ preventScroll: true }); return () => tl.kill() }, [])

  const close = () => { if (busy.current) return; busy.current = true; setPhase('closing'); if (sound) swish(); swing(false, onClose) }
  const go = (to) => {
    if (busy.current || to < 0 || to >= n || to === at.right) return
    busy.current = true; if (sound) swish()
    if (reduced) { setAt({ left: to, right: to }); busy.current = false; return }
    const back = to < at.right
    setTurn({ back, from: at.right, to }); setAt(back ? { left: to, right: at.right } : { left: at.left, right: to })
  }
  const landed = () => { setAt({ left: turn.to, right: turn.to }); setTurn(null); busy.current = false }
  const keep = () => { const v = mark === now ? -1 : now; setMark(v); try { v < 0 ? localStorage.removeItem(KEY(book.id)) : localStorage.setItem(KEY(book.id), v) } catch { /* private window */ } }
  const keys = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close() } else if (e.key === 'ArrowRight' || e.key === 'PageDown') go(at.right + 1); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(at.right - 1)
    else if (e.key === 'Tab') { const f = [...root.current.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent); const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus() } }
  }
  const up = (e) => { const s = touch.current; touch.current = null; if (!s || e.pointerType === 'mouse') return; const dx = e.clientX - s.x; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) go(at.right + (dx < 0 ? 1 : -1)) }
  const blank = <div className="page blank" />

  return (
    <div className={`reader ${book.id} ${single ? 'single' : 'double'} ${phase}`} role="dialog" aria-modal="true" aria-label={book.title} ref={root} tabIndex={-1} onKeyDown={keys}
      onPointerDown={(e) => (touch.current = { x: e.clientX, y: e.clientY })} onPointerUp={up}
      style={{ '--pw': `${pw}px`, '--ph': `${ph}px`, '--p1': `url(${paper[0]})`, '--p2': `url(${paper[1]})`, '--read': now / (n - 1) }}>
      <div className="desk">
        <div className="spread" ref={spread}>
          <div className="half right">
            <div className="board rear-board" style={{ backgroundColor: bound.edge }} /><div className="block r" />
            <TextPage book={book} i={at.right} whole={single} still={phase !== 'open' || !!turn} />
          </div>
          <div className="cover" ref={cover}>
            <BookCover bound={bound} />
            <div className="board inner" style={{ backgroundColor: bound.edge }}><div className="block l" />{single ? blank : <ScenePage book={book} i={at.left} still={phase !== 'open' || (!!turn && !turn.back)} />}</div>
          </div>
          {turn && <PageTurn key={`${turn.from}-${turn.to}`} back={turn.back} onDone={landed}
            front={<TextPage book={book} i={turn.back ? turn.to : turn.from} whole={single} still />}
            reverse={single ? blank : <ScenePage book={book} i={turn.back ? turn.from : turn.to} still />} />}
          {phase === 'open' && <>
            <button className="corner next" disabled={now === n - 1} onClick={() => go(now + 1)} aria-label="Turn to the next page" tabIndex={-1}><span /></button>
            {!single && <button className="corner prev" disabled={now === 0} onClick={() => go(now - 1)} aria-label="Turn back a page" tabIndex={-1}><span /></button>}
            <button className={mark === now ? 'ribbon on' : 'ribbon'} aria-pressed={mark === now} onClick={keep}><span>{mark === now ? 'Marked' : 'Mark page'}</span></button>
          </>}
        </div>
      </div>
      <motion.div className="reader-bar" initial={{ opacity: 0 }} animate={{ opacity: phase === 'open' ? 1 : 0 }} transition={{ duration: 0.5 }}>
        <button className="close" onClick={close}>Close the book</button>
        <div className="pager">
          <button onClick={() => go(now - 1)} disabled={now === 0}>Previous</button>
          <span aria-live="polite">{String(now + 1).padStart(2, '0')} / {n}</span>
          <button onClick={() => go(now + 1)} disabled={now === n - 1}>Next</button>
        </div>
        <MusicToggle sound={sound} setSound={setSound} />
      </motion.div>
    </div>
  )
}
