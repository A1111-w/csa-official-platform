import type { CompanionFrame } from '../companion'
import type { Pen } from '../world'
import { across, at, down, line, oval, shape } from './brush'
import { eye, gold, ink, jewel } from './buddy-trim'

const snow = '#fffdf4'
const blue = '#7696cf'
const fur = '#c9e9ff'

function brush(g: Pen, f: CompanionFrame) {
  at(g, -11.5, 12, () => {
    shape(g, 'M5 2 Q-3 13-17 6 Q-22 3-25-4 L-22-3 Q-29-14-21-26 L-18-23 Q-17-30-10-34 Q-13-25-6-19 Q1-11-5-4 L-1-6 Q-3-2 5 2Z',
      across(g, -25, -4, '#88afda', fur, snow), ink, 2)
    shape(g, 'M-21-22 L-18-19 Q-17-25-12-30 Q-14-24-8-19 L-6-15 -14-19 -13-15 Q-16-16-18-14 Q-21-8-21-6 Q-25-14-21-22Z', snow)
    shape(g, 'M-21-14 Q-19-18-15-19 L-16-15 Q-12-17-8-13 L-12-14 -11-9 -15-13 Q-18-10-17-8Z', '#6fcbe0')
    line(g, 'M-18-4 Q-16 1-8 3 M-15-6 L-12-4', '#94b7e6', 1.3)
    line(g, 'M-6-13 Q-5-9-9-6', snow, 1.5)
  }, .96, -.045 + .15 * Math.sin(f.t * 3.04 + .27) + .15 * f.joy - .22 * f.run)
}

function paw(g: Pen, near: boolean, front: boolean) {
  shape(g, 'M-4-2 Q-6 4-3 9 L-3 12 Q2 14 6 12 Q6 9 2 8 L4 1 4-2',
    near ? down(g, 1, 12, fur, snow) : '#90aecf', ink, 1.53)
  shape(g, 'M-3 7 Q0 9 2 7 L2 8 Q5 9 5 11 L-2 11Z', front ? blue : '#5792af')
  line(g, 'M1 10 L1 11.7 M3 10.4 L3 11.6', snow, .85)
}

function ear(g: Pen) {
  shape(g, 'M-6 0 Q-8-7-5-15 Q3-10 6-2Z', down(g, -14, 1, blue, snow, fur), ink, 1.7)
  shape(g, 'M-4-2 L-4-11 Q0-8 3-2Z', '#ed9198')
  shape(g, 'M-4-1 L-5-5 -2-3 0-5 1-2 3-3 3 0Z', snow)
}

function muzzle(g: Pen, f: CompanionFrame) {
  const flick = .19 * Math.sin(3.7 * f.t) + .24 * f.joy
  at(g, 9.3, -6.5, () => { g.scale(-1, 1); ear(g) }, .86, -.08 + flick * .67)
  at(g, -9.9, -7, () => ear(g), .92, .08 - flick)
  shape(g, 'M-14-4 Q-11-13-4-11 L-6-14 Q9-13 14-5 L17 2 20 4 17 5 19 8 Q13 14 4 14 Q-7 14-17 9 L-14 8 -20 5 Q-15 3-14-4Z',
    down(g, -14, 13, snow, fur, '#99c1e9'), ink, 1.97)
  shape(g, 'M-16 5 Q-8 8-2 6 Q0 5 3 2 L5-1 Q7 6 12 6 L17 5 15 8 16 8 Q5 17-13 9 L-10 8Z', snow)
  shape(g, 'M-9-6 Q-1-13 5-10 L1-9 Q4-8 5-6 Q1-7-1-4 L-1-7Z', snow)
  eye(g, f, -2.3, .4, 1, '#40acda')
  eye(g, f, 11, .31, .77, '#40acda')
  oval(g, -9.3, 6.1, 2.86, 1.37, '#f89995', undefined, 1, .23)
  oval(g, 14.4, 5.6, 1.8, .95, '#f89995', undefined, 1, -.27)
  if (f.joy > .54) shape(g, 'M2 8 Q6 10 10 8 Q6 16 2 8Z', '#ff7c76', ink, .9)
  line(g, 'M2 8 Q4 10 6 7 Q8 10 10 8', ink, 1.21)
  shape(g, 'M3 5 Q6 3 9 5 Q8 8 6 8 Q4 8 3 5Z', ink)
  oval(g, 5.3, 5.5, .85, .48, '#9bd6ed')
}

function scarf(g: Pen, f: CompanionFrame) {
  at(g, -3, 6, () => {
    shape(g, 'M3-2 Q-3-6-9-2 C-14 1-17 6-25 4 L-22 9 -25 12 Q-16 14-10 7 Q-5 3 2 4Z',
      down(g, -3, 13, '#ff622c', '#dc2243', '#a4103f'), ink, 1.47)
    line(g, 'M-20 5 L-19 11 M-17 5 L-15 10', gold, 1.36)
  }, 1, .16 * Math.cos(4.72 * f.t + f.stride * .5) + .33 * f.run)
  shape(g, 'M-8 1 Q4 8 21 2 Q24 6 19 9 Q7 15-6 9 Q-11 6-8 1Z',
    down(g, 1, 12, '#fe7036', '#e1233c', '#a3143d'), ink, 1.51)
  line(g, 'M-5 6 Q2 10 14 8', '#ff9661', 1)
}

export function foxGuide(g: Pen, f: CompanionFrame) {
  const p = f.stride, gallop = f.run * Math.sin(p)
  const breath = Math.sin(f.t * 3.1)
  brush(g, f)
  for (const side of [-1, 1]) {
    const near = side === 1
    const rearAngle = gallop * side * .85 + .29 * f.joy
    const frontAngle = -.93 * side * gallop - .88 * f.joy
    at(g, -10 - 3 * side, 15 - Math.max(0, -gallop * side) * 3, () => paw(g, near, false), 1, .21 + rearAngle)
    at(g, 10 - 4 * side, 15 - Math.max(0, gallop * side) * 5 - 3 * f.joy, () => paw(g, near, true), 1, -.15 + frontAngle)
    if (!near) {
      shape(g, 'M-17 14 Q-23 5-11 2 Q0-1 14 3 L17 9 Q17 21 5 20 L-5 17 Q-10 23-17 17Z',
        down(g, 0, 20, snow, fur, '#96bbe4'), ink, 1.78)
      shape(g, 'M0 5 Q10 9 17 6 Q16 14 10 18 L9 15 7 19 1 15 1 17 -3 13Z', snow)
    }
  }
  scarf(g, f)
  at(g, 11 + 1.32 * f.lookX, -6.9 + f.lookY + .72 * breath - f.joy, () => muzzle(g, f),
    1, f.lookY * .17 + breath * .044 - .14 * f.joy)
  jewel(g, f, 11, 10, .97)
}
