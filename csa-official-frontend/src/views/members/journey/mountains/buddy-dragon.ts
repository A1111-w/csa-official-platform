import type { CompanionFrame } from '../companion'
import type { Pen } from '../world'
import { across, at, box, down, glint, line, oval, polygon, shape } from './brush'
import { eye, gold, ink, jewel, pearl } from './buddy-trim'

const scales = '#14af9f'
const sea = '#075465'
const jade = '#86ffdd'

function coils(g: Pen, f: CompanionFrame) {
  const phase = f.t * 3.5 + f.stride * .5
  const curl = Math.sin(phase) * (3 + f.run * 2)
  const bob = 2.4 * Math.cos(phase - .4)
  // Draw the spine once. Vary the two lobes independently, then sample
  // the same Bézier to set each scale across the tangent of the spine.
  const knots: [number, number][] = [
    [-32, 7 + curl], [-30, -9 + bob], [-23, -7 + bob], [-18, 1 + bob],
    [-12, 11 + bob], [-6, 15 - curl], [6, 1],
  ]
  g.beginPath()
  g.moveTo(...knots[0])
  g.bezierCurveTo(...knots[1], ...knots[2], ...knots[3])
  g.bezierCurveTo(...knots[4], ...knots[5], ...knots[6])
  g.lineCap = 'round'
  g.lineWidth = 13
  g.strokeStyle = ink
  g.stroke()
  g.lineWidth = 9.4
  g.strokeStyle = down(g, -8, 14, jade, scales, sea)
  g.stroke()
  for (let n = 0; n < 2; n++) {
    const [a, b, c, d] = knots.slice(n * 3)
    for (let i = 0; i < 6; i++) {
      const k = (i + .35) / 6, u = 1 - k
      const sample = (j: number) => u ** 3 * a[j] + 3 * u * u * k * b[j] + 3 * u * k * k * c[j] + k ** 3 * d[j]
      const slope = (j: number) => (b[j] - a[j]) * u * u + 2 * u * k * (c[j] - b[j]) + k * k * (d[j] - c[j])
      at(g, sample(0), sample(1), () => {
        shape(g, 'M-1.7 1.5 Q.2 2.3 1.9 1.6 L1.55 4.2 Q.2 4.8-1.5 4.3Z', i % 2 ? '#edb250' : pearl, sea, .57)
        if (i % 2) shape(g, 'M-2-3 Q-3-6-6-9 Q0-9 2-3Z', gold, ink, 1.1)
        line(g, 'M-1.8-2.6 Q-2 .4 1 .8', jade, 1)
      }, 1, Math.atan2(slope(1), slope(0)))
    }
  }
  at(g, -32, 6 + curl, () => {
    shape(g, 'M2-2 C7 5 2 10-4 11 Q-1 8-2 6 Q-5 10-8 9 Q-6 5-8-2 Q-3 3 0-3Z',
      down(g, -1, 10, scales, jade), ink, 1.65)
    line(g, 'M-1 2 Q-4 2-4 6', pearl, 1.1)
  }, .88, .26 * Math.sin(phase - .81))
}

function antler(g: Pen) {
  shape(g, 'M-1 1 Q-3-3-9-5 L-10-11 Q-7-7-5-8 Q-8-12-7-15 Q-5-12-2-10 L0-14 Q-1-6 3-3 L2 1Z',
    down(g, -14, 0, pearl, gold, '#cc7017'), ink, 1.45)
  line(g, 'M-4-9 L0-4', pearl, 1)
}

