import { trail } from '../trail'
import { bank, edge, event, signal, span, wrap } from './terrain'
import { randomSeed, type Pen, type World, type WorldFrame } from '../world'
import {
  across, at, box, cast, clip, cloud, down, fade, glint, glow, grain, light,
  line, onStage, oval, polygon, shape, tau, type Dice
} from './brush'
import { crown } from './garden'

const ink = '#0b1e2b'
const gold = '#ffb348'
const ivory = '#ffefba'
const paving = ['#849492', '#939898', '#617580', '#4d6875']
const leaf = ['#062733', '#0a3e43', '#176253', '#489366']
const rainy = ['#061b27', '#0c323f', '#1a4855', '#396c68']
const iron = ['#081422', '#355160', '#142535', '#0a1421']

function squall(g: Pen) {
  const r = randomSeed(1128)
  box(g, 0, 0, 2100, 560, down(g, 0, 267, '#0e273f', '#28526a', '#73a5a8'))
  glow(g, 814, 87, 432, 226, '#98c6bf', .39)
  for (let j = 0; j < 43; j++) {
    const x = r(-30, 2100), y = r(-40, 220)
    cloud(g, r, x, y, r(95, 423), r(14, 71), j % 3 ? '#061931' : '#94bdc2', r(.25, .67))
  }
  for (let layer = 0; layer < 3; layer++) {
    const profile = [0, 320]
    for (let x = 0; x <= 2100; x += 5) {
      const y = 135 + layer * 47 + Math.sin(x / 101 + layer) * 29 + Math.sin(x / 53 + layer) * 17
      profile.push(x, y + r(-7, 7))
    }
    profile.push(2100, 320)
    polygon(g, profile, down(g, 122 + layer * 37, 284, '#1d4660', '#39778b'))
    for (let i = 0; i < 170; i++) {
      const x = r(0, 2100), y = r(173, 290), h = r(6, 29)
      box(g, x, y, h, 42, '#1a455960')
      if (i % 5 === 0) box(g, x + 4, y + 5, 3, 4, '#ffdc8c86')
    }
  }
  grain(g, .052)
}

function grove(g: Pen, r: Dice, x: number, y: number, h: number, palette = rainy) {
  at(g, x, y, () => {
    const spread = r(.7, 1.2)
    g.scale(spread, 1)
    shape(g, 'M-10 1 Q-1-21-5-41 L-29-72 -18-68 -4-51 2-92 5-62 28-83 28-73 4-51 Q1-18 9 1Z',
      across(g, -8, 8, '#3b4948', '#151d27', '#08172a'))
    for (let j = 0; j < 6; j++) {
      const u = 27 * Math.cos(j * tau / 6), v = 22 * Math.sin(j * tau / 6)
      crown(g, r, u, v - 75, r(18, 35), r(18, 30), palette)
    }
    crown(g, r, 8, -90, 24, 19, palette)
  }, h / 100)
}

function arched(g: Pen, x: number, y: number, w: number, h: number, lit = true, trim = true) {
  at(g, x, y, () => {
    g.scale(w / 20, h / 40)
    const arch = 'M-10 0 V-26 C-10-44 10-44 10-26 V0Z'
    shape(g, arch, lit ? down(g, -40, 0, '#925139', '#ffd979', '#fff6af') : '#193b4e', '#574442', 2.7)
    if (trim) {
      line(g, 'M-11-21 V-28 C-11-44 11-44 11-28 V-21', '#dfc38a', 1.4)
      box(g, -13, -1, 26, 3, '#382834')
      box(g, -13, -1, 26, 1, '#ffe3a9')
    }
    line(g, 'M-4-36 V0 M4-36 V0 M-10-24 H10 M-10-12 H10', '#543639', 1.3)
    if (lit) glow(g, 0, -18, 29, 42, '#ffac46', .22)
  })
}

function tiles(g: Pen, x: number, y: number, width: number, h: number, slant: number) {
  const d = [x, y, x + slant, y - h, x + width - slant, y - h, x + width, y]
  polygon(g, d, down(g, y - h, y, '#c47961', '#914439', '#4f2833'), ink, 1.8)
  for (let u = 2; u < width; u += 5) {
    const a = x + slant + (width - 2 * slant) * u / width
    polygon(g, [x + u, y, a, y - h], null, '#552838', 2.1)
    polygon(g, [x + u + 1, y, a + 1, y - h], null, '#d991744d', 1.2)
  }
  for (let j = 1; j < h / 6; j++) {
    const v = y - j * 6, u = j * 6 * slant / h
    polygon(g, [x + u, v, x + width - u, v], null, '#512333ac', .95)
  }
  box(g, x, y - 2, width, 5, '#172c39')
  box(g, x, y - 2, width, 1.8, '#bbada1')
  box(g, x + slant, y - h - 2, width - 2 * slant, 4, '#623b3d')
  box(g, x + slant, y - h - 2, width - 2 * slant, 1.6, '#c39884')
}

function college(g: Pen, r: Dice, x: number, y: number, s: number) {
  at(g, x, y, () => {
    box(g, -253, -112, 506, 112, down(g, -112, 0, '#483f49', '#988b72', '#63575b'))
    for (let j = 0; j < 350; j++) {
      const u = r(-242, 233), v = r(-109, -4)
      box(g, u, v, r(5, 22), 3, j % 3 ? '#32263b26' : '#ffe5a522')
    }
    tiles(g, -271, -113, 542, 39, 39)
    for (let n = -5; n <= 5; n++) {
      const u = n * 43
      if (n % 2 === 0) {
        polygon(g, [u - 15, -121, u - 5, -153, u + 14, -122], '#432834')
        box(g, u - 10, -142, 20, 20, '#dac5a2')
        arched(g, u, -126, 11, 15, n !== 0)
        polygon(g, [u - 14, -139, u, -151, u + 14, -139], '#b1694b', ink, 2)
      }
      if (Math.abs(n) <= 1) continue
      box(g, u - 21, -111, 4, 107, '#412f38')
      box(g, u - 19, -111, 3, 107, '#b69a7a')
      for (let k = 0; k < 2; k++) arched(g, u, -65 + 50 * k, 21, 37, r() > .25)
    }
    for (const v of [-61, -8]) {
      box(g, -256, v, 512, 7, '#46333a')
      box(g, -256, v, 512, 2, '#e0bb80')
    }
    shape(g, 'M-78 0 V-130 L0-190 78-130 V0Z', down(g, -177, 0, '#998e83', '#dcc199', '#7f6757'), ink, 2)
    line(g, 'M-91-119 L0-195 91-119', ink, 10)
    line(g, 'M-91-120 L0-196 91-120', '#c57e64', 5)
    line(g, 'M-77-125 L0-183 77-125', '#e3c498', 2)
    for (const u of [-69, 67]) {
      box(g, u - 7, -142, 14, 140, across(g, u - 7, u + 7, '#604d4d', '#dec898', '#785a58'))
      box(g, u - 9, -145, 18, 7, '#b8a187')
      box(g, u - 7, -151, 14, 6, '#745449')
    }
    oval(g, 0, -157, 11, 11, '#714743', '#ebcb97', 2)
    oval(g, 0, -157, 7, 7, '#483746', '#e5aa6e', 2)
    for (let j = -1; j <= 1; j++) {
      arched(g, j * 33, -68, 25, 68 - Math.abs(j) * 18)
      arched(g, j * 33, -6, 29, 42, true, false)
      glow(g, j * 34, -7, 44, 39, gold, .36)
    }
    for (const v of [-57, -52]) box(g, -78, v, 156, 4, '#604944')
    for (let j = 0; j < 5; j++) {
      const w = 52 + j * 4
      box(g, -w, j * 3, 2 * w, 3, down(g, j * 3, j * 3 + 3, '#ffe1a1', '#7b5955', '#362b36'))
    }
  }, s)
}

function clock(g: Pen, x: number, y: number, radius: number, night = false) {
  at(g, x, y, () => {
    oval(g, 0, 0, 29, 29, '#3a3037', '#c49e69', 2)
    oval(g, 0, 0, 25, 25, down(g, -23, 21, ivory, '#ffefbd', '#edac50'), '#8a4a32', 2)
    if (night) glow(g, 0, 0, 65, 65, gold, .3)
    for (let j = 0; j < 12; j++) {
      at(g, 0, 0, () => box(g, -1, -23, 2, j % 3 ? 4 : 6, ink), 1, j * tau / 12)
    }
    line(g, 'M-13-9 L0 0 6-19', ink, 2.7)
    oval(g, 0, 0, 2.5, 2.5, ink)
  }, radius / 29)
}

