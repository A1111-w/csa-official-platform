import { trail } from '../trail'
import { edge, event, onPath, signal, span, stamp, wrap } from './terrain'
import { randomSeed, type Pen, type World, type WorldFrame } from '../world'
import {
  across, at, box, cast, clip, cloud, down, fade, glint, glow, gradient, grain, light, line,
  onStage, oval, polygon, shape, tau, type Dice
} from './brush'
import { crag, eaves, pagoda, pine } from './garden'

const ink = '#091a26'
const paper = '#fff3b2'
const amber = '#ffbc3c'
const spring = '#a0ffbe'
const wood = ['#2b1622', '#aa5c2d', '#e39742', '#713125', '#291325']
const rock = ['#071c25', '#113535', '#346253']

// Interleaved winding spurs keep the moonlit background distinct from the cliffs.
function hills(g: Pen, r: Dice, row: number, base: number, strength: number, from: string, to: string) {
  const yAt = (x: number) => base + strength * (
    .6 * Math.cos(x / 136 + row) + .38 * Math.cos(x / 77 + row * 3) +
    .17 * Math.sin(x / 43 + row * 4) + .05 * Math.sin(x / 13) + .02 * Math.sin(x / 6))
  const points = [0, 420]
  for (let x = 0; x <= 2100; x += 4) points.push(x, yAt(x) + r(-2, 2))
  points.push(2100, 420)
  polygon(g, points, down(g, base - strength, 395, from, to), '#c8b15b8f', 1.1)
  for (let x = 0; x < 2100; x += r(1.8, 6)) {
    const y = yAt(x) + r(0, 12)
    const v = r(7, 83)
    const u = (yAt(x + 8) - yAt(x - 8)) * .07
    polygon(g, [x, y, x + 8, y + 6, x + u * v - 14, y + v, x + u * v, y + v * .6], x % 7 < 3 ? '#07304740' : '#8dbda72a')
    if (row > 1) {
      const h = r(3, 18) * row / 3
      polygon(g, [x - 3, y + 2, x, y - h, x + 6, y + 4], from)
    }
  }
}

function night(g: Pen) {
  const r = randomSeed(887)
  box(g, 0, 0, 2100, 560, down(g, 0, 370, '#02112c', '#062e4b', '#156278', '#75b89a'))
  glow(g, 1006, 150, 550, 330, '#298192', .53)
  for (let i = 0; i < 16; i++) {
    cloud(g, r, r(0, 2100), r(0, 188), r(45, 406), r(13, 74), i % 2 ? '#3c7a8b' : '#090e33', .35)
  }
  for (let i = 0; i < 730; i++) {
    const x = r(0, 2100), y = r(0, 241), s = r(.14, 1.03)
    oval(g, x, y, s, s, i % 3 ? '#b3fbffab' : '#ffeca7d4')
    if (i % 43 === 0) glint(g, x, y, r(2.4, 6.6), '#fff3ce')
  }
  at(g, 823, 97, () => {
    glow(g, 0, 0, 214, 214, '#78d7d2', .41)
    glow(g, 0, 0, 119, 119, '#fff492', .56)
    for (const radius of [61, 83, 86]) oval(g, 0, 0, radius, radius, null, '#fff18b41', 1)
    oval(g, 0, 0, 46, 46, down(g, -44, 45, '#fffcca', '#ffde85'))
    g.save()
    g.beginPath()
    g.arc(0, 0, 45, 0, tau)
    g.clip()
    for (let i = 0; i < 42; i++) {
      oval(g, r(-40, 40), r(-40, 40), r(2, 14), r(2, 12), i % 3 ? '#ffc96f2c' : '#fff9c13d')
    }
    g.restore()
    shape(g, 'M-31-5 Q-17-2-14 9 Q-8-4 6-5 Q-8 2-15 15 Q-19 3-31-5Z M8 1 Q19 2 24 12 Q27 4 38 3 Q29 8 23 16Z', '#b08650')
  })
  for (let i = 0; i < 12; i++) {
    const u = r(0, 2100), v = r(96, 175)
    cloud(g, r, u, v, 222, 10, '#84c5c7', .57)
  }
  hills(g, r, 1, 192, 62, '#1c6470', '#5eaa9b')
  for (let i = 0; i < 16; i++) cloud(g, r, r(0, 2100), r(189, 220), 255, 16, '#90cab1', .54)
  hills(g, r, 2, 242, 72, '#134854', '#478882')
  for (let i = 0; i < 19; i++) cloud(g, r, r(0, 2100), r(229, 286), 249, 26, '#82ba9b', .57)
  hills(g, r, 3, 297, 85, '#0b3842', '#115b59')
  for (let i = 0; i < 24; i++) cloud(g, r, r(0, 2100), r(276, 357), 242, 31, '#57ae9c', .51)
  grain(g, .077)
}

function lampPost(g: Pen, x: number, y: number, s: number) {
  at(g, x, y, () => {
    box(g, -4, -44, 8, 45, across(g, -4, 4, '#160e19', '#c47228', '#391822'))
    glow(g, 0, -46, 47, 55, '#ff900b', .69)
    box(g, -11, -67, 22, 35, '#773019', 3)
    box(g, -9, -66, 18, 32, across(g, -9, 9, '#ffb436', '#fffab0', '#ffd462'), 2)
    box(g, -11, -37, 22, 3, '#a54911')
    box(g, -11, -63, 23, 2, '#864423')
    shape(g, 'M-15-66 L-7-71 0-80 7-71 15-66Z', '#252322', '#f0992f')
    glow(g, 0, -46, 21, 26, '#ffe049', .57)
    polygon(g, [-4, -50, 0, -59, 4, -50, 0, -41, -4, -50], null, '#d88627', 1.1)
    glow(g, 0, 0, 31, 12, '#ffa725', .42)
  }, s)
}

function gardenPath(g: Pen, r: Dice, x: number, y: number, s: number, sign: number) {
  at(g, x, y, () => {
    g.scale(sign, 1)
    const root = 'M-82 15 Q-94-12-9-12 L112-2 Q144 17 190 34 L194 80 Q213 127 291 121 L415 239 -255 256 -168 147 -163 94 -113 75Z'
    shape(g, root, down(g, -3, 205, '#145045', '#123735', '#0b2631'), '#356f5b')
    for (let i = 0; i < 32; i++) {
      const u = r(-128, 274), v = r(43, 206) + Math.max(u, 0) * .22
      crag(g, r, u, v, r(19, 56), r(12, 45), rock, '#497b5d')
    }
    for (let i = 0; i < 76; i++) {
      const u = r(-135, 250), v = r(60, 201) + Math.abs(u) * .19, h = r(20, 92)
      box(g, u, v - h, 2, h, '#0a252a')
      for (let j = 0; j < 4; j++) {
        const a = v - h + j * 9
        polygon(g, [u - 11 - j * 1.4, a + 9, u - 8, a + 4, u - 4, a + 5, u, a - 6, u + 11 + j, a + 8, u + 4, a + 6], j % 2 ? '#082629' : '#0c3831')
      }
    }
    // The path loops around the slope; lamp spacing follows the same cubic segments.
    const bends = [[-38, 4, 49, 6, 215, 44, 144, 62], [144, 62, 19, 94, -174, 70, -79, 121], [-79, 121, 45, 177, 318, 132, 257, 226]]
    for (const leg of bends) {
      for (let j = 0; j <= 32; j++) {
        const t = j / 32, p = 1 - t
        const point = (a: number) => leg[a] * p ** 3 + 3 * leg[2 + a] * p * p * t + 3 * leg[4 + a] * p * t * t + leg[6 + a] * t ** 3
        const u = point(0), v = point(1)
        const w = 10 + v * .062
        polygon(g, [u - w, v, u + w, v - 2, u + w - 2, v + 6, u - w, v + 9], '#6a4731')
        polygon(g, [u - w, v, u + w, v - 2, u + w, v + 3, u - w + 1, v + 6], '#dbaf60')
        if (j % 4 === 1) lampPost(g, u + w * (j % 8 === 1 ? 1 : -1), v, .26 + v / 820)
      }
    }
    box(g, -85, -3, 158, 14, '#203332')
    pagoda(g, 0, 0, s > 1 ? .55 : .61, x === 613 ? 2 : x === 1623 ? 3 : 1)
    if (x === 1167) {
      pagoda(g, -102, 45, .38, 2)
      pagoda(g, 83, 12, .32, 1)
    }
    glow(g, 0, -30, 130, 87, '#ffc02e', .23)
  }, s)
}

