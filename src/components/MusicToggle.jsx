export default function MusicToggle({ sound, setSound }) {
  return (
    <button className="sound" aria-pressed={sound} onClick={() => setSound(!sound)}>
      <svg viewBox="0 0 24 16" aria-hidden="true">{[3, 8, 13, 18].map((x, i) => <path key={x} d={sound ? `M${x} ${[5, 2, 4, 6][i]}V${[11, 14, 12, 10][i]}` : `M${x} 7.5V8.5`} />)}</svg>
      {sound ? 'Music on' : 'Music off'}
    </button>
  )
}