function belfry(g: Pen, r: Dice, x: number, y: number, s: number) {
  at(g, x, y, () => {
    box(g, -44, -174, 74, 174, across(g, -44, 30, '#a7a596', '#ddc39c', '#a18e78'))
    box(g, 30, -174, 27, 174, across(g, 30, 57, '#685b5b', '#494454'))
    for (let k = 0; k < 150; k++) {
      const u = r(-44, 49), v = r(-167, -3)
      box(g, u, v, r(5, 11), r(1, 4), k % 2 ? '#fff5c331' : '#451c252e')
    }
    for (const u of [-43, 23, 52]) box(g, u, -178, 6, 181, '#877764')
    for (const v of [-175, -106, -91, -21]) {
      box(g, -47, v, 108, 7, '#493a40')
      box(g, -47, v, 81, 3, '#ffe1b8')
      box(g, 34, v, 27, 3, '#bc8e71')
    }
    for (const u of [-25, 6]) arched(g, u, -34, 13, 41, false)
    clock(g, -7, -138, 28, true)
    at(g, 43, -138, () => { g.scale(.47, 1); clock(g, 0, 0, 24) }, 1)
    box(g, -43, -219, 99, 45, across(g, -43, 56, '#cca478', '#edc083', '#88604e', '#3b3441'))
    for (let k = 0; k < 4; k++) arched(g, -32 + k * 25, -178, 14, 39, true, false)
    box(g, -51, -224, 115, 9, '#3f3742')
    box(g, -51, -224, 115, 4, '#c9b593')
    shape(g, 'M-54-224 L6-287 64-224Z', down(g, -286, -222, '#c69675', '#964a3d', '#763c3c'), ink, 2)
    shape(g, 'M7-285 L33-223 63-223Z', '#432939')
    for (let j = -4; j <= 3; j++) polygon(g, [7, -285, 6 + j * 14, -224], null, j > 1 ? '#99654f' : '#e8ad84', 1.3)
    box(g, 4, -300, 3, 18, '#222739')
    oval(g, 5.5, -297, 4.8, 5.3, gold, ivory)
    glow(g, 6, -295, 16, 21, gold, .52)
    for (const u of [-53, -34, 29, 61]) {
      box(g, u - 3, -238, 7, 16, '#635456')
      oval(g, u, -241, 3.5, 5, '#a58d6d')
    }
  }, s)
}

function colonnade(g: Pen, x: number, y: number, n: number, s: number) {
  at(g, x, y, () => {
    const width = n * 48
    box(g, 0, -63, width, 63, '#574d4f')
    for (let i = 0; i < n; i++) {
      at(g, 48 * i, 0, () => {
        shape(g, 'M3 0 V-28 Q3-51 24-51 Q45-51 45-28 V0Z', down(g, -50, 0, '#192633', '#343033', '#75593f'), '#d5b888', 2.4)
        box(g, -4, -57, 8, 57, across(g, -4, 4, '#574c50', '#dbc396', '#805e50'))
        box(g, -6, -36, 12, 4, '#ead3a7')
        box(g, -6, -7, 12, 5, '#9d7758')
        box(g, 23, -51, 2, 17, ink)
        box(g, 20, -38, 8, 11, ivory, 2)
        glow(g, 24, -34, 25, 31, gold, .77)
        glow(g, 24, 0, 27, 7, gold, .7)
      })
    }
    tiles(g, -7, -58, width + 14, 22, 14)
    box(g, -5, 1, width + 10, 8, '#182e36')
    box(g, -5, 1, width + 10, 2, '#c7b188')
  }, s)
}

const shore = 279
function district(g: Pen) {
  const r = randomSeed(671)
  for (let x = 0; x < 2100; x += r(78, 143)) grove(g, r, x, 277, r(71, 145))
  for (const [x, y, s] of [[95, 254, .86], [455, 233, .52], [955, 212, .56], [1231, 237, .74], [1602, 231, .5], [2010, 241, .88]]) {
    college(g, r, x, y, s)
  }
  for (let x = 0; x < 2100; x += r(87, 181)) grove(g, r, x, 280, r(68, 122))
  for (const [x, y, s] of [[-67, 268, .69], [824, 264, .8], [1512, 262, .99], [2258, 249, .78]]) college(g, r, x, y, s)
  for (const [x, s] of [[651, .81], [1764, .71]]) belfry(g, r, x, 265, s)
  colonnade(g, 84, 269, 15, .78)
  colonnade(g, 960, 269, 13, .73)
  colonnade(g, 1640, 269, 15, .7)
  box(g, 0, 272, 2100, 8, '#102d39')
  box(g, 0, 273, 2100, 2, '#7f9c8b')
  for (const [x, h] of [[47, 183], [203, 128], [229, 86], [497, 108], [546, 116], [625, 69], [734, 52],
  [937, 134], [1130, 106], [1206, 164], [1271, 67], [1392, 97], [1669, 113], [1773, 69], [1864, 122], [1973, 177]]) grove(g, r, x, 272, h, leaf)
  // Copy the distant shoreline once, then displace thin reflected strips below it.
  const bank = document.createElement('canvas')
  bank.width = 2100
  bank.height = shore
  const image = bank.getContext('2d')
  if (image) {
    // Gallery posters crop the shore before painting. Undo that offset as well
    // as the resolution scale, so the reflected lights stay below their windows.
    image.setTransform(g.getTransform().inverse())
    image.drawImage(g.canvas, 0, 0)
  }
  box(g, 0, shore, 2100, 192, down(g, shore, 442, '#225368', '#073343', '#175469'))
  fade(g, .45, () => {
    for (let y = 0; y < 135; y += 2) {
      const u = r(-3, 3) * (1 + y / 25)
      g.drawImage(bank, 0, shore - y * 1.45 - 4, 2100, 4, u, shore + y, 2100, 2.4)
    }
  })
  box(g, 0, shore, 2100, 158, down(g, shore, 424, '#09233700', '#0c3c50bb'))
  for (let i = 0; i < 1680; i++) {
    const x = r(-48, 2100), y = r(280, 411)
    box(g, x, y, r(3, 51), r(.38, 1.5), i % 4 ? '#bbdfd229' : '#07303d8c')
  }
  for (const x of [126, 404, 563, 644, 783, 876, 987, 1068, 1355, 1494, 1553, 1772, 1875, 2020]) {
    glow(g, x, 295, r(25, 57), 77, gold, .23)
    for (let j = 0; j < 27; j++) {
      const u = x + r(-12, 12), y = r(282, 371)
      oval(g, u, y, r(2, 16), r(.4, 1.2), j % 5 ? '#ffc87551' : '#fce2a6a8')
    }
  }
  for (let j = 0; j < 14; j++) cloud(g, r, r(0, 2100), r(212, 312), r(176, 410), r(29, 80), '#54899b', .34)
  grain(g, .062)
}

const route = trail([286, 865, 1267, 1847], [
  [0, 370], [395, 370], [711, 458], [971, 458], [1088, 413],
  [1160, 420], [1394, 420], [1516, 462], [1584, 462], [1731, 406], [1980, 406], [2100, 431],
], 'water')

export const campus: World = {
  trail: route,
  sights: [
    { x: 567, y: 292, rx: 109, ry: 72, name: '招呼校车', result: '校车进站，车门打开，站灯变绿' },
    { x: 1556, y: 345, rx: 78, ry: 60, name: '摇响车铃', result: '车轮飞转，骑手沿湖穿行' },
  ],
  duet: '雨霁长虹',
  title: '雨夜钟楼', accent: '#91edec', labels: [135, 133, 140, 154],
  sky: squall, scenery: district,
  deck: quayside,
  air: street,
  animate: shelter,
  foreground: rain,
}

const lamps = [89, 405, 746, 1036, 1443, 1695, 2018]

function lamppost(g: Pen, x: number, y: number, s: number) {
  at(g, x, y, () => {
    cast(g, 0, 0, 18)
    box(g, -4, -137, 8, 135, across(g, -4, 4, ...iron))
    box(g, -9, -37, 18, 36, across(g, -9, 9, ...iron), 3)
    box(g, -14, -7, 28, 9, across(g, -14, 14, ...iron), 2)
    for (const v of [-35, -30, -13, -122, -127]) box(g, -8, v, 16, 3, '#9e7241')
    line(g, 'M0-75 Q-1-98 20-101 Q32-108 19-114 Q12-116 14-109 M0-75 Q1-98-20-101 Q-32-108-19-114 Q-12-116-14-109', ink, 3.7)
    shape(g, 'M-12-132 L-20-174 H20 L12-132Z',
      across(g, -20, 20, '#ff770f', '#ffdb71', '#fffce0', '#ffe883', '#ffb02d'), ink, 3.5)
    shape(g, 'M-25-174 Q-7-183 0-193 Q10-183 25-174Z', across(g, -23, 26, ...iron), ink, 2)
    box(g, -24, -176, 48, 4, ink, 2)
    oval(g, 0, -193, 4, 6, ink, '#c5954d')
    line(g, 'M-6-174 L-4-133 M7-174 L5-133 M-15-134 H15', '#482d24', 2.3)
    box(g, -14, -134, 28, 6, ink, 1)
    glow(g, 0, -152, 90, 105, gold, .32)
    glow(g, 0, -152, 41, 49, '#ffe36b', .61)
    shape(g, 'M-17-137 L-89-1 H93 L17-137Z', down(g, -137, -1, '#ffbe5722', '#ffcb5810', '#ffcc5600'))
    glow(g, 0, -4, 101, 17, '#ffb33d', .51)
  }, s)
}

