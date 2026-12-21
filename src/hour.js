// Day, sunset or moonlight, for everywhere out of doors.
import { useSyncExternalStore } from 'react'
import gsap from 'gsap'
import { U } from './garden/paint'
import { night } from './audio'
import { reduced, walk } from './walk'

const KEY = 'austen-in-bloom:hour', LIGHT = { day: [0, 0], sunset: [1, 0], moonlight: [0, 1] }, subs = new Set()
let now = 'day', outside = false
try { const v = localStorage.getItem(KEY); if (LIGHT[v]) now = v } catch { /* private window */ }
const apply = (d) => { const [x, y] = outside ? LIGHT[now] : LIGHT.day; gsap.to(U.uSky.value, { x, y, duration: reduced || walk.still ? 0 : d, ease: 'sine.inOut', overwrite: true, onUpdate: () => walk.invalidate?.() }); night(outside && now === 'moonlight'); document.documentElement.dataset.hour = outside ? now : 'day' }
export const setHour = (h) => { now = h; try { localStorage.setItem(KEY, h) } catch { /* private window */ } apply(3.2); subs.forEach((f) => f()) }
export const goOutside = (yes) => { outside = yes; apply(0) }
export const useHour = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => now)
