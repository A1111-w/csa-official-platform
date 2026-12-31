import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { box, cos, disc, glow, h, line, local, oval, path, poly, rect, rivet, sin, tau, ticks, v } from './studio'
import { grip, profile, stirrup, strut } from './ride-art'

const ink = '#14162b'
const snow = '#e8fbff'
const sky = '#6eeaff'
const orange = '#fc803a'
const ceramic = ['#ffffff', '#d3e8f0', '#84b1d8', '#405585']
const blue = ['#102344', '#334f7d', '#77a3c1', '#26416e', '#19213e']
const metal = ['#303252', '#f7edc1', '#c39857', '#663535', '#fac45c']

function compression(f: RideFrame) {
  return 3.7 * f.landing - f.power * 3 - 0.6 * f.movement * cos(f.travel / 13)
}

function seat(f: RideFrame): Seat {
  const y = -45 + compression(f)
  return {
    x: -11,
    y,
    scale: 0.86,
    lean: 0.15 + f.movement * 0.09 - 0.03 * f.power,
    hands: [
      [18, y - 15],
      [12, y - 11],
    ],
    feet: [
      [14, y + 21],
      [0, y + 22],
    ],
    boot: [-0.14, -0.03],
  }
}

function tire(g: Pen, x: number, y: number, far: boolean, angle: number) {
  local(g, x, y)
  const r = far ? 11 : 14
  disc(g, 0, 0, r - 1, v(g, -r, 2 * r, '#323451', '#101630', '#283553'), ink, 2)
  ticks(g, 0, 0, r - 0.34, 16, 2.8, far ? '#62637e' : '#9299aa', angle, tau, 1)
  if (!far) {
    disc(g, 0, 0, 9.5, v(g, -9.5, 19, ...ceramic), '#12132a', 1.4)
    disc(g, 0, 0, 7.4, '#243458', '#94836b', 0.8)
    for (let i = 0; i < 5; i++) {
      const a = angle + (tau * i) / 5
      line(g, cos(a) * 3, sin(a) * 3, cos(a) * 7, sin(a) * 7, '#96cbef', 1.7)
    }
    disc(g, 0, 0, 3.2, orange, ink, 1.2)
    disc(g, -0.5, -0.9, 1.5, '#ffe7a4')
  }
  g.restore()
}

function mast(g: Pen, f: RideFrame) {
  // Stow the dish behind the pilot while the solar vanes deploy.
  const lift = f.power * 14
  const a = f.reduced ? 0 : 0.12 * sin(f.t * 1.3) + 0.06 * cos(f.travel / 12) * f.movement
  strut(g, -45, -42, -48, -69 - lift, '#a4bfcd', 3)
  local(g, -48, -69 - lift, -0.31 + a - 0.37 * f.power)
  box(g, -4, -4, 9, 12, 2, h(g, -4, 9, ...metal), ink, 1.4)
  path(g, profile('M-18 -13Q-3 11 18 -13Z'), v(g, -12, 13, ...ceramic), ink, 1.4)
  oval(g, 0, -13, 18, 4.3, v(g, -17, 8, ...blue), snow, 1.5)
  line(g, 0, -13, 0, -24, '#bd9050', 2.4)
  disc(g, 0, -23, 3, orange, '#fbe8b5')
  glow(g, 0, -23, 10, 10, '#ff9b45', f.reduced ? 0.5 : 0.61 + 0.29 * sin(f.t * 5))
  g.restore()
}

function booster(g: Pen, sign: number, f: RideFrame) {
  const p = f.power
  const x = sign * (57 + p * 13)
  const y = -34 + compression(f)
  strut(g, sign * 42, y - 4, x, y, '#f8eacf', 4)
  local(g, x, y, sign * (1 - p) * 0.92)
  // Gimbals rotate from the horizontal stowed position into descent thrust.
  box(g, -6, -8, 12, 21, 5, h(g, -6, 12, ...blue), ink, 1.4)
  poly(g, [-5, 6, 5, 6, 9, 16, -9, 16], h(g, -9, 18, ...metal), ink, 1.5)
  oval(g, 0, 16, 9, 2.7, '#2a3561', snow)
  if (p > 0.08) {
    const t = f.reduced ? 0 : f.t
    const distance = (36 + 6 * sin(t * 23 + sign)) * p
    const stream = v(g, 14, distance + 2, '#fbfeff', '#59f5ff', '#258effa5', '#5bcaff00')
    poly(g, [-8, 16, 8, 16, 10, 19 + distance, 1, 15 + distance * 0.78, -8, 22 + distance], stream)
    poly(g, [-4, 16, 4, 16, 0, 19 + distance * 0.68], v(g, 16, distance * 0.69, '#ffffff', '#fdfffc00'))
    glow(g, 0, 21, 13, 21, sky, 0.8 * p)
  }
  g.restore()
}