function balustrade(g: Pen, x: number) {
  const y = route.y(x) - 41
  const v = route.y(x + 66) - 41
  at(g, x, y, () => {
    g.transform(1, (v - y) / 66, 0, 1, 0, 0)
    box(g, -3, -53, 6, 57, across(g, -3, 3, ...iron))
    oval(g, 0, -53, 5, 5, ink, '#a09563')
    for (let i = 1; i < 4; i++)box(g, 16 * i - 1, -41, 2.6, 42, ink)
    line(g, 'M0-46 H66 M0-10 H66', ink, 4)
    line(g, 'M0-48 H66', '#b9b6a6', 1.3)
    line(g, 'M0-30 Q17-7 33-33 Q48-7 66-30 M0-12 Q16-38 33-10 Q49-38 66-12', ink, 2.3)
    oval(g, 33, -22, 8, 13, null, '#123d47', 2.3)
    shape(g, 'M33-27 L36-22 33-17 30-22Z', '#c39145')
  })
}

function gallery(g: Pen, x: number, y: number) {
  // Glazed canopy over the path from the library to the hall. Leading and
  // wet panes have separate highlights under the old copper ridge.
  at(g, x, y, () => {
    for (const u of [-109, 108]) {
      box(g, u - 7, -220, 15, 217, across(g, u - 7, u + 8, ...iron))
      box(g, u - 12, -32, 24, 34, across(g, u - 12, u + 12, '#927858', '#5b4e41', '#253447'))
      for (const v of [-211, -190, -44, -32]) box(g, u - 10, v, 21, 5, '#be905a', 2)
      box(g, u - 8, -155, 16, 31, down(g, -155, -126, '#be6a2f', ivory, '#cf8942'), 3)
      glow(g, u, -140, 59, 65, gold, .62)
      line(g, 'M' + u + ' -156 v-47', ink, 2)
    }
    const roof = 'M-139-187 Q0-293 139-187Z'
    shape(g, roof, down(g, -245, -187, '#597d8899', '#669b8d94', '#1d3248c9'), ink, 5)
    clip(g, roof, () => {
      for (let u = -112; u <= 120; u += 22) {
        polygon(g, [u, -183, u + 25, -260], null, ink, 2.9)
        polygon(g, [u + 3, -183, u + 28, -260], null, '#d3e9d0b7', 1.1)
      }
      line(g, 'M-108-187 Q0-265 112-187 M-81-187 Q0-238 81-187', ink, 2.2)
    })
    box(g, -139, -189, 278, 8, across(g, -139, 139, '#674d35', '#c28d57', '#342a2c'), 3)
    for (const sign of [-1, 1]) {
      at(g, 0, 0, () => {
        g.scale(sign, 1)
        line(g, 'M110-141 Q105-180 62-181 Q90-179 90-158 Q91-148 80-150 Q71-153 79-160', ink, 4)
      })
    }
    for (let i = -4; i <= 4; i++) {
      const u = i * 20
      oval(g, u, -178, 3.2, 4, ivory)
      glow(g, u, -176, 19, 21, gold, .46)
    }
  })
}

function walk(g: Pen, r: Dice) {
  for (let x = 0; x < 2100; x += 66) {
    if ((x < 396 || x >= 726) && (x < 1400 || x >= 1716)) balustrade(g, x)
  }
  bank(g, route, -41, down(g, 312, 560, '#526e7a', '#36596c', '#173445', '#113449'))
  // Individual wet slabs narrow with distance. Corners sample the changing
  // grade independently to keep their outer joints continuous on each slope.
  for (const [level, h, step] of [[-39, 15, 57], [-23, 24, 81], [2, 26, 105], [29, 28, 120]]) {
    for (let x = -31; x < 2100; x += step) {
      const right = x + step, y = route.y(x) + level, v = route.y(right) + level
      const c = paving[Math.floor(r(0, paving.length))]
      const w = right - Math.cos(right / 173) * 9, u = x - Math.cos(x / 173) * 9
      polygon(g, [x, y, right, v, w, route.y(w) + level + h, u, route.y(u) + level + h], c + '61', '#082839', 1.8)
      polygon(g, [x + 3, y + 1, right - 2, v + 1, right - 6, v + 2, x + 8, y + 4], '#bdcec782')
      for (let j = 0; j < 19; j++) {
        const a = r(1, step), b = r(1, h), u = x + a, v = route.y(u) + b + level
        polygon(g, [u, v, u + r(3, 28), v - 1, u - r(4, 13), v + 1], j % 2 ? '#44849e6a' : '#aecbc445')
      }
    }
  }
  edge(g, route, -41, '#749eab', 4)
  edge(g, route, 55, '#102c41', 7)
  edge(g, route, 53, '#8ea6a4', 2)
  for (const x of [...lamps, ...route.stops]) {
    const y = route.y(x)
    const c = lamps.includes(x) ? gold : x === route.stops[0] ? '#ff4141' : ivory
    glow(g, x, y - 18, 106, 36, c, .43)
    glow(g, x, y + 45, 67, 78, c, .29)
    for (let i = 0; i < 69; i++) {
      const u = x + r(-37, 37), v = y + r(-24, 94)
      box(g, u, v, r(3, 20), r(.35, 2.2), c + (i % 3 ? '40' : '89'))
    }
  }
  for (let i = 0; i < 63; i++) {
    const x = r(-20, 2120), y = route.y(x) + r(16, 109), w = r(12, 68), h = w * r(.08, .17)
    oval(g, x, y, w, h, '#10486879', '#c0edd847', 1.06)
    box(g, x - w * .35, y + h, w * .77, 1.13, '#c9ffeb75')
  }
  for (let x = 0; x < 2100; x += 17) {
    const y = route.y(x) + r(57, 130)
    const h = r(15, 51)
    for (let k = 0; k < 8; k++) {
      const u = x + r(-8, 8)
      polygon(g, [u - 3, y, u + r(-28, 28), y - r(9, h), u + 3, y], k % 3 ? '#174450' : '#1e5e55')
    }
  }
  for (const x of lamps) lamppost(g, x, route.y(x) - 36, x === 1036 ? 1.07 : .89)
  gallery(g, 864, route.y(864) - 26)
  for (const x of [1459, 1668]) {
    const y = route.y(x) - 37
    box(g, x - 7, y - 58, 14, 61, across(g, x - 7, x + 7, ...iron), 3)
    box(g, x - 8, y - 52, 16, 5, ivory)
    box(g, x - 10, y - 5, 20, 7, '#182430', 2)
  }
}

function reflections(g: Pen) {
  const copy = document.createElement('canvas')
  copy.width = 2100; copy.height = 560
  const pen = copy.getContext('2d')
  if (!pen) return
  pen.setTransform(g.getTransform().inverse())
  pen.drawImage(g.canvas, 0, 0)
  for (const x of [...route.stops, ...lamps]) {
    const w = lamps.includes(x) ? 51 : 88
    const y = route.y(x)
    for (let j = 0; j < 39; j++) {
      const u = Math.cos(j * 9.31) * j * .22
      fade(g, .35 * (1 - j / 42), () => g.drawImage(copy, x - w, y - 8 - j * 4.7, w * 2, 4.8, x - w + u, y + 6 + j * 2.2, w * 2, 2.5))
    }
  }
}

function hydrangea(g: Pen, r: Dice, x: number, y: number, s: number) {
  at(g, x, y, () => {
    for (let i = 0; i < 37; i++) {
      const u = r(-43, 43), v = r(-31, -6), tilt = r(-1.5, 1.5)
      at(g, u, v, () => {
        shape(g, 'M0 7 Q-15-8 0-20 Q15-3 0 7Z', down(g, -20, 7, i % 2 ? '#367d64' : '#376854', '#0a2a2f'))
        line(g, 'M0-18 V5 M0 0 L4-8', '#94d5a14d')
      }, r(.8, 1.3), tilt)
    }
    for (let j = 0; j < 4; j++) {
      const u = -33 + j * 21, v = r(-38, -18)
      oval(g, u, v, 13, 11, '#2a4058')
      for (let i = 0; i < 39; i++) {
        const a = r(0, tau), b = r(0, 12)
        oval(g, u + b * Math.sin(a), v + b * Math.cos(a), r(1.7, 3.6), r(1.8, 3.5),
          Math.cos(a) > .47 ? '#436294' : i % 3 ? '#849ed5' : '#e3e4e6', undefined, 1, a)
      }
    }
  }, s)
}

function promenade(g: Pen) {
  const r = randomSeed(822)
  walk(g, r)
  for (const x of [11, 398, 672, 838, 998, 1421, 1690, 1954, 2064]) hydrangea(g, r, x, route.y(x) - 33, r(.59, 1.08))
  for (const x of [-7, 65, 426, 525, 998, 1097, 1514, 1883, 2025, 2095]) hydrangea(g, r, x, 576, r(.99, 1.7))
  for (const x of [-4, 2104]) {
    at(g, x, route.y(x) - 13, () => {
      if (x > 0) g.scale(-1, 1)
      shape(g, 'M-18 0 Q9-114-22-248 Q-51-339 54-433 H110 Q8-335 16-244 Q45-88 51 0Z',
        across(g, -26, 62, '#14272e', '#10212a', '#332d2b', '#0b1c26'))
      shape(g, 'M0-264 Q33-346 93-339 Q127-344 188-401 Q138-322 98-322 Q47-327 6-218Z', '#13202b')
      for (let j = 0; j < 20; j++) {
        const u = r(0, 222)
        crown(g, r, u, -419 + r(-38, 41), r(36, 94), r(32, 87), rainy)
      }
    })
  }
  box(g, 0, 483, 2100, 77, down(g, 483, 560, '#06192c00', '#05172898'))
}

