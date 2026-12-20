import { useState } from 'react'
import Dialog from './Dialog'
import MusicToggle from './MusicToggle'
import { nav } from '../data/garden'

export default function Navbar({ go, place, sound, setSound }) {
  const [menu, setMenu] = useState(false)
  const links = (after) => nav.map((n) => (
    <a key={n.id} href={`#${n.id}`} aria-current={place === n.id ? 'page' : undefined} onClick={(e) => { e.preventDefault(); after?.(); go(n.id) }}>{n.label}</a>
  ))
  return (
    <header className={`nav at-${place}`}>
      <nav className="wide" aria-label="Main">{links()}</nav>
      <button className="menu" onClick={() => setMenu(true)}>Menu</button>
      <MusicToggle sound={sound} setSound={setSound} />
      {menu && <Dialog label="Menu" className="sheet" onClose={() => setMenu(false)}><nav aria-label="Main">{links(() => setMenu(false))}</nav><button className="act" onClick={() => setMenu(false)}>Close</button></Dialog>}
    </header>
  )
}