function valley(g: Pen) {
  const r = randomSeed(166)
  for (let j = 0; j < 24; j++) {
    const x = r(0, 2100), y = 304 + r(-33, 38)
    pagoda(g, x, y, r(.12, .26), j % 5 === 0 ? 3 : 1)
  }
  for (let i = 0; i < 14; i++) cloud(g, r, r(0, 2100), r(300, 350), 283, 28, '#204e4f', .82)
  for (const [x, y, s, sign] of [[48, 251, 1.18, 1], [613, 211, .94, 1], [1167, 271, .69, -1], [1623, 224, 1.09, 1], [2045, 197, .87, -1]]) {
    gardenPath(g, r, x, y, s, sign)
  }
  for (let i = 0; i < 24; i++) cloud(g, r, r(0, 2100), r(359, 390), 232, 24, '#1c4a44', .71)
  box(g, 0, 305, 2100, 141, down(g, 305, 439, '#0c414400', '#07242dba', '#021621'))
  grain(g, .056)
}

const route = trail([312, 752, 1376, 1844], [
  [0, 423], [154, 459], [423, 459], [618, 385], [876, 385],
  [1097, 471], [1485, 471], [1719, 409], [1962, 409], [2100, 437],
], 'wood')

export const festival: World = {
  trail: route,
  sights: [
    { x: 526, y: 313, rx: 64, ry: 60, name: '敲花鼓', result: '鼓槌落下，花球和绸带翻飞' },
    { x: 1100, y: 335, rx: 107, ry: 68, name: '扬起船帆', result: '画舫升帆，水面漾起金光' },
  ],
  duet: '锦鲤花灯巡游',
  title: '松亭灯市', accent: '#ffdf85', labels: [190, 130, 213, 103],
  sky: night, scenery: valley,
  deck: market,
  air: wishes,
  animate: celebrate,
  foreground: fireflies,
}
function lotus(g: Pen, x: number, y: number, s: number) {
  at(g, x, y, () => {
    for (let j = -2; j <= 2; j++) {
      at(g, j * 2.7, 0, () => {
        shape(g, 'M0 0 Q-13-5 0-25 Q12-6 0 0Z',
          down(g, 0, -25, '#d18855', '#fff8bb', '#ff9d94'), '#fff8b9', .67)
      }, j === 0 ? 1 : .86, j * .61)
    }
    glow(g, 0, -7, 17, 13, '#ffcf50', .55)
    for (let j = -2; j <= 2; j++) oval(g, j * 2.1, -4, 1.5, 2.7, amber)
  }, s)
}

function brook(g: Pen, r: Dice) {
  box(g, 0, 344, 2100, 216, down(g, 344, 560, '#15444a', '#0a343e', '#07383d', '#0a252e'))
  for (let i = 0; i < 850; i++) {
    const x = r(-32, 2110), y = r(344, 560), w = r(4, 76)
    polygon(g, [x, y, x + w, y + .56, x + w * .41, y + r(.51, 2)], i % 2 ? '#59ad952d' : '#040e2373')
  }
  for (let x = 94; x < 2230; x += 236) {
    glow(g, x, 507, 102, 96, '#ffc546', .24)
    for (let j = 0; j < 19; j++) {
      const u = x + r(-18, 18), v = r(478, 560), w = r(3, 28)
      oval(g, u, v, w, r(.41, 1.26), j % 4 ? '#ffa92850' : '#ffc764c4')
    }
    const y = route.y(x) + 28
    box(g, x - 19, y, 38, 517 - y, '#06111e', 4)
    box(g, x - 16, y, 32, 514 - y, across(g, x - 16, x + 16, '#774732', '#3a1920', '#180f17'))
    oval(g, x, 503, 46, 4, null, '#76b98a60')
    oval(g, x, 504, 30, 3, null, '#ffc67999')
  }
  for (const x of [237, 740, 1002, 1303, 1725]) {
    at(g, x, r(510, 550), () => {
      shape(g, 'M-32 0 Q-17-9-2-4 Q19 3 38-5 L31 2 36 7 Q15-2 4 5 Q-16 10-32 0Z', '#f08232af')
      shape(g, 'M-15-5 L-8-11 6-6 -9-3 -1 5 -9 8 -20 6 -14 1Z', '#ffeac4b4')
      oval(g, -25, -1, 2, 1.2, ink)
    }, r(.82, 1.28), r(-.35, .47))
  }
  for (let i = 0; i < 109; i++) {
    const x = r(0, 2100), y = r(510, 579)
    const s = r(.43, 1.5)
    at(g, x, y, () => {
      oval(g, -1, 5, 27, 9, '#041523a2')
      oval(g, 0, 0, 26, 8, down(g, -9, 8, '#6a9851', '#287459', '#053833'), '#96bc6896', 1.1)
      shape(g, 'M-24-4 L6 0 -26 2Z', '#062733')
      line(g, 'M2-1 L21-3 M2 0 L15 6 M0 1 L-6 6', '#98b77888', .83)
      if (i % 9 === 0) lotus(g, 1, -1, .86)
    }, s, r(-.12, .1))
  }
}