function bench(g: Pen) {
  cast(g, 4, 0, 98)
  for (const x of [-63, 66]) {
    at(g, x, 0, () => {
      shape(g, 'M-8-4 L-4-40 -9-81 1-81 7-42 7-3 12 0 H-12Z', '#172130', '#505764', 1.3)
      oval(g, -3, -86, 6, 6, '#a16a39', ink, 1.8)
      line(g, 'M-11-2 Q10-26-2-37 Q-19-38-7-28', ink, 3)
    })
  }
  for (let i = 0; i < 3; i++) {
    const y = -82 + i * 12
    box(g, -77, y, 156, 10, down(g, y, y + 10, '#d59764', '#9b4d2e', '#682a28', '#301a24'), 2)
    for (const u of [-65, 65]) oval(g, u, y + 4, 1.8, 1.8, '#c59f66', ink)
  }
  shape(g, 'M-77-46 L73-46 88-33 -87-33Z', down(g, -46, -33, '#674132', '#a46243', '#da9668'), ink, 1.6)
  box(g, -87, -33, 176, 8, down(g, -33, -25, '#ac6537', '#532123', '#1d1a28'), 2)
  for (const x of [-76, 76]) {
    at(g, x, 0, () => {
      line(g, 'M-5-31 Q-8-60 6-59 Q21-59 11-42 L7-32', ink, 5)
      line(g, 'M-6-53 Q0-62 11-57', '#779392', 1.7)
    })
  }
  at(g, -42, -38, () => {
    shape(g, 'M-16-20 Q-12-39-3-38 Q8-38 13-21', null, '#41252a', 4)
    box(g, -22, -26, 41, 28, across(g, -22, 21, '#78301f', '#bf7843', '#65342e'), 4)
    box(g, -24, -27, 45, 13, down(g, -27, -15, '#d87f46', '#934032', '#592622'), 4)
    for (const x of [-14, 6]) {
      box(g, x, -27, 5, 23, '#592d25', 2)
      box(g, x - 1, -15, 7, 6, '#edbd69', 1)
    }
  })
  for (let j = 0; j < 2; j++) {
    const x = 31 + j * 5, y = -46 - j * 8
    box(g, x, y, 31, 8, j ? '#385352' : '#842220', 1)
    box(g, x + 3, y + 2, 28, 4, '#ffe0a7')
  }
}

function umbrella(g: Pen, tilt: number) {
  at(g, 14, -39, () => {
    line(g, 'M0-103 V-13 Q0 0-9-2 Q-15-2-15-12', ink, 6)
    line(g, 'M-1-103 V-13 Q-2-3-8-4', '#c79a6b', 2.4)
    line(g, 'M0-99 V-127', ink, 4)
    oval(g, 0, -127, 3, 5, '#c68952')
    const cloth = 'M-77-75 Q-67-111-7-120 Q0-125 7-120 Q67-111 77-75 Q61-84 46-73 Q22-84 0-72 Q-24-84-46-73 Q-61-83-77-75Z'
    shape(g, cloth, down(g, -120, -74, '#ff7861', '#e6252b', '#ad0720'), '#531226', 2)
    clip(g, cloth, () => {
      shape(g, 'M0-121 Q-37-114-47-71 L-76-73 Q-59-104-27-113Z M0-121 V-72 H46 Q32-112 0-121Z',
        down(g, -119, -72, '#ff8474', '#fd3c38', '#e10c23'))
      shape(g, 'M0-120 Q50-103 56-78 L81-71 Q68-114 0-120Z', '#9b1427')
      line(g, 'M-71-87 Q-56-89-47-83 Q-25-91 0-81 Q22-92 46-83 Q63-93 78-84', '#ffafb06b', 2)
      line(g, 'M0-120 V-70 M0-120 Q-34-108-46-73 M0-120 Q34-108 46-73', '#950f22', 1.6)
      line(g, 'M-65-94 Q-46-112-11-115 M-2-119 Q-33-104-37-87', '#ff9a71', 2)
      for (let j = 0; j < 28; j++) {
        const u = (j * 51) % 138 - 69, v = -119 + (j * 17) % 37
        oval(g, u, v, 2.2, .83, '#ffc8ae8c', undefined, 1, -.41)
      }
    })
    for (const u of [-76, -46, 0, 46, 76]) oval(g, u, -74, 2, 2.3, ivory)
  }, 1, tilt)
}

const wetRoute = [[-46, -74], [-49, -110], [-24, -125], [2, -106], [9, -81], [36, -82], [49, -114]]
function directions(g: Pen) {
  cast(g, 0, 0, 94)
  for (const x of [-69, 69]) {
    box(g, x - 9, -151, 18, 147, across(g, x - 9, x + 9, ...iron))
    box(g, x - 12, -20, 24, 18, across(g, x - 12, x + 12, '#608084', '#98a19b', '#39475a'), 2)
    box(g, x - 17, -7, 34, 8, '#263646', 2)
    box(g, x - 14, -22, 28, 5, '#b38950')
  }
  box(g, -86, -155, 172, 105, down(g, -155, -48, '#386566', '#1e3643', '#12303b'), 6)
  box(g, -80, -151, 160, 96, '#bd8b50', 4)
  box(g, -78, -148, 156, 91, '#18404b', 3)
  const chart = 'M-70-141 H70 V-63 H-70Z'
  shape(g, chart, '#216564', '#042937', 2)
  clip(g, chart, () => {
    for (let x = -63; x < 70; x += 13) box(g, x, -145, 1, 84, '#a2ced534')
    for (let y = -139; y < -63; y += 11) box(g, -71, y, 144, 1, '#a2ced534')
    shape(g, 'M-24-60 C-30-83 24-94 18-113 Q12-121 14-144 H28 Q32-119 31-111 Q30-97 1-75 V-59Z', '#66b9c6')
    line(g, 'M-56-80 H59 M-48-111 H60 M-46-143 V-67 M10-139 V-75 M36-139 V-68 M-59-75 L7-118 31-133', '#cab27c', 4.4)
    for (const [u, v, a, b] of [[-65, -128, 11, 30], [-39, -135, 19, 15], [-12, -136, 13, 16], [-30, -102, 20, 14], [20, -101, 11, 12], [36, -134, 25, 13], [48, -101, 18, 27]]) {
      box(g, u, v, a, b, '#122b3c', 1.5)
      box(g, u + 1, v - 3, a - 2, b - 3, '#f1c797', 1)
      box(g, u + 4, v, a - 7, b - 9, '#905352', 1)
    }
    polygon(g, wetRoute.flat(), null, '#102438', 4)
    for (const [u, v] of wetRoute) oval(g, u, v, 3, 3, '#f2c767', ink)
    shape(g, 'M-41-142 L-24-142 -57-62 -73-62Z M30-142 H36 L-2-61 H-8Z', '#dafdf72d')
  })
  for (const x of [-83, 83]) {
    box(g, x - 9, -105, 18, 36, '#102733', 4)
    box(g, x - 5, -101, 10, 27, across(g, x - 5, x + 5, '#f7a144', ivory, '#ffc862'), 3)
    glow(g, x, -87, 34, 49, gold, .63)
  }
  shape(g, 'M-98-149 L-76-171 73-171 98-149Z', down(g, -171, -150, '#47706b', '#2b4955', '#071e2b'), ink, 2.2)
  for (let i = -7; i <= 7; i++) polygon(g, [i * 10, -169, i * 12, -153], null, '#69918a', 1.4)
  box(g, -96, -152, 192, 5, '#d6ab72')
  oval(g, 0, -160, 15, 15, '#274447', '#edc575', 2)
  shape(g, 'M0-173 L4-163 11-160 4-157 0-147 -3-157 -12-160 -4-163Z', ivory)
}

function shelves(g: Pen, r: Dice, w: number, h: number, paint: string[]) {
  box(g, -w, -h, 2 * w, h, '#492831')
  for (let v = -h + 21; v <= 0; v += 24) {
    for (let x = -w + 1; x < w - 5;) {
      const color = paint[Math.floor(r(0, paint.length))]
      const thick = r(4, 8), high = r(13, 21)
      box(g, x, v - high, thick, high, color, 1)
      box(g, x + 1, v - high + 3, thick - 2, 2, '#efcd82')
      box(g, x, v - 2, thick, 1, '#f3c783')
      box(g, x, v - high, 1, high, '#361c2c9a')
      x += thick
    }
    box(g, -w, v, 2 * w, 4, '#44222b')
    box(g, -w, v, 2 * w, 1.4, '#c58c4a')
  }
}

