import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { box, dot, down, glint, haze, line, oval, place, poly, radial, shape } from './paint'
import { blink, cream, eye, ink, jewel, stamp, tau, visible } from './buddy-light'

const pink = '#f65784'
const orange = '#f79242'
const patch = '#4b354b'
const mint = '#50cfb4'

function flower(g: Pen, x: number, y: number, size: number, angle: number, tint: string) {
  place(g, x, y, () => {
    for (let i = 0; i < 5; i++) {
      shape(g, 'M0 0C-5 -2 -4 -9 0 -7C4 -9 5 -3 0 0Z', tint, '#fff2cf', .85)
      line(g, 0, -1, 0, -4, '#ffe698', .78)
      g.rotate(tau / 5)
    }
    dot(g, 0, 0, 1.96, '#ffdb5b', '#bd534f', .8)
  }, size, angle)
}

function tag(g: Pen, chapter: number) {
  if (chapter === 0) {
    box(g, -6, -4, 12, 9, '#ffbd98', 2, ink, 1.1)
    box(g, -4.6, -5.6, 4, 2.6, '#f25d81', 1, ink, .8)
    jewel(g, .6, .7, 3.5, '#548ada')
    dot(g, 4, -2, .95, '#fff')
  } else if (chapter === 1) {
    for (let k = -1; k <= 1; k++) place(g, k * 3.3, 2, () => {
      box(g, -1.73, -7, 3.46, 10, [pink, '#ffca5c', mint][k + 1], .5, ink, .95)
      poly(g, [-1.75, -7, 0, -11, 1.75, -7], cream, ink, .75)
    }, 1, k * .29)
  } else if (chapter === 2) {
    box(g, -5.7, -5.5, 11.4, 11, '#fffbdf', 2, ink)
    box(g, -5.7, -5.5, 11.4, 3.7, pink, 1)
    for (const x of [-2.8, 2.8]) line(g, x, -6.9, x, -4.5, ink, 1.4)
    shape(g, 'M-3 .9L-.5 3L3 -.6', undefined, '#159e97', 1.8)
  } else {
    shape(g, 'M0 6C-15 -3 -3 -10 0 -4C5 -11 14 -2 0 6Z', pink, cream, 1.3)
    dot(g, -3.2, -2.1, 1.4, '#fffbdc')
  }
}

function paws(g: Pen, x: number, y: number, angle: number, raised: boolean) {
  place(g, x, y, () => {
    oval(g, 0, 0, 5, 6.4, cream, ink, 1.45)
    if (raised) {
      oval(g, 0, 1.3, 2.7, 2.05, '#ea7081')
      for (const u of [-2.3, 0, 2.3]) dot(g, u, -2.05 - (u === 0 ? .86 : 0), 1.08, pink)
    } else {
      line(g, -1.4, 4, -1.4, 5.7, '#aa694d')
      line(g, 1.3, 4, 1.3, 5.7, '#aa694d')
    }
  }, 1, angle)
}