function bridge(g: Pen) {
  const r = randomSeed(900)
  brook(g, r)
  for (const [x, s] of [[-15, 1.15], [465, .49], [890, .51], [1645, .61], [2118, .92]]) {
    const y = route.y(x) - 44
    pine(g, r, x, y, s, x < 800)
    for (let n = 0; n < 4; n++)crag(g, r, x + r(-62, 67), y + 13, r(31, 81), r(29, 64), rock, '#9aa055')
  }
  for (const [x, w] of [[741, 305], [1833, 236]]) {
    // Tangential braces and the reflection of the red arch in the millpond.
    at(g, x, route.y(x) + 16, () => {
      g.scale(w / 300, 1)
      shape(g, 'M-302 136 Q-192-23 0 0 Q194-20 302 133 L299 152 Q162 31 0 32 Q-151 27-298 155Z',
        down(g, 0, 145, '#872126', '#bc3f26', '#51141f'), '#251326', 4)
      line(g, 'M-301 149 Q-59-87 300 147', '#b5733f', 2)
      line(g, 'M-279 134 Q-147 15 1 24 Q149 18 278 133', '#ffbb57', 3.6)
      line(g, 'M-293 139 Q-153 8 0 14 Q148 6 293 139', '#511227', 6.5)
      for (let n = -9; n <= 9; n++) {
        const u = n * 29, v = u * u * .00151
        box(g, u - 2, v + 7, 4, 13, '#f9a535', 2)
      }
    })
    glow(g, x, route.y(x) + 105, w, 66, '#ee5413', .14)
    for (let n = -5; n <= 5; n++) {
      const u = x + w * n / 6, y = route.y(x) + 57 + n * n * 1.53
      silk(g, u, y, .4, n % 2 === 0)
      line(g, 'M' + u + ' ' + (y - 22) + 'v14', '#cc732c', 1.4)
      glow(g, u, y + 31, 19, 43, '#ffb844', .41)
    }
  }
  for (const [x, y] of [[435, 543], [1048, 542], [1599, 557], [2062, 557]]) {
    crag(g, r, x, y + 29, 72, 59, rock, '#539a74')
    crag(g, r, x - 44, y + 25, 37, 38, rock, '#72b78a')
    lotus(g, x + 33, y - 8, .68)
    oval(g, x - 39, y + 8, 53, 4, null, '#d6e8b36d')
  }
  // The back handrail is interrupted at the boat landing.
  for (let x = 0; x < 2130; x += 38) {
    if (x > 980 && x < 1226) continue
    const y = route.y(x)
    box(g, x - 4, y - 80, 8, 47, across(g, x - 4, x + 4, '#efac43', '#94251e', '#451b22'))
    box(g, x - 6, y - 74, 12, 5, '#ffbd52')
    const v = route.y(x + 38)
    polygon(g, [x, y - 79, x + 38, v - 79, x + 38, v - 72, x, y - 72], '#a42d21', '#4d1b25', 1.9)
    polygon(g, [x, y - 80, x + 38, v - 80], null, '#ec9b49', 2)
    polygon(g, [x + 2, y - 60, x + 19, (v + y) * .5 - 50, x + 36, v - 64], null, '#ffb844', 2.8)
  }
  for (const x of [95, 203, 394, 632, 866, 991, 1210, 1486, 1645, 1718, 1963, 2066]) {
    const y = route.y(x)
    box(g, x - 9, y - 95, 18, 57, across(g, x - 9, x + 9, ...wood))
    box(g, x - 13, y - 90, 26, 5, '#b7772f')
    lampPost(g, x, y - 91, .63)
  }
  span(g, route, -2, 2102, -41, 34, '#230e1b')
  let n = 0
  for (let x = -6; x < 2100; x += 43, n++) {
    const y = route.y(x), v = route.y(x + 43)
    at(g, x, y, () => {
      g.transform(1, (v - y) / 43, .08, 1, 0, 0)
      box(g, 0, -39, 41, 54, down(g, -39, 16, n % 2 ? '#ad4f28' : '#7f3528', '#9b5132', '#532029'))
      box(g, 0, -38, 2, 50, '#e3954f')
      for (let i = 0; i < 19; i++) {
        const u = r(2, 38), b = r(-39, 9)
        polygon(g, [u, b, u + r(-4, 3), r(b, 16), u + 1, b + 3], i % 3 ? '#2c101b73' : '#faa25b52')
      }
      for (const u of [7, 34]) oval(g, u, 8, 2.4, 1.9, '#341822', '#ae694e')
    })
  }
  edge(g, route, -41, '#ffc35d', 2.5)
  edge(g, route, 16, '#f0ae44', 3)
  edge(g, route, 21, '#892e23', 7)
  edge(g, route, 31, '#4b1a22', 5)
  edge(g, route, 35, '#ab5929', 2)
  for (let x = 7; x <= 2100; x += 84) {
    onPath(g, route, x, 24, () => {
      box(g, -12, -8, 24, 20, down(g, -8, 12, '#d59137', '#6c3222', '#b24a2c'), 2)
      oval(g, 0, 2, 5, 5, '#511122', '#ffba54', 1.2)
    })
  }
  for (const x of route.stops) glow(g, x, route.y(x) - 15, 143, 33, '#ffb946', .58)
  for (const x of [177, 485, 615, 923, 1028, 1180, 1534, 1660, 1987]) glow(g, x, route.y(x) - 16, 81, 39, amber, .36)
}

function frame(g: Pen, w: number, top: number) {
  cast(g, 0, -1, w)
  for (const x of [-w, w]) {
    box(g, x - 7, top, 14, -top, across(g, x - 7, x + 7, ...wood), 1)
    for (const y of [top + 8, top + 18, -25]) {
      box(g, x - 9, y, 18, 5, down(g, y, y + 5, paper, '#f69b22', '#54261d'), 1)
    }
    box(g, x - 13, -13, 27, 14, down(g, -13, 0, '#ab9158', '#604139', ink), 3)
    box(g, x - 11, -16, 22, 5, '#da943c')
  }
  box(g, -w - 18, top, 2 * w + 36, 12, down(g, top, top + 12, ...wood), 3)
  box(g, -w - 9, -10, 2 * w + 18, 11, down(g, -10, 1, ...wood), 2)
}

function silk(g: Pen, x: number, y: number, s: number, red: boolean) {
  at(g, x, y, () => {
    const palette = red
      ? ['#74162a', '#ea2915', '#ff7b25', '#e42d18', '#771222']
      : ['#bc5314', '#ffbc20', '#fff5a4', '#ffbf31', '#b44716']
    glow(g, 0, 1, 53, 57, red ? '#ff5611' : '#ffbe19', .46)
    oval(g, 0, 0, 21, 25, across(g, -21, 21, ...palette), '#ffd365', 1.5)
    oval(g, 0, 0, 13, 24, null, '#87270f74', 1.3)
    oval(g, 0, 0, 6.5, 24, null, '#fcda766f')
    for (const v of [-24, 19]) {
      box(g, -12, v, 24, 6, down(g, v, v + 6, '#401824', '#d78829', '#391520'), 1)
    }
    line(g, 'M-17-14 Q0-10 17-14 M-17 14 Q0 10 17 14', red ? '#ffcc5d' : '#c96228', 1.35)
    shape(g, 'M-8 0 L0-9 8 0 0 9Z', red ? '#d64d12' : '#ffe478', '#fff4a9', 1.15)
    oval(g, 0, 0, 2.6, 2.6, '#fff19d')
    box(g, -1, 25, 2, 7, '#fbab30')
    shape(g, 'M-1 29 Q-6 41-4 49 L5 48 Q5 37 1 29Z', '#ec4b1d')
    box(g, -3, 32, 6, 3, amber)
  }, s)
}