function library(g: Pen) {
  const r = randomSeed(513)
  cast(g, 0, -1, 93)
  box(g, -73, -144, 146, 132, down(g, -144, -12, '#733931', '#935448', '#593535'))
  for (let j = 0; j < 12; j++) {
    const y = -144 + j * 11
    for (let u = -71; u < 68; u += 23) {
      box(g, u, y, 22, 10, j % 2 ? '#622e31' : '#98453b')
      box(g, u, y, 22, 1.6, '#d68e6f')
    }
  }
  const door = 'M-46-13 V-87 Q-45-139 0-139 Q45-139 46-87 V-13Z'
  shape(g, door, down(g, -137, -12, '#ee9141', '#fff5ab', '#de7f37'), '#e6cc9d', 8)
  clip(g, door, () => {
    at(g, 0, -37, () => shelves(g, r, 39, 73, ['#8a4934', '#57333a', '#75744d', '#b36a39', '#7d3730']))
    shape(g, 'M-47-115 L-34-107 -34-33 -48-14Z M47-115 L34-107 34-33 48-14Z', '#533236')
    line(g, 'M-42-86 H42 M0-139 V-84 M-33-126 L0-84 33-126', '#6c3428', 3)
    box(g, -50, -87, 100, 6, '#ca9d70')
    glow(g, 0, -45, 63, 81, gold, .53)
    shape(g, 'M-15-38 L-10-50 Q-4-53 0-49 Q6-53 11-50 L17-38Z', ivory)
  })
  for (const sign of [-1, 1]) {
    const x = sign * 63
    box(g, x - 10, -144, 20, 132, across(g, x - 10, x + 10, '#8a7367', '#f1ce91', '#a08677', '#4c4351'))
    box(g, x - 15, -38, 30, 31, down(g, -38, -7, '#d5a471', '#6c5051'))
    for (const u of [-12, -132, -43]) {
      box(g, x - 14, u, 28, 6, down(g, u, u + 6, ivory, '#b68258', '#5e4b4e'))
    }
    box(g, x - 18, -145, 36, 14, down(g, -145, -131, ivory, '#846859'))
    for (let i = -1; i <= 1; i++) box(g, x + i * 6, -114, 2, 64, '#71464a75')
    oval(g, x, -103, 9, 14, '#803823', '#ecad56')
    oval(g, x, -102, 6, 11, ivory)
    glow(g, x, -106, 37, 56, gold, .66)
  }
  shape(g, 'M-86-143 L0-211 86-143Z', down(g, -207, -144, '#d0865a', '#71372c'), '#e4bf8c', 3)
  line(g, 'M-92-139 L0-211 92-139', ink, 8)
  line(g, 'M-92-140 L0-212 92-140', '#ba6862', 4)
  line(g, 'M-83-138 L0-201 83-138', '#f4c993', 3)
  box(g, -86, -147, 172, 8, down(g, -147, -139, '#d3a16a', '#622e35'))
  clock(g, 0, -168, 21, true)
  for (let j = 0; j < 4; j++) {
    const y = -22 + j * 6, w = 79 + 6 * j
    box(g, -w, y, w * 2, 7, down(g, y, y + 7, '#f6d593', '#977053', '#5f4742', '#382737'))
  }
  for (const u of [-81, 81]) {
    hydrangea(g, r, u, -6, .4)
    for (let j = 0; j < 21; j++) {
      const x = u + r(-8, 13)
      const y = -130 + r(-8, 74)
      oval(g, x, y, r(2, 5), r(3, 8), j % 2 ? '#185f4c' : '#497948', undefined, 0, r(-.7, .7))
    }
  }
}

function readingNook(g: Pen) {
  const r = randomSeed(297)
  cast(g, 0, -2, 89)
  box(g, -74, -159, 148, 152, across(g, -74, 74, '#6c372c', '#c47245', '#6b382f'))
  for (let j = 0; j < 8; j++) {
    const y = -147 + j * 18
    box(g, -74, y, 148, 3, '#3f2429')
    box(g, -74, y + 3, 148, 1, '#f1ae69')
  }
  box(g, -59, -142, 118, 102, '#533438', 3)
  box(g, -54, -138, 108, 92, down(g, -138, -46, '#763531', '#ffe38e', '#f9ca80'))
  at(g, 0, -47, () => {
    fade(g, .7, () => shelves(g, r, 54, 73, ['#953320', '#285847', '#fdc147', '#446979']))
    box(g, -53, -92, 106, 90, '#ffbb5d64')
  })
  for (const x of [-52, -19, 15, 48]) box(g, x, -138, 5, 96, '#553033')
  for (const y of [-112, -78]) box(g, -54, y, 108, 4, '#79412b')
  for (const sign of [-1, 1]) {
    const u = sign * 71
    box(g, u - 13, -141, 26, 99, '#062e39', 2)
    for (let j = 0; j < 13; j++) {
      const v = -137 + j * 7
      box(g, u - 10, v, 20, 5, down(g, v, v + 5, '#83ae96', '#285d61', '#133d49'))
    }
    oval(g, u, -89, 4, 4, '#b27e45', ink)
  }
  box(g, -89, -45, 178, 10, down(g, -45, -35, '#dab177', '#a8693f', '#412533'), 3)
  box(g, -87, -9, 174, 11, down(g, -9, 2, '#a57048', '#45363b', '#0d2435'), 3)
  tiles(g, -99, -151, 198, 40, 29)
  box(g, -86, -148, 172, 7, '#492530')
  hydrangea(g, r, -73, -5, .62)
  hydrangea(g, r, 71, -7, .59)
  // Storm lantern on the window sill.
  box(g, 19, -57, 33, 11, '#914221')
  box(g, 21, -54, 29, 4, '#dfb977')
  oval(g, 35, -79, 9, 16, '#ffde6a', ink, 2)
  box(g, 26, -67, 18, 8, ink)
  box(g, 25, -96, 20, 5, ink)
  oval(g, 35, -79, 5, 11, ivory)
  glow(g, 35, -79, 49, 55, gold, .76)
}

function quayside(g: Pen) {
  promenade(g)
  const items = [bench, directions, library, readingNook]
  route.stops.forEach((x, i) => at(g, x, route.y(x) - 9, () => items[i](g)))
  reflections(g)
  grain(g, .039)
}

function ginger(g: Pen, t: number, lift: number, awake: boolean) {
  at(g, -18, -46, () => {
    oval(g, 0, 1, 30, 4, '#5f2e248f')
    at(g, 12, -9, () => {
      const tail = 'M0 0 C27-6 22 25 44 9 Q53 2 47-6'
      line(g, tail, '#71321f', 10)
      line(g, tail, '#ed8d34', 7.2)
      line(g, 'M42 10 Q53 3 47-6', '#ffe4a9', 6.7)
      line(g, 'M17 2 L13 5 M23 7 L19 10 M32 10 V15', '#ac481f', 3)
    }, 1, .18 * Math.sin(t * 2) - .36 * lift)
    oval(g, 3, -15, 21, 16, down(g, -31, 0, '#ffcf66', '#da6320', '#ab441e'), '#5d301d', 2)
    for (let i = 0; i < 3; i++) {
      const x = 3 + i * 6
      polygon(g, [x, -29, x + 4, -26, x + 2, -17], '#ae471f')
    }
    oval(g, -7, -4, 13, 4, '#ffe8b8')
    at(g, -10, -23 - lift * 9, () => {
      shape(g, 'M-17-7 L-16-23 -7-14 Q0-16 6-13 L17-23 17-7 Q23 10 0 13 Q-21 11-17-7Z',
        down(g, -20, 14, '#ee7c32', '#ffb33f', '#f08923', '#ffe8b7'), '#6c311f', 1.9)
      shape(g, 'M-14-10 L-14-18 -8-12Z M9-11 L15-18 14-9Z', '#b04537')
      shape(g, 'M-6-14 L-2-7 0-14 3-7 5-14Z', '#b93d13')
      for (const u of [-7, 7]) {
        if (awake && Math.sin(t * 2.66) < .988) {
          oval(g, u, -2, 2.5, 3.7, ink)
          oval(g, u - 1, -3, 1, 1, ivory)
        } else {
          at(g, u, -2, () => line(g, 'M-4 0 Q0 3 4 0', '#482630', 1.7))
        }
        oval(g, u * .51, 5, 5, 3.8, '#fff2c9')
      }
      shape(g, 'M-3 2 L0 5 3 2Z', '#632d28')
      line(g, 'M-9 4 L-23 1 M-9 6 L-22 9 M9 4 L24 1 M9 6 L21 8', '#fff7be', 1.25)
    }, 1, -.12 + lift * .27)
    oval(g, 11, -4, 8, 4, '#ffde9e')
  })
}

