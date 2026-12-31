import type { CompanionFrame } from '../companion'
import type { Pen } from '../world'
import { across, at, box, down, glow, line, oval, shape } from './brush'
import { eye, gold, ink, jewel, pearl } from './buddy-trim'

const sky = '#4df7f2'
const cobalt = '#0c6089'

function wing(g: Pen, near: boolean) {
  shape(g, 'M2 1 Q-1-10-13-11 L-30-12 Q-27-8-23-7 Q-30-7-33-6 Q-30-2-24-1 L-33 1 Q-27 6-20 5 L-24 8 Q-13 11-7 7 Q2 5 2 1Z',
    near ? down(g, -12, 9, sky, '#149ccb', '#084570') : '#165579', ink, 1.8)
  shape(g, 'M0-3 Q-10-13-27-10 Q-18-7-14-5 L-19-4 Q-13-3-10-.5 L-13 0 Q-7 3 1 1Z',
    near ? '#3cd9df' : '#258797')
  line(g, 'M-9-5 L-21-7 M-11-1 L-24-2 M-11 2 L-23 5', cobalt, 1.6)
  if (!near) return
  line(g, 'M-13-7 Q-18-9-24-10 M-18-4 L-27-5 M-16 1 L-27 1 M-14 5 L-20 7', sky, 1)
  for (let i = 0; i < 4; i++)
    oval(g, -4 - i * 3, -2.7 - i * 1.55, 1.65, .83, pearl, undefined, 1, .51)
}

function lamp(g: Pen, f: CompanionFrame) {
  const sway = Math.sin(4.23 * f.t + .42) * .11 + .38 * f.run + .16 * f.joy
  // The handle pivots around the beak. The loose lower braid lags the lamp.
  at(g, 0, 0, () => {
    line(g, 'M-2.5 8 Q-2 1 0 0 Q3 1 3 8', ink, 2.2)
    line(g, 'M-2.5 8 Q-2 1 0 0 Q3 1 3 8', gold, .9)
    at(g, 0, 21, () => {
      shape(g, 'M-.5 0 L-2.6 6 2.3 6 .4 0Z', '#ff5837', ink, .96)
      oval(g, 0, .9, 1.75, 1.53, pearl, '#ba4225')
    }, 1, Math.sin(f.t * 4.23 - .62) * .26 + .22 * f.run)
    glow(g, 0, 14, 17, 18, '#ffb338', .43 + f.season * .21 + f.joy * .22)
    oval(g, 0, 14, 7.6, 7.4, across(g, -8, 8, '#be2623', '#ff7e1c', '#fff781', '#ff7e1c', '#b72830'), ink, 1.5)
    line(g, 'M-3 7 Q-8 14-2 21 M3 7 Q8 14 2 21', '#c04422', .94)
    for (const y of [6, 20]) {
      box(g, -4.2, y - .4, 8.4, 2.9, ink, .9)
      box(g, -3.55, y, 7.1, 1.45, gold, .7)
    }
    jewel(g, f, 0, 14, .87)
  }, 1, sway)
}

function head(g: Pen, f: CompanionFrame) {
  shape(g, 'M-11 7 L-16 7 -13 2 -19 2 -15-3 -20-4 -13-8 -18-10 Q-4-18 8-11 Q14-8 14 1 Q12 11 2 13 Q-9 13-11 7Z',
    down(g, -14, 10, '#4ae2e4', '#0782ac', '#124461'), ink, 1.8)
  shape(g, 'M-12 7 Q-8 2-4 1 Q-6 6 0 8 L5 12 -4 14 -10 12Z', pearl)
  shape(g, 'M-14-1 Q6-8 12-4 L13 3 Q6 8-1 4 Q-4 0-14-1Z', '#0b3c5c')
  shape(g, 'M-2 5 Q5 9 13 2 Q11 12 4 13Z', pearl)
  shape(g, 'M-4 2 Q-9 2-10 7 Q-3 9 .6 5Z', '#ff9c28')
  for (let n = 0; n < 5; n++) {
    const x = -12 + n * 4.2
    oval(g, x, -10 + (n - 2.1) ** 2 * .69, 2, .79, sky, undefined, 1, -.53 + n * .24)
  }
  eye(g, f, 6, -.6, 1.02, '#18bdcc')
  shape(g, 'M10-1 Q15-3 26 4 L11 5Z', ink, ink, .8)
  shape(g, 'M10 2 L25 4 11 6Z', '#ff8846', ink, 1)
  line(g, 'M14 0 L20 1.6', '#96b6c1', .87)
}

export function birdGuide(g: Pen, f: CompanionFrame) {
  const beat = Math.sin(f.t * 7.8 + f.stride)
  const nod = Math.cos(f.t * 2.63) * .8 + 1.45 * f.lookY - 1.8 * f.joy
  const tilt = f.lookY * .13 + .036 * Math.sin(f.t * 3.4) - .16 * f.joy
  const hx = 6 + f.lookX, hy = -8 + nod
  at(g, -5, -3, () => wing(g, false), .87, .97 + beat * .28 + .14 * f.joy)
  at(g, -18, 7, () => {
    shape(g, 'M1-5 L-19-2 -14 2 -18 5 -12 6 -14 10 Q-5 10 6 4Z',
      across(g, -18, 0, '#07547d', '#0fb0cf'), ink, 1.8)
    line(g, 'M-15-1 L-5 0 M-13 4 L-3 3 M-10 8 L-4 6', sky, 1.1)
  }, 1, .15 + .18 * Math.sin(f.t * 4.12) - .25 * f.run)
  for (let i = 0; i < 2; i++)
    at(g, -10 + 10 * i, 13, () => {
      line(g, 'M0 0 L-3 5 Q-5 9 0 9 M-3 6 Q-1 8 2 7', ink, 3.3)
      line(g, 'M0 0 L-3 5 Q-5 9 0 9 M-3 6 Q-1 8 2 7', '#ff9443', 1.64)
    }, 1, .21 + .28 * f.run + .12 * beat + i * .13 - .49 * f.joy)
  shape(g, 'M-23 9 Q-20-7-7-8 Q10-9 14 1 Q15 14 1 18 Q-14 20-23 9Z',
    down(g, -6, 18, cobalt, '#ff7625', '#ffb53d', pearl), ink, 1.85)
  shape(g, 'M-3-1 Q4 4 12 1 Q9 8 4 9Z', pearl)
  line(g, 'M-8 13 L-5 14 M-2 14 L1 14 M3 12 L5 11', '#fff9b7', .97)
  at(g, hx, hy, () => head(g, f), 1, tilt)
  at(g, -4, 1 + beat, () => wing(g, true), 1, .25 + beat * (.55 + f.run * .2) + .49 * f.joy)
  const bx = hx + 20 * Math.cos(tilt) - 3 * Math.sin(tilt)
  const by = hy + 20 * Math.sin(tilt) + 3 * Math.cos(tilt)
  at(g, bx, by, () => lamp(g, f), .96)
}
