import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { box, cos, disc, glow, gradient, h, line, local, path, poly, radial, rivet, sin, tau, tint, v } from './studio'
import { grip, profile, stirrup, strut } from './ride-art'

const ice = '#74fff5'
const hot = '#ff3d9a'
const rim = '#c4baff'
const ink = '#130c27'
const armor = ['#f644b4', '#7a338f', '#482167', '#251338', '#0d1125']
const alloy = ['#352a5e', '#cfdbff', '#6981b1', '#2c2b5b', '#170f34']

function spring(f: RideFrame) {
  return 2 * f.landing + 2.7 * f.power + (f.reduced ? 0 : 0.62 * sin(f.t * 3.1))
}

function seat(f: RideFrame): Seat {
  const y = -37 + spring(f),
    reach = f.power * 2
  return {
    x: -14,
    y,
    scale: 0.85,
    lean: 0.23 + f.movement * 0.21 + f.power * 0.17,
    hands: [
      [17 + reach, y - 14],
      [10 + reach, y - 10],
    ],
    feet: [
      [8, y + 22],
      [-19, y + 21],
    ],
    boot: [-0.15, 0.22],
  }
}

function arc(g: Pen, r: number, a: number, length: number, c: string, w: number) {
  g.beginPath()
  g.arc(0, 0, r, a, a + length)
  g.lineWidth = w
  g.strokeStyle = c
  g.stroke()
}

function rotor(g: Pen, f: RideFrame, dir: number) {
  const p = f.power
  const c = dir === 1 ? ice : hot
  const x = dir * (47 + 6 * p),
    y = -24 + 0.5 * f.landing
  const angle = f.travel / 20 + (f.action - 1) * tau * 2 + (f.reduced ? 0 : f.t * 0.62)
  const spin = angle * dir
  local(g, x, y, -dir * 0.19 * p)
  g.scale(1 - 0.16 * p, 1)
  // A section of the outer shroud withdraws and three separate arc magnets
  // slide out to increase the field radius when overdrive is pressed.
  glow(g, 0, 0, 31, 29, c, 0.24 + 0.18 * f.movement + 0.37 * p)
  disc(g, 0, 0, 22, null, ink, 5)
  disc(g, 0, 0, 20, null, '#5d437b', 3)
  disc(g, 0, 0, 14, '#140c2dcb', c, 2.2)
  g.lineCap = 'round'
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * tau) / 3,
      r = 19 + 5 * p
    arc(g, r, a, 1.63, ink, 6.7)
    arc(g, r, a, 1.63, c, 3.4)
    arc(g, r + 0.7, a + 0.3, 0.92, '#fff9ff', 1)
    arc(g, 10, -a, 1.24, c, 1.8)
    local(g, cos(a) * r, sin(a) * r, a)
    box(g, -3.5, -3, 7, 6, 1, rim, ink, 1.2)
    line(g, 0, -2, 0, 2, ink, 1.6)
    g.restore()
  }
  disc(g, 0, 0, 5, radial(g, -1, -2, 7, '#fbffff', c, ink), ink, 1.1)
  glow(g, 0, 0, 9, 9, c, 0.67 + 0.31 * p)
  g.restore()
}

function fins(g: Pen, f: RideFrame) {
  const p = f.power
  if (p > 0.04) {
    // The linked vanes spread a translucent tail between the two stays.
    local(g, -43, -40)
    g.scale(1, p)
    path(
      g,
      profile('M0 -2Q-23 -9 -38 -29Q-39 -12 -27 -2Q-39 9 -38 21Q-19 7 0 2Z'),
      h(g, -39, 39, '#ff8bc296', '#be48f771', '#95eef751'),
      rim,
      1.2,
    )
    for (const sign of [-1, 1]) line(g, -3, -3, -34, sign * 14 - 4, sign > 0 ? ice : hot, 1.4)
    g.restore()
  }
  for (const dir of [-1, 1]) {
    local(g, -41, -37, dir * (0.17 + p * 0.58))
    path(g, profile('M3 -4L-26 -8L-39 -3L-26 4L1 4Z'), v(g, -8, 14, ...armor), ink, 1.45)
    poly(g, [-4, -3, -23, -5, -34, -3, -23, -1], dir > 0 ? hot : ice)
    if (p > 0.06) {
      const length = 13 * p
      poly(g, [-34, -3, -29, -7, -31 - length, -5, -32, 1], h(g, -32 - length, length, '#f454aa05', dir > 0 ? hot : ice))
    }
    g.restore()
  }
}