function rain(g: Pen, f: WorldFrame) {
  roadside(g, f)
  const { time: t, both, age } = event(f)
  if (both && age > 1.4) return
  if (both) g.globalAlpha *= 1 - Math.min(1, age / 1.4)
  for (let batch = 0; batch < 3; batch++) {
    g.beginPath()
    for (let j = batch; j < 444; j += 3) {
      const speed = 234 + batch * 133 + j % 5 * 31
      const distance = t * speed
      const y = ((j * 83.86 + distance) % 612) - 31
      const x = ((j * 503.713 + Math.floor((j * 83.86 + distance) / 612) * 89.3) % 2200) - y * .15
      if (!onStage(f, x, 13)) continue
      const length = (batch + 2) * 3 + j % 9
      g.moveTo(x, y)
      g.lineTo(x - length * .15, y + length)
    }
    g.strokeStyle = ['#bcf7ff31', '#c8f0fe45', '#e0f5ff50'][batch]
    g.lineWidth = .68 + batch * .21
    g.stroke()
  }
  ripples(g, f, false)
}

function ripples(g: Pen, f: WorldFrame, lake: boolean) {
  const t = f.reduced ? 0 : f.t
  for (let i = lake ? 1 : 0; i < 55; i += 2) {
    const x = i * 38.7 + 9 * Math.cos(i * 7)
    const y = lake ? 287 + i % 10 * 6.7 : route.y(x) + 14 + (i * 16.43) % 106
    if (!onStage(f, x, 35)) continue
    const k = (t * 1.1 + i * .677) % 1
    const w = (i % 2 ? 15 : 23) * k + .2
    fade(g, Math.sin(k * Math.PI) * .66, () => {
      oval(g, x, y, w, w * .22, null, '#c5f6ff', .89)
      oval(g, x, y, w * .63, w * .152, null, '#8ce8ef', .76)
    })
  }
  const p = f.pointer
  if (p && (lake ? p.y > 277 && p.y < 338 : p.y > route.y(p.x) + 1)) {
    for (let j = 0; j < 3; j++) {
      const k = (t * .73 + j * .33) % 1
      fade(g, 1 - k, () => oval(g, p.x, p.y, 51 * k, 9 * k, null, '#c5f3ff', 1.5))
    }
  }
}

function shelter(g: Pen, f: WorldFrame) {
  bicycles(g, f)
  route.stops.forEach((x, i) => {
    if (!onStage(f, x)) return
    const { t, age, power, burst, visited, hover } = light(f, i, route)
    at(g, x, route.y(x) - 9, () => {
      glow(g, 0, 2, 114, 19, gold, power * .45)
      if (i === 0) {
        const angle = .14 + .038 * Math.sin(t * 2.24) + .09 * hover - .34 * burst
        umbrella(g, angle)
        glow(g, 15, -145, 107, 43, '#ff5445', power * .34)
        glint(g, 13 + 112 * Math.sin(angle), -161, 4 + 6 * power, '#ffefc5')
        if (burst > 0) {
          for (let j = 0; j < 17; j++) {
            const u = (j - 8) * 7
            const v = -127 - 36 * Math.cos(j * .25) + 22 * Math.sin(j * 8)
            oval(g, u * (1 + age), v - 92 * age + 148 * age * age, 1.6, 3.5, '#c6eeff', undefined, 1, .45 * Math.sin(j))
          }
        }
        for (const s of [-1, 1]) {
          const k = (t * 1.85 + s * .26 + 1) % 1
          const u = 14 + 76 * s * Math.cos(angle) + 73 * Math.sin(angle)
          const v = -113 + 76 * s * Math.sin(angle) + 89 * k * k
          oval(g, u, v, 1.36, 2.7, '#d8f9ff')
        }
      } else if (i === 1) {
        const progress = (age < 1 ? age : visited ? 1 : .32 + hover * .49) * (wetRoute.length - 1)
        const n = Math.min(wetRoute.length - 2, Math.floor(progress))
        const u = wetRoute[n][0] + (wetRoute[n + 1][0] - wetRoute[n][0]) * (progress - n)
        const v = wetRoute[n][1] + (wetRoute[n + 1][1] - wetRoute[n][1]) * (progress - n)
        polygon(g, [...wetRoute.slice(0, n + 1).flat(), u, v], null, '#c6ffff', 2.65)
        for (let j = 0; j <= n; j++)oval(g, wetRoute[j][0], wetRoute[j][1], 3.1, 3.1, '#9bf4db')
        glow(g, u, v, 32, 32, '#42faff', power * .7)
        at(g, u, v, () => {
          shape(g, 'M0 0 Q-17-20 0-20 Q17-20 0 0Z', '#e73f31', '#ffe6b2', 1.5)
          oval(g, 0, -12, 3, 3, ivory)
        })
        glint(g, 0, -160, 4 + power * 5, ivory)
      } else if (i === 2) {
        const open = Math.min(.92, .09 + power * .2 + burst * .74 + (visited ? .38 : 0))
        for (const sign of [-1, 1]) {
          at(g, sign * 45, -22, () => {
            g.scale(-sign * (1 - open), 1)
            g.transform(1, open * .28, 0, 1, 0, 0)
            box(g, 0, -60, 44, 60, across(g, 0, 44, '#361f26', '#8f4632', '#411e1e'))
            box(g, 5, -55, 34, 34, down(g, -55, -20, '#f4c36d', '#fff3b3'))
            line(g, 'M22-55 V-21 M4-38 H39', '#824234', 2.1)
            oval(g, 35, -16, 3.6, 3.6, '#eb9943', '#ffeda9')
          })
        }
        glow(g, 0, -50, 70, 68, gold, open * .64)
        polygon(g, [-38 * open, -22, 38 * open, -22, 89, 44, -87, 44], down(g, -22, 44, '#ffdb83cf', '#ffc05800'))
        glint(g, 0, -168, 5 + power * 6, ivory)
      } else {
        glow(g, 0, -89, 90, 84, gold, power * .44)
        ginger(g, t, Math.min(1, power * .4 + burst), power > .47 || visited)
        glint(g, 35, -79, 5 + power * 6, ivory)
        if (burst > 0) {
          fade(g, burst, () => at(g, -49, -99 - age * 31, () => {
            shape(g, 'M0 5 C-34-13-10-24 0-14 C9-27 33-12 0 5Z', '#ff7362', '#fff0b5', 1.9)
          }, .78, -.11))
        }
      }
    })
  })
}

function rubber(g: Pen, x: number, y: number, r: number, spin: number) {
  at(g, x, y, () => {
    oval(g, 0, 0, r, r, '#132131', '#060e1b', 2)
    oval(g, 0, 0, r * .67, r * .67, down(g, -r, r, '#e4e1bd', '#6b8390', '#273c4c'), '#273345', 1.8)
    for (let i = 0; i < 6; i++) {
      const a = i * tau / 6
      oval(g, Math.cos(a) * r * .43, Math.sin(a) * r * .43, 1.9, 1.9, ink)
    }
    oval(g, 0, 0, r * .28, r * .28, '#62717a', ivory, 1.3)
  }, 1, spin)
}

