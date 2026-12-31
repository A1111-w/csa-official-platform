import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import {
  box,
  cos,
  disc,
  ease,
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
  tau,
  ticks,
  tint,
  v,
} from './studio'
import { grip, profile, stirrup, strut } from './ride-art'

const copper = ['#51201a', '#a84319', '#ffaf44', '#ffe490', '#a74817', '#65251e', '#30181c', '#cd742f']
const brass = ['#412424', '#c88439', '#ffe8a3', '#bd6224', '#663219', '#e0a051']
const enamel = ['#243732', '#617865', '#2b5845', '#162b28', '#0e1c1d']
const dark = '#23151b'
const mint = '#93ffdb'
const butter = '#ffd38b'

function suspension(f: RideFrame) {
  return 3.2 * f.landing - f.power * 2 + 0.44 * f.movement * sin(f.travel / 8)
}

function seat(f: RideFrame): Seat {
  const y = -49 + suspension(f)
  return {
    x: -7,
    y,
    scale: 0.84,
    lean: 0.18 + f.movement * 0.14 - f.rise * f.power * 0.06,
    hands: [
      [22, y - 16],
      [17, y - 12],
    ],
    feet: [
      [14, y + 21],
      [-13, y + 26],
    ],
    boot: [-0.12, 0.1],
  }
}

function mainWheel(g: Pen, f: RideFrame) {
  local(g, 0, -28)
  disc(g, 0, 0, 27, radial(g, -6, -8, 31, '#405650', '#102729', '#070e1b', '#33373a'), dark, 2)
  const rotation = f.travel / 28
  local(g, 0, 0, rotation)
  ticks(g, 0, 0, 26.8, 32, 3.4, '#bd977771', 0, tau, 1)
  disc(g, 0, 0, 22.8, null, v(g, -22, 44, ...brass), 2.4)
  for (let j = 0; j < 8; j++) {
    g.rotate(tau / 8)
    poly(g, [-1.7, 0, -2.7, -20, 2.6, -20, 1.8, 0], h(g, -2.5, 5, ...copper), dark, 0.82)
    disc(g, 0, -21, 1.1, butter)
  }
  disc(g, 0, 0, 16, null, '#8e421d', 1.2)
  g.restore()
  g.restore()
}

function tank(g: Pen, f: RideFrame) {
  local(g, -48, -48)
  // Water sight glass, boiler bands and a telescoping chimney cap.
  const t = f.reduced ? 0 : f.t
  const lift = f.power * 7
  box(g, -19, -30, 13, 32, 3, h(g, -19, 13, ...brass), dark, 1.6)
  box(g, -22, -33 - lift, 19, 8, 2, h(g, -22, 19, ...copper), dark, 1.4)
  oval(g, -12.5, -32 - lift, 9.5, 2.6, '#2a1916', '#f29440', 1.3)
  for (let j = 0; j < 3; j++) {
    const q = (t * (0.73 + f.power * 0.72) + j / 3) % 1
    const dx = -12 - q * (8 + 5 * f.movement)
    const z = -32 - lift - q * 22
    glow(g, dx, z, 6 + q * 9, 8 + q * 9, '#fff6d9', (0.35 + 0.44 * f.power) * (1 - q))
    oval(g, dx, z, 0.8 + q * 5, 2 + q * 5, tint('#fff8d3', 0.21 * (1 - q)))
  }
  box(g, -18, -19, 36, 43, 13, h(g, -19, 38, ...enamel), dark, 2)
  for (const z of [-14, 15]) box(g, -20, z, 40, 6, 2, h(g, -20, 40, ...brass), dark, 0.9)
  box(g, -13, -8, 7.5, 22, 2, '#0d2019', '#f4b96e', 1.1)
  const level = 9 - f.power * 5 + sin(t * 2)
  box(g, -11.5, 12 - level, 4.5, level, 1, mint)
  disc(g, 5, -1, 11, v(g, -12, 21, ...copper), dark, 1.4)
  disc(g, 5, -1, 8, '#fbdf8f', dark)
  ticks(g, 5, -1, 7.5, 9, 2.7, '#653c22', -3.2, 3.5, 3)
  const a = -2.37 + f.movement * 0.65 + f.power * 1.33 + 0.08 * sin(t * 4)
  line(g, 5, 0, 5 + 6.5 * cos(a), 6 * sin(a), '#aa2415', 1.7)
  disc(g, 5, 0, 1.7, dark)
  g.restore()
}

