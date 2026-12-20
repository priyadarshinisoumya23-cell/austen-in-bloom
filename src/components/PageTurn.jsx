import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const N = 12
// One leaf of paper in the act of turning. It is cut into narrow strips, each hinged to the last,
// so the sheet really bends: the free edge leads on the way up and trails on the way down.
export default function PageTurn({ back = false, front, reverse, duration = 1.15, onDone }) {
  const root = useRef()
  useLayoutEffect(() => {
    const strips = [...root.current.querySelectorAll('.strip')], o = { t: back ? 1 : 0 }
    const pose = () => {
      const t = o.t, base = -180 * t, bend = Math.sin(t * Math.PI * 2) * 62 + Math.sin(t * Math.PI) * 10 * (back ? 1 : -1)
      let a = base
      strips.forEach((s, j) => {
        const w = j / (N - 1), d = j ? (-bend * (0.5 + w)) / (N - 1) : 0
        let r = j ? d : base
        if (a + (j ? d : 0) > 0) r = -a; if (a + (j ? d : 0) < -180 && j) r = -180 - a
        a = j ? a + r : base
        s.style.transform = `${j ? '' : 'translateZ(1px) '}rotateY(${r}deg)`
        const k = Math.sin((-a * Math.PI) / 180) // 0 flat, 1 standing on edge
        s.style.setProperty('--dark', (k * 0.34).toFixed(3)); s.style.setProperty('--light', (Math.max(0, Math.sin(((-a - 20) * Math.PI) / 90)) * 0.28).toFixed(3))
      })
      root.current.style.setProperty('--cast', Math.sin(t * Math.PI).toFixed(3)); root.current.style.setProperty('--t', t.toFixed(3))
    }
    pose()
    const tw = gsap.to(o, { t: back ? 0 : 1, duration, ease: 'power1.inOut', onUpdate: pose, onComplete: onDone })
    return () => tw.kill()
  }, [])
  const strip = (j) => (
    <div className="strip" style={{ left: j ? `calc(var(--pw) / ${N})` : 0, width: `calc(var(--pw) / ${N})` }}>
      <div className="face"><div style={{ left: `calc(var(--pw) / ${N} * ${-j})` }}>{front}</div></div>
      <div className="face rear"><div style={{ left: `calc(var(--pw) / ${N} * ${-(N - 1 - j)})` }}>{reverse}</div></div>
      {j < N - 1 && strip(j + 1)}
    </div>
  )
  return <div className="leaf-turn" ref={root} aria-hidden="true"><span className="cast r" /><span className="cast l" />{strip(0)}</div>
}
