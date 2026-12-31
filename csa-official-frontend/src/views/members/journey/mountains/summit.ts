import { STOPS, randomSeed, type Pen, type World, type WorldFrame } from '../world'
import {
  across, at, box, cast, clip, cloud, down, fade, glint, glow, gradient, grain, light,
  line, onStage, oval, polygon, shape, tau, type Dice
} from './brush'
import { range, sunrise, windCloud, type Summit } from './alpine'

const peaks: Summit = {
  sky: ['#3376ab', '#71b2da', '#f9dfbe', '#fff0c5'],
  sun: '#ffdfa8',
  snow: [[71, 116, 163], [105, 158, 202], [158, 200, 225], [255, 223, 174], [255, 248, 220]],
  rock: [[27, 54, 90], [39, 73, 110], [64, 108, 147], [165, 133, 120], [231, 174, 118]],
  mist: [223, 236, 234],
  ridge: [0, 126, 104, 109, 196, 191, 350, 93, 525, 229, 636, 126, 699, 167, 770, 116, 829, 143, 961, 48, 1090, 141, 1180, 93, 1345, 220, 1470, 158, 1540, 121, 1580, 126, 1660, 80, 1830, 206, 1930, 135, 2100, 109],
  base: 315, haze: 110,
}

function spruce(g: Pen, r: Dice, x: number, y: number, h: number) {
  at(g, x, y, () => {
    polygon(g, [-2, 0, -1, -99, 2, -92, 3, 0], '#283b55')
    const sides = [1, -1]
    for (let i = 12; i > 0; i--) {
      for (const s of sides) {
        const z = -102 + i * 6.3 + r(-2, 2), w = s * (1 + i * r(1.35, 2))
        const branch = [0, z - 7, w * .6, z + 1, w, z + 11, w * .61, z + 8,
          w * .78, z + 13, w * .3, z + 11, w * .36, z + 15, 0, z + 11]
        polygon(g, branch, s === 1 ? '#123755' : '#204768')
        polygon(g, [-s * 2, z - 7, w * .58, z - 1, w * .63, z + 2, w, z + 8,
        w * .46, z + 5, w * .6, z + 8, w * .1, z + 4], s === 1 ? '#6b9ac3' : '#b0d4e4')
        polygon(g, [-s * 2, z - 7, w * .53, z - 2, w * .63, z + 1, w, z + 6,
        w * .53, z + 3, w * .64, z + 5, 0, z + 2], s === 1 ? '#b3d1dc' : '#fff5d5')
      }
    }
    polygon(g, [0, -108, -5, -91, 0, -95, 3, -92], '#fff6d1')
  }, h / 100, r(-.055, .06))
}

function snowShelf(g: Pen, r: Dice, x: number, y: number, span: number, rise: number) {
  at(g, x, y, () => {
    const lip = (u: number) => -rise * u / span + 8 * Math.sin(u / 69) + 6 * Math.sin(u / 37)
    const face = [-104, 160]
    for (let u = 0; u <= span; u += 6) face.push(u, lip(u))
    face.push(span + 35, 182)
    polygon(g, face, down(g, -rise, 175, '#23476a', '#5e8eb2', '#deebec'))
    for (let u = 0; u < span;) {
      const length = r(38, 170), w = r(13, 55)
      const v = lip(u) + r(0, 8), left = u - length * .26
      const colors = ['#92b1c5', '#5c81a7', '#7596b2', '#48668d', '#2f5176', '#254364']
      polygon(g, [u, v, u + w, v - 7, left + w + 8, v + length * .7, left + w * .6, v + length, left, v + length * .85],
        colors[Math.floor(r(0, colors.length))])
      polygon(g, [u + w, v - 5, u + w + 1, v + 7, left + w * .6, v + length, left + w * .37, v + length * .92],
        '#213d6482')
      for (let i = 0; i < 14; i++) {
        const a = r(0, length * .94), b = u + r(-3, w) - a * .24
        const d = r(3, Math.min(49, length - a))
        polygon(g, [b, v + a, b + r(1, 6), v + a - 2, b - d * .37, v + a + d], r() < .68 ? '#d7e6e447' : '#11294f63')
      }
      u += w * .86
    }
    const cap = [-62, 111]
    for (let u = 0; u <= span; u += 8) cap.push(u, lip(u) - r(13, 25))
    cap.push(span + 12, lip(span) + 47)
    for (let u = span; u >= 0; u -= 5) cap.push(u - 3, lip(u) + r(0, 6))
    polygon(g, cap, down(g, -rise - 17, 15, '#fff7d9', '#ffead1', '#f9fffc'))
    for (let u = 0; u < span; u += r(2, 17)) {
      const v = lip(u)
      polygon(g, [u - 1, v - 4, u + 10, v, u + 5, v + 6, u - 5, v + r(5, 18)], '#d6e8ef')
    }
    glow(g, span / 2, 127, span, 117, '#c1dce8', .68)
  })
}

