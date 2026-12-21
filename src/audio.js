// Sound, made in the browser: a music box waltz, birds, and water that grows near the pond.
import { walk } from './walk'

let play, ctx, master, water, fire, rain, birds = 1, timers = [], where = 'garden', dark = false
const NOTE = (n) => 440 * 2 ** ((n - 69) / 12)
// One bar of three beats per chord, D major
const BARS = [[50, 66, 69], [47, 66, 71], [43, 67, 71], [45, 64, 73], [50, 69, 74], [52, 67, 71], [45, 64, 69], [50, 66, 69]]
const SCALE = [74, 76, 78, 79, 81, 83, 85, 86, 88]

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination)
  const len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3 }
  const room = ctx.createConvolver(); room.buffer = ir
  const wet = ctx.createGain(); wet.gain.value = 0.4; room.connect(wet).connect(master)
  const bus = ctx.createGain(); bus.connect(master); bus.connect(room)

  const pluck = (n, t, v, dur = 2.4) => {
    for (const [k, a] of [[1, 1], [3.01, 0.22], [5.4, 0.07]]) {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.frequency.value = NOTE(n) * k
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / k ** 0.5)
      o.connect(g).connect(bus); o.start(t); o.stop(t + dur)
    }
  }
  play = pluck
  let bar = 0, next = ctx.currentTime + 0.6, deg = 4
  const beat = 0.62
  timers.push(setInterval(() => {
    while (next < ctx.currentTime + 1) {
      const c = BARS[bar % BARS.length]
      pluck(c[0], next, 0.07, 2.8); pluck(c[1], next + beat, 0.028); pluck(c[2], next + beat * 2, 0.028)
      const sing = bar % 16 < 13
      for (let b = 0; sing && b < 3; b++) {
        if (b && Math.random() < 0.42) continue
        deg = Math.max(0, Math.min(8, deg + [-2, -1, -1, 1, 1, 2][(Math.random() * 6) | 0]))
        let n = SCALE[deg]
        if (!b) while (!c.some((k) => (k - n) % 12 === 0)) n--
        pluck(n, next + b * beat + Math.random() * 0.015, 0.05)
        if (b === 2 && Math.random() < 0.3) pluck(SCALE[Math.max(0, deg - 1)], next + 2.5 * beat, 0.03)
      }
      next += beat * 3; bar++
    }
  }, 250))

  const bird = () => {
    const t = ctx.currentTime, f = 2400 + Math.random() * 1900, n = 2 + ((Math.random() * 5) | 0), pan = ctx.createStereoPanner()
    pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(bus)
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), s = t + i * (0.11 + Math.random() * 0.05)
      o.frequency.setValueAtTime(f * (1 + Math.random() * 0.2), s); o.frequency.exponentialRampToValueAtTime(f * (0.75 + Math.random() * 0.6), s + 0.08)
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.012 * birds, s + 0.015); g.gain.linearRampToValueAtTime(0, s + 0.09)
      o.connect(g).connect(pan); o.start(s); o.stop(s + 0.1)
    }
    timers[1] = setTimeout(bird, 1800 + Math.random() * 6000)
  }
  timers[1] = setTimeout(bird, 1500)

  const nb = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = nb.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) d[i] = (last = last * 0.97 + (Math.random() * 2 - 1) * 0.03) * 8
  const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true
  const voice = (type, freq, q, start) => { const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = start; src.connect(f).connect(g).connect(master); return g }
  water = voice('bandpass', 700, 0.5, 0); fire = voice('lowpass', 260, 0.3, 0); rain = voice('highpass', 2600, 0.2, 0); src.start()
  // the hearth: a low murmur and the odd crack
  timers.push(setInterval(() => {
    if (where === 'garden' || where === 'hush' || Math.random() < 0.45) return
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), t = ctx.currentTime; s.buffer = nb; f.type = 'bandpass'; f.frequency.value = 1400 + Math.random() * 2600; f.Q.value = 2
    g.gain.setValueAtTime(0.25 * Math.random(), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04); s.connect(f).connect(g).connect(bus); s.start(t, Math.random() * 3, 0.05)
  }, 420))
  // crickets, and an owl now and then, under the moon
  timers.push(setInterval(() => {
    if (!dark) return; const t = ctx.currentTime
    if (Math.random() < 0.7) for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), s = t + i * 0.055; o.frequency.value = 4300 + Math.random() * 90; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.006, s + 0.012); g.gain.linearRampToValueAtTime(0, s + 0.04); o.connect(g).connect(bus); o.start(s); o.stop(s + 0.05) }
    if (Math.random() < 0.035) for (const [d, l] of [[0, 0.5], [0.9, 0.16], [1.12, 0.16], [1.36, 0.8]]) { const o = ctx.createOscillator(), g = ctx.createGain(), s = t + d; o.frequency.setValueAtTime(390, s); o.frequency.linearRampToValueAtTime(365, s + l); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.035, s + 0.06); g.gain.linearRampToValueAtTime(0, s + l); o.connect(g).connect(bus); o.start(s); o.stop(s + l + 0.02) }
  }, 620))
  timers.push(setInterval(mix, 300))
}

