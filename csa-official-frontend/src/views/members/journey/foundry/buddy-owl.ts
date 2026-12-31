import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { profile } from './ride-art'
import { arc, blink, dust, near, reflections, time } from './buddy-ink'
import {
  box,
  cos,
  disc,
  glow,
  h,
  line,
  local,
  oval,
  path,
  poly,
  radial,
  rect,
  rivet,
  sin,
  spark,
  ticks,
  tint,
  v,
} from './studio'

const edge = '#241522'
const metal = ['#48232a', '#b4652e', '#ffdf82', '#9f4b28', '#392128', '#de8534']
const gold = '#ffda79'
const cyan = '#69faff'
const jade = '#154a49'
const colors = ['#98f6be', '#ffa958', '#6ed5ff', '#ff8198']

function wings(g: Pen, f: CompanionFrame, s: number) {
  const t = time(f)
  const lift = 0.19 + 0.16 * sin(t * 3.7) + sin(f.stride) * f.run * 0.48 + f.joy * 0.95
  local(g, s * 12, 3)
  g.scale(s, 1)
  g.rotate(0.75 - lift)
  for (let i = 2; i >= 0; i--) {
    local(g, 0, 0, i * 0.33)
    path(g, profile('M0 -4Q11 -8 23 -3Q18 5 6 6L1 5Z'), v(g, -6, 13, ...metal), edge, 1.4)
    path(g, profile('M6 0Q13 -4 19 -2L9 3Z'), i === f.chapter % 3 ? colors[f.chapter] : jade, edge, 0.62)
    g.restore()
  }
  rivet(g, 0, 0, 4.5)
  g.restore()
}

function owl(g: Pen, f: CompanionFrame) {
  const t = time(f),
    gem = colors[f.chapter]
  for (const s of [-1, 1]) wings(g, f, s)
  oval(g, 0, 10, 15, 17, h(g, -15, 30, ...metal), edge, 1.8)
  for (const s of [-1, 1]) {
    local(g, s * 7, 25 + sin(t * 2 + s) * 1.2, s * 0.17 * f.run)
    box(g, -4, -3, 8, 6, 3, v(g, -3, 6, ...metal), edge, 1.2)
    line(g, 0, -1, 0, 2, edge, 1)
    g.restore()
  }
  disc(g, 0, 13, 11, jade, edge, 1.4)
  disc(g, 0, 13, 9, v(g, 4, 18, '#ffdf9b', '#fffce2', '#efac55'), gold)
  ticks(g, 0, 13, 8, 13, 2.8, edge, -3.35, 3.73, 3)
  const a = -2.75 + 0.76 * f.chapter + 0.28 * f.lookX + 0.23 * sin(t * 2) + 0.48 * f.joy
  line(g, 0, 15, 7 * cos(a), 15 + 7 * sin(a), '#c33026', 1.65)
  disc(g, 0, 15, 2.1, edge)
  local(g, 2 + f.lookX * 1.35, -9 - f.joy * 1.8 + f.lookY * 0.73, 0.085 * f.lookX)
  for (const s of [-1, 1]) {
    local(g, s * 13, -8, s * (0.06 * sin(t * 3) + f.joy * 0.17))
    g.scale(s, 1)
    path(g, profile('M-10 2Q-3 -7 9 -12L6 1L10 6L-4 7Z'), v(g, -12, 19, ...metal), edge, 1.65)
    poly(g, [-3, -3, 6, -8, 3, 0], jade)
    g.restore()
  }
  box(g, -22, -12, 44, 27, 13, h(g, -22, 44, ...metal), edge, 2)
  const eyeOpen = blink(f)
  for (const s of [-1, 1]) {
    const x = s * 10.3
    disc(g, x, 0, 11.3, v(g, -12, 24, ...metal), edge, 1.5)
    disc(g, x, 0, 9.1, radial(g, x - 3, -3, 14, '#41636e', '#0b2035', '#051119'), gold, 0.9)
    if (f.joy > 0.87) {
      arc(g, x, 1, 4.9, -3.03, -0.13, gem, 2.5)
    } else {
      local(g, x + f.lookX * 2.7, f.lookY * 2.7)
      g.scale(1, eyeOpen)
      disc(g, 0, 0, 5.15, f.season > 0.5 ? cyan : gem)
      disc(g, 0, 0, 3.35, edge)
      disc(g, 1.4, -1.7, 1.75, '#fffde2')
      g.restore()
    }
    line(g, x - 5, -8, x + 3, -9, '#fff5cc', 1.12)
  }
  poly(g, [-4, 5, 0, 3, 4, 5, 0, 12], h(g, -4, 8, ...metal), edge, 1.25)
  spark(g, 0, -10, 4, gem)
  g.restore()
}

