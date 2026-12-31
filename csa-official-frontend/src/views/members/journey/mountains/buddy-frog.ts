import type { CompanionFrame } from '../companion'
import type { Pen } from '../world'
import { across, at, box, down, line, oval, polygon, shape } from './brush'
import { eye, gold, ink, jewel, pearl } from './buddy-trim'

const mint = '#caff79'
const green = '#56bd42'
const moss = '#167553'
const pad = '#ffbd57'

function drop(g: Pen, x: number, y: number, size: number) {
  at(g, x, y, () => {
    shape(g, 'M0-4 C-8 4 6 5 0-4Z', '#97ecf2', '#1c6073', .69)
    oval(g, -.65, -.6, .61, .76, '#ffffff')
  }, size)
}

function canopy(g: Pen, f: CompanionFrame) {
  // The petiole turns inside the hand. The stem and canopy move together.
  at(g, -18, 9, () => {
    line(g, 'M-3 6 Q-1-20 10-33', ink, 4.7)
    line(g, 'M-3 6 Q-1-20 10-33', '#93c654', 2.13)
    shape(g, 'M-19-25 Q-10-39 9-38 L11-41 12-38 Q36-36 42-24 Q30-29 24-24 Q15-29 10-24 Q-1-29-6-24 Q-12-27-19-25Z',
      down(g, -39, -24, mint, '#2fd492', '#127565'), ink, 1.72)
    line(g, 'M-17-26 Q-6-36 10-37 Q1-34-6-25 M10-37 Q8-31 10-25 M10-37 Q22-34 24-25 M10-37 Q27-36 37-27', '#b4f67d', 1.1)
    shape(g, 'M-8-29 Q-4-32 0-32 Q-4-30-8-29Z M19-33 Q22-30 23-28 Q23-31 19-33Z', pearl)
    drop(g, -9, -32, .8)
    drop(g, 25, -33, .64)
    const k = (f.t * .71 + .16) % 1
    drop(g, -17 - k * 1.6, -24 + k ** 3 * 33, 1.05 - k ** 6)
    drop(g, 40, -23, .74)
  }, .97, -.02 + .05 * Math.sin(f.t * 2.8) + .035 * f.lookY - .06 * f.run)
}

function toes(g: Pen, s: number) {
  g.scale(s, 1)
  shape(g, 'M-1 0 Q1-2 5-2 L8 1 Q4 1 7 4 Q4 2 3 5 L-1 3Z', pad, ink, 1.2)
  for (const [x,y] of [[8,1],[7,4],[2,5]]) oval(g, x, y, 1.56, 1.56, pad, ink, 1)
}

function legs(g: Pen, f: CompanionFrame) {
  for (const s of [-1, 1]) {
    const kick = f.run * (.56 + .43 * Math.cos(f.stride + .17 * s))
    at(g, s * 11, 11, () => {
      g.scale(s, 1)
      shape(g, 'M-3 8 Q1-7 9-4 Q15-1 8 7 L5 10 -2 13Z', down(g, -4, 13, mint, green, moss), ink, 1.74)
      shape(g, 'M6 5 Q0 2-1 7 Q-2 11 7 13 L13 13 13 9Z', green, ink, 1.37)
      oval(g, 7, .2, 1.82, 1.4, moss)
      const toe=((s<0 ? f.rearToe : f.frontToe) ?? 0)/.95
      if (toe>.08) {
        box(g,8.5,10,5,toe+2,ink,1.3)
        box(g,9.3,10,3.4,toe+1,pad,.6)
      }
      at(g, 11, 10+toe, () => toes(g,1), 1, .12 * kick - .1)
    }, .95, -s * (.51 * f.joy + .22 * kick))
  }
}

function face(g: Pen, f: CompanionFrame) {
  shape(g, 'M-21 0 Q-16-11-1-9 Q13-12 19-3 Q26 7 17 12 Q2 17-16 12 Q-24 9-21 0Z',
    down(g, -10, 11, mint, '#70da4d', green), ink, 1.94)
  shape(g, 'M-18 6 Q-1 12 19 5 Q19 13 4 14 Q-16 14-18 6Z', pearl)
  for (const side of [-1,1]) {
    const x = side * 12
    oval(g, x, -5, 8.55, 8.71, mint, ink, 1.84)
    oval(g, x, -4.4, 8, 8.54, down(g, -12, 6, mint, '#62d348'))
    eye(g, f, x + .85, -5, side === 1 ? 1.18 : 1.33, '#b39a21')
    oval(g, side * 15 + .8, 5, 3.1, 1.62, '#ff9273', undefined, 1, -.17 * side)
    oval(g, side * 3 + 2.7, 1, .83, 1.15, moss, undefined, 1, -.34 * side)
  }
  if (f.joy > .34) {
    shape(g, 'M-7 5 Q3 9 12 4 Q4 18-7 5Z', '#862738', ink, 1.22)
    shape(g, 'M-1 9 Q3 7 7 9 Q3 12-1 9Z', '#ff958c')
  } else {
    line(g, 'M-8 4 Q3 11 13 3', ink, 1.69)
  }
  line(g, 'M-9 5 L-7 3 M12 2 L14 4', ink, 1.12)
  oval(g, -3.4, -4, 1.41, 1.13, green)
  oval(g, .3, -6, 1, .9, green)
}

export function frogGuide(g: Pen, f: CompanionFrame) {
  const breath = Math.sin(3.16 * f.t)
  legs(g, f)
  canopy(g, f)
  oval(g, 0, 12, 15.8, 14.3, down(g, 1, 24, mint, green, moss), ink, 1.76)
  oval(g, 2, 15, 11.6 + f.joy, 10.8 + breath * .45, pearl)
  line(g, 'M10 6 Q6 14-10 19', '#684136', 3.75)
  line(g, 'M10 6 Q6 14-10 19', pad, 1.7)
  at(g, -10, 19, () => {
    shape(g, 'M-8-5 H8 V4 Q8 7 5 7 H-6 Q-9 7-9 4Z', across(g, -8, 8, '#98352e', '#e24b33'), ink, 1.5)
    shape(g, 'M-9-6 H8 V-1 L4 2 H-4 L-9-1Z', '#ff7546', ink, 1.3)
    jewel(g, f, 0, 1, .81)
  }, 1, -.1 + .14 * Math.cos(f.stride) * f.run)
  at(g, 12 + 4 * f.joy, 7, () => {
    shape(g, 'M-2 1 Q2 10 9 7 L14 3 13-1 Q7 3 3-1Z', green, ink, 1.53)
    at(g, 11, 3, () => toes(g,1), 1, -.77)
  }, 1, .2 * breath - f.joy * (.88 + .21 * Math.sin(13 * f.t)))
  shape(g, 'M-12 4 Q-17 4-19 9 L-20 12 Q-12 14-9 8Z', green, ink, 1.55)
  for (let i = 0; i < 3; i++) oval(g, -20 - i * .66, 7.7 + i * 2.57, 2.54, 1.52, pad, ink, 1.04, -.18)
  at(g, 3 + 1.54 * f.lookX, -5 + f.lookY + .56 * breath - f.joy, () => face(g, f),
    1, .053 * breath + .1 * f.lookY - .12 * f.joy)
  polygon(g, [9, 13, 17, 8, 14, 15], gold, ink, .85)
  polygon(g, [9, 13, 9, 19, 5, 16], gold, ink, .85)
}