function pavilion(g: Pen) {
  frame(g, 77, -133)
  const wall = 'M-69-119 H70 V-16 H-69Z'
  shape(g, wall, gradient(g, -63, -112, 43, -12, '#964c25', '#ffe796', '#ca752b'))
  for (let i = 0; i < 2; i++) {
    const x = i ? 39 : -68
    box(g, x, -113, 29, 89, '#522326')
    for (let j = 0; j < 8; j++) {
      for (let n = 0; n < 2; n++) box(g, x + n * 12 + 3, -109 + j * 10, 10, 8, j % 2 ? '#fff197' : '#ffb837')
    }
  }
  box(g, -37, -109, 75, 76, '#2f3d34', 2)
  for (let u = -34; u < 36; u += 5) {
    for (let v = -86; v < -40; v += 23) {
      const c = ['#24544d', '#bc6534', '#b0331f', '#deb460', '#37433b'][Math.abs(u + v) % 5]
      box(g, u, v - 16, 4.7, 16, c)
      box(g, u + 1, v - 14, 2.5, 5, paper)
    }
  }
  for (let v = -87; v < -38; v += 23) box(g, -36, v, 74, 5, down(g, v, v + 5, '#ffd77a', '#8e501f', '#351820'))
  box(g, -97, -22, 194, 19, down(g, -22, -3, '#ffc561', '#9d4725', '#5f2622', '#32161f'), 3)
  box(g, -98, -13, 196, 3, '#e29a43')
  for (const u of [-55, 55]) box(g, u - 5, -57, 10, 39, across(g, u - 5, u + 5, ...wood), 3)
  box(g, -68, -56, 136, 8, down(g, -56, -48, ...wood), 2)
  eaves(g, 0, -137, .96)
  for (const x of [-92, 90]) {
    box(g, x - 1, -139, 2, 29, amber)
    silk(g, x, -98, .8, true)
  }
  // Open notebook, rolled bamboo pages and tea set in front of the shelves.
  shape(g, 'M-28-59 L-21-75 Q-11-81 0-73 Q15-80 23-74 L28-56 Q6-58 0-53 Q-12-59-28-56Z',
    across(g, -25, 25, '#dfa449', '#ffefb1', '#dc8c34', '#fff3ad', '#ecb244'), '#8d4425', 1.6)
  line(g, 'M0-71 V-56 M4-68 L16-70 M4-64 L19-66 M-18-69 L-5-67 M-19-65 L-8-63', '#976038', 1.1)
  box(g, -48, -69, 18, 11, '#28615a', 2)
  oval(g, -39, -69, 9, 2.8, '#6b321d', '#fff5af')
  oval(g, 53, -70, 10, 8, null, '#8c6229', 3)
  shape(g, 'M36-58 Q29-61 29-69 L20-77 25-77 30-73 Q37-82 48-76 Q58-67 49-58Z',
    across(g, 26, 51, '#ffcf67', '#f9f7c9', '#438881'), '#493220')
  oval(g, 39, -77, 10, 3, '#286f63', '#fff2bb')
  oval(g, 39, -80, 3, 2, '#fbdb65')
  lampPost(g, -57, -55, .55)
}

const racks = [[0, -126], [-43, -79], [43, -79], [-22, -40], [22, -40]]
function lights(g: Pen) {
  frame(g, 84, -163)
  line(g, 'M-84-89 Q0-199 84-89 M-66-15 Q0-110 66-15', '#381826', 11)
  line(g, 'M-84-92 Q0-202 84-92 M-66-18 Q0-113 66-18', '#ce8434', 2.5)
  for (const side of [-1, 1]) {
    at(g, 84 * side, -169, () => {
      oval(g, 0, 0, 9, 10, down(g, -9, 11, '#ffdb74', '#c2792d', ink))
      shape(g, 'M-12 5 L0-18 12 5Z', '#246258', '#ffa93e')
    })
    silk(g, side * 84, -45, .46, false)
  }
  line(g, 'M0-126 L-43-79 -22-40 M0-126 L43-79 22-40', '#4d1f17', 5)
  line(g, 'M0-126 L-43-79 -22-40 M0-126 L43-79 22-40', '#ffc344', 2)
  for (const [x, y] of racks) box(g, x - 1, x === 0 ? -154 : y - 25, 2, x === 0 ? 24 : 22, '#b05e25')
  for (const x of [-53, 51]) {
    box(g, x - 18, -21, 36, 10, '#214441')
    box(g, x - 16, -19, 30, 3, '#e6b85e')
  }
}

const course = [[-54, -84], [-27, -107], [-9, -86], [13, -102], [34, -88], [51, -115]]
function atlas(g: Pen) {
  frame(g, 77, -142)
  box(g, -73, -141, 146, 99, '#4d392a', 3)
  const sheet = 'M-64-124 L-24-131 -7-122 19-133 38-123 62-130 V-77 L46-64 10-70 -8-63 -47-72 -64-68Z'
  shape(g, sheet, across(g, -65, 64, '#fed080', '#f5bc67', '#fff4ba', '#e1a452', '#ffe8a0'))
  clip(g, sheet, () => {
    for (let j = 0; j < 8; j++) {
      oval(g, -16, -140, 12 + j * 6, 10 + j * 6, null, '#9c4c2870', 1.1)
      oval(g, 47, -60, 12 + j * 7, 5 + j * 4, null, '#9f642d86', .8)
    }
    shape(g, 'M-65-80 Q-35-103-21-89 T14-89 Q34-130 47-122 Q56-116 64-114 V-104 Q47-124 25-97 T-13-77 Q-41-92-64-72Z', '#398b87')
    for (const [x, y] of [[-50, -103], [0, -100], [18, -104], [36, -92]]) {
      polygon(g, [x - 7, y, x, y - 13, x + 9, y], '#21584c')
      polygon(g, [x - 3, y - 7, x, y - 13, x + 3, y - 7], paper)
    }
    for (const x of [-27, -7, 21, 42]) box(g, x - 2, -130, 4, 78, '#632e2629')
    polygon(g, course.flat(), null, '#903725', 2.6)
    for (const [x, y] of course) oval(g, x, y, 3.5, 3.5, '#cf441a', '#ffe193')
  })
  const awning = 'M-96-136 L-64-181 H57 L97-136 V-129 Q83-118 70-126 Q57-118 41-126 Q28-119 14-126 Q0-117-14-126 Q-29-118-43-126 Q-58-118-70-126 Q-82-117-96-127Z'
  shape(g, awning, down(g, -181, -123, '#e0221b', '#cc2f2a', '#6d1730'), '#fdb84f', 2)
  clip(g, awning, () => {
    for (let i = -3; i <= 3; i++) {
      const u = i * 27.5
      polygon(g, [u * .65 - 9, -183, u * .65 + 9, -183, u + 13, -135, u - 13, -135],
        i % 2 ? '#df872f' : '#b91c23', '#ffba35', 1.2)
      box(g, u - 2, -132, 4, 6, '#ffd17d')
    }
    box(g, -100, -139, 200, 3, '#ffd576')
  })
  box(g, -64, -185, 126, 8, down(g, -185, -177, ...wood), 3)
  for (const x of [-82, 83]) silk(g, x, -104, .63, false)
  box(g, -88, -57, 176, 50, down(g, -57, -7, '#e38d40', '#4f1821', '#783528'), 4)
  box(g, -95, -59, 190, 10, down(g, -59, -49, '#ffdf94', '#b67134', '#441729'), 2)
  for (let i = -5; i <= 5; i++) {
    const u = i * 15
    box(g, u - 3, -45, 6, 34, '#4d1d24')
    polygon(g, [u - 7, -30, u, -37, u + 7, -30, u, -23, u - 7, -30], null, '#e1a139', 1.4)
  }
  for (let i = 0; i < 4; i++) {
    const x = -53 + i * 34, y = -62
    box(g, x - 16, y - 6, 32, 9, down(g, y - 6, y + 3, paper, '#f3c178', '#873727'), 3)
    oval(g, x + 14, y - 2, 4, 5, '#863123', '#faba51')
    box(g, x - 3, y - 6, 5, 9, i % 2 ? '#aa3227' : '#177066')
  }
}

