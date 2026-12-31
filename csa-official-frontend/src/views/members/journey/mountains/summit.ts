import { trail as makeTrail } from '../trail'
import { bank, edge, event, onPath, signal, span, wrap } from './terrain'
import { randomSeed, type Pen, type World, type WorldFrame } from '../world'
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
  // The uphill traverse crosses exposed blue ice. The windows left below the
  // overhanging rim show the strata instead of repeating a flat snow texture.
  bank(g, route, 12, down(g, 358, 562, '#9fd3e3', '#355e8f', '#132745'))
  for (let x = -42; x < 2130;) {
    const w = r(22, 97), u = x + w, y = route.y(x) + 28, v = route.y(u) + 26
    const fall = r(49, 238), drift = fall * r(.12, .56)
    polygon(g, [x - 7, y - 7, u, v - 12, u - drift, v + fall * .76, x - drift, y + fall],
      gradient(g, x, y, x - drift, y + fall, '#deedf0', '#7bb5d4', '#306096', '#244172'))
    polygon(g, [x, y, x + w * .33, y + (v - y) * .33, x - drift * .7 + w * .26, y + fall * .5, x - drift, y + fall], '#e4f7edab')
    polygon(g, [u - w * .25, v, u, v - 4, u - drift, v + fall * .71, x - drift + w * .62, y + fall * .51], '#1539667b')
    for (let n = 0; n < 14; n++) {
      const k = r(), a = r(0, w), b = x + a - drift * k, c = y + k * fall + (v - y) * a / w
      polygon(g, [b, c, b + r(2, 13), c - 3, b - r(2, 22), c + r(5, 44)], n % 3 ? '#afe5f054' : '#1831555e')
    }
    x += w * .84
  }
  for (let x = -40; x < 2160; x += r(8, 19)) {
    const y = route.y(x) + 26
    polygon(g, [x - 5, y, x + 8, y + 2, x + 2, y + r(12, 51)],
      down(g, y, y + 52, '#f6fff5', '#8ad1e7', '#376c9c'), '#a4d7e4', .86)
  }
  for (const [x, h] of [[38, 208], [93, 139], [435, 123], [711, 139], [972, 74], [1297, 65], [1558, 106], [1647, 183], [1997, 130], [2078, 199]]) {
    spruce(g, r, x, route.y(x) - 25, h)
  }
  // Boundary rope on the outer edge follows both ends of each changing grade.
  const anchors = [22, 119, 365, 466, 634, 759, 975, 1069, 1208, 1315, 1491, 1631, 1716, 1936, 2067, 2150]
  for (let i = 0; i < anchors.length; i++) {
    const x = anchors[i], y = route.y(x) - 87
    const next = anchors[i + 1]
    if (next && next - x < 220) {
      const d = 'M' + x + ' ' + (y + 9) + ' Q' + ((x + next) / 2) + ' ' + (route.y((x + next) / 2) - 53) + ' ' + next + ' ' + (route.y(next) - 78)
      line(g, d, '#263347', 3.1)
      line(g, d, '#efb567', 1.22)
    }
    box(g, x - 5, y, 11, 64, across(g, x - 5, x + 6, '#d79b5e', '#7f4b2c', '#433642'), 2)
    box(g, x - 6, y + 4, 13, 6, '#bd391b')
    box(g, x - 7, y + 12, 15, 6, '#433340', 2)
    oval(g, x, y, 8, 3.5, '#fff7e0')
  }
  span(g, route, -1, 2101, -44, 32, down(g, 324, 513, '#fff1b8', '#fff9db', '#f7fbef'))
  edge(g, route, -44, '#fffdfa', 4)
  edge(g, route, 23, '#d4edf0', 12)
  for (let x = 0; x <= 2100; x += r(8, 23)) {
    const y = route.y(x), h = r(6, 22)
    polygon(g, [x - 3, y + 21, x + 28, y + 19, x + 26, y + 24, x + 16, y + 22 + h, x + 5, y + 26 + h], '#b5d9e8')
    polygon(g, [x - 2, y + 18, x + 27, y + 19, x + 15, y + 26, x + 7, y + 22 + h * .32], '#f5fff3')
  }
  for (let i = 0; i < 1260; i++) {
    const x = r(-20, 2090), y = r(-42, 22)
    onPath(g, route, x, y, () => {
      polygon(g, [0, 0, r(6, 48), r(-2.2, 1.2), r(1, 22), r(1, 4)], i % 4 ? '#6199be32' : '#ffc57236')
    })
  }
  for (const [x, s] of [[13, 1.8], [80, .76], [423, .74], [506, .43], [608, .91], [718, .43],
  [1006, .8], [1105, .35], [1246, .61], [1550, .85], [1631, .64], [1995, 1.3], [2096, 2.2]]) {
    boulder(g, x, route.y(x) - 33, s)
    boulder(g, x + 25, route.y(x + 25) - 32, s * .42)
  }
  for (let x = -35; x < 2160; x += r(26, 105)) {
    const y = Math.max(route.y(x) + 60, 535) + r(1, 54)
    at(g, x, y, () => {
      g.scale(r(.9, 1.73), r(.5, 1.08))
      boulder(g, 0, 0, r(.71, 2.34))
      boulder(g, 36, 7, r(.21, .84))
    })
  }
}

