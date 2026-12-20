// The front board, as bound in covers.js (leather, gold, parchment and the collage)
export default function BookCover({ bound }) {
  return <div className="board front" style={{ backgroundImage: `url(${bound.url})` }}><span className="sheen" /></div>
}