function cradle(g: Pen) {
  cast(g, 1, -1, 78)
  for (const s of [-1, 1]) {
    at(g, 57 * s, 0, () => {
      g.scale(s, 1)
      shape(g, 'M-21-14 Q8-41 6-88 L21-91 27-108 Q41-87 9-64 Q19-22-4-10Z',
        down(g, -95, -15, '#a44d28', '#603426', '#2b1123'), '#f2a143', 2)
      oval(g, 16, -93, 8, 8, '#ef8914', '#ffe89e')
      shape(g, 'M-9-13 Q27-46 53-24 Q30-34 11-8Z', '#1f6658', '#edd36c')
      silk(g, 14, -58, .49, true)
    })
  }
  box(g, -75, -17, 150, 19, down(g, -17, 2, ...wood), 4)
  box(g, -81, -7, 162, 8, down(g, -7, 1, '#ffc44c', '#b15e26', ink), 2)
  oval(g, 0, -23, 48, 10, '#2e1b21', '#eb8c2d', 3)
  for (let x = -35; x <= 35; x += 10) box(g, x - 2, -41, 5, 20, '#f69b26')
  oval(g, 0, -41, 42, 8, '#ffd777', '#b9702c', 3)
  lotus(g, 0, -38, 1.18)
}

function market(g: Pen) {
  bridge(g)
  drumStand(g)
  for (const [x, y, w, dip] of [[0, 126, 171, 72], [416, 183, 227, 58], [882, 141, 112, 69], [1508, 175, 204, 137], [1958, 112, 152, 107]]) {
    for (const u of [x, x + w]) {
      box(g, u - 3, y - 5, 6, route.y(u) - y - 31, across(g, u - 3, u + 3, '#f1aa4b', '#8a3623', '#351d25'))
      oval(g, u, y - 6, 5, 6, '#a47124', '#ffcf5a')
      box(g, u - 5, y + 2, 10, 5, '#be7331')
      box(g, u - 6, route.y(u) - 58, 12, 22, '#54271e', 2)
    }
    const cord = 'M' + x + ' ' + y + 'q' + w / 2 + ' ' + dip + ' ' + w + ' 0'
    line(g, cord, '#281420', 3)
    line(g, cord, '#ed973b', 1)
    for (let i = 1; i < 7; i++) {
      const t = i / 7, u = x + t * w, v = y + dip * 2 * t * (1 - t)
      box(g, u - 1, v, 2, 11, '#5f251e')
      silk(g, u, v + 16, .42 + (i % 3) * .05, i % 2 === 0)
    }
  }
  const stations = [pavilion, lights, atlas, cradle]
  for (let i = 0; i < route.stops.length; i++) {
    at(g, route.stops[i], route.y(route.stops[i]) - 11, () => {
      glow(g, 0, -77, 142, 139, '#fe9924', .23)
      stations[i](g)
    })
  }
  grain(g, .048)
}

function skyLamp(g: Pen, power: number) {
  const shell = 'M-38 0 Q-66-90-54-108 Q-32-125 0-124 Q34-125 54-108 Q66-90 38 0 Q3 15-38 0Z'
  glow(g, 0, -51, 127, 136, '#ff821e', .38 + power * .29)
  shape(g, shell, down(g, -124, 0, '#a21d19', '#ef3b16', '#ff8020', '#ffde42', '#feed91'), '#ffb454', 2)
  shape(g, 'M-38 0 Q-66-90-54-108 L-27-100 -18 4Z M38 0 Q66-90 54-108 L27-100 18 4Z', '#9d181b5e')
  line(g, 'M-55-107 Q-4-99 55-107 M-25-121 L-17 3 M25-121 L17 3 M-42-11 Q0-2 42-11',
    '#ffda77', 1.8)
  shape(g, 'M-28-57 L0-87 28-57 0-26Z', '#de371ca8', '#ffe886', 2)
  shape(g, 'M0-78 Q3-59 18-57 Q3-56 0-37 Q-3-56-18-57 Q-3-59 0-78Z', '#fffcbd')
  oval(g, 0, 0, 38, 7, '#a94c19', '#ffab29', 2)
  oval(g, 0, -1, 27, 4, '#fff79b')
  glow(g, 0, -28, 55, 74, '#ffe744', power * .49)
  for (const u of [-28, 29]) {
    line(g, 'M' + u + ' 2v16', '#ffdb63', 1.6)
    box(g, u - 4, 15, 9, 19, '#ea4721', 2)
    box(g, u - 3, 18, 7, 2, '#ffde50')
  }
}

function wishes(g: Pen, f: WorldFrame) {
  parade(g, f)
  const t = f.reduced ? 0 : f.t
  for (let n = 0; n < 24; n++) {
    const x = n * 89.1 + 30 * Math.sin(n * 8 + t * .31)
    if (!onStage(f, x, 30)) continue
    const y = 300 - (n * 122.3 + t * (7 + n % 6)) % 325
    const s = .055 + .049 * (n % 3)
    fade(g, Math.min(.91, (300 - y) / 112), () => at(g, x, y, () => {
      glow(g, 0, -42, 164, 182, '#ff8025', .66)
      shape(g, 'M-51-111 Q0-136 51-111 L32 0 Q0 11-32 0Z', down(g, -117, 0, '#ec4530', '#ffad28', '#fffaa5'))
      oval(g, 0, -3, 35, 9, '#fffab5')
    }, s, .08 * Math.sin(t * .82 + n)))
  }
}

