import { useEffect, useRef, useState } from 'react'
import Dialog from './Dialog'
import { flowers } from '../data/garden'
import { pressFlower } from './brushwork'

function Pressed({ id }) {
  const ref = useRef()
  useEffect(() => pressFlower(ref.current, id), [id])
  return <canvas ref={ref} width="320" height="400" aria-hidden="true" />
}

export default function Journal({ found, open, onClose }) {
  const [page, setPage] = useState(open ?? flowers.find((f) => found.includes(f.id))?.id ?? 'rose')
  const f = flowers.find((x) => x.id === page), have = found.includes(page)
  return (
    <Dialog label="The Botanical Journal" className="journal" onClose={onClose}>
      <header>
        <h2>The Botanical Journal</h2>
        <p>{found.length === 5 ? 'All five flowers are pressed and named.' : `${found.length} of 5 flowers pressed. Look for the rings in the garden.`}</p>
      </header>
      <div className="spread">
        <div className={have ? 'plate' : 'plate empty'}>{have ? <Pressed id={page} /> : <p>Nothing pressed here yet</p>}</div>
        <div className="entry" aria-live="polite">
          <h3>{f.name}</h3>
          {have ? (<><p className="means">{f.means}</p><p>{f.note}</p></>) : <p>It grows {f.where}.</p>}
        </div>
      </div>
      <nav aria-label="Journal pages">
        {flowers.map((x) => <button key={x.id} aria-pressed={x.id === page} className={found.includes(x.id) ? 'has' : ''} onClick={() => setPage(x.id)}>{x.name}</button>)}
      </nav>
      <button className="act" onClick={onClose}>Back to the garden</button>
    </Dialog>
  )
}
