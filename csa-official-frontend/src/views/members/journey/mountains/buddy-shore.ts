import type { SkyFrame } from '../companion'
import type { Pen } from '../world'
import { at, box, down, fade, glint, glow, line, oval, shape } from './brush'
import { stamp, wrap } from './terrain'
import { pearl, visible } from './buddy-trim'

const lime = '#cdff67'
const pool = '#51ffd2'
const torch = stamp(-24, -24, 48, 48, g => {
  glow(g, 0, 0, 24, 24, '#77ff5f', .43)
  glow(g, 0, 0, 12, 12, '#f3ff67', .69)
  oval(g, 0, 0, 2.4, 2.4, '#fffaa5')
}, 1.42)

function firefly(g: Pen, x: number, y: number, size: number, opacity: number, t: number) {
  fade(g, opacity, () => at(g, x, y, () => {
    torch(g)
    if (size < .84) return
    const wing = .43 + .56 * Math.abs(Math.cos(t * 13))
    for (const s of [-1, 1]) {
      oval(g, 2 - 3 * s, -3.2, 4.5, 1.8 * wing, '#d5ffff9c', '#caffffbc', .56, s * .64)
    }
    oval(g, 2.9, -1.4, 2.3, 1.5, '#114937', undefined, 1, -.53)
    oval(g, -.55, .34, 2.5, 2, '#ffffb6', lime, .93, -.42)
  }, size, .36 * Math.sin(t * 1.2)))
}

export function rainLights(g: Pen, f: SkyFrame) {
  box(g, 0, 0, 2100, 412, down(g, 0, 412, '#0c0638e4', '#14235ba7', '#0042537e', '#006a6640', '#00897d00'))
  for (let n = 0; n < 7; n++) {
    const x = 95 + n * 315 + 78 * Math.cos(f.t * .32 + n)
    if (!visible(f, x, 267)) continue
    glow(g, x, 91 + 54 * Math.sin(n * 11), 260, 117, n % 2 ? '#2268d1' : '#129677', .46)
  }
  // The campus already has a close sheet of rain. Fine diagonal threads
  // above the lake give it depth and remain visible when the sun comes out.
  g.beginPath()
  for (let i = 0; i < 172; i++) {
    const x = wrap(i * 489.37 + 74, 2200) - 12
    if (!visible(f, x, 55)) continue
    const y = wrap(i * 341.13 + f.t * (269 + i % 7 * 23), 362) - 32
    const length = 11 + i % 9
    g.moveTo(x - y * .15, y)
    g.lineTo(x - (y + length) * .15, y + length)
  }
  g.lineWidth = .93
  g.strokeStyle = down(g, 0, 327, '#b6d6ff14', '#afffea68', '#abffef41', '#a0ffee02')
  g.stroke()
  // A wandering flight path and a second group lower down by the water.
  for (let i = 0; i < 135; i++) {
    const x = wrap(i * 1344.81 + f.t * (9 + i % 9) + 26 * Math.sin(f.t * .92 + i), 2176) - 38
    if (!visible(f, x, 48)) continue
    const water = i % 3 === 0
    const a = .011 * x - f.t * .31
    const y = (water ? 246 + 11 * Math.sin(a * 2) : 94 + Math.sin(a) * 38 + Math.sin(a * 1.54) * 21)
      + (i % 11 - 5) * 4.3 + Math.cos(f.t * 1.31 + i) * 13
    const k = .63 + .36 * Math.cos(f.t * 2.48 + i * 43.6)
    firefly(g, x, y, .21 + .21 * (i % 5), k, f.t + i)
    if (water) {
      const v = 279 + (279 - y) * .54
      const d = Math.cos(5 * f.t + i) * 7
      glow(g, x, v, 18, 11, lime, k * .44)
      oval(g, x + d, v, 6, .81, '#d4ff8576')
      oval(g, x - d, v + 3, 8.3, .68, '#aff78b96')
    }
  }
}