function kitten(g: Pen, f: CompanionFrame) {
  const t = f.reduced ? 0 : f.t
  const { joy, lookX, lookY, chapter, season } = f
  const pace = f.reduced ? 0 : f.run
  const gait = Math.sin(f.stride) * pace
  const wag = .26 * Math.sin(t * 3.2) + .16 * gait - .2 * joy
  const open = blink(f)
  const ear = .09 * Math.sin(t * 4.86) + .22 * joy
  place(g, -15.3, 13, () => {
    const curve = 'M2 3C-7 7 -19 4 -19 -6Q-20 -18 -11 -16Q-6 -16 -8 -10'
    shape(g, curve, undefined, ink, 10.2)
    shape(g, curve, undefined, orange, 7.25)
    shape(g, 'M-14 -16Q-6 -18 -8 -10', undefined, cream, 7.2)
    shape(g, 'M-19 -12Q-18 -10 -15 -11M-16 -4L-21 -3M-16 4L-12 0', undefined, patch, 3)
  }, .93, wag)
  paws(g, 14 - gait * 5, 23 + gait * 1.4, -.42 + .2 * gait, false)
  paws(g, -10 + gait * 6, 23 - gait * 1.4, -.26 - .2 * gait, false)
  shape(g, 'M-12 0Q-22 9 -17 20Q-9 28 12 22Q26 18 17 2Z',
    down(g, 2, 25, '#ffde92', '#fff9dd', '#fba55c'), ink, 1.8)
  shape(g, 'M-13 0L-6 11Q-3 17 -15 21Q-22 14 -13 0Z', patch)
  oval(g, 7, 14, 7.4, 8.1, '#fffbee')
  // A small studio bag changes tools when the reader changes chapter.
  line(g, 11, 2, -13, 19, '#824c57', 3.3)
  box(g, -19.4, 8, 18.5, 14.6, down(g, 9, 22, '#8dedd5', '#1d998e'), 4, ink, 1.6)
  place(g, -10.3, 15, () => tag(g, chapter), 1.01, .1 * gait)
  if (joy > 0) {
    line(g, 14, 11, 18 + 11 * joy, 14 - 24 * joy - 3 * gait, ink, 8.8)
    line(g, 14, 11, 18 + 11 * joy, 14 - 24 * joy - 3 * gait, orange, 6.1)
  }
  paws(g, 18 + 11 * joy, 14 - 24 * joy - 3 * gait, .18 + .22 * gait + .44 * joy, joy > .22)
  shape(g, 'M-14 0L-9 7Q3 11 18 7L19 1Z', pink, ink, 1.5)
  jewel(g, 7, 8, 3.9, '#ffc64a')
  line(g, 7, 9.2, 7, 11, '#6b322d', 1.1)
  place(g, 3 + lookX * 1.7, -8 + lookY - joy * 2, () => {
    for (const s of [-1, 1]) place(g, s * 13, -7.35, () => {
      shape(g, 'M-9 4Q-7 -10 -3 -14Q-1 -16 1 -14L11 1Z', s < 0 ? patch : orange, ink, 1.65)
      shape(g, 'M-6 0L-2 -10L5 -2Z', '#ff92a1')
    }, .94, s * (.22 + ear))
    shape(g, 'M-20 -3C-16 -17 16 -19 22 -5Q29 6 18 12C12 17 -8 18 -16 13Q-26 9 -20 -3Z',
      radial(g, 0, -3, 26, '#fffcec', '#fff1cf', '#ffc981'), ink, 1.7)
    shape(g, 'M-20 -2Q-17 -15 -1 -13Q-2 -2 -13 2L-21 5Z', patch)
    shape(g, 'M7 -12Q18 -11 21 -5L23 1Q15 -2 12 -2Z', orange)
    for (const s of [-1, 1]) {
      const x = 3 + s * 9
      oval(g, 2 + s * 13.6, 6.3, 3.9, 1.95, '#fb8d86')
      if (joy > .62 && s > 0) shape(g, 'M8 3Q12 -3 16 3', undefined, ink, 2.1)
      else eye(g, f, x, 1.5, 3.62, '#2b877d', open)
      for (let i = 0; i < 2; i++) line(g, 1 + s * 17, 5 + i * 3, 1 + s * 26, 3.5 + i * 7.2, '#6b4551', .91)
    }
    poly(g, [1, 5, 6, 5, 3.5, 7.5], '#c54e5a')
    if (joy > .16) {
      shape(g, 'M-.5 8Q3.5 9 7.5 8Q4 17 -.5 8Z', '#a43151', ink, .98)
      oval(g, 3.5, 10.15, 1.62, .96, '#fb8e9e')
    } else shape(g, 'M-.8 8Q.6 11 3.5 7Q6 11 8 8', undefined, ink, 1.29)
    oval(g, -19, -3, 5.8, 2.5, '#83d5b7', ink, .85, -.47)
    flower(g, -14, -10.5, .94, ear * 1.4, season > .5 ? '#e9649a' : '#ff7b8d')
  }, 1, .072 * lookX + .047 * gait)
  if (joy > .1) glint(g, 33, -19, 6 * joy)
}

