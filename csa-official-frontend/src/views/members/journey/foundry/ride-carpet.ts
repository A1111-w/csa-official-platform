import type { GearPoint, Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { box, cos, disc, glow, h, line, local, oval, path, poly, radial, sin, spark, tau, v } from './studio'
import { grip, profile } from './ride-art'

const gold = '#ffcf56'
const light = '#fff3bc'
const plum = '#531834'
const lagoon = '#21d5c1'
const ruby = '#cf263d'

function saddle(f: RideFrame) {
  return -22 + f.landing * 2 + (f.reduced ? 0 : sin(f.t * 2.5) * 0.94)
}
function seat(f: RideFrame): Seat {
  const y = saddle(f)
  return {
    x: -6,
    y,
    scale: 0.88,
    lean: 0.11 + f.movement * 0.16 + f.power * 0.13,
    hands: [
      [19, y - 13],
      [15, y - 10],
    ],
    feet: [
      [14, y + 18],
      [-22, y + 19],
    ],
    boot: [-0.17, 0.14],
  }
}

// Keep the rider's small central patch flat. The hems rise independently,
// carrying one travelling wave from the front corner back to the fringe.
function weave(f: RideFrame) {
  const top: number[] = [],
    bottom: number[] = [],
    centres: number[] = [],
    depths: number[] = []
  const t = f.reduced ? 0 : f.t
  const middle = saddle(f) + 18
  const wind = 0.35 + 0.65 * f.movement
  for (let i = 0; i <= 28; i++) {
    const u = (i - 14) / 14,
      edge = Math.abs(u)
    const free = Math.max(0, (edge - 0.22) / 0.78)
    const crest = sin(2.8 * u + 3.8 * t + f.travel * 0.017)
    const whip = f.power * sin(4 * u + f.action * tau * 1.5)
    const roll = (u > 0 ? 16 + 40 * f.power : 16 + 14 * f.power) * free ** 3 + Math.max(0, -u * f.slope) * 18 * free
    const x = 60 * u - 3.5 * whip * free - (u > 0 ? 9 * f.power * free ** 3 : 0)
    const z = middle - roll + free * (crest * wind * 8 + whip * 19)
    const tilt = (1 + free * 0.1) * (0.8 + 0.12 * cos(5 * u + t * 2))
    centres.push(x, z)
    depths.push(tilt)
  }
  // Project a shorter cross-section perpendicular to the fold as the nose
  // rolls up. This keeps the weave ordered on both sides of the curled end.
  for (let j = 0; j < centres.length; j += 2) {
    const before = Math.max(0, j - 2),
      after = Math.min(j + 2, centres.length - 2)
    const a = Math.atan2(centres[after + 1] - centres[before + 1], centres[after] - centres[before])
    const z = centres[j + 1],
      x = centres[j]
    const scale = depths[j / 2]
    const dx = 3.6 + 6.8 * scale * sin(a),
      dz = scale * (5 + 6 * cos(a))
    top.push(x + dx, z - dz)
    bottom.push(x - dx, z + dz)
  }
  return { top, bottom }
}

function ribbon(g: Pen, a: number[], b: number[], fill: string | CanvasGradient) {
  g.beginPath()
  g.moveTo(a[0], a[1])
  for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1])
  for (let i = b.length - 2; i >= 0; i -= 2) g.lineTo(b[i], b[i + 1])
  g.closePath()
  g.fillStyle = fill
  g.fill()
}

function fringe(g: Pen, f: RideFrame, x: number, y: number, s: number, j: number) {
  const t = f.reduced ? 0 : f.t
  const wind = sin(t * 3 + j * 0.41)
  local(g, x, y, -s * 0.65 + 0.25 * wind + 0.61 * f.movement + f.power * 0.34, 0.74)
  line(g, 0, 0, 0, 7, plum, 2.7)
  line(g, 0, 0, 0, 7, gold, 1.2)
  disc(g, 0, 6, 2.1, j % 2 ? gold : lagoon, plum, 0.8)
  local(g, 0, 7, wind * 0.28)
  path(
    g,
    profile('M-1 0Q-4 5 -3 10L-1 7V11L1 9L3 10Q4 3 1 0Z'),
    h(g, -3, 6, j % 2 ? ruby : '#bb6a22', light, j % 2 ? '#f99742' : gold),
    '#822236',
    0.58,
  )
  g.restore()
  g.restore()
}

