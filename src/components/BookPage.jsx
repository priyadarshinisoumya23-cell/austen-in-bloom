import { asset } from './covers'

const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i))

// The movement laid over each picture. All of it is CSS, see book.css.
function Effect({ kind, at, box }) {
  const pos = box && { left: `${box[0]}%`, top: `${box[1]}%`, width: `${box[2]}%`, height: `${box[3]}%` }
  if (kind === 'petals' || kind === 'leaves') return <span className={`fx ${kind}`}>{many(12, (i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--d': `${7 + ((i * 5) % 6)}s`, '--w': `${-((i * 1.9) % 12)}s`, '--s': 0.6 + ((i * 7) % 8) / 10 }} />)}</span>
  if (kind === 'candle') return <span className="fx candle" style={{ '--cx': `${at[0]}%`, '--cy': `${at[1]}%` }} />
  return <span className={`fx ${kind}`} style={pos} />
}

export function ScenePage({ book, i, still }) {
  const m = book.moments[i]
  return (
    <div className="page scene">
      <figure>
        <img src={asset(`images/${book.id}/${m.image}`)} alt={still ? '' : m.alt} draggable="false" />
        {!still && <Effect kind={m.fx} at={m.at} box={m.box} />}
      </figure>
    </div>
  )
}

export function TextPage({ book, i, whole, still }) {
  const m = book.moments[i]
  return (
    <div className={whole ? 'page text whole' : 'page text'}>
      {whole && <figure><img src={asset(`images/${book.id}/${m.image}`)} alt={still ? '' : m.alt} draggable="false" />{!still && <Effect kind={m.fx} at={m.at} box={m.box} />}</figure>}
      <div className="words">
        <p className="num">Chapter {WORDS[i]}</p>
        <h2>{m.title}</h2>
        <svg className="flourish" viewBox="0 0 160 18" aria-hidden="true"><path d="M2 9C30 9 44 2 58 6S70 15 62 14 60 4 80 9 98 15 98 14 90 2 102 6 130 9 158 9" /><circle cx="80" cy="9" r="2.6" /></svg>
        <blockquote>“{m.quote}”</blockquote>
        <p className="by">{m.by}</p>
        <p className="reflect">{m.reflection}</p>
        {m.film && <p className="film"><q>{m.film.quote}</q><span>{m.film.by}, in {m.film.from}</span></p>}
      </div>
      <p className="source">From chapter {m.from} of the novel</p>
    </div>
  )
}