function celebrate(g: Pen, f: WorldFrame) {
  beat(g, f)
  boat(g, f)
  route.stops.forEach((x, i) => {
    if (!onStage(f, x)) return
    const { t, age, burst, power, visited, hover } = light(f, i, route)
    at(g, x, route.y(x) - 11, () => {
      glow(g, 0, 3, 115, 17, '#ffcd56', power * .58)
      if (i === 0) {
        glow(g, 0, -66, 75, 59, '#ffe26f', power * .52)
        glint(g, 0, -63, 5 + power * 7, paper)
        if (burst > 0) {
          for (let j = 0; j < 3; j++) {
            const k = Math.min(1, Math.max(0, age * 1.55 - j * .21))
            const u = 24 * Math.cos(k * Math.PI), v = 24 * Math.sin(k * Math.PI)
            polygon(g, [0, -54, u, -57 - v, u * .81, -75 - v, 0, -73], '#fffad2', '#f7b056')
          }
        }
        for (const u of [-92, 90]) glint(g, u, -98, 3 + power * 5, paper)
        for (let n = 0; n < 2; n++) {
          const q = (t * .56 + n * .5) % 1
          fade(g, Math.sin(q * Math.PI) * power, () => at(g, -39, -71 - q * 21, () => {
            line(g, 'M0 0 Q8-7 0-14 T2-26', paper, 1.8)
          }, .85))
        }
      } else if (i === 1) {
        racks.forEach(([u, v], j) => {
          const active = age < 1 ? age * 6.2 > j : visited || j === 0 || hover * 5 > j
          at(g, u, v - 18, () => {
            silk(g, 0, 18, .68, !active)
            glow(g, 0, 18, 33, 33, active ? '#fff58a' : '#ff842a', power * .61)
            if (active) glint(g, 0, 18, 4 + 8 * power, paper)
          }, 1, Math.sin(t * 2.4 + j * 3.2) * (.038 + .24 * burst))
        })
      } else if (i === 2) {
        const step = (age < 1 ? age : visited ? 1 : .37 + hover * .3) * (course.length - 1)
        const before = Math.min(course.length - 2, Math.floor(step))
        const u = course[before][0] + (course[before + 1][0] - course[before][0]) * (step - before)
        const v = course[before][1] + (course[before + 1][1] - course[before][1]) * (step - before)
        polygon(g, [...course.slice(0, before + 1).flat(), u, v], null, '#b92719', 4)
        polygon(g, [...course.slice(0, before + 1).flat(), u, v], null, paper, 2)
        glow(g, u, v, 36, 32, '#ff8e12', power * .71)
        glint(g, u, v, 7 + power * 7, paper)
        fade(g, burst, () => {
          at(g, u, v, () => shape(g, 'M-4-4 Q-15-17 0-19 Q15-17 4-4 L0 0Z', '#ad2924', paper, 1.4))
          oval(g, u, v - 11, 3, 3, paper)
        })
      } else {
        const y = -68 - 8 * power - 29 * burst + 3 * Math.sin(t * 1.75)
        at(g, 3 * Math.sin(t), y, () => {
          skyLamp(g, power)
          glint(g, 0, -56, 5 + power * 13, paper)
        }, 1, .04 * Math.sin(t * 2.05))
        glow(g, 0, -40, 75, 32, '#ffc42a', .51 + power * .27)
        if (burst > 0) {
          for (let j = 0; j < 16; j++) {
            const u = Math.sin(j * 5.173) * 85
            glint(g, u, -49 - (73 + 62 * Math.cos(j)) * age, 6 * burst, paper)
          }
        }
      }
    })
  })
}

function fireflies(g: Pen, f: WorldFrame) {
  river(g, f)
  if (f.reduced) return
  for (let j = 0; j < 51; j++) {
    const x = j * 41.34 + 21 * Math.cos(f.t * .77 + j * 173)
    if (!onStage(f, x, 14)) continue
    const y = 294 + 214 * Math.sin(j * 9.22) + 12 * Math.sin(f.t * 1.3 + j)
    fade(g, .57 + .39 * Math.sin(f.t * 2.27 + j * 8.14), () => {
      glow(g, x, y, 11, 11, spring, .47)
      oval(g, x, y, 1.75, 1.47, paper)
    })
  }
  for (const x of [65, 359, 717, 1238, 1541, 1912]) {
    const k = (f.t * .4 + .04 * x) % 1
    fade(g, Math.sin(k * Math.PI) * .55, () => oval(g, x, 512, 39 * k, 6 * k, null, '#9bdcc4', 1.25))
  }
}

function flower(g: Pen, x: number, y: number, s: number, theta: number, cool = false) {
  at(g, x, y, () => {
    for (let j = 0; j < 8; j++) {
      at(g, 0, 0, () => shape(g, 'M0 0 L-7-13 1-21 8-14Z',
        cool ? j % 2 ? '#008574' : '#2bb699' : j % 2 ? '#ca191a' : '#ff7030', paper, 1.1), 1, j * tau / 8)
    }
    oval(g, 0, 0, 6, 6, amber, paper, 1.3)
    oval(g, 0, 0, 3.2, 3.2, '#872a20')
  }, s, theta)
}

function drumStand(g: Pen) {
  at(g, 526, 313, () => {
    for (const x of [-49, 49]) {
      const h = route.y(x + 526) - 327
      polygon(g, [x - 5, 17, x + 5, 16, x + 11, h + 4, x - 9, h + 4], across(g, x - 7, x + 8, ...wood), ink, 2)
      box(g, x - 12, h - 7, 23, 12, '#743027', 3)
      box(g, x - 11, h - 6, 23, 3, amber)
      oval(g, x, h + 5, 17, 4, '#250e20a3')
    }
    shape(g, 'M-62 5 Q-69 68 0 69 Q68 70 64 3 L53 11 Q38 53 0 51 Q-39 54-54 5Z',
      down(g, 8, 64, '#ac2313', '#481623', '#912d15'), amber, 2.6)
    for (let n = -3; n <= 3; n++)oval(g, n * 13, 60 - n * n * 1.67, 3, 3, goldGlow, '#411324', 1)
  })
}

const goldGlow = '#ffd861'
function beat(g: Pen, f: WorldFrame) {
  if (!onStage(f, 526, 149)) return
  const { active, age, emphasis, hits, burst } = signal(f.sights[0], f.reduced)
  const { time } = event(f)
  const beat = age < 2.3 ? Math.sin(age * 17) * Math.exp(-age * .65) : 0
  at(g, 526, 313, () => {
    glow(g, 0, -8, 117, 122, '#ff660d', .29 + emphasis * .42 + burst * .24)
    for (const sign of [-1, 1]) {
      at(g, sign * 32, 0, () => {
        g.scale(sign, 1)
        const v = Math.sin(time * 3.1 + sign) * .23
        at(g, 0, 0, () => {
          shape(g, 'M-8-18 C54 15 11 44 76 40 L64 47 76 54 Q38 65 23 35 T-8 4Z',
            down(g, -8, 55, '#93252f', '#fd8323', '#b00622'), '#ffb839')
          line(g, 'M8-2 Q28 7 29 24 Q36 51 68 49', paper, 1.2)
        }, 1, -v - burst * .65)
      })
    }
    at(g, 0, -4 + beat * 2.9, () => {
      oval(g, 0, 1, 62, 60, '#431321', ink, 3)
      oval(g, 0, -2, 60, 58, down(g, -59, 47, '#f17b3b', '#cd301b', '#8c171d', '#d52d1e'), amber, 2)
      oval(g, 0, -6, 53, 50, '#79251c', paper, 1.6)
      for (let n = 0; n < 26; n++) {
        const a = tau * n / 26
        oval(g, 56 * Math.cos(a), -3 + 53 * Math.sin(a), 2.5, 2.7, paper, '#633526')
      }
      oval(g, 0, -6, 47, 45, down(g, -51, 40, '#d69151', '#f8da7c', '#f09e46'), '#8b4427', 1.9)
      oval(g, 0, -6, 39, 37, null, '#bc5722', 2.3)
      // An eight-petal medallion rolls around its green centre on impact.
      flower(g, 0, -6, 1.65 + beat * .22, time * .11 + hits * .6 + burst * 2, active)
      if (active) glow(g, 0, -6, 43, 44, paper, .19 + burst * .39)
    }, 1 + beat * .058)
    for (const sign of [-1, 1]) {
      at(g, sign * 66, -11, () => {
        g.scale(sign, 1)
        const angle = age < 2.3 ? (.6 + .56 * Math.cos(age * 16 + sign * 1.4)) * Math.exp(-age * .37) : 0
        at(g, 0, 0, () => {
          line(g, 'M2 26 V-50', '#361724', 8)
          line(g, 'M2 26 V-50', '#e49247', 4.4)
          oval(g, 2, -53, 8.5, 10, '#f4a850', '#552726', 1.8)
          box(g, -3, -49, 10, 4, '#c6231d')
        }, 1, -.41 - angle - .2 * emphasis)
      })
      if (active) {
        const rise = burst * (33 + sign * 4)
        flower(g, sign * (67 + burst * 14), -43 - rise, .85, time * .26 + sign * burst * 3)
      }
    }
    if (burst > 0) {
      for (let n = 0; n < 5; n++) {
        const a = n * 1.37
        flower(g, 78 * Math.cos(a) * burst, -81 * burst + Math.sin(a) * 28, .38 * burst, a + age * 3)
      }
    }
  })
}