function valley(g: Pen) {
  const r = randomSeed(914)
  for (let layer = 0; layer < 2; layer++) {
    const profile = (x: number) => 241 + layer * 36 + 32 * Math.sin(x * .009 + layer * 2) + 18 * Math.cos(x * .019)
    const points = [0, 452]
    for (let x = 0; x <= 2110; x += 5) points.push(x, profile(x) + r(-6, 3))
    points.push(2110, 452)
    polygon(g, points, down(g, 214 + layer * 39, 365, layer ? '#658eb0' : '#a0c0d2', '#dae5df'))
    for (let x = 0; x <= 2100; x += r(2, 7)) {
      const y = profile(x), h = r(4, 25)
      polygon(g, [x - 5, y + 3, x - 1, y - h, x + 7, y + 6], layer ? '#638ab0' : '#a6c3d3')
    }
  }
  snowShelf(g, r, -15, 278, 708, 77)
  snowShelf(g, r, 1400, 290, 755, 116)
  for (const x of [677, 1704, 1961]) {
    const y = x === 677 ? 177 : x === 1704 ? 225 : 177
    polygon(g, [x, y + 8, x + 7, y - 46], '#233857', '#2d3d51', 2)
    polygon(g, [x + 6, y - 44, x + 52, y - 32, x + 37, y - 31, x + 49, y - 27, x + 4, y - 30], '#d64414')
  }
  for (let i = 0; i < 25; i++) cloud(g, r, r(0, 2100), r(259, 327), r(50, 310), r(8, 27), '#fff1db', .59)
  const trail = (x: number) => 360 + 22 * Math.sin(x / 131) + 9 * Math.cos(x / 42)
  const path = [0, 490]
  for (let x = 0; x <= 2100; x += 7) path.push(x, trail(x) + r(-2, 2))
  path.push(2100, 490)
  polygon(g, path, down(g, 335, 419, '#fff7dc', '#cadddf', '#679abb'))
  for (let x = 0; x < 2100; x += r(3, 12)) {
    const y = trail(x) + r(4, 43)
    polygon(g, [x, y + 3, x + r(6, 113), y, x + r(2, 55), y + r(2, 5)], r() < .63 ? '#fffcdecc' : '#3f72b953')
  }
  for (let x = 0; x < 2100; x += r(6, 18)) {
    const y = trail(x) + r(1, 24)
    const h = (1.16 + Math.cos(x / 140)) * r(12, 33)
    fade(g, .65, () => spruce(g, r, x, y, h))
  }
  for (const [x, h] of [[30, 228], [86, 138], [571, 172], [607, 120], [506, 67], [1095, 216],
  [1143, 145], [1040, 91], [1538, 99], [1581, 154], [1996, 127], [2083, 240]]) {
    spruce(g, r, x, 399, h)
  }
  grain(g, .052)
}

function boulder(g: Pen, x: number, y: number, s: number) {
  at(g, x, y, () => {
    shape(g, 'M-32 0 L-27-18 -13-30 15-27 23-21 37-2 23 3Z', down(g, -22, 2, '#567695', '#1f354f'))
    shape(g, 'M-32 0 L-27-18 -13-30 1-23 -11-16 -18-3Z', '#8aa5bb')
    shape(g, 'M-3-20 L13-18 22-2 15-8 9-1Z M-13-4 L-10-15 0-19 -7-12Z', '#283e5f')
    shape(g, 'M-31-14 L-30-20 -20-27 -17-32 0-35 16-33 24-25 26-17 17-20 13-15 8-19 3-16 -8-20 -20-13 -23-16Z', '#b3d5e7')
    shape(g, 'M-32-17 L-29-24 -15-34 1-35 16-33 24-25 13-22 8-24 -1-22 -12-24 -25-17Z', '#fff4d5')
  }, s)
}

