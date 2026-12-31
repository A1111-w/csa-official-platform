import { GROUND, HEIGHT, STOPS, WIDTH, randomSeed, type Pen, type WorldFrame } from '../world'

type Ink = string | CanvasGradient
export const tau = Math.PI * 2
export const { cos, sin } = Math

export function tint(color: string, opacity: number) {
  return (
    color +
    Math.max(0, Math.min(255, Math.round(opacity * 255)))
      .toString(16)
      .padStart(2, '0')
  )
}

export function gradient(g: Pen, x: number, y: number, dx: number, dy: number, colors: string[]) {
  const ramp = g.createLinearGradient(x, y, x + dx, y + dy)
  colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color))
  return ramp
}

export const h = (g: Pen, x: number, w: number, ...colors: string[]) => gradient(g, x, 0, w, 0, colors)
export const v = (g: Pen, y: number, height: number, ...colors: string[]) => gradient(g, 0, y, 0, height, colors)

export function radial(g: Pen, x: number, y: number, r: number, ...colors: string[]) {
  const ramp = g.createRadialGradient(x, y, 0, x, y, r)
  colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color))
  return ramp
}

function paint(g: Pen, fill: Ink | null, edge?: Ink, width = 1, path?: Path2D) {
  if (fill) {
    g.fillStyle = fill
    if (path) g.fill(path)
    else g.fill()
  }
  if (edge) {
    g.strokeStyle = edge
    g.lineWidth = width
    if (path) g.stroke(path)
    else g.stroke()
  }
}

export function rect(g: Pen, x: number, y: number, w: number, height: number, color: Ink) {
  g.fillStyle = color
  g.fillRect(x, y, w, height)
}

export function box(
  g: Pen,
  x: number,
  y: number,
  w: number,
  height: number,
  r: number,
  fill: Ink | null,
  edge?: Ink,
  width?: number,
) {
  g.beginPath()
  g.roundRect(x, y, w, height, r)
  paint(g, fill, edge, width)
}

export function oval(
  g: Pen,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: Ink | null,
  edge?: Ink,
  width?: number,
  angle = 0,
) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, angle, 0, tau)
  paint(g, fill, edge, width)
}

export const disc = (g: Pen, x: number, y: number, r: number, fill: Ink | null, edge?: Ink, width?: number) =>
  oval(g, x, y, r, r, fill, edge, width)

export function poly(g: Pen, pts: number[], fill: Ink | null, edge?: Ink, width?: number) {
  g.beginPath()
  g.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
  if (fill) g.closePath()
  paint(g, fill, edge, width)
}

export const line = (g: Pen, x: number, y: number, x2: number, y2: number, color: Ink, width = 1) =>
  poly(g, [x, y, x2, y2], null, color, width)

export function path(g: Pen, shape: string | Path2D, fill: Ink | null, edge?: Ink, width?: number) {
  paint(g, fill, edge, width, typeof shape === 'string' ? new Path2D(shape) : shape)
}

export function local(g: Pen, x: number, y: number, angle = 0, scale = 1) {
  g.save()
  g.translate(x, y)
  if (angle) g.rotate(angle)
  if (scale !== 1) g.scale(scale, scale)
}

export function glow(g: Pen, x: number, y: number, rx: number, ry: number, color: string, power = 1) {
  if (power <= 0 || !rx || !ry) return
  g.save()
  g.translate(x, y)
  g.scale(rx, ry)
  g.globalAlpha *= Math.min(1, power)
  rect(g, -1, -1, 2, 2, radial(g, 0, 0, 1, color, tint(color, 0.4), tint(color, 0.12), tint(color, 0)))
  g.restore()
}

export function groundShadow(g: Pen, x: number, y: number, w: number, depth = 16) {
  glow(g, x + 12, y, w * 1.7, depth * 1.5, '#090817', 0.95)
  oval(g, x + 5, y - 1, w, depth * 0.55, '#09071496')
}