const canopy = stamp(-60, -61, 120, 52, g => eaves(g, 0, -26, .47, true), 1.65)

function skiff(g: Pen, raise: number, wave: number, beacon: string) {
  const timber = down(g, -39, 1, '#ff9644', '#9e3e21', '#491326', '#190d21')
  at(g, 0, -32, () => {
    box(g, -8, -100, 6, 100, across(g, -8, -2, ...wood), 1)
    line(g, 'M-81-5 L-5-89 92-5', '#e3923b', 1.6)
    at(g, -6, -90, () => {
      g.scale(1, .13 + .92 * raise)
      shape(g, 'M-3 0 Q-53-9-69 23 Q-92 53-66 80 Q-39 64-1 77Z',
        across(g, -80, -3, '#ffc24d', '#f66f22', '#c51f2c'), paper, 2)
      shape(g, 'M4-7 Q44-8 68 34 L76 74 Q39 63 2 78Z',
        across(g, 1, 79, '#ce3020', '#fb812d', '#ffdc60'), amber, 2)
      line(g, 'M-60 17 Q-32 4-4 10 M-76 32 Q-40 18-2 29 M-77 52 Q-47 37-4 44 M-70 69 Q-42 54-2 61 M4 10 Q44-2 57 17 M4 25 Q34 18 67 35 M4 45 Q36 31 72 52 M5 63 Q37 54 75 63',
        '#914524', 2.2)
      if (raise > .6) {
        oval(g, 30, 30, 18, 18, '#ca3421', paper, 1.5)
        shape(g, 'M20 34 Q29 20 42 20 Q36 39 20 34Z M24 35 L18 29 15 40Z', paper)
        flower(g, -39, 41, .89, .2, true)
      }
    }, 1, .029 * wave)
    shape(g, 'M-9-100 Q30-91 46-109 L41-96 58-96 Q33-84-7-89Z', '#e13321', amber, 1.2)
    for (const x of [-77, 67]) {
      box(g, x - 2, -53, 5, 56, ink)
      silk(g, x, -36, .55, x < 0)
    }
    box(g, -39, -23, 77, 25, '#923113', 2)
    for (let u = -34; u < 34; u += 12) {
      box(g, u, -24, 9, 17, down(g, -24, -7, amber, paper, '#ff9c31'))
      box(g, u + 4, -22, 1, 13, '#a74321')
    }
    canopy(g)
  })
  // Hooked bow, raised transom, bright cabin and pilot at the stern.
  shape(g, 'M-114-47 Q-90-27-58-31 H71 Q97-34 115-52 Q114-26 85-9 Q58 5-73 1 Q-104-6-114-47Z',
    timber, ink, 3)
  line(g, 'M-110-41 Q-99-24-66-26 H70 Q101-32 114-47 M-97-21 Q-67-14 63-17 Q87-17 103-28', goldGlow, 2.5)
  shape(g, 'M93-29 Q99-60 120-62 L110-53 127-52 114-41Z', '#d73b23', '#ffde7b', 2)
  oval(g, 111, -49, 3, 3, ivorySilk)
  for (let x = -69; x <= 71; x += 17)oval(g, x, -11, 4.2, 4.2, beacon, ink)
  at(g, -83, -43, () => {
    line(g, 'M-10 9 L-3-9 5 10', '#283640', 8)
    oval(g, -3, -16, 6, 8, '#d59352', ink)
    shape(g, 'M-18-19 L-3-29 13-19 Q0-16-18-19Z', '#a97530', ink)
    line(g, 'M-11-9 L-19-4', ink, 4)
    at(g, -16, -6, () => line(g, 'M0-18 L0 61', '#ce8b4f', 3.2), 1, .52 + wave * .26)
  })
}

const ivorySilk = '#ffea9b'
function boat(g: Pen, f: WorldFrame) {
  if (!onStage(f, 1100, 184)) return
  const { active, age, hits, emphasis, burst } = signal(f.sights[1], f.reduced)
  const { time, both } = event(f)
  const wave = Math.sin(time * 1.57)
  const sail = active ? .28 + .72 * Math.min(1, age * 1.5) : .05 + emphasis * .34
  const hue = active ? (hits % 2 ? '#ffdb69' : '#76fcf3') : '#de7540'
  at(g, 1100 + wave * (active ? 13 : 3), 390 + Math.cos(time * 2.5) * 2.7, () => {
    glow(g, 0, -45, 173, 137, both ? '#e55215' : '#ea931a', .26 + burst * .38 + emphasis * .23)
    for (let j = 0; j < 21; j++) {
      const u = Math.sin(j * 1.82 + time * .3) * 99
      oval(g, u, 5 + j % 9 * 3, 18 + Math.sin(j) * 12, .95, j % 3 ? '#ffd76d8a' : '#d2f5db9b')
    }
    skiff(g, sail, wave, hue)
    if (active) {
      for (const x of [-77, 67]) glint(g, x, -66, 4 + burst * 6, ivorySilk)
      for (let j = 0; j < 3; j++) {
        const k = wrap(.57 * time + j * .333, 1)
        fade(g, Math.sin(k * Math.PI) * .68, () => oval(g, 0, 9, 105 + k * 49, 16 * k, null, hue, 1.8))
      }
    }
  }, 1, wave * .027)
}