function snowfield(g: Pen) {
  const r = randomSeed(526)
  for (let i = 0; i < 15; i++) {
    const x = 14 + i * 151, y = 347 + Math.cos(i * 4) * 5
    const right = 361 + Math.cos((i + 1) * 4) * 5
    const cord = 'M' + x + ' ' + (y + 14) + ' q65 35 151 ' + (right - y - 14)
    line(g, cord, '#4d3f40', 3)
    line(g, cord, '#ffc380', 1)
    box(g, x - 5, y, 11, 63, across(g, x - 5, x + 6, '#d79b5e', '#7f4b2c', '#433642'), 2)
    box(g, x - 6, y + 4, 13, 6, '#bd391b')
    box(g, x - 7, y + 12, 15, 6, '#433340', 2)
    oval(g, x, y, 8, 3.5, '#fff7e0')
  }
  const outline = [0, 560]
  const crest = (u: number) => 392 + 5 * Math.sin(u / 95) - 4 * Math.cos(u / 57)
  for (let x = 0; x <= 2100; x += 6) outline.push(x, crest(x) + r(-1, 1))
  outline.push(2100, 560)
  polygon(g, outline, down(g, 386, 560, '#fffbe2', '#fff3d3', '#d4e4e7', '#9dc7df', '#42618d'))
  for (let i = 0; i < 1400; i++) {
    const x = r(-20, 2090), y = crest(x) + r(2, 165), u = x + r(4, 65)
    polygon(g, [x, y, u, y + r(-6, 2), x + r(0, 15), y + r(1, 4)], r() < .51 ? '#fffce39a' : '#5585b531')
  }
  for (let x = 10, i = 0; x < 2100; x += r(17, 24), i++) {
    const y = 456 + 5 * Math.sin(x / 84) + (i % 2) * 6
    at(g, x, y, () => {
      oval(g, 0, 0, 8, 2.2, '#f8ffff')
      oval(g, 0, -1, 7.5, 2.1, '#819db9a3')
      box(g, -3, -4, 2, 5, '#f7fbef')
    }, .89, r(-.24, .24))
  }
  for (const [x, s] of [[15, 1.9], [73, .76], [450, .54], [524, 1], [559, .6], [600, .38],
  [951, .56], [1002, .79], [1538, .58], [1581, 1.32], [1650, .37], [2047, 1.2], [2100, 2]]) {
    boulder(g, x, crest(x) + 11, s)
  }
  for (let i = 0; i < 36; i++) {
    const x = (i * 283) % 2180 + 36 * Math.sin(i) - 55, y = 492 + i * 2.2
    const s = r(.23, (y - 445) / 54)
    polygon(g, [x - 14 * s, y, x + 24 * s, y - s * 5, x + s * 82, y + 5 * s, x - 9 * s, y + 4 * s], '#5177a482')
    at(g, x, y, () => {
      g.scale(r(.86, 1.85) * (r() > .5 ? 1 : -1), r(.45, 1.25))
      boulder(g, 0, 0, s)
      boulder(g, 34 * s, 0, s * .31)
    }, 1, r(-.11, .12))
  }
  for (let x = 0; x < 2130; x += r(40, 120)) {
    const y = r(509, 568)
    for (let i = 0; i < 18; i++) {
      const u = x + r(-16, 16), v = r(14, 36), w = r(-v * .8, v * .8)
      polygon(g, [u, y, u + w, y - v, u + 3, y], i % 3 ? '#44546a' : '#be7742')
      if (i % 5 === 0) oval(g, u + w, y - v, 2, 6, '#e0a95f', undefined, 0, w / v)
    }
    polygon(g, [x - 25, y, x, y - 4, x + 32, y + 3, x + 5, y + 5], '#bad5df')
  }
}

export const summit: World = {
  title: '晴雪营地', accent: '#ffd585', labels: [230, 220, 194, 176],
  sky(g) {
    const r = randomSeed(293)
    sunrise(g, peaks, 645, 73)
    for (let i = 0; i < 12; i++) windCloud(g, r, r(0, 2100), r(30, 180), r(90, 310), '#fff5dc')
    range(g, peaks, 191)
    glow(g, 640, 103, 192, 132, '#ffedb6', .42)
    for (let i = 0; i < 25; i++) cloud(g, r, r(0, 2100), r(202, 305), r(80, 360), r(6, 27), '#fff9da', .61)
    grain(g, .043)
  },
  scenery: valley,
  deck(g) {
    snowfield(g)
    const items = [tent, rig, mapBoard, pack]
    STOPS.forEach((x, i) => at(g, x, 430, () => items[i](g)))
    grain(g, .029)
  },
  animate: campGear,
  foreground: spindrift,
}