const route = makeTrail([266, 883, 1387, 1808], [
  [0, 485], [380, 485], [756, 368], [977, 368], [1105, 407],
  [1256, 439], [1492, 439], [1690, 362], [1930, 362], [2100, 378],
], 'snow')

export const summit: World = {
  trail: route,
  sights: [
    { x: 570, y: 181, rx: 94, ry: 72, name: '启动缆车', result: '红色吊厢沿索道滑向雪峰' },
    { x: 1134, y: 278, rx: 87, ry: 63, name: '打开起滑门', result: '滑雪者冲出拱门，跃过雪坡' },
  ],
  duet: '飞越雪谷',
  title: '晴雪营地', accent: '#ffd585', labels: [249, 143, 191, 98],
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
  air: snowSports,
  deck(g) {
    liftPylon(g)
    snowfield(g)
    const items = [tent, rig, mapBoard, pack]
    route.stops.forEach((x, i) => at(g, x, route.y(x) - 12, () => items[i](g)))
    grain(g, .029)
  },
  animate(g, f) {
    cableway(g, f)
    campGear(g, f)
  },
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
  route.stops.forEach((x, i) => {
    if (!onStage(f, x)) return
    const { t, power, burst, age, hover, visited } = light(f, i, route)
    at(g, x, route.y(x) - 12, () => {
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
  foregroundIce(g, f)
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
    const x = i * 187 + 21, y = route.y(x) + 18 + 14 * Math.cos(i * 3.52)
    if (onStage(f, x, 12)) glint(g, x, y, 2.1 + 2 * Math.sin(t * 2.8 + i), '#fffefb')
  }
}

const wireY = (x: number) => 90 + (570 - x) * .165 + 9 * Math.sin((x - 570) / 244)

function tramCab(g: Pen, powered: boolean, sway: number) {
  line(g, 'M-19-1 H19 M-15 5 H15', steel, 4)
  for (const u of [-12, 12]) {
    oval(g, u, -4, 5, 5, '#657783', steel, 1.8)
    oval(g, u, -5, 2, 2, sunlit)
  }
  at(g, 0, 5, () => {
    line(g, 'M0 0 V8 Q2 19-14 22 L-24 31 V46', steel, 8)
    line(g, 'M-2 0 V8 Q0 17-16 20 L-26 30 V44', '#afc6c6', 2)
    line(g, 'M-39 35 L-27 28 H14 L34 36', steel, 4)
    const cab = 'M-52 32 Q-63 33-65 46 L-69 87 Q-71 111-56 128 Q-45 137 6 137 L43 133 Q64 128 66 102 L61 51 Q60 36 48 32Z'
    shape(g, cab, down(g, 31, 137, '#fee4b3', '#f64f1c', '#ff5b23', '#ca1f23', '#74132a'), steel, 3)
    clip(g, cab, () => {
      shape(g, 'M22 32 L31 99 Q31 122 19 137 L78 135 77 31Z', '#7d101ea6')
      box(g, -72, 43, 150, 58, '#16283d')
      for (const [x, w] of [[-62, 28], [-29, 20], [-5, 22], [25, 19], [48, 12]]) {
        const d = 'M' + x + ' 51 h' + w + ' l1 39 q0 4-4 4h-' + (w - 6) + ' q-4 0-4-4Z'
        shape(g, d, gradient(g, x, 55, x + 16, 94, '#102946', '#2d5d77', '#6db5d3', '#183b60'), '#a4c7ca', 1)
        clip(g, d, () => {
          polygon(g, [x - 6, 82, x + w - 6, 49, x + w + 2, 49, x - 4, 98], '#dcfaf873')
          polygon(g, [x + 4, 90, x + w, 57, x + w, 63, x + 9, 90], '#eefbf961')
        })
      }
      box(g, -69, 105, 144, 4, '#ffb52f')
      box(g, -69, 110, 144, 2, '#fff8d2')
      line(g, 'M-34 43 V127 H19 V43 M-7 45 V128', '#572336', 1.6)
      box(g, -31, 96, 22, 3, '#dbd6ba', 1)
      box(g, -5, 96, 22, 3, '#dbd6ba', 1)
      // A woolly passenger in the front pane, behind the window ledge.
      at(g, -47, 80, () => {
        const fur = '#995235'
        for (const u of [-8, 8]) oval(g, u, -9, 4.6, 4.6, fur, steel)
        oval(g, 0, 0, 11.5, 12, fur, steel, 1.6)
        oval(g, 0, 4, 7, 5, '#ffd8a5')
        oval(g, 0, 2, 3.1, 2.5, steel)
        for (const u of [-5, 5]) oval(g, u, -2, 1.4, 1.8, steel)
        box(g, -12, -10, 23, 4, '#ffbd36', 2)
        box(g, -10, 10, 20, 4, '#e9311f', 2)
      })
      shape(g, 'M-61 122 L-52 113 -45 120 -42 115 -35 122Z', ivorySnow)
      box(g, -68, 129, 133, 9, steel)
    })
    shape(g, 'M-66 42 L-62 35 Q-52 28-31 30 Q-15 24 3 29 Q48 24 59 41 L38 39 28 42 8 39 -20 42 -34 39Z', ivorySnow, '#4b6076')
    for (const u of [-58, 53]) {
      oval(g, u, 114, 4.1, 4.1, powered ? '#ffef83' : '#c3d5dc', steel, 1.4)
      if (powered) glow(g, u, 114, 19, 14, '#ffad14', .77)
    }
    for (const u of [37, 45]) {
      at(g, u, 119, () => {
        shape(g, 'M0 18 L-2-48 Q-4-58 1-61 L4-57 3 18Z', '#1d535f', steel, 1.5)
        box(g, 0, -54, 3, 14, '#e7b929')
        box(g, -3, -23, 8, 8, steel)
      }, 1, .2)
    }
    line(g, 'M33 120 H51 V126 H33Z', '#bac6bf', 2.6)
    box(g, -47, 134, 63, 6, '#36485e', 2)
  }, 1, sway)
}
const ivorySnow = '#fff8dd'

function liftPylon(g: Pen) {
  const base = route.y(570) - 30
  at(g, 570, wireY(570), () => {
    const h = base - wireY(570)
    for (const sign of [-1, 1]) {
      at(g, 0, 0, () => {
        g.scale(sign, 1)
        polygon(g, [32, 4, 41, 4, 61, h, 46, h], across(g, 32, 55, '#294056', '#9fb1b4', '#273b57'), steel, 2)
        for (let j = 1; j < 8; j++) {
          const v = j * (h - 4) / 8, u = 31 + 17 * j / 8
          polygon(g, [-u, v, u, v, u + 3, v + 4, -u, v + 4], '#43566b')
          polygon(g, [u, v, -u, v + (h - 4) / 8], null, steel, 4.1)
          polygon(g, [u, v - 2, -u, v + (h - 4) / 8 - 2], null, '#9ebfc6', 1.2)
        }
        box(g, 42, h - 37, 22, 36, across(g, 42, 64, '#73889e', '#30435a'), 5)
        box(g, 37, h - 17, 33, 39, '#213447', 3)
        oval(g, 51, h - 16, 17, 4, ivorySnow)
      })
    }
    box(g, -90, -13, 181, 12, down(g, -15, 1, '#ffc052', '#be5120', '#762e26'), 2)
    box(g, -92, -15, 185, 4, ivorySnow, 2)
    box(g, -73, -6, 147, 21, '#283951', 3)
    for (let j = -4; j <= 4; j++) {
      oval(g, j * 16, 5, 8, 8, '#172333', '#869bac', 1.7)
      oval(g, j * 16, 5, 2.8, 2.8, '#ffc569')
    }
    box(g, -86, 141, 178, 15, down(g, 141, 156, '#a1824f', '#ec8d27', '#433443'), 2)
    for (let j = -79; j < 81; j += 17)polygon(g, [j, 143, j + 7, 143, j + 1, 153, j - 7, 153], '#222335')
    box(g, -74, 155, 147, 6, '#18314d')
    for (const x of [-83, 84]) {
      box(g, x - 4, 104, 8, 39, '#26384f')
      box(g, x - 8, 105, 16, 16, '#132136', 3)
    }
  })
  for (const dy of [-5, 2]) {
    const cable = []
    for (let x = -10; x < 1250; x += 10)cable.push(x, wireY(x) + dy)
    polygon(g, cable, null, dy > 0 ? '#1f2c3e' : '#3e5461', dy > 0 ? 3.4 : 2)
  }
}

function cableway(g: Pen, f: WorldFrame) {
  const { time } = event(f)
  const { active, age, hits, emphasis, burst } = signal(f.sights[0], f.reduced)
  const motionTime = Number.isFinite(age) ? age : time
  const distance = active ? (f.reduced ? 48 + hits % 2 * 13 : motionTime * (121 + hits % 3 * 9) - 8 * Math.sin(motionTime * 2.3)) : 0
  const x = 570 + wrap(distance + 252, 504) - 252
  // Moving cars share the same curved cable as the fixed stop. A second
  // cabin always approaches behind a departing one, without jumping on screen.
  for (const u of [x - 504, x, x + 504]) {
    if (!onStage(f, u, 120) || u > 1190 || u < -100) continue
    const size = .99 - Math.min(.7, Math.abs(u - 570) / 880)
    at(g, u, wireY(u), () => tramCab(g, active, .038 * Math.sin(time * 1.8) + burst * .072 + emphasis * .038), size)
  }
  for (const x of [487, 654]) {
    const c = active ? '#75ffa5' : emphasis ? '#fff19d' : '#ff6425'
    oval(g, x, 203, 5, 5, c)
    glow(g, x, 203, 25, 23, c, .53 + emphasis * .45)
  }
  if (onStage(f, 570)) {
    const tint = active ? '#73ffd1' : '#ffcd60'
    glow(g, 570, 232, 119, 48, tint, emphasis * .44 + burst * .35)
    if (active) {
      box(g, 502, 238, 136, 3, '#8bffd9')
      for (let i = 0; i < 6; i++) {
        const u = 514 + wrap(i * 20 + time * 42, 122)
        polygon(g, [u, 233, u + 6, 235, u, 238], '#e5fff1')
      }
    }
  }
}

function skiStart(g: Pen, f: WorldFrame) {
  const { active, age, hits, burst, emphasis } = signal(f.sights[1], f.reduced)
  const { time } = event(f)
  const liftoff = Number.isFinite(age) ? age : time
  at(g, 1134, 325, () => {
    shape(g, 'M-132 33 Q-92 5-61-6 H60 C100-6 146 73 215 43 Q252 98 341 124 L329 175 H-132Z',
      down(g, -4, 119, '#fff6df', '#9fcee5', '#4883b9'))
    shape(g, 'M-108 28 Q-58-14 41 0 L92 10 Q151 61 210 33 L217 48 Q163 95 81 44 H-110Z',
      down(g, 4, 55, '#f9ffff', '#fff2cc', '#c7dcee'))
    line(g, 'M48 3 Q120 35 146 46 Q169 56 202 40 M110 29 Q166 60 202 33', '#87adca', 1.6)
    for (let j = 0; j < 8; j++) {
      const u = 77 + j * 19, v = 26 + 28 * Math.sin(j * .318)
      polygon(g, [u, v, u + 6, v, u + 3, v + 36, u + 1, v + 36], '#bc3321')
      if (j !== 7) polygon(g, [u + 4, v + 4, u + 18, v + 7, u + 4, v + 12], j % 2 ? '#298abb' : '#ea3a23')
    }
    for (const side of [-1, 1]) {
      const x = side * 53
      box(g, x - 8, -81, 16, 87, across(g, x - 8, x + 8, '#fff2be', '#ec422a', '#a30f1c'), 3)
      for (let j = 0; j < 4; j++) box(g, x - 8, -65 + j * 16, 16, 6, '#fff3d4')
      box(g, x - 12, -11, 24, 17, down(g, -11, 6, '#708ca2', steel), 2)
      box(g, x - 3, -132, 6, 54, steel)
      polygon(g, [x + 2, -132, x + 47, -114, x + 31, -115, x + 36, -111, x + 2, -113], side === 1 ? '#ef521a' : '#097a9e')
    }
    shape(g, 'M-76-65 L-64-96 Q0-110 64-96 L76-65 L0-72Z', down(g, -101, -62, '#135379', '#1a375c', '#18243e'), '#fcdeb3', 2.2)
    shape(g, 'M-73-68 L-62-97 Q0-110 62-97 L72-67 Q59-91 40-90 Q0-94-40-90 Q-56-88-73-68Z', ivorySnow)
    shape(g, 'M-31-78 L-13-95 -5-86 4-100 19-83 27-89 36-78Z', active ? '#74f8bd' : '#ffb246')
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 20, c = active ? '#6eff98' : emphasis ? '#ffe066' : '#fa5732'
      oval(g, x, -65, 7, 7, steel)
      oval(g, x, -65, 4.8, 4.8, c)
      glow(g, x, -65, 17, 17, c, .41 + emphasis * .48 + burst * .34)
    }
    for (const sign of [-1, 1]) {
      at(g, 44 * sign, -31, () => {
        g.scale(-sign, 1)
        const progress = active ? Math.min(1, easeInOut(age, .41)) : 0
        g.rotate(-(progress * 1.16 + emphasis * .12))
        box(g, 0, -6, 45, 11, '#ef521b', 2)
        box(g, 0, 2, 45, 2, '#932329')
        for (let j = 5; j <= 38; j += 12)polygon(g, [j, -6, j + 7, -6, j + 3, 3, j - 4, 3], ivorySnow)
        oval(g, 0, 0, 8, 8, '#344562', '#fda74c', 2)
      })
    }
    const q = active ? (f.reduced ? .144 : wrap(liftoff * .31, 1)) : 0
    if (active || emphasis > 0) {
      const x = 9 + q * 342
      const fly = Math.max(0, (q - .43) / .57)
      const y = q < .43 ? -4 + 39 * easeInOut(q, .39) : 35 + fly * 61 - 165 * 4 * fly * (1 - fly)
      at(g, x, y - 3, () => skier(g, time * 4 + q * 2, hits % 2 === 1, fly > 0 ? .54 * Math.sin(fly * 6) : .23), .92, fly > 0 ? (fly * 2 - 1) * .55 : Math.cos(q * 6) * .38)
      if (q < .47) {
        for (let i = 0; i < 11; i++) oval(g, x - i * 5, y - 5 - Math.sin(i * 4 + time * 7) * i, 3, 1.5, '#f7ffffcd')
      }
    }
  })
}

function easeInOut(age: number, duration: number) {
  const u = Math.max(0, Math.min(age / duration, 1))
  return u * u * (3 - 2 * u)
}

function skier(g: Pen, t: number, blue: boolean, pose: number) {
  const coat = blue ? '#127f9a' : '#fc4f24'
  const lift = Math.sin(t) * 1.6
  for (const side of [-1, 1]) {
    at(g, 4 * side, side * 2, () => {
      line(g, 'M-25 0 H19 Q27 0 29-5', steel, 3.5)
      line(g, 'M-23-1 H19 Q26-1 28-5', '#f0822d', 1.6)
      polygon(g, [0, -4, 6 + side * 2 + pose * 7, -16, -5, -27 + lift], null, steel, 7)
      box(g, -5, -7, 13, 5, coat, 1)
    }, 1, pose * side * .33)
  }
  at(g, -3, -26 + lift, () => {
    line(g, 'M-1 0 L7-17', steel, 16)
    line(g, 'M-1 0 L7-17', coat, 12)
    line(g, 'M-4-5 L6-2', '#ffe778', 2.5)
    line(g, 'M4-16 L-6-21 -21-20', '#db2626', 4)
    oval(g, 10, -23, 8, 8, '#ebb282', steel, 1.7)
    shape(g, 'M0-22 Q0-34 9-33 Q19-33 20-24 L14-25 7-22Z', coat, steel, 1.5)
    oval(g, 15, -23, 5, 3.2, '#7defe6', steel, 1.5)
    line(g, 'M3-13 L-9-8 -20-13', steel, 5)
    line(g, 'M4-15 L17-6 23-12', steel, 6)
    line(g, 'M4-15 L17-6 22-12', '#ffb328', 3.2)
    line(g, 'M22-13 L-7 19 M-20-12 L-43 16', steel, 1.6)
  }, 1, pose)
}

function aerobatics(g: Pen, f: WorldFrame) {
  const { both, time, age } = event(f)
  if (!both) return
  const phase = Number.isFinite(age) ? age : time
  const last = f.sights[0].age < f.sights[1].age ? 570 : 1134
  const center = f.reduced ? 765 : wrap(last - 511 + phase * 332 + 300, 2910) - 300
  const height = (u: number) => 82 + 29 * Math.sin(u * .008 + phase * .35)
  const y = height(center)
  if (onStage(f, center, 742)) {
    for (let j = 0; j < 3; j++) {
      const points: number[] = []
      for (let k = 0; k <= 34; k++) {
        const u = center - 28 - k * 18
        points.push(u, height(u) + j * 7 - 7)
      }
      const c = ['#e53e2b', '#fff8d7', '#369fa3'][j]
      polygon(g, points, null, across(g, center - 646, center - 39, c + '00', c + 'bf', c), 7.5)
    }
    at(g, center, y, () => {
      shape(g, 'M-53 1 L-67-31 -52-31 -34-9 Q-7-15 21-9 L39-12 Q61-10 64 2 Q58 14 26 14 L-32 9Z',
        down(g, -13, 15, '#ffe6bb', '#ff7121', '#cc241a', '#842539'), steel, 2.2)
      shape(g, 'M-38-2 H61 L61 3 -39 2Z M-64-26 H-51 L-47-22 -62-22Z', ivorySnow)
      shape(g, 'M-13-8 Q-11-26 11-26 Q25-24 32-10Z',
        down(g, -25, -8, '#b0e8e7', '#315a74', '#263952'), steel, 2)
      line(g, 'M9-25 L13-9 M-3-20 L2-22', ivorySnow, 1.9)
      shape(g, 'M-10-8 L-46-50 -31-54 16-10Z', '#cc311e', steel, 1.8)
      shape(g, 'M-12 2 L-46 45 -20 46 27 2Z', down(g, 2, 46, '#f55211', '#ffb12b', '#ec3818'), steel, 2)
      shape(g, 'M-33 31 L-7 31 -13 37 -38 37Z', ivorySnow)
      line(g, 'M-54-1 L-77 7 -39 7', steel, 3)
      oval(g, 64, 0, 8, 8, '#2c384b')
      oval(g, 70, 0, 3.8, 29, '#fff9dde0', '#46657c', 1)
      oval(g, 70, 0, 3.9, 3.9, '#e34718', steel)
    }, 1, Math.atan(.232 * Math.cos(center * .008 + phase * .35)))
  }
  for (let j = 0; j < 3; j++) {
    const x = wrap(392 + j * 681 + time * 55, 2350) - 112
    const y = 135 + j * 24 + 17 * Math.sin(x * .01)
    if (!onStage(f, x, 94)) continue
    at(g, x, y, () => {
      const c = j === 0 ? '#f79027' : j === 1 ? '#ed462f' : '#22958c'
      for (let k = -2; k <= 2; k++)polygon(g, [k * 19, -25 + 4 * k * k, 0, 25], null, '#304560', .91)
      shape(g, 'M-56-2 Q-44-46 0-43 Q46-44 60-1 Q22-25-56-2Z', c, steel, 1.6)
      shape(g, 'M-42-11 Q-24-51 25-33 Q-3-32-11-17Z', ivorySnow)
      line(g, 'M-2 25 L7 37 14 36', steel, 4.2)
      oval(g, 0, 23, 6, 6, c, steel)
    }, .58 + j * .12, .13 * Math.cos(time + x))
  }
}

function snowSports(g: Pen, f: WorldFrame) {
  if (onStage(f, 1180, 448)) skiStart(g, f)
  aerobatics(g, f)
}

function foregroundIce(g: Pen, f: WorldFrame) {
  for (const x of [16, 394, 664, 1010, 1524, 1938, 2080]) {
    if (!onStage(f, x, 90)) continue
    const y = route.y(x)
    at(g, x, y + 51, () => {
      shape(g, 'M-48 3 L-7-13 29-8 58 1 40 27 8 21 -16 40 -33 23Z', down(g, 1, 35, '#b5e5ee', '#4487ac', '#264260'))
      shape(g, 'M-51 2 L-17-13 8-14 31-6 60 3 42 10 9 1 -16 8Z', '#fff9df')
      for (let n = 0; n < 4; n++) {
        const h = 29 + 42 * Math.abs(Math.sin(x + n * 5.3))
        at(g, n * 12, 0, () => {
          polygon(g, [-10, 9, -12, -h * .69, 0, -h, 9, -h * .73, 13, 6],
            down(g, -h, 10, '#fffbea', '#9fddec', '#467899'), '#c1f6fa')
          polygon(g, [0, -h, 8, -h * .72, 9, 4, 1, 0], '#3584aa92')
          line(g, 'M-5-10 L-9-29', '#f1fffc', 1.2)
        }, .96, .23 * (n - 1.6))
      }
      boulder(g, -9, 4, .8)
      boulder(g, 40, 8, .56)
    })
  }
}