function atlas(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  rect(g, 0, 0, 2100, 505, v(g, 0, 496, '#020b28dc', '#0c2154d8', '#0a3563ae', '#081632ce'))
  dust(g, f, '#cafffb', '#89bdf99c', 48, 271)
  for (const x of [260, 865, 1397, 1960]) {
    if (!near(f, x, 287)) continue
    const y = 202 + 28 * cos(x * 0.01)
    local(g, x, y)
    glow(g, 0, 0, 273, 188, '#0568ae', 0.42)
    for (const r of [71, 113, 146]) disc(g, 0, 0, r, null, '#7fcded75', 1.12)
    ticks(g, 0, 0, 143, 72, 11, '#91d9efad')
    oval(g, 0, 0, 210, 62, null, '#a5effb70', 1.3, -0.32)
    for (let j = 0; j < 2; j++) {
      const a = 0.52 * t + j * Math.PI + x
      arc(g, 0, 0, 113, a, a + 0.61, cyan, 1.8)
      const u = 113 * cos(a),
        z = 113 * sin(a)
      glow(g, u, z, 23, 23, cyan, 0.68)
      spark(g, u, z, 8, '#f4ffff')
    }
    const sweep = t * 0.5 + x
    poly(g, [0, 0, 144 * cos(sweep), 144 * sin(sweep), 144 * cos(sweep - 0.32), 144 * sin(sweep - 0.32)], '#47fff428')
    line(g, 0, 0, 144 * cos(sweep), 144 * sin(sweep), '#99fffab6', 1.3)
    const nodes = []
    for (let k = 0; k < 8; k++) {
      const u = sin(k * 3.85 + x) * 108,
        z = cos(x + k * 1.88) * 88
      nodes.push(u, z)
      disc(g, u, z, 2.5, gold)
    }
    poly(g, nodes, null, '#ffdc999b', 1.1)
    g.restore()
  }
  // The echo travels across the whole dial, independent of the camera pan.
  const points = []
  for (let x = Math.floor(f.left / 6) * 6 - 12; x <= f.left + f.width + 18; x += 6) {
    const a = x * 0.055 - t * 3.6
    points.push(x, 283 + sin(a) * sin(a * 0.23) * 23 + sin(a * 0.47) * 8)
  }
  poly(g, points, null, '#33d5f43e', 6)
  poly(g, points, null, '#7cefeaaf', 1.65)
}

function signal(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  for (let x = Math.floor(f.left / 23) * 23 - 46; x < f.left + f.width + 35; x += 23) {
    const z = f.floor(x) + 42
    const a = 0.5 + 0.5 * sin(x * 0.025 - t * 4)
    line(g, x, z, x + 17, f.floor(x + 17) + 42, tint(cyan, 0.28 + 0.72 * a), 2.4)
    if (a > 0.83) glow(g, x, z, 22, 14, cyan, 0.43)
  }
  reflections(g, f, cyan, -6, 33)
  for (let j = 0; j < 3; j++) {
    const q = (t * 0.5 + j / 3) % 1
    arc(g, f.x, f.y, 40 + 62 * q, -2.8, -0.6, tint(cyan, (1 - q) * 0.72), 1 + f.joy)
  }
}

export const owlGuide: Companion = {
  title: '发条鸮',
  sky: '电波星图',
  motion: 'fly',
  draw: owl,
  skyLight: atlas,
  radiance: signal,
}
