import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { dot, down, glint, line, linear, oval, place, poly, shape } from './paint'
import { outline, pin } from './ride-trim'

const ink = '#602d42'
const ivory = '#fff7dd'
const scarlet = '#ce3f37'
const gold = '#f5af51'
const fold = '#bf6647'

function courier(f: RideFrame): Seat {
  const pull = 1.7 * f.power
  return { x: -11, y: -35, scale: .83, lean: .14 + .14 * f.power,
    hands: [[16 - pull, -50], [10 - pull, -44]],
    feet: [[10, -16], [-5, -12]], boot: [-.19, -.14] }
}

// Rotate the tip and the two folds around the same root crease. Project
// the outer edge in depth so the paper narrows as it approaches edge-on.
function wing(g: Pen, f: RideFrame, front: boolean) {
  const wave = 3.25 * f.t + Math.PI * 6 * f.action + (front ? -.28 : .21)
  const clearance = front ? Math.max(0, f.slope) * .84 : 0
  const theta = (front ? .36 : 1.14) + (.27 + .18 * f.movement + .49 * f.power) * Math.sin(wave) + .14 * f.power + clearance
  const lift = Math.sin(theta), reach = Math.cos(theta)
  const x = (front ? -48 : -63) - reach * (front ? 22 : 18)
  const y = (front ? -24 : -36) - (front ? 44 : 63) * lift + (front ? 7 : -5) * reach
  const rx = front ? -11 : -31, ry = front ? -20 : -35
  const ax = front ? -13 : -3, ay = front ? -4 : -25
  const mx = x * .59 + rx * .41 - 9 * lift
  const my = y * .59 + ry * .41 + (front ? 12 : -8) * reach
  const bx = x + (rx - x) * .28 - 2, by = y + (ry - y) * .28 + 14 * reach
  const light = front ? ivory : '#ffd6a0'
  poly(g, [ax, ay, x, y, bx, by, mx, my, rx, ry],
    linear(g, x, y, ax, ay, light, '#ffcc79', '#cf5b37'), ink, 1.65)
  poly(g, [x, y, rx, ry - (front ? 7 : 0), ax, ay], linear(g, x, y, rx, ry, '#fffef3', light, '#efa359'), ink, 1.18)
  poly(g, [x, y, bx, by, ax, ay], linear(g, x, y, ax, ay, '#ffcc6d', front ? '#e7623e' : '#f59641', '#ab353b'), fold, .66)
  poly(g, [bx, by, mx, my, ax, ay], light, '#ad5135', .85)
  line(g, x + 3, y + 2, ax, ay, '#fff2c1', 1.1)
  line(g, mx, my, rx, ry, '#ffcb68', .78)
  // A double stripe on the leading edge exposes the reverse of the sheet.
  for (const u of [.13, .19]) {
    const ex = x + (rx - x) * u, ey = y + (ry - y) * u
    line(g, ex, ey, ex - 1 + (ax - rx) * u, ey + (ay - ry) * u, scarlet, 1.1)
  }
  if (f.power > .2) glint(g, bx, by, 7 * f.power)
}

