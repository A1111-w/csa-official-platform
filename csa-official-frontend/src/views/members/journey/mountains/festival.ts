import { STOPS, randomSeed, type Pen, type World, type WorldFrame } from '../world'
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

export const festival: World = {
  title: '松亭灯市', accent: '#ffdf85', labels: [180, 193, 189, 136],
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
  box(g, 0, 455, 2100, 105, down(g, 455, 560, '#051f29', '#0a3d45', '#0a252e'))
  for (let i = 0; i < 850; i++) {
    const x = r(-32, 2110), y = r(460, 560), w = r(4, 76)
    polygon(g, [x, y, x + w, y + .56, x + w * .41, y + r(.51, 2)], i % 2 ? '#59ad952d' : '#040e2373')
  }
  for (let x = 94; x < 2230; x += 236) {
    glow(g, x, 507, 102, 96, '#ffc546', .24)
    for (let j = 0; j < 19; j++) {
      const u = x + r(-18, 18), v = r(478, 560), w = r(3, 28)
      oval(g, u, v, w, r(.41, 1.26), j % 4 ? '#ffa92850' : '#ffc764c4')
    }
    box(g, x - 25, 458, 50, 46, '#06111e', 4)
    box(g, x - 22, 458, 44, 42, across(g, x - 22, x + 22, '#774732', '#3a1920', '#180f17'))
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
  for (const [x, s] of [[-8, .98], [523, .57], [1029, .62], [1584, .69], [2074, 1.1]]) {
    pine(g, r, x, 398, s, x < 1020)
    for (let n = 0; n < 5; n++) crag(g, r, x + r(-77, 78), 410, r(38, 91), r(39, 81), rock, '#9aa055')
  }
  box(g, 0, 361, 2100, 9, down(g, 361, 370, '#e59c54', '#833723', '#371c20'))
  box(g, 0, 380, 2100, 7, down(g, 380, 387, '#a55c37', '#351925'))
  for (let x = 0; x < 2130; x += 59) {
    box(g, x - 4, 364, 8, 42, across(g, x - 4, x + 4, '#aa6b32', '#672725', '#371a22'))
    polygon(g, [x + 3, 370, x + 12, 370, x + 4, 378], '#8c4123')
    polygon(g, [x - 3, 370, x - 12, 370, x - 4, 378], '#793620')
  }
  for (let x = 94; x < 2210; x += 236) {
    box(g, x - 9, 348, 18, 55, across(g, x - 9, x + 9, ...wood))
    box(g, x - 13, 352, 26, 5, '#b7772f')
    if (STOPS.every(u => Math.abs(x - u) > 95)) lampPost(g, x, 354, .71)
  }
  box(g, 0, 399, 2100, 67, '#110e1a')
  let n = 0
  for (let x = -45; x < 2130; x += 59.2, n++) {
    const lean = 18 * Math.sin(x / 271)
    const plank = [x, 401, x + 57, 401, x + 58 + lean, 456, x + lean, 456]
    polygon(g, plank, down(g, 401, 456, n % 2 ? '#733727' : '#662f24', '#8b4830', '#502729'), '#27121d', 1.8)
    polygon(g, [x + 1, 402, x + 4, 402, x + lean + 2, 455], '#eca85a')
    for (let i = 0; i < 25; i++) {
      const y = r(402, 454), u = r(3, 53), h = r(3, 456 - y)
      const px = x + u + lean * (y - 401) / 55
      polygon(g, [px, y, px + lean * h / 55 + r(-3, 3), y + h, px + 2, y + 2], i % 3 ? '#2c101b73' : '#d784454f')
    }
    for (const u of [10, 47]) oval(g, x + u + lean, 449, 2.7, 1.8, '#371924', '#bc733d')
  }
  for (const x of STOPS) glow(g, x, 426, 175, 35, '#f7ae44', .51)
  for (let x = 94; x < 2210; x += 236) glow(g, x, 398, 99, 45, amber, .4)
  box(g, 0, 457, 2100, 25, down(g, 457, 482, '#a2532a', '#39181f', '#150f19'))
  box(g, 0, 456, 2100, 3, '#d88a47')
  box(g, 0, 467, 2100, 4, '#210e1d')
  for (let x = 94; x < 2210; x += 236) {
    box(g, x - 17, 459, 34, 22, down(g, 459, 481, '#aa6b2e', '#523025', '#7b4326'), 2)
    for (const u of [-9, 9]) oval(g, x + u, 468, 3, 3, '#45212a', '#c88b4b')
  }
  box(g, 0, 479, 2100, 34, down(g, 479, 513, '#05131fe5', '#04111c00'))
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
  for (const [x, y, w, dip] of [[0, 124, 192, 87], [390, 232, 307, 95], [874, 159, 322, 122], [1412, 172, 249, 93], [1908, 163, 210, 96]]) {
    for (const u of [x, x + w]) {
      box(g, u - 3, y - 5, 6, 406 - y, across(g, u - 3, u + 3, '#f1aa4b', '#8a3623', '#351d25'))
      oval(g, u, y - 6, 5, 6, '#a47124', '#ffcf5a')
      box(g, u - 5, y + 2, 10, 5, '#be7331')
      box(g, u - 6, 384, 12, 22, '#54271e', 2)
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
  for (let i = 0; i < STOPS.length; i++) {
    at(g, STOPS[i], 431, () => {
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
  STOPS.forEach((x, i) => {
    if (!onStage(f, x)) return
    const { t, age, burst, power, visited, hover } = light(f, i)
    at(g, x, 431, () => {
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
