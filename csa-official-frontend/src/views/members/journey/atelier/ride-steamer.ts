import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { across, box, dot, down, glint, haze, line, linear, oval, place, poly, shape } from './paint'
import { brass, outline, pin, rod } from './ride-trim'

const salt = '#fff8cc'
const teal = '#155667'
const lacquer = '#9e432e'
const copper = '#f29848'
const helm = (f: RideFrame) => -.16 * f.movement * Math.sin(.046 * f.travel) + f.power * .58 * f.rise

function sailor(f: RideFrame): Seat {
  const a = helm(f)
  return { x: -6, y: -44, scale: .86, lean: .11 + .099 * f.power,
    hands: [[21 + 9 * Math.sin(a), -54 - 9 * Math.cos(a)], [21 - 9 * Math.cos(a), -54 - 9 * Math.sin(a)]],
    feet: [[14, -24], [0, -20]], boot: [-.13, -.09] }
}

function steam(g: Pen, f: RideFrame) {
  // Steam pressure opens the two brass whistles. A puff at each piston
  // stroke drifts away from the boat rather than turning with the wheel.
  const t = f.t
  for (let i = 0; i < 7; i++) {
    const q = (i / 7 + t * .85) % 1
    const radius = 3 + (7 + f.power * 9) * q
    const x = -55 - q * (10 + f.movement * 35) + Math.sin(9 * q + t) * 4
    const y = -85 - q * (20 + f.power * 27)
    g.save()
    g.globalAlpha *= (1 - q) * (.61 + f.power * .38)
    haze(g, x, y, radius * 1.65, radius * 1.52, '#fffef4e4')
    oval(g, x, y + 1, radius, radius * .59, '#ffefcdcc')
    g.restore()
  }
  for (let k = 0; k < 2; k++) {
    const x = -39 + k * 5, y = -57 - k * 9 - 6 * f.power
    box(g, x - 2, y, 4, 26, brass(g, x - 2, 4), 1, outline, .72)
    box(g, x - 3, y - 1, 6, 6, copper, 1.3, outline, 1)
    if (f.power > 0) haze(g, x, y - 8, 6, f.power * 19 + 2, '#fff9bfcb')
  }
}

function wheel(g: Pen, f: RideFrame) {
  const x = -45, y = -23
  const a = f.travel / 20 + (f.action < 1 ? 4 * Math.PI * f.action : 0)
  place(g, x, y, () => {
    dot(g, 0, 0, 21, down(g, -18, 22, '#702634', '#183346'), '#51222c', 2)
    place(g, 0, 0, () => {
      for (let i = 0; i < 10; i++) {
        line(g, 0, 0, 0, -19, '#ffd57b', 2)
        box(g, -4.5, -21.4, 9, 6.6, down(g, -22, -13, '#ffdc84', '#f9682d', '#a52a2c'), 1.25, outline, .97)
        g.rotate(Math.PI / 5)
      }
      dot(g, 0, 0, 14.8, undefined, '#e3492a', 3)
      dot(g, 0, 0, 16.4, undefined, '#ffcb64', 1.35)
    }, 1, a)
    pin(g, 0, 0, 5.4)
    shape(g, 'M-23 -4Q-22 -23 -4 -24Q13 -27 22 -11', undefined, outline, 5.5)
    shape(g, 'M-23 -4Q-22 -23 -4 -24Q13 -27 22 -11', undefined, '#ffd17a', 3.4)
  })
  const crank = x + Math.cos(a) * 8, throwY = y + Math.sin(a) * 8
  const piston = crank + Math.sqrt(39 ** 2 - (throwY + 17) ** 2)
  box(g, -19, -20, 23, 6, down(g, -20, -14, '#ffe48a', '#a4572e'), 2, outline, 1.2)
  box(g, -17, -18, 19, 2, outline, 1)
  rod(g, crank, throwY, piston, -17, '#cc7135', 2.4)
  pin(g, crank, throwY, 2.8)
  pin(g, piston, -17, 2.7)
}

function rudder(g: Pen, f: RideFrame) {
  const a = helm(f)
  place(g, 21, -54, () => {
    line(g, 0, 14, 0, 0, outline, 4)
    place(g, 0, 0, () => {
      dot(g, 0, 0, 9, undefined, outline, 5)
      dot(g, 0, 0, 9, undefined, '#b45726', 3)
      for (let j = 0; j < 8; j++) {
        line(g, 0, 0, 0, -13, '#713328', 2)
        dot(g, 0, -12, 1.9, '#ffda6f', outline, .8)
        g.rotate(Math.PI / 4)
      }
      pin(g, 0, 0, 3.6)
    }, 1, a)
  })
  place(g, -69, -24, () => {
    poly(g, [0, -13, -10, -9, -7, 15, 1, 14], '#af4528', outline, 2)
    line(g, -7, -4, -5, 9, copper)
  }, 1, a * .54)
}

