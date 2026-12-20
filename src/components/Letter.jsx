import Dialog from './Dialog'

export default function Letter({ onClose }) {
  return (
    <Dialog label="A letter for you" className="letter" onClose={onClose}>
      <p>My dear Reader,</p>
      <p>You have come in by the garden gate, which is much the best way. The front door is for visitors. The garden is for friends.</p>
      <p>Keep to the path and you will pass the roses, then the water, then the house. Two families live between these pages. One will teach you to doubt a first impression, the other to doubt a composed face.</p>
      <p>Five flowers along the way have something to say. Do take them home with you.</p>
      <p className="sign">Yours, among the roses,<br />The Gardener</p>
      <button className="act" onClick={onClose}>Fold the letter</button>
    </Dialog>
  )
}
