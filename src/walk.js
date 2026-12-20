// The walk: turns page scroll into a position along the garden path (0 = gate, 4 = house).
import gsap from 'gsap'

gsap.ticker.lagSmoothing(0) // keep to the clock even when frames are slow
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
export const walk = {
  p: 0, leave: 0, stops: [], tween: null,
  still: import.meta.env.DEV && location.search.includes('still') ? { reveal: +(new URLSearchParams(location.search).get('still') || 1), bare: location.search.includes('bare') } : null,
  collect() { this.stops = [...document.querySelectorAll('[data-stop]')].map((el) => el.offsetTop) },
  measure() {
    const s = this.stops, y = scrollY
    if (s.length < 2) return 0
    for (let i = 0; i < s.length - 1; i++) if (y < s[i + 1]) return i + Math.max(0, (y - s[i]) / (s[i + 1] - s[i]))
    return s.length - 1
  },
  to(i, seconds) {
    this.collect()
    const y = Math.min(this.stops[i], document.documentElement.scrollHeight - innerHeight)
    this.tween?.kill()
    if (reduced || this.still) return scrollTo(0, y)
    const o = { y: scrollY }
    this.tween = gsap.to(o, { y, duration: seconds ?? Math.min(6, 2 + Math.abs(i - this.p) * 1.1), ease: 'sine.inOut', onUpdate: () => scrollTo(0, o.y) })
  },
}
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => walk.tween?.kill(), { passive: true })
