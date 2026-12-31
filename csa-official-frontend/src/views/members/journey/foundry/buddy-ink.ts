import type { CompanionFrame, SkyFrame } from '../companion'
import { randomSeed, WIDTH, type Pen } from '../world'
import { disc, rect, sin, spark, tint } from './studio'

export function near(f: SkyFrame, x: number, span = 48) {
  return f.left - span < x && f.left + f.width + span > x
}

// Project details attached to the existing cached sky into world coordinates.
export function skyX(f: SkyFrame, x: number) {
  return x + 0.68 * (f.left - (WIDTH - f.width) * 0.5)
}

export function time(f: CompanionFrame | SkyFrame) {
  return f.reduced ? 0 : f.t
}

export function blink(f: CompanionFrame, period = 4.7) {
  if (f.reduced) return 1
  const d = f.t % period
  return d > 0.2 ? 1 : Math.max(0.09, Math.abs(d - 0.1) * 10)
}

export function arc(g: Pen, x: number, y: number, r: number, start: number, end: number, c: string, width = 1) {
  g.beginPath()
  g.arc(x, y, r, start, end)
  g.strokeStyle = c
  g.lineWidth = width
  g.stroke()
}

const rand = randomSeed(7601)
const points = Array.from({ length: 760 }, () => ({
  x: rand(-10, 2110),
  y: rand(0, 307),
  r: rand(0.65, 1.7),
  phase: rand(0, 6.28),
}))
export function dust(g: Pen, f: SkyFrame, bright: string, soft: string, top: number, height: number) {
  const t = time(f)
  g.fillStyle = soft
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    if (!near(f, p.x, 8)) continue
    const y = top + (p.y * height) / 307
    if (i % 22) {
      g.fillRect(p.x, y, p.r, p.r)
    }
  }
  for (let i = 0; i < points.length; i += 22) {
    const p = points[i]
    if (!near(f, p.x, 11)) continue
    const y = top + (p.y * height) / 307
    const strength = 0.68 + 0.27 * sin(t * 1.6 + p.phase)
    spark(g, p.x, y, p.r * 3.4 * strength, tint(bright, strength))
    disc(g, p.x, y, 0.94, bright)
  }
}

export function reflections(g: Pen, f: SkyFrame, color: string, from: number, spread: number) {
  const t = time(f)
  for (let i = 0; i < points.length; i += 4) {
    const p = points[i]
    if (!near(f, p.x, 22)) continue
    const y = f.floor(p.x) + from + (p.y / 307) * spread
    rect(g, p.x, y, 2 + p.r * 7, 0.92, tint(color, 0.34 + 0.27 * sin(t * 1.98 + p.phase)))
  }
}