function highway(g: Pen, f: RideFrame) {
  const t = f.reduced ? 0 : f.t,
    speed = f.movement + 0.57 * f.power
  const brake = f.landing + (1 - f.movement) * 0.25
  for (const dir of [-1, 1]) {
    const x = dir * 46
    glow(g, x, 0, 34, 7, dir > 0 ? ice : hot, 0.3 + speed * 0.27)
    if (speed > 0.01) {
      for (let i = 0; i < 4; i++) {
        const q = (i * 0.25 + t * 2.15) % 1
        const r = (0.33 + speed * 0.67) * q
        const start = x - 5 - r * 10
        line(g, start, -6 - i * 4, start - r * 12, -6 - i * 4, tint(i % 2 ? ice : hot, (1 - q) * 0.85), 1.6)
      }
    }
  }
  rotor(g, f, -1)
  rotor(g, f, 1)
  local(g, 0, spring(f))
  for (const dir of [-1, 1]) strut(g, dir * 48, -24 - spring(f), dir * 17, -23, '#6b64bf', 5)
  fins(g, f)
  path(
    g,
    profile('M-66 -40L-39 -49L-24 -38L7 -37L31 -52L60 -50L80 -33L53 -32L20 -16L-33 -21L-44 -33Z'),
    gradient(g, -21, -61, 8, 45, armor),
    ink,
    2.4,
  )
  path(g, profile('M-63 -39L-42 -45L-24 -34L1 -34L-14 -29L-37 -32Z'), v(g, -46, 17, ...alloy), '#927fc7', 1.2)
  path(
    g,
    profile('M8 -35L31 -51L60 -50L79 -34L59 -32L51 -40L31 -40Z'),
    v(g, -52, 19, '#e2fdff', '#6bcdf2', '#258abd', '#14439e'),
    ink,
    1.4,
  )
  poly(g, [30, -49, 57, -48, 68, -40, 54, -42, 32, -41, 21, -38], '#eef6fd')
  poly(g, [56, -41, 77, -35, 62, -36], ice)
  path(g, profile('M29 -52L27 -69Q47 -67 57 -50Z'), v(g, -68, 17, '#16cfe1c5', '#8be3ffdb', '#442e77'), rim, 1.6)
  line(g, 33, -65, 47, -57, '#e2fffa', 2)
  line(g, 58, -32, 78, -34, ice, 3)
  glow(g, 71, -34, 14, 10, ice, 0.73)
  line(g, -64, -38, -48, -39, '#ff497e', 4)
  glow(g, -59, -38, 25, 13, hot, 0.41 + brake * 0.55)
  box(g, -32, -40, 34, 6, 3, v(g, -40, 6, ...alloy), ink, 1.25)
  for (let j = 0; j < 5; j++) {
    const x = 8 + j * 5
    line(g, x, -31, x + 3, -26, ink, 3.2)
    line(g, x, -30, x + 3, -25, j < 2 ? hot : ice, 1.3)
  }
  const extend = f.power * 2
  strut(g, 29, -46, 17 + extend, -51, '#f72998', 3.4)
  strut(g, 17 + extend, -51, 10 + extend, -47, '#ba82cb', 3)
  g.restore()
  const pose = seat(f)
  for (const hand of pose.hands) grip(g, hand, '#913e96')
  stirrup(g, pose.feet[0], pose.boot![0], ice)
}

function fairing(g: Pen, f: RideFrame) {
  const pose = seat(f)
  local(g, 0, spring(f))
  path(g, profile('M-37 -18L-27 -13H-2L8 -16L17 -29L42 -33L17 -11L-14 -8L-36 -11Z'), v(g, -32, 24, ...armor), ink, 1.6)
  poly(g, [-35, -11, -14, -8, 18, -12, 34, -26], null, ice, 1.8)
  for (let j = 0; j < 3; j++) {
    poly(g, [18 + 5 * j, -24 - 2 * j, 20 + 5 * j, -22 - 2 * j, 17 + 5 * j, -19 - 2 * j], null, '#ffd4eb', 1.6)
  }
  rivet(g, -31, -14, 2.3, true)
  const t = f.reduced ? 0 : f.t
  const p = f.power
  if (p > 0.02) {
    for (const dir of [-1, 1]) {
      local(g, dir * 23, -9, -dir * (0.4 + 0.66 * p))
      g.scale(dir * p, p)
      poly(g, [-1, -5, 16, -7, 19 + p * 15, -4, 15, 1, 1, 2], v(g, -6, 8, ...alloy), ink, 1.4)
      line(g, 4, -3, 16 + p * 14, -4, dir > 0 ? ice : hot, 2.4)
      glow(g, 9, -4, 22, 8, dir > 0 ? ice : hot, 0.5 + 0.16 * sin(t * 13))
      g.restore()
    }
  }
  g.restore()
  stirrup(g, pose.feet[1], pose.boot![1], hot)
}

export const neonRide: Ride = {
  title: '磁悬摩托',
  trick: '双环超频',
  description: '伏低身体，尾翼展开，双环反向提速。',
  base: 46,
  hover: 26,
  speed: 573,
  seconds: 1.47,
  apex: 34,
  bank: (f) => -f.rise * f.power * 0.19 + f.slope * 0.21 * (1 - f.power),
  seat,
  rear: highway,
  front: fairing,
}