const steel = '#202d42'
const sunlit = '#ffebad'
function tent(g: Pen) {
  const r = randomSeed(543)
  cast(g, 8, 0, 109, '#435575')
  polygon(g, [-91, 1, 92, -8, 185, 8, 53, 15], '#4868906e')
  for (const side of [-1, 1]) {
    at(g, 10, 0, () => {
      g.scale(side, 1)
      line(g, 'M16-133 L128 0', '#374459', 2)
      line(g, 'M16-135 L127-3', sunlit)
      shape(g, 'M120-10 L135-14 127 5 123 6Z', '#686e7e', steel)
      box(g, 120, -9, 12, 3, '#cf4627')
    })
  }
  const skin = 'M-99-8 Q-67-70 -39-118 Q-22-146 11-142 Q45-141 58-110 Q71-82 107-12 L46 8 -88 3Z'
  shape(g, skin, gradient(g, -45, -130, 40, -10, '#ffe381', '#ff8627', '#de3511', '#a22218'), steel, 3)
  clip(g, skin, () => {
    shape(g, 'M9-142 C42-112 50-44 43 8 L101-12 61-120Z', down(g, -131, 0, '#fa771d', '#a52215', '#651d23'))
    shape(g, 'M-112 8 L-95-21 Q-2-17 48-14 L112-32 119 6Z', '#212c40')
    shape(g, 'M-64-79 Q-32-123 -15-129 L-29-101 -18-111 -48-74 -26-87 -56-38 -74-29 -41-78Z', '#ffd25f7c')
    shape(g, 'M64-88 L91-32 50-26 81-35Z M-65-25 L1-61 -65-29Z M95-37 L57-74 88-37Z', '#80152784')
    for (let i = 0; i < 75; i++) {
      const u = r(-83, 100), v = r(-123, 0)
      polygon(g, [u, v, u - 17, v + 6, u + r(0, 22), v - 3], '#fff9b827')
    }
  })
  const seam = 'M-96-6 Q-43-121 -17-136 C18-156 44-113 45 5 M12-142 Q51-150 73-84 L107-11'
  line(g, seam, steel, 5)
  line(g, seam, '#d8d1be', 1.6)
  shape(g, 'M-61-8 Q-48-94 -14-101 Q16-110 29-8Z', down(g, -100, 0, '#663230', '#e15c1d', '#ffb239'), steel, 5)
  shape(g, 'M-52-7 Q-14-42 -14-97 Q-13-46 23-7Z', down(g, -91, -7, '#212c40', '#69352c'))
  shape(g, 'M-56-5 Q-47-85 -17-100 Q-19-67 -42-42 L-24-52Z', '#ed6327', '#ffce5c', 2)
  shape(g, 'M-11-98 Q12-91 24-8 L-5-54 11-42Z', '#aa2419', '#f88520', 2)
  line(g, 'M-52-31 L-39-32 M10-29 L24-31', '#ffdfa2', 3)
  shape(g, 'M-39-114 Q-15-131 13-118 L15-106 -38-106Z', '#232c3a', '#ffec89', 2)
  shape(g, 'M-41-116 L-14-129 15-120 21-112 -13-117 -46-109Z', '#fa9226', '#fddb81')
  line(g, 'M-90-13 L42-9 100-25', sunlit, 1.5)
  for (let i = 0; i < 4; i++) {
    const u = -75 + 38 * i
    box(g, u, -10, 4, 12, '#131e32')
    box(g, u - 1, -8, 6, 5, '#b8bec1', 1)
  }
  line(g, 'M-13-74 v23', steel, 2)
  box(g, -22, -52, 19, 28, '#121f34', 4)
  box(g, -19, -48, 13, 20, '#ffcc60', 3)
  box(g, -16, -46, 6, 16, '#fff4ba', 3)
  glow(g, -13, -36, 36, 47, '#ff9c00', .7)
  boulder(g, -83, 3, .41)
  boulder(g, 66, 2, .46)
  boulder(g, 86, 0, .26)
  // A rolled mat and camping mug rest beside the open flap.
  at(g, 64, 4, () => {
    box(g, -25, -25, 50, 24, down(g, -25, -1, '#8dcfc0', '#338585', '#103c57'), 9)
    for (const x of [-12, 7]) box(g, x, -25, 6, 24, steel, 1)
    oval(g, 19, -13, 9, 12, '#175869', '#92dcca', 1.5)
    oval(g, 19, -13, 5, 7, '#193d53', '#69a6a2', 1.5)
  })
  at(g, 34, 1, () => {
    oval(g, -12, -11, 6, 5, null, '#dfd4b4', 3)
    box(g, -10, -18, 18, 18, across(g, -10, 8, '#faf1d1', '#9ebac9', '#404c64'), 3)
    oval(g, -1, -17, 9, 2.8, '#673628', '#fff2d1', 1.5)
  })
}

