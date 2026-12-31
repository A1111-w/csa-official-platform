import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { across, box, dot, down, glint, haze, line, oval, place, shape } from './paint'
import { outline, pin, rod } from './ride-trim'

const rose = '#ae3158'
const pink = '#fc7897'
const mint = '#54c9ba'
const cream = '#fff1c3'
const rim = 15.5
const wheelbase = 44

function spring(f: RideFrame) {
  const road = f.movement * .68 * Math.sin(f.travel / 18)
  return f.landing * 3.2 - f.power * 4.55 + road
}

function driver(f: RideFrame): Seat {
  const y = -43 + spring(f)
  return {
    x: -12, y, scale: .86, lean: .086 + f.power * .11,
    hands: [[16, y - 16], [9, y - 10]],
    feet: [[11, y + 19], [0, y + 25]], boot: [-.14, -.04],
  }
}

function flower(g: Pen, size: number, color: string) {
  place(g, 0, 0, () => {
    for (let i = 0; i < 5; i++) {
      shape(g, 'M0 0Q-6 -6 -3 -9Q-2 -11 0 -9Q3 -12 4 -7Q4 -3 0 0Z', color, '#ffdce8', .6)
      line(g, 0, 0, 0, -5, '#fff1bf', .8)
      g.rotate(2 * Math.PI / 5)
    }
    pin(g, 0, 0, 2.55)
  }, size)
}

function hub(g: Pen, f: RideFrame, x: number) {
  const angle = f.reduced ? .14 : f.travel / rim + (f.action < 1 ? f.action * 2 * Math.PI : 0)
  place(g, x, -rim, () => {
    // Keep the silhouette precisely tangent to the support line. The tread,
    // flower spokes and valve turn with travel while the chrome glint stays put.
    dot(g, 0, 0, rim, outline)
    dot(g, 0, 0, rim - 1.25, down(g, -14, 15, '#654059', '#392944', '#211833'))
    dot(g, 0, 0, 11.2, cream, '#191532', 1.15)
    dot(g, 0, 0, 8.65, across(g, -9, 17, '#6b3748', '#de7883', '#8f405f'), rose)
    place(g, 0, 0, () => {
      for (let i = 0; i < 14; i++) {
        line(g, -1.1, -14.1, .62, -12.5, '#c98ea470', .98)
        g.rotate(Math.PI / 7)
      }
      flower(g, .8, mint)
      dot(g, 0, -10, .86, outline)
    }, 1, angle)
    shape(g, 'M-8 -5Q-4 -10 3 -9', undefined, '#fff9d6', 1.32)
    dot(g, -5, -11, .97, '#fff5db')
  })
}

function tail(g: Pen, f: RideFrame) {
  const sway = .1 * Math.sin(f.t * 3.24) - .21 * f.movement + .14 * f.power
  place(g, -58, -38, () => {
    const curve = 'M3 4C-11 9 -23 5 -21 -12Q-18 -29 -9 -21'
    shape(g, curve, undefined, outline, 10)
    shape(g, curve, undefined, '#ec934c', 6.5)
    shape(g, 'M-22 -9L-17 -8M-21 -17L-16 -15M-17 3L-13 -1', undefined, '#aa5040', 3.2)
    shape(g, 'M-15 -23Q-11 -25 -9 -21', undefined, '#fff4d7', 5.8)
  }, 1, sway)
}

function bonnet(g: Pen, f: RideFrame) {
  place(g, 54, -42, () => {
    // The tips are sewn onto the rounded nose, not independent decals.
    shape(g, 'M-22 1L-20 -22Q-20 -25 -17 -24L-6 -16Q2 -19 10 -16L21 -24Q23 -25 23 -22L25 0C26 25 -27 24 -22 1Z',
      down(g, -20, 19, '#fffadd', '#ffdd99', '#fb9757'), outline, 2)
    shape(g, 'M-18 -12L-17 -20L-10 -14M14 -14L20 -20L21 -11', '#f08384')
    shape(g, 'M-9 -15L-4 -8L-2 -16L2 -6L5 -16L8 -9L10 -15', '#cf6938')
    for (const side of [-1, 1]) {
      const x = 2 + 11 * side
      if (f.power > .55) place(g, x, 0, () => shape(g, 'M-4 -1Q0 -7 4 -1', undefined, outline, 2.4))
      else {
        oval(g, x, -2, 2.7, 4, outline)
        dot(g, x - .6, -3.3, .9, '#fff9ef')
      }
      oval(g, x + 3 * side, 4.5, 4.6, 2.3, '#fc8d85')
      for (const k of [0, 1]) line(g, x + 5 * side, 2 + k * 3, x + 12 * side, 1 + k * 5, '#63384b', .86)
    }
    shape(g, 'M-2 3Q0 7 2 3Q5 7 7 3M0 1H4L2 3Z', '#823b45', '#6b3044', 1.3)
    place(g, -18, -15, () => flower(g, .72, '#f45e8d'))
  })
}