function paper(g: Pen, f: RideFrame) {
  const nod = .045 * Math.sin(3 * f.t) + .20 * f.power * (.7 + f.rise)
  const tail = .05 * Math.sin(f.t * 4.2 + .4) + .12 * f.rise * f.power
  if (f.power > 0) {
    for (let i = 0; i < 5; i++) {
      const u = (f.action * 1.3 + i * .19) % 1
      place(g, -51 - u * 85, -17 - Math.sin(Math.PI * u) * 16 + u * i * 9, () => {
        poly(g, [-13, 0, 15, -6, -3, 3, -8, 9], ivory, ink, 1.3)
        poly(g, [-6, 2, 15, -6, -1, 7], '#f8a356')
      }, .64 * f.power * (1.36 - u), -.6 + u)
    }
  }
  // A split tail, back wing and neck stay on the far side of the saddle.
  place(g, -23, -21, () => {
    poly(g, [12, 12, -59, -43, -26, -30, -5, -16], linear(g, -58, -34, 5, -2, '#fff8dc', '#ef9443', '#cf4136'), ink, 1.65)
    poly(g, [-59, -43, -16, -17, 10, 10], ivory)
    line(g, -47, -36, -12, -13, gold, .83)
  }, 1, tail)
  wing(g, f, false)
  place(g, 17, -24, () => {
    place(g, 0, 0, () => {
      poly(g, [-8, 6, 7, -6, 26, -42, 38, -47, 59, -36, 37, -35, 16, 8, -4, 19],
        down(g, -43, 15, ivory, '#fff3c4', '#f0904a'), ink, 1.72)
      poly(g, [7, -6, 26, -42, 29, -33, 12, 4, -4, 18], '#e19250', fold, .8)
      poly(g, [12, 4, 37, -35, 16, 8, -4, 18], ivory)
      poly(g, [26, -42, 38, -47, 59, -36, 40, -39], '#ef5e37', ink, 1.26)
      poly(g, [40, -39, 59, -36, 37, -35], '#854133')
      dot(g, 34, -40, 2.4, outline)
      dot(g, 33.5, -41, .84, ivory)
      if (f.used) {
        const carrying = Math.min(1, f.action * 4)
        place(g, 55, -35 + (1 - carrying) * 24, () => {
          const color = f.used % 2 ? '#faf3d7' : '#ffd5d3'
          poly(g, [-16, 0, 3, 0, 3, 13, -16, 13], color, ink, 1)
          poly(g, [-16, 0, 3, 0, -6, 8], color, fold, 1)
          dot(g, -6, 7, 2.15, scarlet)
        }, .97, .1 + .15 * Math.sin(f.t * 3) + .24 * f.power)
      }
    }, 1, nod)
  })
  poly(g, [-45, -32, -18, -45, 27, -30, 39, -18, 3, -4, -19, -8],
    linear(g, -18, -45, -8, -2, '#fffee4', '#ffe3a1', '#dda04e'), ink, 2)
  poly(g, [-42, -30, -18, -44, -8, -8], '#d9713d')
  poly(g, [-18, -44, -3, -14, 24, -30], ivory)
  poly(g, [-10, -12, 26, -29, 30, -10, 2, -3], '#ffb64d')
  poly(g, [-37, -31, -8, -9, -19, -8], ivory)
  for (let j = 0; j < 4; j++) line(g, 7, -26 + j * 3, 23, -31 + j * 4, '#cb603a90', .8)
  // Lace the envelope carrier to a narrow bamboo yoke.
  const pull = f.power * 1.7
  const x = 17 + 17 * Math.cos(nod) + 20 * Math.sin(nod)
  const y = -24 + 17 * Math.sin(nod) - 20 * Math.cos(nod)
  line(g, x, y, 16 - pull, -50, ink, 2.5)
  line(g, x, y, 10 - pull, -44, scarlet, 2)
  line(g, 16 - pull, -50, 10 - pull, -44, ink, 4)
  pin(g, x, y, 2.15)
  line(g, 2, -14.5, 20, -17.4, fold, 2.5)
  line(g, -15, -10, 3, -12, ink, 2.6)
}

function feathers(g: Pen, f: RideFrame) {
  wing(g, f, true)
  shape(g, 'M-18 -9L-2 -5L31 -15L19 -6L-3 -2Z', ivory, ink, 1.12)
  poly(g, [-2, -5, 26, -13, 19, -6], '#ef883c')
  // Accents on the folded edges catch the light at the top of the stroke.
  oval(g, 21, -11, 3.2, 2.25, scarlet, ivory, .68, -.21)
  if (f.power) glint(g, 23, -12, 6 * f.power)
}

export const letterCrane: Ride = {
  title: '纸鹤', trick: '振翅衔信', description: '纸鹤展翼衔起信件，掠过折页',
  base: 31, hover: 24, speed: 392, seconds: 2.15, apex: 69,
  bank: f => -.38 * f.rise * f.power + .04 * Math.sin(f.t * 3.25),
  seat: courier, rear: paper, front: feathers,
}
