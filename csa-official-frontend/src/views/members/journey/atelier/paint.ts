import type { Trail } from '../trail'
import { randomSeed, type Pen, type SightState, type WorldFrame } from '../world'

type Paint = string | CanvasGradient | CanvasPattern

export function linear(g: Pen, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const grad = g.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color))
  return grad
}

export const down = (g: Pen, top: number, bottom: number, ...colors: string[]) =>
  linear(g, 0, top, 0, bottom, ...colors)

export const across = (g: Pen, left: number, right: number, ...colors: string[]) =>
  linear(g, left, 0, right, 0, ...colors)

export function radial(g: Pen, x: number, y: number, r: number, ...colors: string[]) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r)
  colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color))
  return grad
}

function ink(g: Pen, fill?: Paint, edge?: Paint, width = 1) {
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (edge) {
    g.lineWidth = width
    g.strokeStyle = edge
    g.stroke()
  }
}

export function box(g: Pen, x: number, y: number, w: number, h: number, fill: Paint, corner = 0, edge?: Paint, width?: number) {
  if (!corner && !edge) {
    g.fillStyle = fill
    g.fillRect(x, y, w, h)
    return
  }
  g.beginPath()
  g.roundRect(x, y, w, h, corner)
  ink(g, fill, edge, width)
}

export function oval(g: Pen, x: number, y: number, a: number, b: number, fill?: Paint, edge?: Paint, width?: number, angle = 0) {
  g.beginPath()
  g.ellipse(x, y, a, b, angle, 0, 2 * Math.PI)
  ink(g, fill, edge, width)
}

export function dot(g: Pen, x: number, y: number, r: number, fill?: Paint, edge?: Paint, width?: number) {
  oval(g, x, y, r, r, fill, edge, width)
}

// Only authored, constant outlines are cached here. Animated coordinates use
// the numeric drawing helpers so a long walk cannot grow this collection.
const paths = new Map<string, Path2D>()
export function shape(g: Pen, data: string, fill?: Paint, edge?: Paint, width = 1) {
  let d = paths.get(data)
  if (!d) {
    d = new Path2D(data)
    paths.set(data, d)
  }
  if (fill) {
    g.fillStyle = fill
    g.fill(d)
  }
  if (edge) {
    g.lineWidth = width
    g.strokeStyle = edge
    g.stroke(d)
  }
}

export function poly(g: Pen, points: number[], fill: Paint, edge?: Paint, width?: number) {
  g.beginPath()
  g.moveTo(points[0], points[1])
  for (let k = 2; k < points.length; k += 2) g.lineTo(points[k], points[k + 1])
  g.closePath()
  ink(g, fill, edge, width)
}

export function line(g: Pen, x: number, y: number, u: number, v: number, color: Paint, width = 1) {
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  ink(g, undefined, color, width)
}

export function place(g: Pen, x: number, y: number, paint: () => void, scale = 1, angle = 0, scaleY = scale) {
  g.save()
  g.translate(x, y)
  if (angle) g.rotate(angle)
  g.scale(scale, scaleY)
  paint()
  g.restore()
}

export function clip(g: Pen, path: string, paint: () => void) {
  g.save()
  g.clip(new Path2D(path))
  paint()
  g.restore()
}

// An elliptical falloff also works for pools of reflected light and contact shadows.
export function haze(g: Pen, x: number, y: number, a: number, b: number, color: string) {
  g.save()
  g.translate(x, y)
  g.scale(a, b)
  box(g, -1, -1, 2, 2, radial(g, 0, 0, 1, color, color.slice(0, 7) + '00'))
  g.restore()
}

export function shadow(g: Pen, x: number, y: number, a: number, color = '#45314a') {
  haze(g, x + 16, y + 5, a * 1.55, 24, color + '75')
  haze(g, x + 3, y, a * 1.15, 9, color + 'c9')
}

export function glint(g: Pen, x: number, y: number, size: number, color = '#ffffee') {
  place(g, x, y, () => {
    shape(g, 'M0 -1 Q.08 -.1 .72 0 Q.08 .09 0 1 Q-.08 .09 -.72 0 Q-.08 -.1 0 -1Z', color)
  }, size)
}

// Keep the grain independent of device pixel ratio and frame time.
// source-atop leaves the unpainted part of a transparent layer clear.
let texture: HTMLCanvasElement | undefined
export function grain(g: Pen, strength = .08) {
  if (typeof document === 'undefined') return
  if (!texture) {
    texture = document.createElement('canvas')
    texture.width = texture.height = 192
    const p = texture.getContext('2d')!
    const data = p.createImageData(192, 192)
    const r = randomSeed(416)
    for (let i = 0; i < data.data.length; i += 4) {
      const v = r() < .5 ? 255 : 0
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v
      data.data[i + 3] = r(0, 255)
    }
    p.putImageData(data, 0, 0)
  }
  const pattern = g.createPattern(texture, 'repeat')
  if (!pattern) return
  g.save()
  g.globalCompositeOperation = 'source-atop'
  g.globalAlpha = strength
  box(g, 0, 0, 2100, 560, pattern)
  g.restore()
}

export function visible(f: WorldFrame, x: number, margin = 175) {
  return x >= f.camera - margin && x <= f.camera + f.width + margin
}