function axe(g: Pen) {
  box(g, -5, -143, 11, 141, across(g, -5, 6, '#ffeea2', '#ff9e0c', '#a43919'), 4)
  for (let i = 0; i < 11; i++) {
    box(g, -7, -52 + i * 4, 15, 4.1, down(g, -52 + i * 4, -48 + i * 4, '#4e6374', steel), 1)
  }
  shape(g, 'M-6-10 L7-10 1 4Z', '#2d4661')
  shape(g, 'M-43-141 Q-21-156 8-153 L27-158 36-142 19-141 9-134 -16-137 -22-130 -27-133 -42-124Z',
    down(g, -155, -130, '#d8e1d8', '#668498', '#162c45'), steel, 2)
  line(g, 'M-42-140 Q-17-154 8-150 L26-156', sunlit, 2)
  oval(g, 1, -144, 9, 9, steel, '#ffc05a', 2)
  oval(g, 1, -144, 3, 3, '#bdd8e3')
  shape(g, 'M16-146 L24-150 28-146Z', steel)
  line(g, 'M-2-122 L-2-62', '#ffcf26', 1.8)
}

function rig(g: Pen) {
  cast(g, 19, -1, 89, '#435575')
  polygon(g, [-58, 1, 65, -6, 178, 4, 40, 13], '#5178aa5e')
  for (const x of [-70, 50]) {
    box(g, x, -94, 18, 93, across(g, x, x + 18, '#d79354', '#7b4931', '#412631'), 3)
    oval(g, x + 9, -94, 11, 4, '#fffbeb')
    for (let k = -24; k < 0; k += 6) box(g, x - 2, k - 4, 22, 5, steel, 2)
  }
  box(g, -81, -87, 161, 16, down(g, -87, -71, '#da9150', '#844429', '#552c26'), 3)
  box(g, -81, -89, 161, 4, '#e9f6ee', 2)
  for (const x of [-61, 59]) oval(g, x, -78, 4, 4, steel, '#a9c1c9')
  at(g, -42, 1, () => { g.scale(-1, 1); axe(g) }, 1, .59)
  at(g, 52, -2, () => axe(g), 1.04, -.61)
  for (let k = 0; k < 9; k++) {
    const x = 51 + Math.cos(k) * 4, y = -45 + Math.sin(k) * 3
    oval(g, x, y, 26 + k * .78, 39 - k * .5, null, '#28303d', 5)
    oval(g, x, y, 26 + k * .78, 39 - k * .5, null, k % 2 ? '#ef611f' : '#ffb435', 3)
  }
  line(g, 'M38-76 Q54-85 70-76 M35-73 Q54-82 71-72', '#172737', 4)
  line(g, 'M50-86 Q63-95 58-79', '#f5da9b', 3)
  at(g, -52, -10, () => {
    shape(g, 'M-39-8 Q-36-46 -5-47 Q26-47 31-12 L39-6 Q12 4 -36 0Z',
      gradient(g, -27, -39, 15, 0, '#fff471', '#ffac19', '#f06c21', '#a73e1b'), steel, 2)
    shape(g, 'M-28-32 L-6-39 8-39 -10-35Z M-12-28 L17-36 24-29 -4-23Z', steel)
    line(g, 'M-35-11 Q-11-2 39-8 M23-8 Q14 5 -7 7 L-22-9', steel, 5)
    box(g, -20, -14, 12, 11, '#8298a5', 2)
  })
  for (const side of [-1, 1]) {
    at(g, side * 8, -24, () => {
      oval(g, 0, 0, 7, 15, null, '#20263b', 6)
      oval(g, 0, 0, 7, 15, null, side < 0 ? '#7de4df' : '#eaa768', 3)
      box(g, 4, -5, 6, 12, '#a4b8b9', 2)
    }, 1, side * .28)
  }
  boulder(g, -77, 3, .35)
  boulder(g, 65, 5, .48)
}