function fabric(g: Pen, f: RideFrame) {
  const { top, bottom } = weave(f)
  const end = top.length - 2
  const pose = seat(f)
  const y = pose.y
  // Wrap the yarns and diamond inlays through the same points as the hem.
  for (const s of [-1, 1]) {
    const a = s > 0 ? end : 0
    for (let j = 0; j < 6; j++) {
      const k = j / 5
      fringe(g, f, top[a] * (1 - k) + bottom[a] * k, top[a + 1] * (1 - k) + bottom[a + 1] * k, s, j)
    }
  }
  const thickness = bottom.map((n, i) => (i % 2 ? n + 4.8 : n))
  ribbon(g, bottom, thickness, v(g, -28, 42, '#80223d', '#681635', '#32172e'))
  poly(g, thickness, null, plum, 2.5)
  ribbon(g, top, bottom, h(g, -69, 139, '#992238', '#ee6845', '#a31142', '#b6304a', '#f15b37', '#a51b37', '#781e40'))
  g.save()
  g.clip()
  for (let j = 0; j < 28; j++) {
    const i = 2 * j,
      u = top[i],
      w = top[i + 2],
      z = top[i + 1],
      r = top[i + 3]
    poly(g, [u, z, w, r, bottom[i + 2], bottom[i + 3], bottom[i], bottom[i + 1]], j % 2 ? '#ffdb9417' : '#4f122c1a')
    if (j % 2 === 0) line(g, u, z + 3, u - 3, z + 9, '#ffe6a438', 0.8)
  }
  for (let i = 2; i < end; i += 4) {
    const x = (top[i] + bottom[i]) * 0.5,
      z = (top[i + 1] + bottom[i + 1]) * 0.5
    const a = Math.atan2(bottom[i + 3] - bottom[i - 1], bottom[i + 2] - bottom[i - 2])
    local(g, x, z, a)
    const main = i % 12 === 2
    poly(g, [-5, 0, 0, -6, 5, 0, 0, 6], main ? '#087a74' : plum, gold, 1.1)
    if (main) spark(g, 0, 0, 5, light)
    else disc(g, 0, 0, 1.7, lagoon)
    g.restore()
  }
  g.restore()
  poly(g, top, null, plum, 3.2)
  poly(g, top, null, gold, 1.5)
  poly(g, bottom, null, plum, 5)
  poly(g, bottom, null, gold, 2.8)
  for (let i = 0; i < end; i += 2) {
    const z = bottom[i + 1] + 2
    line(g, bottom[i], z, bottom[i + 2], bottom[i + 3] + 2, i % 4 ? ruby : lagoon, 1.4)
  }
  // Cushions and a hand-knotted rein are fixed to the rider's patch.
  local(g, -6, y)
  oval(g, 0, 10, 29, 7, '#58142e9e')
  box(g, -23, 3, 47, 11, 5, v(g, 3, 11, '#6fe4cc', '#137779', '#143450'), plum, 1.5)
  box(g, -20, -1, 42, 9, 4, v(g, -1, 9, '#ffa151', '#dd4b30', '#8c1831'), gold, 1.4)
  for (const u of [-17, 14]) spark(g, u, 4, 3, light)
  g.restore()
  const tip: GearPoint = [top[end] - 3, top[end + 1] + 4]
  for (let k = 0; k < 2; k++) {
    const gripPoint = pose.hands[k]
    g.beginPath()
    g.moveTo(gripPoint[0], gripPoint[1])
    g.quadraticCurveTo(36, tip[1] + 15 + k * 6, tip[0], tip[1])
    g.strokeStyle = plum
    g.lineWidth = 3.4
    g.stroke()
    g.strokeStyle = k ? gold : light
    g.lineWidth = 1.4
    g.stroke()
    grip(g, gripPoint, '#b97b2d')
  }
  local(g, tip[0], tip[1], -0.21 + f.power * 0.36)
  path(g, profile('M1 3Q18 -4 10 -16Q9 -6 -3 -4Q-8 0 1 3Z'), v(g, -16, 20, '#fff6b2', '#f9a523', '#933831'), plum, 1.4)
  disc(g, 0, 0, 5, radial(g, -2, -2, 7, light, lagoon, '#1d4948'), gold, 1.3)
  glow(g, 0, 0, 12 + 11 * f.power, 12 + 10 * f.power, gold, 0.18 + f.power * 0.48)
  g.restore()
}

function hem(g: Pen, f: RideFrame) {
  const y = saddle(f) + 26
  for (const x of [-23, 17]) {
    local(g, x, y, 0, 0.68)
    path(g, profile('M-5 -6Q-2 7 6 -4'), null, '#7a192e', 3.4)
    path(g, profile('M-5 -6Q-2 7 6 -4'), null, gold, 1.8)
    g.restore()
  }
}

export const carpetRide: Ride = {
  title: '飞毯',
  trick: '乘风翻卷',
  description: '拉紧金绳，毯边卷起，波纹传到身后的流苏。',
  base: 44,
  hover: 31,
  speed: 477,
  seconds: 2.15,
  apex: 67,
  bank: (f) => -f.rise * f.power * 0.34 + f.slope * 0.47 * (1 - f.power),
  seat,
  rear: fabric,
  front: hem,
}