function shuttle(g: Pen, rolling: number, open: number, bright: number, wiper: number) {
  cast(g, 3, -1, 116)
  for (const x of [-71, 68]) rubber(g, x, -17, 18, rolling * .07)
  const crimson = down(g, -91, -13, '#f3773d', '#e45636', '#bc2b29', '#6b1520')
  const van = 'M-99-18 Q-113-18-112-32 L-110-92 Q-107-108-85-111 H72 Q91-111 99-92 L114-50 116-24 Q116-18 107-18 H90 Q88-41 67-41 Q49-41 46-18 H-50 Q-55-43-72-41 Q-92-39-93-18Z'
  shape(g, van, crimson, ink, 3)
  clip(g, van, () => {
    box(g, -119, -113, 241, 63, down(g, -115, -50, '#ffe4a1', '#f0c688', '#fff0b1'))
    box(g, -115, -101, 230, 48, '#714335')
    shape(g, 'M70-116 H109 V-15 H72 Q92-47 70-116Z', '#831f2366')
    for (let u = -108; u < 112; u += 25) {
      box(g, u, -36, 24, 14, '#9e1e24')
      box(g, u, -36, 24, 1, '#ed6e39')
    }
    box(g, -113, -49, 231, 4, '#ffda92')
    box(g, -113, -43, 231, 1, '#fbc15c')
    box(g, -111, -26, 226, 4, '#ff9b4b')
    for (let n = 0; n < 5; n++) {
      const u = -104 + n * 25
      box(g, u, -96, 22, 39, down(g, -96, -57, '#1a3347', '#3a6a76', '#2d454b'), 2)
      box(g, u, -95, 22, 4, '#9e875a', 1)
      if (n % 3 !== 0) {
        oval(g, u + 10, -73, 7, 7, '#1c3840')
        oval(g, u + 13, -64, 9, 7, '#17303b')
        box(g, u + 3, -61, 17, 4, '#162935')
      }
      polygon(g, [u + 3, -61, u + 13, -92, u + 21, -92, u + 6, -60], '#c7eff54e')
      box(g, u + 1, -80, 20, 1.7, '#948675')
    }
    shape(g, 'M62-96 H92 L107-59 H61Z', down(g, -97, -62, '#356380', '#294255', '#153243'), '#f0cc90', 1.6)
    shape(g, 'M67-61 L76-94 84-94 76-61Z M82-64 L90-90 94-82 89-65Z', '#c8ebe355')
    oval(g, 72, -73, 8.5, 8.5, '#542b21')
    shape(g, 'M69-80 Q82-79 80-71 L83-70 76-64 69-65Z', '#eabc82')
    box(g, 64, -81, 17, 4, ink)
    line(g, 'M80-65 L91-67', steelBlue, 2)
    at(g, 100, -62, () => line(g, 'M0 0 L-9-28', ink, 2.4), 1, wiper)
    line(g, 'M-108-100 H63 M69-53 H112', '#f6ca77', 1.6)
  })
  shape(g, 'M-104-100 Q-98-111-81-111 H73 Q88-109 94-101Z', '#e59753', '#452a2d', 2)
  box(g, -60, -117, 81, 7, down(g, -117, -109, '#e9d8ab', '#67514a'), 3)
  line(g, 'M-64-106 H19 M-89-105 H-74 M52-105 H77', '#ffe6aa', 1.7)
  box(g, 21, -96, 38, 78, ink, 3)
  box(g, 24, -89, 32, 66, down(g, -90, -24, '#8d532e', '#fee58e', '#d47836'))
  for (const y of [-42, -34, -26]) box(g, 24, y, 32, 4, '#5b3e3e')
  for (const sign of [-1, 1]) {
    at(g, 40 + sign * 17, -93, () => {
      g.scale(-sign * (1 - .83 * open), 1)
      box(g, 0, 0, 17, 72, '#692b2a')
      box(g, 2, 4, 13, 43, down(g, 6, 50, '#659697', '#163444'))
      box(g, 2, 52, 13, 15, '#bc5434')
      box(g, 14, 3, 1.6, 64, '#dfaa67')
    })
  }
  glow(g, 40, -52, 47, 68, gold, .7 * open)
  box(g, 58, -86, 4, 38, '#dbcba1')
  box(g, -118, -26, 23, 9, '#152737', 2)
  box(g, 94, -27, 26, 10, '#152737', 2)
  oval(g, -106, -40, 4.5, 5, '#ff3a20', '#ffbe6b')
  oval(g, 105, -38, 6, 7, '#fff6ad', '#843628', 1.5)
  box(g, 61, -108, 21, 5, ivory, 2)
  glow(g, 104, -38, 47, 43, '#ffd474', .72)
  glow(g, -106, -40, 23, 24, '#ff1f19', bright)
  shape(g, 'M105-39 L231-23 243 1 105-33Z', across(g, 105, 224, '#ffeb9d73', '#fff0a300'))
  shape(g, 'M-29-38 Q-23-43-15-37 Q-8-43-1-38 L-1-28 Q-7-32-15-27 Q-22-32-29-28Z', ivory)
  line(g, 'M-15-37 V-28', '#932a28', 1.6)
}

const steelBlue = '#173345'
function busStop(g: Pen, f: WorldFrame) {
  const { active, emphasis, age, burst } = signal(f.sights[0], f.reduced)
  const { time, both } = event(f)
  const c = active ? '#52faba' : '#ffbe55'
  const phase = Number.isFinite(age) ? age : 8
  const arriving = Math.max(0, 1 - phase / .83)
  const x = active ? 576 - 238 * arriving * arriving : 532
  const door = active ? Math.max(0, Math.min(1, (phase - .61) * 2.4)) : emphasis * .22
  at(g, 674, 345, () => {
    box(g, -3, -143, 6, 148, across(g, -3, 3, ...iron))
    box(g, -9, -8, 18, 8, ink, 2)
    box(g, -21, -137, 42, 52, '#122739', 9)
    box(g, -17, -133, 34, 28, active ? '#22755f' : '#31536a', 5)
    box(g, -11, -128, 22, 17, c, 4)
    box(g, -9, -125, 18, 7, '#183648')
    for (const u of [-7, 7]) oval(g, u, -111, 2.7, 2.7, '#182735')
    box(g, -11, -100, 22, 8, c, 4)
    glow(g, 0, -105, 52, 64, c, .37 + emphasis * .28 + burst * .3)
  })
  at(g, x, 349, () => {
    const bright = .5 + .32 * Math.cos(time * 3.5)
    shuttle(g, x, door, bright, both ? 0 : .45 * Math.sin(time * 4))
    for (let i = 0; i < 10; i++) {
      const u = (Math.sin(i * 79) * 46 - 8)
      box(g, u, 3 + i * 2, 38, 1.6, '#ff5c365e')
    }
    glow(g, 42, 1, 63, 11, gold, door * .81)
    if (active) {
      const scale = .86 + burst * .14
      at(g, 34, -31, () => {
        oval(g, 0, -27, 7, 8, '#efaf77')
        box(g, -6, -36, 13, 6, '#902e25', 2)
        box(g, -7, -21, 15, 18, '#2b796d', 4)
        line(g, 'M-3-4 L-4 2 M4-4 L6 2', ink, 3.5)
        at(g, 5, -18, () => line(g, 'M0 0 L5-13', '#d5915c', 4.5), 1, Math.sin(time * 8) * .4)
      }, scale)
    }
  })
  glow(g, 567, 263, 135, 94, gold, emphasis * .31)
}

function cycle(g: Pen, spin: number, rider: boolean, wave = 0) {
  const paint = rider ? '#fb6a28' : '#46d7bd'
  for (const x of [-44, 43]) {
    at(g, x, 0, () => {
      oval(g, 0, 0, 28, 28, null, ink, 6)
      oval(g, 0, 0, 25, 25, null, '#c2c2b6', 1.8)
      for (let j = 0; j < 8; j++) {
        const a = j * tau / 8 + spin
        polygon(g, [0, 0, 25 * Math.cos(a), 25 * Math.sin(a)], null, '#b9e1e4', 1.05)
      }
      oval(g, 0, 0, 5, 5, '#867765', ink, 1.4)
      line(g, 'M-30 0 Q-27-31-2-31 Q17-31 25-17', paint, 3)
    })
  }
  line(g, 'M-44 0 L-18-40 -5 0 H-44 M-5 0 L32-45 44 0 M33-37 L-16-31 M-6-1 L-20-45', ink, 7)
  line(g, 'M-44 0 L-18-40 -5 0 H-44 M-5 0 L32-45 44 0 M33-37 L-16-31', paint, 4)
  line(g, 'M31-44 L29-57 38-67 50-68', ink, 4.5)
  line(g, 'M31-45 L29-56 38-66 49-67', '#b2bcc0', 1.6)
  box(g, -32, -51, 26, 7, '#42202a', 3)
  line(g, 'M-61-32 H-27 M-44-31 V2', ink, 2.8)
  oval(g, -6, 0, 11, 11, '#97836d', ink, 2)
  oval(g, -6, 0, 7.7, 7.7, null, '#ffedc1', 1.4)
  for (const s of [-1, 1]) {
    const x = -6 + 13 * s * Math.cos(spin), y = s * 13 * Math.sin(spin)
    line(g, 'M-6 0 L' + x + ' ' + y, ink, 2.6)
    box(g, x - 6, y - 1, 12, 4, '#202230', 2)
    if (rider) {
      polygon(g, [-20, -51, 5 + s * 6, -28 + y * .45, x, y], null, '#142c41', 8)
      line(g, 'M' + (x - 3) + ' ' + (y - 4) + 'h11', ivory, 4.2)
    }
  }
  if (!rider) {
    shape(g, 'M38-58 L73-58 68-37 44-37Z', down(g, -58, -36, '#f7c35f', '#af6c3d', '#613424'), ink, 1.8)
    for (let i = 0; i < 4; i++)box(g, 40 + i, -55 + i * 5, 31 - i * 2, 2, '#edbe77', 1)
    for (let i = 0; i < 7; i++) {
      const u = 42 + i * 5, v = -62 + Math.sin(i * 37) * 5
      oval(g, u, v, 5, 6, i % 2 === 1 ? '#ffa23d' : '#f46d86', ivory, .7)
      oval(g, u, v, 2, 2, ivory)
    }
    oval(g, 33, -64, 5, 5, gold, ink)
    box(g, -66, -55, 36, 25, down(g, -55, -30, '#6a332c', '#b66f3a', '#7a3724'), 3)
    box(g, -69, -55, 42, 7, '#553637', 2)
    for (const u of [-61, -41]) box(g, u, -54, 4, 24, '#edb66a')
  } else {
    at(g, -19, -49, () => {
      shape(g, 'M-9 0 Q-6-36 11-38 Q31-29 21-2Z', down(g, -42, 0, '#ffde73', '#f58822', '#e45121'), ink, 2)
      line(g, 'M-4-33 Q-18-33-26-28 L-36-35', '#d72f36', 5)
      box(g, -11, -32, 14, 28, '#154953', 3)
      line(g, 'M5-26 L22-9 47-11', ink, 9)
      line(g, 'M5-26 L22-9 46-11', '#ffb531', 5)
      oval(g, 48, -11, 4.5, 5.2, '#edb778')
      oval(g, 13, -46, 13, 14, '#f1c69b', ink, 1.7)
      shape(g, 'M-1-43 Q-7-61 12-62 Q24-62 28-47 L33-44 7-47 4-42Z', '#fb9c2d', ink, 1.6)
      line(g, 'M2-50 Q13-52 25-48', ivory, 2.4)
      oval(g, 20, -43, 1.5, 2.4, ink)
      line(g, 'M17-37 H21', '#a64131', 1.2)
    }, 1, .22 + wave * .05)
    glow(g, 52, -34, 27, 27, gold, .64)
    oval(g, 52, -34, 4, 5, ivory)
  }
}