function hull(g: Pen, f: RideFrame) {
  haze(g, 0, f.air + 2, 77, 10, '#04668595')
  oval(g, 4, f.air - 1, 66, 4, '#3bb3b2aa')
  steam(g, f)
  // Fluted chimney in the harbour colours and a copper whistle valve.
  box(g, -63, -80, 17, 44, across(g, -63, -46, '#0b384f', '#398888', '#17314c'), 3, outline, 2)
  box(g, -65, -82, 21, 7, brass(g, -65, 21), 2, outline, 1.5)
  box(g, -63, -71, 17, 10, across(g, -63, -46, '#9b331d', '#ff6f39', '#c43827'))
  for (const v of [-73, -61, -49]) box(g, -65, v, 21, 2.25, brass(g, -65, 21), 1)
  line(g, -71, -41, -71, -65, outline, 2.1)
  const flutter = 4 * Math.sin(f.t * 5.5)
  poly(g, [-72, -65, -84, -64 + flutter, -80, -59, -84, -52 + flutter, -72, -54], '#ef5428', outline, 1.25)
  dot(g, -71, -66, 2.1, '#ffdd81', outline, .8)
  shape(g, 'M-76 -39L-36 -42Q30 -35 80 -49L63 -16Q56 -4 31 -3H-33Q-68 -3 -76 -39Z',
    down(g, -47, -3, '#ffd886', '#de7031', '#7f2f2c', '#482336'), outline, 2.3)
  shape(g, 'M-73 -30Q15 -24 73 -37L63 -15Q4 -9 -60 -14Z',
    down(g, -35, -14, '#388c80', teal, '#122940'), outline, 1.3)
  shape(g, 'M-76 -39Q2 -32 80 -49', undefined, outline, 6)
  shape(g, 'M-75 -40Q2 -33 79 -50', undefined, '#ffe091', 3)
  shape(g, 'M-26 -10Q39 -8 62 -16M-22 -6Q44 -5 54 -10', undefined, '#d96936', 1)
  box(g, -27, -45, 45, 30, down(g, -46, -14, '#863330', '#492439', '#2a2037'), 8, '#e49352', 1.7)
  box(g, -24, -54, 9, 24, lacquer, 3, outline, 1.5)
  for (const [x, v] of [[-7, -19], [9, -23]]) line(g, x, v, x + 13, v - 2, '#ffd389', 2)
  for (let j = 0; j < 3; j++) {
    const x = 30 + 12 * j, y = -23 - j * 1.58
    dot(g, x, y, 5.6, outline, '#ffc579', 1.4)
    dot(g, x, y, 3.84, '#206277')
    line(g, x - 2, y - 1, x, y - 2, '#fff9dc', 1.5)
  }
  // Cup-shaped running light, with a small hand-painted saucer.
  oval(g, 62, -55, 5.7, 3.5, undefined, outline, 2)
  shape(g, 'M46 -60H61Q61 -49 55 -49Q47 -49 46 -60Z', '#fff7cb', outline, 1.6)
  oval(g, 53.5, -60, 7.6, 2.5, '#652e24', '#ffe3a0', 1.4)
  line(g, 42, -49, 65, -49, outline, 3)
  line(g, 44, -50, 63, -50, salt, 1.7)
  haze(g, 54, -54, 15 + 11 * f.power, 15 + f.power * 6, '#ffaf389e')
  glint(g, 56, -55, 4 + f.power * 3)
  rudder(g, f)
}

function foam(g: Pen, f: RideFrame) {
  wheel(g, f)
  const rush = f.movement + f.power * .6 + f.landing
  if (rush > 0 && !f.reduced) {
    for (let j = 0; j < 2; j++) {
      const dir = j ? -1 : 1
      place(g, j ? -43 : 37, -3 + f.air, () => {
        shape(g, 'M0 0Q20 -5 32 -22Q39 -33 46 -24Q40 -26 38 -16L44 -19Q36 2 0 0Z',
          down(g, -24, 1, '#f6ffde', '#8af1e6', '#217e9e'), '#faffdb', 1.2)
        shape(g, 'M3 -1Q26 -1 34 -17', undefined, '#fffce6', 2.1)
      }, dir * .98, dir * .1, Math.min(1.45, rush * (j ? .85 : .64) + f.power * .53))
    }
    for (let i = 0; i < 14; i++) {
      const u = (f.t * 1.64 + i * .237) % 1
      const x = i % 2 ? -45 - 73 * u : 51 + 39 * u
      const y = -6 - Math.sin(Math.PI * u) * (12 + (i % 5) * 6) * rush + f.air * u
      oval(g, x, y, 1.8 * (1 - u) + .5, 2.95 * rush * (1 - u), '#c7fafa', '#268cad', .7, Math.cos(Math.PI * u))
    }
  }
  const heave = f.reduced ? 0 : 1.47 * Math.cos(4 * f.t)
  place(g, 0, 1 + heave + f.air, () => {
    shape(g, 'M-69 -2Q-42 -7 -24 -3Q-8 -9 8 -3Q21 -8 38 -3L64 -7Q44 2 18 2H-43Z',
      linear(g, 5, -8, 5, 2, salt, '#63dcc9', '#2b8aa6'), '#fff9da', 1)
  })
}

export const harbourSteamer: Ride = {
  title: '木汽艇', trick: '汽笛冲浪', description: '明轮加速，船头破浪，汽笛喷出白雾',
  base: 43, hover: 3, speed: 368, seconds: 1.53, apex: 33,
  bank: f => -.4 * f.power * f.rise + .026 * Math.sin(f.t * 3.18),
  seat: sailor, rear: hull, front: foam,
}