export function spark(g: Pen, x: number, y: number, r: number, color: string) {
  poly(
    g,
    [
      x,
      y - r,
      x + r * 0.12,
      y - r * 0.15,
      x + r * 0.75,
      y,
      x + r * 0.12,
      y + r * 0.15,
      x,
      y + r,
      x - r * 0.12,
      y + r * 0.15,
      x - r * 0.75,
      y,
      x - r * 0.12,
      y - r * 0.15,
    ],
    color,
  )
}

export function ticks(
  g: Pen,
  x: number,
  y: number,
  radius: number,
  count: number,
  delta: number,
  ink: Ink,
  start = 0,
  sweep = tau,
  major = 5,
) {
  g.beginPath()
  for (let i = 0; i < count; i++) {
    const a = start + (sweep * i) / count
    const inner = radius - delta * (i % major === 0 ? 1 : 0.46)
    g.moveTo(x + cos(a) * radius, y + sin(a) * radius)
    g.lineTo(x + cos(a) * inner, y + sin(a) * inner)
  }
  g.strokeStyle = ink
  g.lineWidth = 0.92
  g.stroke()
}

export function rivet(g: Pen, x: number, y: number, r = 2.5, cool = false) {
  disc(g, x, y + 0.6, r + 1, '#110c17bc')
  disc(
    g,
    x,
    y,
    r,
    radial(
      g,
      x - r * 0.38,
      y - r * 0.48,
      r * 1.4,
      '#fffcda',
      cool ? '#a5bcdc' : '#d99654',
      cool ? '#415879' : '#70401c',
      '#150e1b',
    ),
  )
  line(g, x - r * 0.6, y + r * 0.4, x + r * 0.6, y - r * 0.4, '#16131fc6', 0.9)
}

// Static surfaces share a tile of fine, deterministic light and dark flecks.
// Source-atop keeps the sky visible through windows and between supports.
let paper: HTMLCanvasElement | undefined
export function grain(g: Pen, opacity: number, top = 0) {
  if (typeof document === 'undefined' || !g.createPattern) return
  if (!paper) {
    const tile = document.createElement('canvas')
    const size = 161
    tile.width = tile.height = size
    const ctx = tile.getContext('2d')
    if (!ctx) return
    const noise = ctx.createImageData(size, size)
    const rand = randomSeed(7169)
    for (let i = 0; i < noise.data.length; i += 4) {
      const a = rand(-1, 1)
      if (a > 0) noise.data.fill(255, i, i + 3)
      noise.data[i + 3] = Math.floor(a * a * 255)
    }
    ctx.putImageData(noise, 0, 0)
    paper = tile
  }
  const pattern = g.createPattern(paper, 'repeat')
  if (!pattern) return
  g.save()
  g.globalCompositeOperation = 'source-atop'
  g.globalAlpha *= opacity
  g.fillStyle = pattern
  g.fillRect(0, top, WIDTH, HEIGHT - top)
  g.restore()
}

export function visible(f: WorldFrame, x: number, margin = 180) {
  return x > f.camera - margin && x < f.camera + f.width + margin
}

export function time(f: WorldFrame) {
  return f.reduced ? 0 : f.t
}

// The character stops to the left of the equipment. Approach warms the lamps,
// the pointer steers moving parts, and the last activation gets a short pulse.
export function signal(f: WorldFrame, i: number) {
  const x = STOPS[i]
  const distance = Math.hypot(f.x - x + 50, f.y - GROUND)
  const near = Math.max(0, 1 - distance / 265)
  const dx = f.pointer ? f.pointer.x - x : 0
  const hover = f.pointer ? Math.max(0, 1 - Math.hypot(dx, (f.pointer.y - 298) * 0.7) / 215) : 0
  const seen = Boolean(f.visited & (1 << i))
  const on = f.focus === i
  const age = f.hit === i && !f.reduced ? f.age : Infinity
  const phase = Math.max(0, Math.min(1, age / 1.85))
  const pulse = phase < 1 ? sin(Math.PI * phase ** 0.65) : 0
  const power = Math.min(1, 0.38 * near + 0.58 * hover + (seen ? 0.32 : 0) + (on ? 0.23 : 0))
  const aim = hover * Math.max(-1, Math.min(1, dx / 80))
  return { power, pulse, phase, aim, seen }
}
