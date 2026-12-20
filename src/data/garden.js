// All the words. Quotations are from the novels (public domain).
// Flower meanings follow Kate Greenaway's Language of Flowers, 1884.
export const flowers = [
  { id: 'rose', name: 'Rose', where: 'by the arch on the rose walk', means: 'Love', note: 'For Elizabeth and Darcy, who reach it the long way round: by a refused proposal and one very honest letter.' },
  { id: 'foxglove', name: 'Foxglove', where: 'just before the arch, on the right of the path', means: 'Insincerity', note: 'For Willoughby. Tall, charming, and better admired from a distance.' },
  { id: 'iris', name: 'Iris', where: 'on the near bank of the pond', means: 'Message', note: 'For the letter Darcy puts into Elizabeth’s hand at Rosings, which changes her mind about nearly everything.' },
  { id: 'waterlily', name: 'Water lily', where: 'floating close to the near bank', means: 'Purity of heart', note: 'For Jane Bennet, who thinks well of everybody until she is given no choice.' },
  { id: 'wisteria', name: 'Wisteria', where: 'trailing from the footbridge', means: 'Welcome, fair stranger', note: 'For the Dashwoods, taken in at Barton Cottage after losing Norland. The plant itself reached England in 1816, the year before Austen died.' },
]

export const novels = {
  pride: {
    title: 'Pride & Prejudice', world: 'Elizabeth Bennet and Mr. Darcy', year: '1813',
    quote: 'She had never seen a place for which nature had done more.', by: 'Elizabeth, on first seeing Pemberley',
  },
  sense: {
    title: 'Sense & Sensibility', world: 'Elinor and Marianne Dashwood', year: '1811',
    elinor: { quote: 'I will be calm; I will be mistress of myself.', by: 'Elinor' },
    marianne: { quote: 'It is not time or opportunity that is to determine intimacy; it is disposition alone.', by: 'Marianne' },
  },
}

export const nav = [
  { id: 'home', label: 'Home' },
  { id: 'library', label: 'The Library' },
  { id: 'pemberley', label: 'Pemberley' },
  { id: 'barton', label: 'Barton Cottage' },
  { id: 'gallery', label: 'Art Gallery' },
  { id: 'about', label: 'About' },
]