function behind(g: Pen, f: RideFrame) {
  if (!f.reduced && (f.movement > .1 || f.power > 0)) {
    const force = Math.min(1, f.power + f.movement)
    for (let j = 0; j < 9; j++) {
      const u = (f.t * 1.31 + j * .327) % 1
      const x = -48 - u * (55 + 32 * f.power)
      const y = -6 - Math.sin(u * Math.PI) * (12 + j * 3) + u * f.air * .64
      oval(g, x, y, 3.8 * force, 1.65 * force, j % 2 ? '#ff84a5' : '#ffffde', '#ef9b99', .6, j + u * 6)
    }
  }
  const dy = spring(f)
  rod(g, -47, -14, 47, -14, '#714962', 4)
  for (const s of [-1, 1]) {
    const x = s * 30
    rod(g, x, -31 + dy, s * 45, -16, '#49a58d', 5)
    place(g, x, -23 + dy, () => {
      shape(g, 'M0 0L-4 2L4 4L-4 6L4 8L-3 10L0 12', undefined, outline, 3.35)
      shape(g, 'M0 0L-4 2L4 4L-4 6L4 8L-3 10L0 12', undefined, '#ffbd4e', 1.68)
    }, 1, 0, (11 - dy) / 12)
  }
  place(g, 0, dy, () => {
    tail(g, f)
    shape(g, 'M-66 -24Q-69 -48 -54 -50L-33 -51Q-25 -45 -18 -42H15L31 -51L60 -47Q72 -45 72 -27L65 -17H-61Z',
      down(g, -54, -13, '#ffdfbc', '#ff7694', '#d64667', '#762f53'), outline, 2)
    box(g, -34, -64, 13, 34, across(g, -34, -21, '#379087', '#7dd5ba', '#185868'), 6, outline, 2)
    box(g, -24, -43, 27, 11, '#922550', 5, outline, 2)
    shape(g, 'M-21 -37L16 -38L26 -21L23 -15L-14 -15Z', '#452440', '#9b4168', 2)
    line(g, -10, -17, 19, -17, '#ffe79c', 2)
    line(g, 7, -24, 20, -24, '#fff1b9', 2)
    rod(g, 31, -32, 13, -55, '#368e89', 3)
    oval(g, 13, -55, 4.1, 11, undefined, outline, 3.6, .34)
    oval(g, 13, -55, 4.1, 11, undefined, '#ffba56', 1.7, .34)
    bonnet(g, f)
  })
}

function trim(g: Pen, f: RideFrame) {
  const dy = spring(f)
  place(g, 0, dy, () => {
    shape(g, 'M-67 -26L-67 -36Q-66 -50 -51 -49L-34 -47L-23 -32Q-20 -27 -14 -26L-13 -14H-60Z',
      down(g, -51, -11, '#ffefc7', '#ff83a0', '#d54879'), outline, 1.55)
    shape(g, 'M-62 -42L-46 -43L-32 -40L-26 -35L-57 -31Z', cream)
    shape(g, 'M-56 -41L-41 -42L-34 -39L-53 -35Z', mint)
    shape(g, 'M-29 -37Q-25 -24 -15 -22H-6', undefined, '#ffd396', 2)
    box(g, -72, -34, 9, 8, '#f54951', 3, outline, 1.2)
    box(g, -70, -32, 3, 4, '#fff8ad', 1)
    box(g, 22, -35, 54, 15, down(g, -36, -20, '#fff1c8', '#61caba', '#34848e'), 6, outline, 1.6)
    box(g, 64, -27, 16, 7, cream, 3, outline, 1.8)
    dot(g, 70, -35, 5.7, '#ffec8a', outline, 1.9)
    haze(g, 73, -35, 10 + f.power * 23, 12, '#fff28aa5')
    glint(g, 71, -35, 4.5)
    pin(g, -21, -19)
    pin(g, 21, -20)
    for (const x of [-wheelbase, wheelbase]) {
      place(g, x, -16, () => {
        shape(g, 'M-20 -2C-19 -26 17 -27 20 -3', undefined, outline, 6)
        shape(g, 'M-20 -2C-19 -26 17 -27 20 -3', undefined, pink, 3.8)
        shape(g, 'M-16 -9Q-10 -19 1 -18', undefined, '#fffce7', 1.4)
      })
    }
  })
  for (const x of [-wheelbase, wheelbase]) hub(g, f, x)
}

export const blossomCar: Ride = {
  title: '猫咪车', trick: '樱花弹跳', description: '猫咪车弹起，花瓣从轮边铺开',
  base: wheelbase, wheel: rim, hover: 0, speed: 422, seconds: 1.14, apex: 55,
  bank: f => -.39 * f.rise * f.power,
  seat: driver, rear: behind, front: trim,
}
