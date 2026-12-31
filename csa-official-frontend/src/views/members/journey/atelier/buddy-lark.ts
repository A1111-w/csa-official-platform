import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { box, dot, down, glint, haze, line, linear, oval, place, poly, radial, shape } from './paint'
import { blink, cream, eye, ink, jewel, stars, visible } from './buddy-light'

const cobalt = '#2151a1'
const aqua = '#4dcfe6'
const lemon = '#ffd457'

function flightPin(g: Pen, f: CompanionFrame) {
  dot(g, 0, 0, 7.2, down(g, -7, 7, '#22478c', '#1c264c'), '#ffce58', 1.85)
  if (f.chapter === 0) {
    oval(g, -1, 2.3, 2.8, 1.98, lemon, undefined, 0, -.38)
    shape(g, 'M1 2V-4L4 -2', undefined, lemon, 1.5)
  } else if (f.chapter === 1) {
    place(g, 0, 0, () => {
      poly(g, [0, -5.8, -2.5, 0, 2.5, 0], '#fe6647')
      poly(g, [0, 5.8, -2.5, 0, 2.5, 0], '#ffed99')
    }, 1, .58)
  } else if (f.chapter === 2) {
    shape(g, 'M-5 -2L5 -4L2 5L0 .5L-3 3L-2 0Z', cream)
    line(g, 4, -3, -2, 0, aqua, .96)
  } else {
    glint(g, 0, 0, 5.9, lemon)
  }
}

function wing(g: Pen, f: CompanionFrame, front: boolean) {
  const t = f.reduced ? 0 : f.t
  const beat = Math.sin(t * 6.33 + (front ? 0 : .22) + (f.reduced ? 0 : f.stride * .17))
  const s = front ? .896 : .69
  const turn = (front ? -.15 : .52) + beat * (.37 + f.run * .31) + .96 * f.joy
  place(g, front ? -7 : 3, front ? 7 : 2, () => {
    shape(g, 'M2 -6Q-7 -6 -17 -11L-32 -19Q-34 -10 -24 -3Q-32 -5 -30 0Q-26 6 -16 7Q-20 10 -15 12Q-4 14 3 4Z',
      linear(g, -29, -14, 4, 11, '#d1fbff', '#5eceed', cobalt), ink, 1.94)
    shape(g, 'M-30 -16Q-27 -5 -10 -2Q-20 -6 -30 -16M-27 1Q-22 4 -10 5Q-23 7 -27 1Z', '#e5ffff')
    shape(g, 'M-22 -1Q-11 7 -1 2M-23 -7Q-10 2 0 -1', undefined, '#0d4c92', 1)
    for (let j = 0; j < 3; j++) oval(g, -10 + j * 4, 1 + j % 2, 2.9, 3.7, '#488acd', '#9deefd', .78, -.8)
  }, s, turn, s * (.82 + .14 * Math.cos(beat * Math.PI)))
}