function koiLamp(g: Pen, t: number, pale: boolean) {
  const edgeInk = pale ? '#84ffef' : '#ffe192'
  const outline = pale ? '#14636d' : '#ba451c'
  const bodyColors = pale ? ['#13aab3', '#b8ffff', '#8ff6c1', '#008c9f'] : ['#ef3324', '#ff9629', '#ffe67f', '#fa5327']
  const finColors = pale ? ['#0f6870', '#0abb96', '#fffa99'] : ['#b40d27', '#ff7033', '#ffe675']
  const flutter = Math.sin(t * 3.43)
  glow(g, 0, 0, 169, 99, pale ? '#62e5cf' : '#ff9e1f', .34)
  at(g, -64, 3, () => {
    shape(g, 'M7-11 C-15-16-29-42-76-31 Q-47-21-31 0 C-51 8-62 31-88 38 Q-26 43 7 9Z',
      across(g, -90, 6, ...finColors), edgeInk, 2)
    line(g, 'M-6-6 Q-29-32-67-30 M-5-3 Q-29-22-48-21 M-5 7 Q-37 27-65 34 M-7 3 Q-37 16-46 22', outline, 1.65)
    line(g, 'M-24-3 Q-78-5-97 11 T-170 9 M-12 3 Q-61 29-98 25 Q-122 14-153 37', edgeInk, 2)
  }, 1, .19 * flutter)
  at(g, -18, -25, () => {
    shape(g, 'M-33 10 Q-49-25-7-33 L11-36 Q-3-25 13-18 L29-4Z',
      down(g, -36, 7, ...finColors), edgeInk, 2)
    line(g, 'M-22 5 L-29-17 M-9 3 L-11-29 M6 4 L2-19 M16 2 L11-11', outline, 1.7)
  }, 1, .15 * flutter)
  const flank = 'M-75-9 C-32-30-18-46 24-38 Q69-31 77-1 C56 24 14 52-40 27 Q-54 16-75 9Z'
  shape(g, flank, down(g, -38, 40, ...bodyColors), edgeInk, 2.5)
  clip(g, flank, () => {
    for (let i = -4; i <= 1; i++) {
      for (let n = -2; n <= 2; n++) {
        at(g, i * 17 + (n % 2) * 8, n * 15, () => {
          shape(g, 'M8-8 Q-16-12-13 0 Q-10 9 8 9Z',
            n === 0 ? '#fff69f83' : '#ffdc7153', outline, 1.3)
          line(g, 'M-9 1 Q-7 6 1 6', edgeInk, 1.6)
        })
      }
      at(g, i * 19, -1, () => line(g, 'M-3-42 Q-19 0-3 43', edgeInk, 1.8))
    }
  })
  shape(g, 'M21-37 Q66-34 77-2 Q62 21 26 32 Q44 5 21-37Z',
    down(g, -36, 39, ...finColors), edgeInk, 2)
  oval(g, 49, -11, 14, 14, ivorySilk, outline, 2)
  oval(g, 52, -11, 9, 9, ink, edgeInk, 1.7)
  oval(g, 55, -14, 3.1, 3.1, '#ffffff')
  line(g, 'M54 13 Q62 7 72 4 M66-2 Q102-25 93 5 Q86 14 87-1', outline, 3.1)
  line(g, 'M71 5 C108-21 89 30 118 12', edgeInk, 2.2)
  at(g, 21, 10, () => {
    shape(g, 'M2-4 Q-22-16-48 31 Q-17 32 2 8Z', across(g, -45, 0, ...finColors), edgeInk, 2.2)
    line(g, 'M0 0 L-37 24 M-11 13 Q-19 18-25 23', outline, 1.5)
  }, 1, .19 * flutter)
  for (const x of [-34, 10]) {
    at(g, x, 28, () => {
      line(g, 'M0 0 V19', edgeInk, 1.7)
      oval(g, 0, 20, 5, 5, '#ffd34f', paper)
      shape(g, 'M0 24 L5 39 -5 38Z', outline, amber)
    }, 1, .43 + flutter * .29)
  }
  glow(g, 3, 1, 67, 38, edgeInk, .35)
}

function parade(g: Pen, f: WorldFrame) {
  const { both, time, age } = event(f)
  if (!both) return
  const recent = f.sights[0].age < f.sights[1].age ? 526 : 1100
  const elapsed = Number.isFinite(age) ? age : time
  const origin = f.reduced ? 580 : recent - 157 + elapsed * 109
  for (let n = -1; n <= 2; n++) {
    const x = wrap(origin + n * 618 + 194, 2472) - 194
    if (!onStage(f, x, 253)) continue
    const y = 102 + 17 * Math.sin(x * .012 + time * .76 + n)
    at(g, x, y, () => koiLamp(g, time + n * 5.4, n % 2 !== 0), n % 2 ? .72 : 1.08, .13 * Math.cos(time * 1.74 + n))
    glint(g, x + 54, y - 22, 6 + Math.sin(time * 2) * 3, paper)
  }
  if (age < 5.4) {
    for (let j = 0; j < 6; j++) {
      const k = wrap(age * .47 + j * .37, 1), x = recent + Math.sin(j * 7.14) * 310, y = 144 + Math.cos(j * 4.2) * 74
      if (!onStage(f, x, 100)) continue
      fade(g, Math.sin(k * Math.PI) * .81, () => {
        const size = 54 + j % 3 * 14, hue = j % 3 === 1 ? '#ffc48b' : j % 3 === 2 ? '#87ffd0' : '#ffae33'
        glow(g, x, y, size * .74, size * .74, hue, .43 * (1 - k))
        at(g, x, y, () => {
          for (let i = 0; i < 21; i++) {
            const a = i * tau / 21, dr = size * Math.pow(k, .73) * (1 + .19 * Math.sin(i * 33 + j))
            const u = Math.cos(a) * dr, v = Math.sin(a) * dr
            g.beginPath()
            g.moveTo(u * .38, v * .38)
            g.quadraticCurveTo(u * .89, v * .89 + k * 7, u, v + k * k * 32)
            g.strokeStyle = hue + '91'; g.lineWidth = 1.2; g.stroke()
            oval(g, u, v + k * k * 32, 1.4, 1.7, i % 3 ? hue : paper)
            if (i % 3 === 0) oval(g, u * .76, v * .75 + 22 * k * k, 1.1, 1.1, paper)
          }
        })
      })
    }
  }
}
function river(g: Pen, f: WorldFrame) {
  const { both, time } = event(f)
  for (let n = 0; n < 9; n++) {
    const x = wrap(n * 267 + time * (14 + n % 3 * 6) + 30, 2403) - 30
    if (!onStage(f, x, 69)) continue
    const y = 516 + n % 3 * 19 + Math.sin(time * 1.3 + n) * 6
    at(g, x, y, () => {
      oval(g, -14, 2, 42, 4, null, '#b7e3ac6b', 1)
      glow(g, 0, 1, 35, 14, amber, .55)
      lotus(g, 0, 0, .71)
      oval(g, 0, -11, 3, 6, paper)
      glint(g, 0, -12, 4 + 1.7 * Math.sin(time * 3), paper)
    }, .9 + Math.sin(n) * .2)
  }
  for (const x of [51, 427, 633, 895, 1265, 1510, 1690, 2031]) {
    if (!onStage(f, x, 120)) continue
    const y = route.y(x)
    at(g, x, y + 27, () => {
      line(g, 'M-42 7 Q6 6 24-37 Q22-11 57-7', '#2b1321', 5)
      for (let n = 0; n < 9; n++) {
        const u = (n - 4) * 11
        const v = -5 - 11 * Math.cos(x + u)
        at(g, u, v, () => {
          shape(g, 'M0 10 Q-18 1 0-18 Q12-3 0 10Z', n % 2 ? '#116659' : '#398651', '#0e3b37')
          line(g, 'M0 7 L-1-11', '#9ce36c9e', 1.1)
        }, .78 + .25 * Math.sin(x + u), .28 + Math.sin(u) * 1.4)
      }
      flower(g, 12, -13, .58, time * .32, both)
      flower(g, -18, -6, .39, time * .27)
      for (let j = -1; j <= 1; j++) {
        const length = 15 + Math.sin(x + j * 19) * 8
        const u = j * 19
        polygon(g, [u, -1, u + 3, length], null, '#5da167', 1.25)
        oval(g, u - 1, length - 4, 3, 7, '#438356', undefined, 1, -.44)
        oval(g, u + 6, length, 3, 6, '#26754c', undefined, 1, .62)
      }
    })
  }
}