const trail = [[-52, -77], [-38, -106], [-16, -94], [3, -115], [31, -108], [48, -137]]
function mapBoard(g: Pen) {
  const r = randomSeed(369)
  cast(g, 4, 0, 88, '#435575')
  for (const x of [-65, 51]) {
    polygon(g, [x, 2, x + 17, -2, x + 147, 10, x + 114, 12], '#758da382')
    box(g, x, -165, 17, 166, across(g, x, x + 17, '#ebb478', '#8d4f29', '#523743'), 1)
    box(g, x - 2, -16, 21, 17, steel)
    box(g, x - 2, -17, 21, 3, '#7b8493')
  }
  box(g, -88, -169, 176, 116, '#3a2b32', 5)
  box(g, -85, -165, 170, 106, down(g, -165, -59, '#7e4628', '#c8864f', '#86533a'), 4)
  for (let i = 0; i < 40; i++) box(g, -83, r(-165, -59), 166, r(.5, 2.2), '#411e2442')
  box(g, -72, -152, 145, 87, steel, 2)
  const sheet = 'M-69-150 H70 V-80 L58-68 H-69Z'
  shape(g, sheet, down(g, -150, -68, '#b8c6aa', '#fff1b7', '#eab983'))
  clip(g, sheet, () => {
    for (let k = 0; k < 15; k++) {
      oval(g, -26, -148, k * 5 + 6, k * 3.6 + 6, null, '#a2875f91', .9, .2)
      oval(g, 52, -60, k * 4 + 6, k * 2.5 + 8, null, '#9c725563', .9, .4)
    }
    shape(g, 'M12-63 Q35-72 17-91 T41-123 Q42-137 31-154 H38 Q45-141 46-124 C48-114 7-116 25-93 Q45-73 22-62Z', '#5b96a6')
    for (const [u, v] of [[-40, -125], [-29, -122], [-11, -110], [48, -126], [37, -124], [-59, -94], [-46, -92]]) {
      polygon(g, [u - 9, v, u + 1, v - 14, u + 9, v], '#447471')
      polygon(g, [u - 4, v - 7, u + 1, v - 14, u + 5, v - 6, u, v - 9], '#fff4d5')
    }
    box(g, -18, -153, 3, 90, '#fff9d485')
    box(g, 26, -153, 2, 90, '#632c202d')
    shape(g, 'M57-68 V-82 H70Z', '#fff5c8')
    polygon(g, trail.flat(), null, '#8a3119', 3)
    for (const [u, v] of trail) oval(g, u, v, 4, 4, '#fa6623', '#712e29', 1.6)
  })
  for (const x of [-78, 78]) {
    for (const y of [-158, -66]) oval(g, x, y, 3.6, 3.6, steel, '#96a5a6')
  }
  shape(g, 'M-101-162 L-86-178 H89 L101-163Z', down(g, -180, -162, '#b74320', '#ef8645', '#6d3325'), steel, 2)
  shape(g, 'M-99-167 L-91-177 Q-71-185 -47-179 Q-10-177 5-182 Q54-179 84-180 L100-165 Q46-169 12-166 L7-161 3-167 Q-61-164 -99-167Z', '#fffbe9')
  shape(g, 'M-84-168 L-79-142 -73-167 -68-151 -64-166Z M52-168 L57-147 60-166 68-151 72-166Z',
    '#c7e4ef', '#e8fdff')
  boulder(g, 55, 3, .64)
  boulder(g, -63, 4, .32)
  boulder(g, 84, 4, .41)
}