function exhaust(g: Pen, f: RideFrame, s: number) {
  const stretch = ease(f.power, 1)
  local(g, 45 * s, -33, -s * (1 - stretch) * 0.91)
  box(g, -5, -4, 10, 15 + stretch * 8, 3, h(g, -5, 10, ...enamel), dark)
  local(g, 0, 9 + stretch * 8)
  poly(g, [-5, -6, 5, -6, 10, 6, -10, 6], h(g, -10, 20, ...copper), dark, 1.4)
  oval(g, 0, 6, 10, 3, '#321a14', butter, 1.3)
  if (stretch > 0.05) {
    const len = stretch * (24 + 5 * sin(f.t * 23 + s))
    poly(g, [-8, 6, 8, 6, 3, len + 9, -4, len + 8], v(g, 6, len + 4, '#ffe493', '#fff3beae', '#ffe2b000'))
    for (let k = 0; k < 4; k++) {
      const u = (f.t * 1.76 + k * 0.25) % 1
      glow(g, sin(u * 7 + s) * 7, 10 + u * len, 6 + u * 9, 9 + u * 8, '#fef7db', stretch * (0.78 - u * 0.55))
    }
  }
  g.restore()
  g.restore()
}

function unit(g: Pen, f: RideFrame) {
  mainWheel(g, f)
  const dz = suspension(f)
  local(g, 0, dz)
  exhaust(g, f, -1)
  exhaust(g, f, 1)
  strut(g, -41, -38, 43, -38, '#436852', 8)
  strut(g, -44, -27, -6, -39, '#d29355', 3)
  tank(g, f)
  path(g, profile('M-33 -33Q-22 -57 -8 -55L28 -51Q47 -50 53 -31Q37 -41 25 -39L-8 -39Z'), v(g, -55, 25, ...enamel), dark, 1.8)
  path(g, profile('M-33 -33Q-21 -55 -7 -52L26 -49Q43 -49 50 -36'), null, butter, 1.4)
  box(g, -23, -50, 31, 8, 4, v(g, -50, 8, '#b76b3d', '#622924', '#251519'), dark, 1.6)
  strut(g, 39, -32, 32, -56, '#ad713c', 4)
  strut(g, 32, -56, 22, -65, '#eba956', 4)
  strut(g, 32, -56, 17, -61, '#e7b46f', 3)
  path(g, profile('M36 -49Q67 -62 65 -35L58 -27H37Z'), h(g, 36, 30, ...copper), dark, 1.8)
  oval(g, 64, -41, 9, 12, h(g, 56, 14, ...brass), dark, 2)
  oval(g, 67, -41, 5, 8, radial(g, 70, -44, 9, '#ffffff', '#fff6ed', '#ffbe42'))
  glow(g, 67, -41, 17, 18, '#ffc85b', 0.55 + f.power * 0.42)
  for (let k = 0; k < 4; k++) rect(g, 41 + k * 4, -44, 2.1, 11, '#44231a')
  g.restore()
  const pose = seat(f)
  for (let k = 0; k < 2; k++) grip(g, pose.hands[k], '#997148')
  piston(g, f)
  stirrup(g, pose.feet[0], pose.boot![0], '#e9a350')
}

function piston(g: Pen, f: RideFrame) {
  // The crank rotates on the axle. Solve the fixed-length rod for the slider's x.
  const a = f.travel / 28 + (f.action - 1) * tau * 2
  const x = 12 * cos(a),
    y = -28 + 12 * sin(a)
  const guide = -26 + suspension(f),
    u = x - Math.sqrt(39 * 39 - (guide - y) ** 2)
  box(g, -57, guide - 6, 28, 13, 4, v(g, guide - 6, 13, ...copper), dark, 1.6)
  for (let k = 0; k < 4; k++) rect(g, -54 + k * 5, guide - 5, 1.8, 10, '#753819')
  box(g, u - 5, guide - 3, 15, 6, 1, v(g, guide - 3, 6, ...brass), dark, 1.2)
  local(g, 0, -28, a)
  path(g, profile('M2 6L-12 14Q-24 0 -12 -14L2 -6Z'), h(g, -20, 22, ...brass), dark, 1.3)
  strut(g, 0, 0, 12, 0, '#b47632', 6)
  disc(g, 0, 0, 7, '#37433d', butter, 1.4)
  rivet(g, 0, 0, 3.6)
  g.restore()
  strut(g, u, guide, x, y, '#c18143', 4)
  rivet(g, x, y, 3.4)
  rivet(g, u, guide, 2.5)
}
function footrest(g: Pen, f: RideFrame) {
  const pose = seat(f)
  stirrup(g, pose.feet[1], pose.boot![1], '#e2ae59')
}

export const steamRide: Ride = {
  title: '独轮机',
  trick: '蒸汽弹跳',
  description: '展开排汽管，让飞轮带动活塞，借蒸汽跃过工作台。',
  single: true,
  base: 25,
  hover: 0,
  speed: 394,
  seconds: 1.64,
  apex: 51,
  bank: (f) => -f.rise * f.power * 0.22,
  seat,
  rear: unit,
  front: footrest,
}