function skylark(g: Pen, f: CompanionFrame) {
  const { lookX, lookY, joy, season } = f
  const t = f.reduced ? 0 : f.t
  const bob = Math.sin(t * 3.7)
  const up = f.run * .26 + joy * .4
  // A split swallowtail and two feet counterbalance the main stroke.
  place(g, -9, 10, () => {
    shape(g, 'M2 -4L-26 3L-9 7L-23 13L5 7Z', down(g, -4, 12, '#5accfc', '#1566bb', '#403775'), ink, 1.73)
    shape(g, 'M-11 2L-21 3L-10 5M-12 8L-17 11L-7 9', '#fff4ad')
  }, 1, up + bob * .12)
  for (const u of [-4, 10]) {
    place(g, u, 19 - f.run * 2, () => {
      shape(g, 'M-3 0Q-4 4 -1 7Q0 9 7 7L4 5L7 4L1 4V0Z', '#ff9e44', ink, 1.45)
    }, .86, -.14 + .38 * f.run + .07 * bob)
  }
  wing(g, f, false)
  shape(g, 'M-18 4Q-17 -7 -1 -10Q21 -10 22 6Q21 26 3 24Q-20 23 -18 4Z',
    radial(g, 0, -5, 27, '#aaf7ff', '#579be5', '#2154a1'), ink, 1.8)
  shape(g, 'M-7 19Q-4 9 7 2L20 4Q23 20 7 23Q2 25 -7 19Z', down(g, 8, 24, '#fffce2', '#ffde8e'))
  const open = blink(f, 1.16)
  place(g, 5 + 1.7 * lookX, -7 + lookY - 2 * joy, () => {
    shape(g, 'M-5 -8Q-10 -14 -21 -17Q-11 -24 -4 -16L-10 -21Q-1 -23 5 -17Q11 -16 14 -12Z',
      down(g, -22, -13, '#f4fcff', '#7de5fa', '#3e84bc'), ink, 1.4)
    shape(g, 'M-18 -4C-17 -19 9 -22 17 -10Q25 -1 20 7Q15 16 -3 15Q-20 12 -18 -4Z',
      radial(g, 9, -13, 31, '#9bf4ff', '#3a97d4', '#3150a6'), ink, 1.82)
    shape(g, 'M-11 8C-2 11 -1 -8 9 -8Q17 -8 21 2Q23 15 3 14Q-5 14 -11 8Z', '#fffce8')
    shape(g, 'M5 -10Q14 -14 16 -7L14 -8Q10 -11 5 -10', '#ffe789')
    if (joy > .67) shape(g, 'M5 0Q10 -7 15 0', undefined, ink, 2)
    else eye(g, f, 10, -.65, 4.16, '#3464b3', open)
    const gap = 1.7 + joy * 4.2 + .37 * Math.cos(t * 8)
    poly(g, [18, 1, 29, 4, 18, 5 + gap], '#c85c2b', ink, 1.1)
    poly(g, [17.5, .4, 22, -.4, 29, 3.6, 18, 4.5], '#ffcd55', ink, 1.12)
    line(g, 20, 1.3, 24, 1.8, '#fffac9')
    oval(g, 4.5, 6, 4, 1.9, '#fd9970')
    // Wing-shaped ear guards on the aviator band.
    shape(g, 'M-13 0C-17 -17 1 -21 12 -15', undefined, ink, 4.2)
    shape(g, 'M-13 0C-16 -17 1 -20 12 -15', undefined, lemon, 2.45)
    place(g, -11, 0, () => {
      shape(g, 'M-2 0Q-17 4 -23 -10L-15 -7Q-22 -14 -21 -18L-2 -11Z', down(g, -18, 3, '#fffee1', '#ffd355', '#ff8651'), ink, 1.52)
      shape(g, 'M-19 -14L-5 -6M-17 -6L-8 -2', undefined, cream, 1.2)
    }, .89, .18 * bob + .12 * joy)
    dot(g, -10, .5, 8.6, down(g, -10, 10, '#5377bc', '#1a2856'), ink, 1.5)
    jewel(g, -10, .5, 6.3, season > .5 ? '#c68fff' : '#ffce4e')
    glint(g, -9, 0, 4.44, '#fffed3')
  }, 1, .065 * lookY + .07 * bob)
  shape(g, 'M-12 3Q3 11 19 4L18 9Q1 18 -11 9Z', '#f87130', ink, 1.45)
  wing(g, f, true)
  place(g, 8, 14.8 + .45 * bob, () => flightPin(g, f), .91, -.09 * bob)
  if (joy > .1) {
    for (const k of [0, 1]) glint(g, 27 + 6 * k, -19 + 8 * k, joy * (6 - k), '#fffdf4')
  }
}

const nightPoints = stars(8501, 594, 232)

function chime(g: Pen, x: number, y: number, a: number, scale: number, gold: boolean) {
  const tint = gold ? '#ffe780' : '#94fbff'
  place(g, x, y, () => {
    haze(g, 0, -3, 16, 20, gold ? '#ffd5736a' : '#6ad6fa8c')
    oval(g, 0, 0, 5.2, 3.88, tint, '#fffddb', .78, -.49)
    shape(g, 'M4 0V-19Q18 -14 11 -7Q11 -13 4 -13', tint, tint, 1.9)
    line(g, 4, -18, 4, -5, '#fffde3')
  }, scale, a)
}

