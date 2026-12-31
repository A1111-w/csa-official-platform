import type { Pen, SightState, WorldFrame } from '../world'
import type { Trail } from '../trail'
import { at, type Ink } from './brush'

// Draw courses of stone, timber and snow along the same Bézier used by the feet.
export function bank(g: Pen, route: Trail, offset: number, fill: Ink) {
  g.beginPath()
  route.trace(g, offset)
  g.lineTo(2100, 561)
  g.lineTo(0, 561)
  g.closePath()
  g.fillStyle = fill
  g.fill()
}

export function edge(g: Pen, route: Trail, offset: number, color: Ink, weight: number) {
  g.beginPath()
  route.trace(g, offset)
  g.strokeStyle = color
  g.lineWidth = weight
  g.stroke()
}

export function span(g: Pen, route: Trail, from: number, to: number, top: number, bottom: number, color: Ink) {
  g.beginPath()
  g.moveTo(from, route.y(from) + top)
  for (let x = from + 5; x < to; x += 5) g.lineTo(x, route.y(x) + top)
  g.lineTo(to, route.y(to) + top)
  g.lineTo(to, route.y(to) + bottom)
  for (let x = to - 5; x > from; x -= 5) g.lineTo(x, route.y(x) + bottom)
  g.lineTo(from, route.y(from) + bottom)
  g.closePath()
  g.fillStyle = color
  g.fill()
}

// Transform just a small mark into the local tangent. Upright posts and buildings
// are drawn vertically at route.y(x), not tilted along with the paving.
export function onPath(g: Pen, route: Trail, x: number, dy: number, draw: () => void) {
  at(g, x, route.y(x) + dy, draw, 1, Math.atan(route.slope(x)))
}

export function signal(state: SightState, reduced: boolean) {
  const { hits, near, hover } = state
  const age = reduced ? Infinity : state.age
  const active = hits > 0
  const emphasis = hover ? 1 : near ? .61 : 0
  const burst = age < 2.8 ? Math.sin(Math.pow(age / 2.8, .55) * Math.PI) : 0
  return { active, age, burst, emphasis, hits }
}

export function event(f: WorldFrame) {
  const both = f.sights[0].hits > 0 && f.sights[1].hits > 0
  const time = f.reduced ? 0 : f.t
  const age = f.reduced || !both ? Infinity : f.duetAge
  return { both, time, age }
}

export function wrap(v: number, period: number) {
  return v - Math.floor(v / period) * period
}
// Some moving illustrations have hundreds of fixed strokes. Rasterise those
// details at drawing time once per destination, then articulate the parts.
// The WeakMap releases the stamp with the live canvas or the viewfinder.
export function stamp(x: number, y: number, w: number, h: number, paint: (g: Pen) => void, scale = 1.25) {
  const cache = new WeakMap<Pen, HTMLCanvasElement>()
  return (g: Pen) => {
    let tile = cache.get(g)
    if (!tile) {
      tile = document.createElement('canvas')
      tile.width = Math.ceil(w * scale)
      tile.height = Math.ceil(h * scale)
      const p = tile.getContext('2d')
      if (!p) return
      p.scale(tile.width / w, tile.height / h)
      p.translate(-x, -y)
      paint(p)
      cache.set(g, tile)
    }
    g.drawImage(tile, x, y, w, h)
  }
}