function pack(g: Pen) {
  cast(g, 8, 0, 80, '#435575')
  polygon(g, [-38, 0, 44, -8, 171, 6, 61, 16], '#7590b380')
  for (let n = 0; n < 2; n++) {
    at(g, -65 + 14 * n, 0, () => {
      box(g, -2, -139, 5, 139, across(g, -2, 3, '#fffbe2', '#899eb1', '#26344e'))
      box(g, -5, -156, 10, 29, steel, 3)
      oval(g, -7, -142, 7, 13, null, '#314761', 2)
      box(g, -4, -107, 8, 9, '#d64c25', 2)
      oval(g, 0, -9, 8, 3, '#1f3042')
    }, 1, -.21 + .06 * n)
  }
  line(g, 'M-41-2 L-44-127 Q-45-142 -33-142 L36-143 Q49-142 44-119 L45-4', '#344254', 9)
  line(g, 'M-43-4 L-46-127 Q-45-143 -33-144 L36-145 Q49-142 44-119 L45-4', '#adbec1', 2)
  shape(g, 'M-39-117 Q-61-112 -53-52 L-43-10 Q-11 4 44-5 Q55-36 49-103 Q29-129-39-117Z',
    across(g, -55, 53, '#113c52', '#2f8187', '#27636d', '#122737'), steel, 3)
  box(g, -52, -99, 104, 95, across(g, -54, 54, '#ff933c', '#e44923', '#992624', '#6c2320'), 19)
  box(g, -31, -83, 64, 67, down(g, -83, -21, '#922922', '#ef6523', '#a12e1c'), 10)
  line(g, 'M-27-20 Q-35-89-13-81 H13 Q33-82 28-20 M-26-61 H25', '#601e15', 2)
  line(g, 'M-22-79 L-16-81 14-80 26-71 M-25-58 H24', '#ffc474', 1.7)
  shape(g, 'M-20-39 L-3-56 9-43 14-48 24-39Z', '#ffeaaf')
  box(g, -58, -123, 112, 37, down(g, -123, -86, '#ffa846', '#d84b1f', '#981d1d'), 12)
  line(g, 'M-54-100 Q-7-81 49-97', '#fc9f4b', 2)
  box(g, -47, -13, 94, 14, '#172b3d', 4)
  for (const x of [-41, 32]) {
    box(g, x, -116, 10, 111, across(g, x, x + 10, '#132939', '#365065', '#19263b'), 3)
    box(g, x - 2, -88, 14, 18, steel, 2)
    box(g, x, -86, 10, 13, '#adbec5', 2)
    box(g, x + 2, -84, 6, 8, '#2c4056', 1)
    box(g, x - 1, -50, 12, 9, '#829da8', 2)
  }
  const roll = down(g, -151, -119, '#ffdf79', '#ec9e39', '#995525')
  box(g, -61, -151, 121, 33, roll, 13)
  oval(g, 51, -134, 14, 16, '#be712b', '#ffc76a', 2)
  oval(g, 51, -134, 9, 11, '#794d38', '#eda941', 2)
  oval(g, 51, -134, 4, 5, '#b06e38', '#deac5d')
  for (const x of [-40, 23]) {
    box(g, x, -152, 11, 36, steel, 3)
    box(g, x, -139, 11, 6, '#86a0ab')
  }
  box(g, 50, -85, 23, 66, across(g, 50, 73, '#4d6b82', '#d2e6e3', '#567088', '#263750'), 5)
  box(g, 51, -92, 21, 15, '#273f54', 4)
  box(g, 45, -57, 32, 45, down(g, -54, -15, '#2e6476', '#132d40'), 8)
  for (let i = 0; i < 5; i++) box(g, 47, -52 + i * 7, 28, 2, '#173045')
  box(g, -63, -67, 26, 53, down(g, -71, -14, '#4897a0', '#203950'), 5)
  line(g, 'M-62-52 L-41-22 M-41-53 L-60-24', '#dbb780', 2.4)
  boulder(g, 61, 0, .36)
  boulder(g, -71, 3, .21)
  boulder(g, -54, 1, .48)
}

function steam(g: Pen, t: number, x: number, y: number, strength: number) {
  for (let n = 0; n < 3; n++) {
    const k = (t * .54 + n / 3) % 1
    fade(g, Math.sin(k * Math.PI) * strength, () => at(g, x + k * 6, y - k * 25, () => {
      line(g, 'M0 0 Q-13-8 0-16 T-2-30', '#ffffff8f', 3)
      line(g, 'M3-5 Q-6-11 4-16 T2-28', '#fffadb', 1.4)
    }, .4 + k, .23 * Math.sin(t + n)))
  }
}

function compass(g: Pen, turn: number, power: number) {
  glow(g, 0, 0, 49, 49, '#ffd349', power)
  oval(g, 0, 0, 23, 23, '#31283b', '#fed288', 3)
  oval(g, 0, 0, 19, 19, down(g, -19, 19, '#214355', '#2a7674'), '#ffd383')
  for (let i = 0; i < 12; i++) {
    at(g, 0, 0, () => box(g, -.8, -18, 1.6, i % 3 === 0 ? 5 : 2.5, '#fff7dc'), 1, i * tau / 12)
  }
  at(g, 0, 0, () => {
    shape(g, 'M0-16 L5 0 -5 0Z', '#ff5638')
    shape(g, 'M0 16 L5 0 -5 0Z', '#fffbe6')
    oval(g, 0, 0, 3, 3, '#223b4c', '#fff8be')
  }, 1, turn)
}