function mask(g: Pen, f: CompanionFrame) {
  at(g, 5, -10, () => antler(g), .83, .36)
  shape(g, 'M-9 12 Q-17 17-22 9 L-16 7 Q-26 5-26-1 L-19 0 Q-25-6-23-13 L-17-9 Q-19-13-18-17 Q-10-16-7-11Z',
    across(g, -25, -8, jade, scales, '#05617c'), ink, 1.8)
  line(g, 'M-21-8 L-15-4 M-20 3 L-13 4 M-17 10 L-12 9', jade, 1.35)
  at(g, -7, -10, () => antler(g), .95, -.13)
  shape(g, 'M-12 7 Q-18-6-8-12 Q6-18 13-5 L15 3 Q18 14 2 15 Q-6 15-12 7Z',
    down(g, -13, 13, jade, scales, '#087982'), ink, 1.8)
  shape(g, 'M-9-6 Q-20-12-20-9 Q-19-1-10-.2Z', jade, ink, 1.3)
  line(g, 'M-16-7 L-11-4', sea, 1.1)
  shape(g, 'M-11 6 Q-5 9 4 6 L13 4 Q10 18-.3 14 Q-8 13-11 6Z', pearl)
  shape(g, 'M5 2 Q9-2 16-2 Q22-3 21 4 Q21 10 12 10 L3 10 Q-.5 9-2 6', pearl, ink, 1.55)
  oval(g, 17, 1, 1.45, 1.03, sea, undefined, 1, -.64)
  oval(g, 12.9, .6, 1.14, .93, sea)
  shape(g, 'M2 7 Q10 10 17 7 Q10 14 2 7Z', '#b64031')
  polygon(g, [6, 8, 8, 11, 9, 8], '#fffef2')
  line(g, 'M2 7 Q7 10 18 7', ink, 1.18)
  eye(g, f, 3.5, -3.5, 1.05, gold)
  shape(g, 'M-3-7 Q.2-12 6-10 Q3-10 1-8 Q-1-6-3-7Z', pearl, sea, .7)
  oval(g, -4, 3.4, 2.6, 1.35, '#ff9d69', undefined, 1, .21)
  at(g, 13, 5, () => {
    line(g, 'M0 0 C-9-4-15 17-26 11 Q-31 8-34 11', sea, 2.75)
    line(g, 'M0 0 C-9-4-15 17-26 11 Q-31 8-34 11', '#ffe393', 1.25)
  }, 1, .095 * Math.cos(4.2 * f.t) + .11 * f.run)
}

function sword(g: Pen, f: CompanionFrame) {
  at(g, -19, 0, () => {
    shape(g, 'M1 0 C-6 0-5 8-17 6 L-13 9 -17 12 Q-2 13 1 0Z', '#e92f39', ink, 1.45)
    line(g, 'M-1 2 Q-5 10-12 9 M-4 5 L-1 7', '#ffb661', 1.1)
  }, .92, .23 + Math.sin(f.t * 4.7) * .13 + f.run * .22)
  box(g, -19, -1.6, 14, 3.2, ink, 1.2)
  for (let i = -19; i <= -8; i += 3) polygon(g, [i, -1.6, i + 1.5, 1.6], null, gold, 1.4)
  shape(g, 'M-7-3 H21 L32 0 20 3 H-7Z', down(g, -3, 3, pearl, jade, '#2396b0'), ink, 1.5)
  line(g, 'M-5 0 H24', sea, .9)
  shape(g, 'M-6-2 L-9-8 -4-6 -1 0 -4 6 -9 8 -6 2Z', gold, ink, 1.1)
  jewel(g, f, -6, 0, .91)
  glint(g, 5 + 19 * ((f.t * .39) % 1), -2, 2.4 + f.joy * 3, pearl)
  for (const x of [-14, 5]) {
    at(g, x, 0, () => {
      shape(g, 'M-3-1 Q-3-6 2-5 Q6-5 4-1 L2 1 Q1 3-1 1Z', scales, ink, 1.2)
      line(g, 'M-1-2 L0 .4 M1-2 L2 0', pearl, 1.1)
    })
  }
}

export function dragonGuide(g: Pen, f: CompanionFrame) {
  const nod = Math.sin(2.9 * f.t)
  coils(g, f)
  shape(g, 'M-14 10 Q-6 0 7 5 L8 17 -1 17 -4 9 -11 18 -16 18Z', scales, ink, 1.4)
  at(g, 10 + f.lookX, -6 + f.lookY + nod - f.joy, () => mask(g, f), 1,
    .12 * f.lookY - .18 * f.joy + .07 * f.run)
  at(g, 0, 15 - f.joy * 2, () => sword(g, f), 1, -.105 + nod * .032 - f.joy * .12)
}