// Each object has a persistent physical sign of a visit plus a short action.
// With reduced motion the completed pose is drawn immediately.
export function response(f: WorldFrame, i: number, path: Trail) {
  const x = path.stops[i]
  const visited = !!(f.visited & (1 << i))
  const p = f.pointer
  const hovering = !!p && Math.abs(p.x - x) < 144 && p.y > 76 && p.y < path.y(p.x)
  const near = Math.min(1, Math.max(0, (245 - Math.abs(f.x - x)) / 125))
  const light = hovering ? 1 : Math.max(f.focus === i ? .76 : 0, near * .72, visited ? .36 : 0)
  const age = f.hit === i && !f.reduced ? f.age : Infinity
  const phase = Math.min(1, age / 1.65)
  const pulse = phase < 1 ? Math.sin(Math.PI * phase) : 0
  return { visited, light, age, phase, pulse, hovering }
}

export function gesture(state: SightState, reduced: boolean, seconds: number) {
  const { hits, near, hover } = state
  const u = reduced || !hits ? 1 : Math.min(1, state.age / seconds)
  const focus = hover ? 1 : near ? .7 : 0
  const pulse = u === 1 ? 0 : Math.sin(u * Math.PI)
  return { hits, focus, u, pulse, progress: 1 - (1 - u) ** 3 }
}

export function duet(f: WorldFrame, duration: number) {
  const [left, right] = f.sights
  const active = left.hits > 0 && right.hits > 0
  const u = active && !f.reduced ? Math.min(1, f.duetAge / duration) : 1
  // Pausing clears both ages. Keep the combined tableau in view when the
  // first of the two attractions is selected last in reduced motion.
  const first = left.age === right.age ? left.near : left.age < right.age
  return { active, u, pulse: u < 1 ? Math.sin(u * Math.PI) : 0, first }
}

// Both edges follow exactly the same cubic profile as the feet. Store no
// transformed vertices, so all four terrains can also render as thumbnails.
export function band(g: Pen, path: Trail, top: number, bottom: number, paint: Paint) {
  g.beginPath()
  path.trace(g, top)
  const knots = path.knots
  const end = knots[knots.length - 1]
  g.lineTo(end[0], end[1] + bottom)
  for (let i = knots.length - 1; i > 0; i--) {
    const [x, y] = knots[i], [u, v] = knots[i - 1], third = (x - u) / 3
    g.bezierCurveTo(x - third, y + bottom, u + third, v + bottom, u, v + bottom)
  }
  g.closePath()
  g.fillStyle = paint
  g.fill()
}

export function seam(g: Pen, path: Trail, offset: number, color: Paint, width: number) {
  g.beginPath()
  path.trace(g, offset)
  g.strokeStyle = color
  g.lineWidth = width
  g.stroke()
}

export function along(g: Pen, path: Trail, x: number, dy: number, paint: () => void, scale = 1) {
  place(g, x, path.y(x) + dy, paint, scale, Math.atan(path.slope(x)))
}

// A folded bird shared by the paper-mail and the piano worlds.
// The lower wing follows the upper one with less travel.
export function crane(g: Pen, x: number, y: number, size: number, wing: number, gold = false, tilt = 0) {
  place(g, x, y, () => {
    const mid = gold ? '#ffcb22' : '#ffeacc'
    const deep = gold ? '#c17a10' : '#db876c'
    const pale = gold ? '#fff890' : '#fffdf2'
    const tip = -27 - wing * 15
    poly(g, [-5, 2, 5, tip, 11, -3], deep)
    poly(g, [-22, -15, 0, 1, 10, -4, 4, 7, -4, 6], mid, deep, .45)
    poly(g, [-22, -15, -6, 0, -2, 5], pale)
    poly(g, [3, 4, 13, -15, 19, -17, 26, -13, 17, -13, 11, -2], mid)
    poly(g, [3, 4, 17, -13, 11, -2], deep)
    poly(g, [13, -15, 19, -17, 26, -13], pale)
    poly(g, [2, 3, -14, -1, -25, tip, -3, -10], pale, mid, .5)
    poly(g, [-25, tip, -3, -10, 2, 3], mid)
    poly(g, [-13, -1, 2, 3, -17, 15 - wing * 6], pale)
    poly(g, [2, 3, -9, 12, -17, 15 - wing * 6], deep)
  }, size, tilt)
}

export function cat(g: Pen, x: number, y: number, scale: number, wink = false) {
  place(g, x, y, () => {
    shape(g, 'M-26 1L-23 -25L-9 -16Q0 -19 10 -16L23 -25L26 0C30 28 -30 28 -26 1Z',
      down(g, -20, 18, '#fff6df', '#ffc878'), '#754962', 1.6)
    shape(g, 'M-23 -7L-21 -20L-12 -14M12 -14L21 -20L23 -7', '#f6958b')
    shape(g, 'M-9 -16L-6 -9L-2 -17L1 -7L5 -17L9 -12L10 -16', '#d77645')
    for (const s of [-1, 1]) {
      if (wink && s > 0) shape(g, 'M7 1Q11 -4 15 1', undefined, '#42273e', 2)
      else oval(g, s * 11, 0, 2, 3, '#42273e')
      oval(g, s * 16, 6, 4, 2.3, '#f18a7b')
      for (let j = 0; j < 2; j++) line(g, s * 21, 4 + j * 4, s * 30, 2 + j * 7, '#72464d', 1)
    }
    shape(g, 'M-4 6Q-3 10 0 6Q3 10 4 6M-2 4H2L0 6Z', '#bd5856', '#5a393c', 1.2)
  }, scale)
}