const lamps = [false, true].map(alternate =>
  stamp(98, 116, g => {
    const c = alternate ? '#ffb448' : '#ff6088'
    haze(g, 0, 0, 49, 58, alternate ? '#ffb04296' : '#ff8fa0b3')
    shape(g, 'M-8 -16C-24 -11 -22 11 -7 17H7C22 9 23 -11 8 -16Z',
      radial(g, -3, -1, 21, '#fffee6', '#ffdda2', c, '#a84668'), '#ffdb9b', 1)
    for (const w of [6.8, 13.1]) oval(g, 0, .5, w, 16.5, undefined, '#aa355168', .94)
    for (const u of [-17, 16]) box(g, -9, u - 1, 18, 4.4, '#993b54', 1.5, '#ffd183')
    line(g, 0, 19, 0, 31, '#ffd988', 1.5)
    dot(g, 0, 26, 2.7, '#a74250')
    shape(g, 'M-3 30H3L5 42L-4 42Z', c, '#ffe092', .85)
    flower(g, 0, 0, .86, .25, c)
  }))

const cluster = stamp(60, 37, g => {
  shape(g, 'M-29 0Q-4 -15 25 2Q12 9 -10 7Z', '#70334a')
  for (let k = 0; k < 6; k++) {
    const a = k * 2.88
    oval(g, k * 8 - 21, -1, 10, 4, k % 2 ? '#548687' : '#8b9994', undefined, 0, a)
    flower(g, k * 8 - 20, Math.sin(k * 4) * 6, k % 2 ? .83 : .61, a, k % 2 ? '#ff80ac' : '#ffbc98')
  }
})

function springEvening(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  box(g, f.left, 0, f.width, 454, down(g, 0, 432, '#230f51eb', '#592769d8', '#b34a86b0', '#fd947d6b'))
  for (let i = 0; i < 63; i++) {
    const x = i * 83.1 % 2128
    if (!visible(f, x, 42)) continue
    const y = 34 + Math.cos(i * 2.61) * 51 + (i * 274.63) % 163
    const s = 1 + .35 * Math.sin(i * 76 + t)
    haze(g, x, y, 11 * s, 13 * s, i % 3 ? '#ffedbc8e' : '#f3a3d693')
    dot(g, x, y, s * 2.65, i % 3 ? '#ffa982' : '#ffda96')
  }
  for (let j = 0; j < 11; j++) {
    const x = -26 + 203 * j
    if (!visible(f, x, 242)) continue
    place(g, x, 0, () => {
      shape(g, 'M0 -4Q101 72 204 -4', undefined, '#54203d', 3)
      shape(g, 'M0 -4Q101 72 204 -4', undefined, '#ffc081', 1)
    })
    for (const a of [.22, .63]) {
      const u = x + a * 204, y = 89 + 45 * Math.sin(2.17 * j + a * 3.1)
      if (!visible(f, u, 62)) continue
      const base = -4 + 152 * a * (1 - a)
      const s = a === .22 ? .85 : 1.31
      line(g, u, base, u, y, '#ffd39e', 1.2)
      const sway = .09 * Math.sin(t * .8 + u)
      lamps[a < .5 ? 1 : 0](g, u, y, s, sway)
      cluster(g, u, base - 1.5, a < .5 ? .9 : 1.08, .28 - .53 * a + sway)
    }
  }
}

function glowPetals(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  box(g, f.left, 367, f.width, 193, down(g, 367, 560, '#50055b00', '#9907642b', '#5012698e'))
  for (let i = 0; i < 14; i++) {
    const x = 98 + i * 148
    if (visible(f, x, 80)) haze(g, x, f.floor(x) + 14, 76, 21, i % 2 ? '#ffac65ba' : '#ffa5a6ae')
  }
  for (let j = 0; j < 39; j++) {
    const x = (j * 497 + t * 16) % 2180 - 40 + 19 * Math.sin(j + t)
    if (!visible(f, x, 28)) continue
    const y = (j * 131 + t * (23 + j % 8)) % 544
    oval(g, x, y, 3.7, 1.72, '#ffe6c3da', '#ff929ac7', .58, j + t)
    if (j % 4 === 0) glint(g, x - 2, y, 4.62, '#fff9cc')
  }
  haze(g, f.x, f.y, 49 + 42 * f.joy, 35 + 45 * f.joy, '#ffd38e9e')
}

export const blossom: Companion = {
  title: '花斑猫', sky: '樱花灯海', motion: 'hop', perch:'blossom',
  draw: kitten, skyLight: springEvening, radiance: glowPetals,
}