function campGear(g: Pen, f: WorldFrame) {
  STOPS.forEach((x, i) => {
    if (!onStage(f, x)) return
    const { t, power, burst, age, hover, visited } = light(f, i)
    at(g, x, 430, () => {
      glow(g, 0, 4, 107, 17, '#ffbb51', power * .6)
      if (i === 0) {
        const warmth = 66 + 23 * power + 2 * Math.sin(t * 3.4)
        glow(g, -13, -37, warmth, warmth * 1.2, '#ff9b03', power * .67)
        glow(g, -13, -37, 18, 27, '#fffcb6', power)
        glint(g, -13, -37, 5 + 11 * power, '#fffbef')
        steam(g, t, 34, -21, .7 + power)
        fade(g, burst, () => {
          for (let n = 0; n < 11; n++) {
            const k = n * 2.04
            const dx = (50 + 64 * age) * Math.cos(k)
            glint(g, dx, -35 - (37 + age * 89) * Math.abs(Math.sin(k)), 3 + 4 * burst, '#fff8aa')
          }
        })
      } else if (i === 1) {
        const needle = .6 + hover * .7 + .06 * Math.sin(t * 2) + tau * (1 - Math.pow(1 - age, 3))
        at(g, 1, -77, () => compass(g, needle, power))
        glint(g, -38, -126, 5 + 9 * power, '#fff8d9')
        glint(g, 39, -119, 4 + 8 * power, '#fff8d9')
      } else if (i === 2) {
        const progress = age < 1 || visited ? age : .4 + .14 * Math.sin(t * 1.7) + .22 * hover
        const u = (trail.length - 1) * progress
        const n = Math.min(trail.length - 2, Math.floor(u))
        const px = trail[n][0] + (trail[n + 1][0] - trail[n][0]) * (u - n)
        const py = trail[n][1] + (trail[n + 1][1] - trail[n][1]) * (u - n)
        polygon(g, [...trail.slice(0, n + 1).flat(), px, py], null, '#ffec91', 2.7)
        for (let j = 0; j <= u; j++) oval(g, trail[j][0], trail[j][1], 3, 3, '#fffcbe')
        glow(g, px, py, 34, 34, '#ff8223', power)
        glint(g, px, py, 7 + 6 * power, '#fffad0')
      } else {
        at(g, 0, -99 - burst * 18 - power * 3, () => {
          line(g, 'M-9 1 L0 14 9 1', steel, 3)
          oval(g, 0, 0, 14, 13, '#313443', '#ffc974', 2)
          shape(g, 'M-8 3 L-2-6 2-2 4-5 9 3Z', '#fff2b9')
          glow(g, 0, 0, 39, 38, '#ffb126', power * .61)
        })
        if (burst > 0) {
          at(g, 0, -136 - 43 * burst, () => {
            oval(g, 18, 1, 11, 10, null, '#784936', 5)
            box(g, -16, -12, 33, 32, across(g, -16, 16, '#ffebb5', '#e4581d', '#9e331d'), 5)
            oval(g, 0, -11, 16, 4, '#582e1a', '#fff5d9', 3)
          }, burst, -.18 * burst)
        }
        steam(g, t, 62, -95, power)
        glint(g, 51, -136, 4 + 8 * power, '#ffeda8')
      }
    })
  })
}

function spindrift(g: Pen, f: WorldFrame) {
  if (f.reduced) return
  const t = f.t
  for (let i = 0; i < 115; i++) {
    const x = (i * 391.3 + t * (22 + i % 9 * 9)) % 2150 - 25
    if (!onStage(f, x, 15)) continue
    const y = (i * 53.6 + 13 * t + 4 * Math.sin(i + t)) % 520
    const length = .8 + i % 11 * .32
    oval(g, x, y, length, .59 + i % 3 * .16, i % 2 ? '#ffffffdd' : '#fff7e780', undefined, 0, .17)
  }
  for (let i = 0; i < 12; i++) {
    const x = i * 187 + 21, y = 468 + 19 * Math.cos(i * 3.52)
    if (onStage(f, x, 12)) glint(g, x, y, 2.1 + 2 * Math.sin(t * 2.8 + i), '#fffefb')
  }
}
