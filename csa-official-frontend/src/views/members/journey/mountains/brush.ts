import { WIDTH, HEIGHT, randomSeed, type Pen, type WorldFrame } from '../world'
import type { Trail } from '../trail'

export type Ink = string | CanvasGradient
export type Dice = ReturnType<typeof randomSeed>
export const tau = Math.PI * 2

export function gradient(g: Pen, x: number, y: number, u: number, v: number, ...stops: string[]) {
  const a = g.createLinearGradient(x, y, u, v)
  stops.forEach((color, i) => a.addColorStop(i / (stops.length - 1), color))
  return a
}

export function down(g: Pen, y: number, v: number, ...stops: string[]) {
  return gradient(g, 0, y, 0, v, ...stops)
}

export function across(g: Pen, x: number, u: number, ...stops: string[]) {
  return gradient(g, x, 0, u, 0, ...stops)
}

export function box(g: Pen, x: number, y: number, w: number, h: number, fill: Ink, r = 0) {
  g.fillStyle = fill
  if (!r) return g.fillRect(x, y, w, h)
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}

function finish(g: Pen, fill: Ink | null, edge?: Ink, width = 1, d?: Path2D) {
  if (fill) {
    g.fillStyle = fill
    if (d) g.fill(d)
    else g.fill()
  }
  if (edge) {
    g.lineJoin = g.lineCap = 'round'
    g.strokeStyle = edge
    g.lineWidth = width
    if (d) g.stroke(d)
    else g.stroke()
  }
}

// Reuse outlines across tiles, lanterns and animation frames. Only the first
// bounded set of scene paths is retained, never a canvas or a visitor's input.
const outlines = new Map<string, Path2D>()
function path(d: string) {
  let outline = outlines.get(d)
  if (!outline) {
    outline = new Path2D(d)
    if (outlines.size < 512) outlines.set(d, outline)
  }
  return outline
}

export function shape(g: Pen, d: string, fill: Ink | null, edge?: Ink, width = 1) {
  finish(g, fill, edge, width, path(d))
}

export function line(g: Pen, d: string, edge: Ink, width = 1) {
  shape(g, d, null, edge, width)
}

export function polygon(g: Pen, a: number[], fill: Ink | null, edge?: Ink, width = 1) {
  g.beginPath()
  g.moveTo(a[0], a[1])
  for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1])
  if (fill) g.closePath()
  finish(g, fill, edge, width)
}

export function oval(g: Pen, x: number, y: number, rx: number, ry: number, fill: Ink | null, edge?: Ink, width = 1, tilt = 0) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, tilt, 0, tau)
  finish(g, fill, edge, width)
}

export function at(g: Pen, x: number, y: number, paint: () => void, scale = 1, tilt = 0) {
  g.save()
  g.translate(x, y)
  if (scale !== 1) g.scale(scale, scale)
  if (tilt) g.rotate(tilt)
  paint()
  g.restore()
}

export function fade(g: Pen, opacity: number, paint: () => void) {
  if (opacity <= 0) return
  const old = g.globalAlpha
  g.globalAlpha *= Math.min(1, opacity)
  paint()
  g.globalAlpha = old
}

export function clip(g: Pen, d: string, paint: () => void) {
  g.save()
  g.clip(path(d))
  paint()
  g.restore()
}

export function glow(g: Pen, x: number, y: number, rx: number, ry: number, color: string, strength = 1) {
  if (strength <= 0 || rx <= 0 || ry <= 0) return
  g.save()
  g.translate(x, y)
  g.scale(rx, ry)
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  halo.addColorStop(0, color)
  halo.addColorStop(1, color.slice(0, 7) + '00')
  g.globalAlpha *= Math.min(1, strength)
  box(g, -1, -1, 2, 2, halo)
  g.restore()
}

export function glint(g: Pen, x: number, y: number, radius: number, color: string) {
  glow(g, x, y, radius * 1.3, radius * 1.3, color, .4)
  at(g, x, y, () => shape(g, 'M0-1 Q.05-.08 .74 0 Q.06.05 0 1 Q-.05.08-.74 0 Q-.06-.05 0-1Z', color), radius)
}

// Small, repeatable film grain. Alpha compositing keeps the baked layer's silhouette.
export function grain(g: Pen, opacity: number) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 157
  const pen = tile.getContext('2d')
  if (!pen) return
  const pixels = pen.createImageData(157, 157)
  const rnd = randomSeed(209)
  for (let n = 0; n < pixels.data.length; n += 4) {
    pixels.data[n] = pixels.data[n + 1] = pixels.data[n + 2] = rnd() > .5 ? 255 : 0
    pixels.data[n + 3] = rnd(0, 255)
  }
  pen.putImageData(pixels, 0, 0)
  const pattern = g.createPattern(tile, 'repeat')
  if (!pattern) return
  g.save()
  g.globalAlpha *= opacity
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = pattern
  g.fillRect(0, 0, WIDTH, HEIGHT)
  g.restore()
}

export function cloud(g: Pen, rnd: Dice, x: number, y: number, rx: number, ry: number, color: string, alpha: number) {
  glow(g, x, y, rx * 1.45, ry * 1.4, color, alpha * .45)
  fade(g, alpha, () => {
    for (let i = 0; i < 30; i++) {
      const t = rnd(-1, 1), height = 1 - t * t
      glow(g, x + t * rx, y + rnd(-.65, .6) * height * ry,
        rx * rnd(.09, .55), ry * height * rnd(.25, 1.1), color, rnd(.09, .4))
    }
  })
}

export function cast(g: Pen, x: number, y: number, r: number, hue = '#090f22') {
  glow(g, x, y, r * 1.6, 22, hue, .72)
  oval(g, x, y, r, 7, hue + '73')
  oval(g, x, y, r * .72, 4, hue + '96')
}

// Animation always follows scene time, including when the viewer freezes the scene.
export function light(f: WorldFrame, index: number, route: Trail) {
  const x = route.stops[index]
  const t = f.reduced ? 0 : f.t
  const hover = f.pointer ? Math.max(0, 1 - Math.hypot((f.pointer.x - x) / 150, (f.pointer.y - route.y(x) + 88) / 213)) : 0
  const visited = !!(f.visited & (1 << index))
  const near = Math.max(0, 1 - Math.abs(f.x - x) / 168)
  const focus = Math.max(hover, near, f.focus === index ? .76 : 0)
  const age = !f.reduced && f.hit === index ? Math.min(1, f.age / 1.5) : 1
  const burst = age < 1 ? Math.sin(Math.PI * Math.pow(age, .62)) : 0
  const power = .15 + .48 * focus + .24 * Number(visited) + burst * .7
  return { t, hover, focus, visited, age, burst, power }
}

export function onStage(f: WorldFrame, x: number, radius = 180) {
  return x + radius >= f.camera && x - radius <= f.camera + f.width
}