// Each room has its own air
function mix() {
  if (!ctx) return
  const to = (g, v) => g.gain.setTargetAtTime(v, ctx.currentTime, 0.7)
  to(water, where === 'garden' ? 0.012 + 0.09 * Math.exp(-((walk.p - 2) ** 2) * 1.6) : 0)
  to(fire, where === 'fire' ? 0.16 : where === 'rain' ? 0.08 : 0); to(rain, where === 'rain' ? 0.5 : 0)
  birds = dark ? 0 : where === 'garden' ? 1 : where === 'hush' ? 0.25 : 0
}
export function room(name) { where = name; mix() }

// Short pieces for the instruments in the rooms, written for this site. [note, beats]
const TUNES = {
  pride: [0.3, [[74, 1], [78, 1], [81, 1], [86, 2], [85, 1], [83, 1], [81, 1], [78, 1], [79, 3], [76, 1], [79, 1], [83, 1], [88, 2], [86, 1], [85, 1], [81, 1], [85, 1], [86, 3]], [50, 57, 62, 55, 59, 57]],
  sense: [0.42, [[76, 2], [79, 1], [78, 2], [74, 1], [71, 2], [74, 1], [72, 3], [71, 2], [74, 1], [79, 2], [78, 1], [76, 3]], [52, 50, 47, 48, 47, 52]],
  harp: [0.11, [50, 57, 62, 66, 69, 74, 78, 81, 86, 81, 78, 74, 69, 66, 62, 55, 62, 67, 71, 74, 79, 83, 86, 83, 79, 74, 71, 67, 57, 61, 64, 69, 73, 76, 81, 85, 81, 76, 73, 69, 62, 66, 69, 74, 78, 81, 86, 90].map((n) => [n, 1]), []],
}
export function tune(name) {
  if (!ctx) return
  const [b, notes, bass] = TUNES[name]; let t = ctx.currentTime + 0.15; const t0 = t
  for (const [n, d] of notes) { play(n, t, name === 'harp' ? 0.07 : 0.13, 2.6); t += d * b }
  bass.forEach((n, i) => { play(n, t0 + i * 3 * b, 0.1, 2.8); play(n + 12, t0 + (i * 3 + 1) * b, 0.04); play(n + 16, t0 + (i * 3 + 2) * b, 0.04) })
}

export function night(yes) { dark = yes; mix() }
// One note, for keys and strings you touch yourself
export function note(n, v = 0.14) { if (ctx) play(n, ctx.currentTime, v, 2.6) }
// A puff at a candle, or a match
export function puff() {
  if (!ctx) return
  const t = ctx.currentTime, b = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0.12; s.connect(f).connect(g).connect(master); s.start(t)
}

// Paper turning
export function swish() {
  if (!ctx) return
  const t = ctx.currentTime, b = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8
  f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3800, t + 0.22); f.frequency.exponentialRampToValueAtTime(1300, t + 0.5)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.16); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); s.connect(f).connect(g).connect(master); s.start(t)
}

export async function sound(on) {
  if (on && !ctx) setup()
  if (!ctx) return
  if (on) await ctx.resume()
  master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, on ? 1.2 : 0.25)
  if (!on) setTimeout(() => master.gain.value < 0.05 && ctx.suspend(), 1500)
}