function bicycles(g: Pen, f: WorldFrame) {
  if (!onStage(f, 1556, 142)) return
  const { active, emphasis, burst, age, hits } = signal(f.sights[1], f.reduced)
  const { time } = event(f)
  const spin = active ? (Number.isFinite(age) ? time * 4 + burst * 5 + hits : 1.2 * hits) : emphasis * .17
  cast(g, 1557, 439, 78)
  at(g, 1556, 406, () => {
    glow(g, 20, -49, 115, 94, '#5af8d9', emphasis * .42 + burst * .21)
    cycle(g, spin, false)
    if (active) {
      shape(g, 'M32-69 Q40-81 50-72 L52-65 H32Z', down(g, -80, -67, ivory, '#ffc54a', '#b86c21'), ink, 1.4)
      glint(g, 43, -74, 7 + burst * 6, '#fff4a8')
      for (let j = 0; j < 3; j++) {
        const k = wrap(j * .333 + (Number.isFinite(age) ? age * .68 : .013), 1)
        fade(g, (1 - k) * (.5 + burst * .5), () => {
          at(g, 40, -80, () => {
            g.beginPath()
            g.arc(0, 0, 13 + 44 * k, -2.1, -.38)
            g.strokeStyle = '#fff3a8'; g.lineWidth = 3.3; g.stroke()
          })
        })
      }
    } else {
      glint(g, 33, -64, 4 + emphasis * 7, '#ffe77d')
    }
  }, 1.11)
}

function cyclist(g: Pen, f: WorldFrame) {
  const { active, age } = signal(f.sights[1], f.reduced)
  if (active) {
    const t = Number.isFinite(age) ? age : event(f).time + 1.15
    const offset = wrap(167 + Math.pow(Math.min(1, t * .47), 1.4) * 109 + Math.max(0, t - 2.13) * 142, 2300)
    const x = 1742 - offset + (offset > 1875 ? 2300 : 0)
    if (onStage(f, x, 142)) {
      const y = route.y(x) - 100
      at(g, x, y, () => {
        g.scale(-1, 1)
        shadowWheels(g)
        cycle(g, -t * 6.4, true, Math.sin(t * 6))
      }, .78, Math.atan(route.slope(x)))
    }
  }
}

function shadowWheels(g: Pen) {
  oval(g, 0, 30, 71, 6, '#04172775')
  oval(g, 0, 33, 56, 2.5, '#afd4c053')
}

function daylight(g: Pen, f: WorldFrame) {
  const { age, time, both } = event(f)
  if (!both) return
  const q = Math.min(1, age * .6)
  fade(g, q, () => {
    // After the downpour the sky, tile roofs and lake all catch the same light.
    g.save()
    g.globalCompositeOperation = 'screen'
    box(g, 0, 0, 2100, 421, down(g, 0, 421, '#72b7db', '#83b6c194', '#f3cd8782', '#ff9c3526', '#fff1a300'))
    glow(g, 938, 29, 498, 343, '#ffdb83', .83)
    glow(g, 932, 100, 97, 91, '#ffe798', .95)
    oval(g, 930, 103, 32, 32, '#fff7ce')
    for (let i = 0; i < 14; i++) {
      const u = i * 58 + 647
      polygon(g, [911 + (u - 930) * .34, -7, 937 + (u - 930) * .31, -7, u * 1.4 - 427, 369, u * 1.4 - 516, 374],
        down(g, 0, 352, '#fff6ce65', '#ffe9bb00'))
    }
    g.restore()
    const hues = ['#ed684a', '#ffac55', '#f9e969', '#67dba8', '#4dbedc', '#687adc', '#c88ddc']
    for (const [delta, opacity] of [[0, .54], [-37, .15]]) {
      fade(g, opacity, () => {
        const count = 94
        const width = Math.min(1, age * .58)
        for (const [n, c] of hues.entries()) {
          g.beginPath()
          const y = 332 + delta + n * 6.3
          g.ellipse(1088, y, 924 + delta * .95, 298, 0, Math.PI, Math.PI + Math.PI * width)
          g.strokeStyle = across(g, 135, 2054, c + '00', c, c, c, c + '00')
          g.lineWidth = 7.3
          g.stroke()
        }
        for (let j = 0; j < count; j++) {
          const u = 136 + j * 20
          const v = 317 + 26 * Math.cos(j * 9.3 + time)
          box(g, u, v, 14, 1.6, hues[j % 7])
        }
      })
    }
    for (let j = 0; j < 10; j++) {
      const u = wrap(j * 223 + time * 47, 2227) - 63
      const v = 57 + 43 * Math.cos(time * 1.44 + j * 4.7)
      if (!onStage(f, u, 47)) continue
      at(g, u, v, () => {
        const wing = Math.sin(time * 5.59 + j)
        shape(g, 'M-11 2 L-23-5 -17 0 -23 3 -11 0 Q 0-9 10-1 L18 1 9 3 Q3 8-11 2Z', '#28415b')
        at(g, -2, 0, () => {
          g.scale(1, wing)
          shape(g, 'M-5 0 Q-16-21-24-21 Q-3-17 5 0Z M-1 0 Q4-23 21-26 Q5-12 7 1Z', '#193959')
        })
      }, .45 + .31 * (j % 2), -.14)
    }
  })
}

function street(g: Pen, f: WorldFrame) {
  const { time, both } = event(f)
  const { active } = signal(f.sights[0], f.reduced)
  if (!both) ripples(g, f, true)
  daylight(g, f)
  // Reflection of the lake is still visible above the level bus lane. The
  // foreground pavement follows a separate route over the embankment.
  const surface = down(g, 326, 432, '#547683', '#1c3348', '#0a2b42', '#223b4e')
  shape(g, 'M276 330 H742 Q806 327 884 357 L877 447 H276Z', surface)
  box(g, 321, 326, 454, 4, '#132e3a')
  box(g, 321, 329, 455, 2, '#afcac2')
  for (let j = 0; j < 10; j++) {
    const x = 344 + j * 47
    polygon(g, [x, 362, x + 29, 362, x + 36, 365, x + 4, 365], '#e9d790b4')
  }
  if (onStage(f, 567, 322)) busStop(g, f)
  if (active) {
    for (let n = 0; n < 9; n++) {
      const x = 686 + n * 6, y = 341 + Math.sin(n + time) * 2
      box(g, x, y, 8, 1.3, '#68d3ac68')
    }
  }
  span(g, route, 1408, 1719, -96, -36, '#284e5a')
  span(g, route, 1408, 1719, -83, -81, '#7a9295')
  cyclist(g, f)
}

function roadside(g: Pen, f: WorldFrame) {
  const { time, both, age } = event(f)
  if (both) {
    const bloom = Math.min(1, age * .67)
    fade(g, bloom * .41, () => {
      g.save()
      g.globalCompositeOperation = 'screen'
      box(g, 0, 0, 2100, 560, down(g, 0, 558, '#ffda7300', '#ffeaab37', '#f3c88866', '#e790497c'))
      glow(g, 834, 435, 594, 271, '#ffbb65', .5)
      for (let i = 0; i < 42; i++) {
        const x = (i * 137.33) % 2100
        const y = route.y(x) + 18 + Math.sin(i) * 17
        if (onStage(f, x, 32)) glint(g, x, y, 3.4 + Math.sin(i * 5.38 + time * 2) * 2.8, '#fffacd')
      }
      g.restore()
    })
  }
  for (const x of [56, 416, 697, 1046, 1417, 1663, 2017]) {
    if (!onStage(f, x, 136)) continue
    at(g, x, route.y(x) + 55, () => {
      for (let j = 0; j < 10; j++) {
        const n = Math.cos(j * 71) * 47
        const tint = j % 2 ? '#287865' : '#163e46'
        at(g, n, -9 + 4 * Math.sin(j), () => {
          shape(g, 'M-3 22 Q-14-10 3-53 Q3-8 9 9Z', tint, '#367863', .83)
          line(g, 'M-1 10 Q0-13 3-43', '#64b88391', 1.3)
          if (j % 3 === 0) {
            oval(g, 5, -41, 4, 12, both ? '#ffd762' : '#a57246')
            oval(g, 4, -45, 1, 6, ivory)
          }
        }, .61 + .42 * Math.sin(6 * j + 9), Math.sin(n + time * 1.62) * .14 + Math.cos(j) * .78)
      }
    })
  }
  // A second, softer reflection of the parasol breaks up across the wet stones.
  const amber = route.y(route.stops[0]) + 63
  if (onStage(f, 286)) {
    for (let i = 0; i < 13; i++) {
      const a = i / 13, x = 303 + (8 - i) * 3 * Math.sin(i + time * .6), w = 55 * (1 - a * a)
      box(g, x - w, amber + i * 1.98, w * 2, 1.5, '#ff726657')
    }
  }
}