function panels(g: Pen, f: RideFrame) {
  if (f.power < 0.03) return
  const s = 3 + f.power * 21
  for (const direction of [-1, 1]) {
    local(g, direction * 45, -52, -direction * (0.33 + 0.56 * f.power))
    g.scale(direction, 1)
    box(g, -3, -s, 30, s, 1.5, v(g, -s, s, '#a0ceec', '#4279a6', '#214a85'), '#e2c27a', 1.1)
    for (let j = 1; j < 4; j++) {
      line(g, -3, (-j * s) / 4, 27, (-j * s) / 4, '#b9f7ffb5', 0.8)
      line(g, j * 7 - 3, -s, j * 7 - 3, 0, '#c4efff9e', 0.8)
    }
    strut(g, 0, 1, -4, 13, '#bbcbdd', 2.8)
    g.restore()
  }
}

function frame(g: Pen, f: RideFrame) {
  const dz = compression(f)
  const extension = f.power * 6
  for (const u of [-49, 0, 49]) tire(g, u + 9, -21 + extension + (u === 0 ? (f.middle ?? 0) : 0), true, f.travel / 11)
  for (const sign of [-1, 1]) booster(g, sign, f)
  local(g, 0, dz)
  panels(g, f)
  mast(g, f)
  line(g, -52, -45, -52, -74, orange, 2.1)
  poly(g, [-53, -74, -76, -71, -64, -67, -76, -61, -52, -64], v(g, -76, 16, '#fee2a1', '#ff7434', '#b1382f'), ink, 1.1)
  path(g, profile('M-61 -51L-28 -53L-20 -45H12L26 -54H47L63 -43L59 -25H-55L-66 -37Z'), v(g, -52, 30, ...ceramic), ink, 2)
  box(g, -61, -50, 29, 18, 3, h(g, -61, 29, ...blue), ink, 1.4)
  rect(g, -60, -46, 27, 4, '#f18d3a')
  for (const x of [-55, -37]) rect(g, x, -52, 3, 20, '#eef8ff')
  box(g, -25, -47, 31, 8, 4, v(g, -47, 8, '#537091', '#293d64', '#1a2b4f'), ink, 1.2)
  path(g, profile('M-57 -28L-50 -35H45L52 -28V-22H-55Z'), v(g, -36, 16, ...blue), ink, 1.4)
  line(g, -42, -26, 47, -26, sky, 1.15)
  box(g, 32, -46, 17, 9, 2, '#233961', ink)
  for (let k = 0; k < 4; k++) rect(g, 34 + k * 3.6, -44, 1.9, 5, sky)
  box(g, 51, -44, 15, 9, 3, orange, ink, 1.35)
  box(g, 57, -43, 7, 7, 3, snow)
  glow(g, 64, -39, 17, 12, sky, 0.66)
  strut(g, 33, -46, 20, -60, '#7289ae', 3.5)
  strut(g, 20, -60, 12, -56, '#be9358', 3)
  path(g, profile('M29 -54L22 -70Q37 -69 48 -55Z'), v(g, -70, 17, '#b9fbffcc', '#267bd1ac'), snow, 1.6)
  g.restore()
  const pose = seat(f)
  for (const point of pose.hands) grip(g, point, '#586c8c')
  axles(g, f)
  stirrup(g, pose.feet[0], pose.boot![0], orange)
}

function axles(g: Pen, f: RideFrame) {
  const extension = 6 * f.power
  const y = -14 + extension
  const dz = compression(f)
  for (const sign of [-1, 1]) {
    const x = sign * 49,
      b = sign * 25
    const shaftY = -29 + dz
    strut(g, 0, y + (f.middle ?? 0), b, shaftY, '#798fbb', 4)
    strut(g, x, y, b, shaftY, '#7f9cbc', 4)
    // A shorter shock sits between the upper mount and each rocker arm.
    strut(g, b + sign * 4, shaftY - 5, x - sign * 4, y - 3, '#e8af65', 2.5)
    rivet(g, b, shaftY, 4, true)
  }
  for (const x of [-49, 0, 49]) {
    const axleY = x === 0 ? y + (f.middle ?? 0) : y
    tire(g, x, axleY, false, f.travel / 14)
  }
}
function step(g: Pen, f: RideFrame) {
  const pose = seat(f)
  stirrup(g, pose.feet[1], pose.boot![1], orange)
}

export const lunarRide: Ride = {
  title: '登月车',
  trick: '月面缓降',
  description: '放下侧舱喷口，升空时张开太阳翼，落地时悬架回弹。',
  base: 49,
  hover: 0,
  speed: 367,
  seconds: 2.31,
  apex: 78,
  bank: (f) => -f.rise * f.power * 0.13,
  seat,
  rear: frame,
  front: step,
}