function pads(g: Pen) {
  oval(g, 0, 1, 44, 6.6, null, '#88eece9c', .89)
  shape(g, 'M-31-1 C-29-11 23-11 29-1 Q32 7 7 7 L0-1 -1 7 Q-32 7-31-1Z',
    down(g, -7, 7, '#8ebe65', '#317957', '#084a4d'), '#aeef8a', 1.3)
  line(g, 'M-27-2 L-3 0 -18 4 M21-4 L3 0 23 3', '#8aca75', .91)
  oval(g, -16, -3, 2.67, 1.46, '#e2fff1')
  oval(g, -21, -1, 1.52, .71, pool)
  for (let i = -2; i <= 2; i++) at(g, 4, -2, () => {
    shape(g, 'M-1 0 Q-10-8 0-19 Q9-9 1 0Z', down(g, -19, 0, pearl, '#c8f7fd', '#60b9f7'), '#ecffeb', .91)
  }, .93, i * .65)
  oval(g, 4, -6, 5, 2.4, '#fed75d')
  glint(g, 4, -6, 5, '#faffd4')
}

// The seven lamp caps in campus.walk are upright even on a slope. Each
// runnel leaves the bottom rim, stretches, then breaks up on the wet slab.
function runnels(g: Pen, f: SkyFrame) {
  for (const x of [89, 405, 746, 1036, 1443, 1695, 2018]) {
    if (!visible(f, x, 61)) continue
    const scale = x === 1036 ? 1.07 : .89
    const rim = f.floor(x) - 36 - 129 * scale
    glow(g, x, rim - 22, 55, 67, '#fede89', .28 + .11 * Math.cos(3 * f.t + x))
    for (const side of [-1, 1]) {
      const p = wrap(f.t * .89 + x * .68 + side * .274, 1)
      const u = x + side * 13 * scale
      const landing = f.floor(u - 7) + 4
      if (p < .63) {
        const progress = Math.max(0, (p - .14) / .49) ** 2
        const v = rim + (landing - rim) * progress
        oval(g, u - 7 * progress, v, 1.24, 2 + 3.8 * progress, '#feffbbd1')
        if (progress === 0) glint(g, u, v, 3.5, pearl)
      } else {
        const k = (p - .63) / .37
        fade(g, 1 - k, () => {
          oval(g, u - 7, landing, k * 23, k * 4.2, null, '#e4ffff', 1.1)
          for (const dir of [-1, 1])
            oval(g, u - 7 + dir * 13 * k, landing - 25 * k * (1 - k), .93, 1.28, pearl)
        })
      }
    }
  }
}

export function marsh(g: Pen, f: SkyFrame) {
  runnels(g, f)
  // Place the lilies beyond the last paving joint, never on the cycle path.
  for (const [i, x] of [52, 271, 465, 779, 1049, 1286, 1537, 1829, 2059].entries()) {
    if (!visible(f, x, 122)) continue
    const y = f.floor(x) + 77 + Math.sin(f.t * 1.12 + i) * 2
    glow(g, x, y, 118, 61, pool, .29)
    at(g, x, y, () => pads(g), .74 + .15 * (i % 3))
    for (let n = 0; n < 4; n++) {
      const t = f.t + i * 3.2 + n * 1.46
      const u = x + 59 * Math.cos(t * .81 + n * .83)
      const v = y - 55 - (n % 2) * 49 + 19 * Math.sin(t * 1.45)
      firefly(g, u, v, .65 + n * .18, .72 + .27 * Math.sin(t * 2.1), t)
    }
  }
  for (let n = 0; n < 7; n++) {
    const phase = n * 2.4 + f.t * 1.15
    const r = 52 + n * 4 + f.joy * 8
    firefly(g, f.x + r * Math.cos(phase), f.y + .54 * r * Math.sin(phase),
      .62 + f.joy * .42, .71 + .28 * Math.cos(phase * 3), phase)
  }
}