function score(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  box(g, f.left, 0, f.width, 470, down(g, 0, 442, '#0c1047fb', '#273181e0', '#2771b8ba', '#cbabde77'))
  nightPoints(g, '#edfaffce')
  // A decorative ribbon of star paths. Symbols are free-floating celestial
  // ornaments. There is no note or timing data behind this effect.
  for (let j = 0; j < 6; j++) {
    const x = 125 + j * 382, y = 77 + Math.sin(.31 * t + j * 4.3) * 31
    if (!visible(f, x, 256)) continue
    haze(g, x, y, 241, 92, j % 2 ? '#67fbe955' : '#e191f258')
    for (let k = 0; k < 4; k++) {
      const u = x + 62 * k
      const v = y + (k % 2 ? -14 : 22)
      glint(g, u, v, 4 + 2 * Math.cos(t + k * 2 + x))
    }
  }
  const moon = 736 + (f.left + f.width * .5 - 1050) * .68
  if (visible(f, moon, 166)) place(g, moon, 85, () => {
    haze(g, 0, 0, 162, 152, '#93e7ff7b')
    oval(g, 0, 0, 86, 16, undefined, '#97eeffc4', 2.2, -.34)
    dot(g, 0, 0, 44, radial(g, -23, -27, 74, '#fffde3', '#ffdf9a', '#d27696'), '#fffec7', 1.85)
    shape(g, 'M-44 5Q-11 5 29 -31Q-10 11 -44 12M-35 26Q1 23 42 -8Q3 30 -31 31Z', '#ffba8c98')
    shape(g, 'M-74 33Q-1 26 78 -24', undefined, '#fff7bb', 3.85)
    dot(g, -54, 19, 3.4, '#fff8d1')
    glint(g, 36, -24, 8)
  })
  const ribbon = (x: number) => 104 + 47 * Math.sin(x / 166 - .29 * t) + 22 * Math.sin(x / 85 - .26 * t)
  const start = Math.floor(f.left / 19) * 19 - 19
  for (let i = -2; i <= 2; i++) {
    g.beginPath()
    for (let x = start; x < f.left + f.width + 42; x += 19) g.lineTo(x, ribbon(x) + i * 7)
    g.strokeStyle = i % 2 ? '#ccbcf1a9' : '#95ebffb9'
    g.lineWidth = i === 0 ? 1.8 : 1.12
    g.stroke()
  }
  for (let i = 0; i < 22; i++) {
    const x = (i * 327 + 19 * t) % 2160 - 25
    if (visible(f, x, 31)) chime(g, x, ribbon(x) + 13 * Math.cos(i * 1.6 + 2.5 * t), .19 * Math.sin(i + t), .62 + (i % 4) * .24, i % 2 > 0)
  }
}

function keys(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  for (let j = 0; j < 37; j++) {
    const x = 28 + j * 57
    if (!visible(f, x, 70)) continue
    const phase = .5 + .5 * Math.sin(.85 * j + 2.75 * t)
    haze(g, x, f.floor(x) + 16, 45, 22, j % 3 ? '#4298f18b' : '#aa79fe94')
    if (phase > .55) glint(g, x, f.floor(x) + 8 - 17 * phase, 10 * phase, '#ffffdd')
  }
  haze(g, f.x, f.y, 77 + f.joy * 26, 49, '#73f7ffad')
  for (let j = 0; j < 3; j++) {
    const a = j * 2.1 + t * .6
    glint(g, f.x + Math.cos(a) * 43, f.y + Math.sin(a) * 25, 5)
  }
}

export const lark: Companion = {
  title: '耳翼雀', sky: '星夜乐谱', motion: 'fly',
  draw: skylark, skyLight: score, radiance: keys,
}
