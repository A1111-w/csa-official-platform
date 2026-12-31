import type { CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { dot, glint, line, oval, radial } from './paint'

export const tau = Math.PI * 2
export const ink = '#302339'
export const cream = '#fff3ca'

export function visible(f: SkyFrame, x: number, radius: number) {
  return x + radius > f.left && x - radius < f.left + f.width
}

export function blink(f: CompanionFrame, delay = 0) {
  if (f.reduced) return 1
  const clock = (f.t + delay) % 4.17
  return Math.min(1, .04 + Math.abs(clock - 3.86) * 12)
}

// The pupils move within the white of the eye. The lens glint stays on the
// lit side of the face even when the companion is looking to the right.
export function eye(g: Pen, f: CompanionFrame, x: number, y: number, r: number, color: string, open: number) {
  if (open < .19) {
    line(g, x - r, y, x + r, y, ink, 1.6)
    return
  }
  const height = r * open * 1.22
  const u = x + r * .32 * f.lookX, v = y + height * .26 * f.lookY
  oval(g, x, y, r, height, '#fffdf3', ink, 1.1)
  oval(g, u, v, r * .76, height * .8, color)
  oval(g, u, v - .18, r * .54, height * .61, '#211930')
  dot(g, u - .92, v - .97 * open, r * .29, '#fff')
}

export function jewel(g: Pen, x: number, y: number, r: number, color: string) {
  dot(g, x, y, r, radial(g, x - r * .35, y - .39 * r, r * 1.52, '#fffdda', color, '#70374a'), ink, 1)
  glint(g, x - r * .32, y - .35 * r, r * .53)
}

// A single outline for the high, stationary pinpoints. No per-frame
// resampling, images or independent animation clocks.
export function stars(seed: number, count: number, bottom: number) {
  let field: Path2D | undefined
  return (g: Pen, color: string) => {
    if (!field) {
      field = new Path2D()
      for (let i = 0; i < count; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        const x = seed / 4294967296 * 2100
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        const y = seed / 4294967296 * bottom
        const r = .32 + ((i * .7827) % 1) * .94
        field.moveTo(x + r, y)
        field.arc(x, y, r, 0, tau)
      }
    }
    g.fillStyle = color
    g.fill(field)
  }
}

// Small pieces of repeat artwork are drawn once, at twice their world size.
// Their position, orientation and transparency still belong to the live sky.
// Each stamp has a fixed size and no frame data ever becomes a cache key.
export function stamp(width: number, height: number, paint: (g: Pen) => void) {
  let canvas: HTMLCanvasElement | undefined
  return (g: Pen, x: number, y: number, scale = 1, angle = 0) => {
    if (!canvas && typeof document !== 'undefined') {
      const sheet = document.createElement('canvas')
      sheet.width = width * 2
      sheet.height = height * 2
      const ctx = sheet.getContext('2d')
      if (ctx) {
        ctx.setTransform(2, 0, 0, 2, width, height)
        paint(ctx)
        canvas = sheet
      }
    }
    g.save()
    g.translate(x, y)
    if (angle) g.rotate(angle)
    if (scale !== 1) g.scale(scale, scale)
    if (canvas) g.drawImage(canvas, -width * .5, -height * .5, width, height)
    else paint(g)
    g.restore()
  }
}
