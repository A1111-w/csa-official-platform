import { trail } from '../trail'
import { edge, event, onPath, signal, span, stamp, wrap } from './terrain'
import { randomSeed, type Pen, type World, type WorldFrame } from '../world'
import {
  across, at, box, cast, clip, cloud, down, fade, glint, glow, gradient, grain, light, line,
  onStage, oval, polygon, shape, tau, type Dice
} from './brush'
import { range, sunrise, type Summit } from './alpine'
import { crag, eaves, pagoda, pine } from './garden'

const obsidian = '#0c1221'
const gilding = '#ffd078'
const fire = '#ff761d'
const ivory = '#fff5b9'
const basalt = ['#091321', '#172c39', '#364b53']
const pass: Summit = {
  sky: ['#070f1c', '#0b2534', '#225367', '#9cc3c5'],
  sun: '#ffa161',
  snow: [[27, 48, 65], [45, 82, 102], [65, 119, 143], [146, 204, 213], [210, 236, 233]],
  rock: [[10, 22, 31], [21, 52, 63], [43, 74, 84], [97, 121, 117], [156, 156, 124]],
  mist: [81, 134, 153],
  ridge: [0, 110, 153, 225, 271, 109, 436, 224, 562, 122, 671, 253, 746, 197, 871, 314, 1090, 172, 1211, 268, 1422, 121, 1590, 242, 1754, 129, 1917, 225, 2100, 135],
  base: 376, haze: 162,
}

// The spine's Bezier tangent orients each overlapping scale and its dorsal fin.
function coils(g: Pen, r: Dice, blue = false) {
  const bends = blue ? [
    [57, 23, 158, 162, 257, -63, 387, -7],
    [387, -7, 541, 63, 338, 143, 358, 55],
    [358, 55, 384, -53, 605, -104, 777, 12],
    [777, 12, 937, 118, 1076, -134, 1210, -25],
  ] : [
    [72, 38, 233, 162, 247, -79, 475, -27],
    [475, -27, 669, 19, 503, 141, 442, 80],
    [442, 80, 382, 21, 604, -91, 862, -28],
    [862, -28, 1006, 25, 1128, 51, 1177, -11],
  ]
  const vertebrae = []
  for (let n = 0; n < bends.length; n++) {
    const p = bends[n]
    const sample = (t: number, axis: number) => {
      const b = 1 - t
      return b ** 3 * p[axis] + 3 * b * b * t * p[axis + 2] + 3 * b * t * t * p[axis + 4] + t ** 3 * p[axis + 6]
    }
    let t = 0
    while (t < 1) {
      const x = sample(t, 0), y = sample(t, 1)
      const dx = sample(t + .001, 0) - x, dy = sample(t + .001, 1) - y
      const s = (1 - (n + t) / bends.length) ** .76 * .98 + .046
      vertebrae.push({ x, y, s, tilt: Math.atan2(dy, dx) })
      t += (12 * s + 1) / (Math.hypot(dx, dy) * 1000)
    }
  }
  for (const { x, y, s } of vertebrae) {
    if (s > .28) glow(g, x, y, 93 * s, 88 * s, blue ? '#18fcdd' : '#f5720d', .11)
  }
  for (const { x, y, s, tilt } of vertebrae.reverse()) {
    at(g, x, y, () => {
      const fin = r(4, 37)
      polygon(g, [-7, -25, 5, -36, 35, -32 - fin, 20, -32, 24, -32, 7, -24],
        blue ? down(g, -68, -24, '#e8ffbe', '#5ef9df', '#116391') :
          down(g, -68, -24, '#ffeb7b', '#ff901b', '#9b3014'), blue ? '#b8fff1' : '#ffac20', 1.35)
      shape(g, 'M-12-30 C12-38 32-20 32 0 Q32 33-12 30Z',
        blue ? down(g, -34, 32, '#cbffc2', '#34cdb1', '#0b5461', '#092943', '#32b9d1') :
          down(g, -34, 32, '#fff28a', '#e57919', '#79361a', '#43202a', '#b75e20'), blue ? '#25dcca' : '#ec8926', 1.5)
      for (let ry = -24; ry <= 16; ry += 10) {
        const u = Math.abs(ry) % 20 === 4 ? 22 : 15
        at(g, u, ry, () => {
          shape(g, 'M-10-6 C2-8 18-4 18 1 Q10 8-10 5Z',
            blue ? down(g, -6, 6, ry < -6 ? '#39d5bc' : '#146275', ry === -24 ? '#9dffd7' : '#082846', '#0b908e') :
              down(g, -6, 6, ry < -6 ? '#ed8625' : '#6c2719', ry === -24 ? '#ffca55' : '#522124', '#b34c13'),
            blue ? (ry < -10 ? '#afffe7' : '#47dec6') : ry < -10 ? '#ffd15d' : '#dd7320', 1.2)
          line(g, 'M2-5 Q11-5 16-1', blue ? '#d0ffc3' : ry < -9 ? '#fff2a2' : '#f59520', 1.1)
        })
      }
      line(g, 'M-10 24 Q5 28 10 23 M-11-29 Q8-35 20-27', '#ffdd6b', 2.4)
    }, s, tilt)
  }
}

function dragonHead(g: Pen, r: Dice, blue = false) {
  glow(g, 1, 9, 260, 155, blue ? '#24d6e8' : '#fc7522', .38)
  for (let i = 0; i < 52; i++) {
    const a = r(-.73, .71)
    const len = r(90, 282)
    at(g, 34, r(-13, 19), () => {
      g.scale(len / 200, r(.45, 1.27))
      const ribbon = 'M0 0 C44-27 64 18 98-9 C137-37 150 10 207-28 C151 19 148-21 111 2 C87 12 55 9 46 26 Q17 30 0 0Z'
      shape(g, ribbon, blue ? gradient(g, 0, 0, 200, -15, '#092b4a', '#147aaab7', '#3df6e5a9', '#7dffe000') :
        gradient(g, 0, 0, 200, -15, '#641b1c', '#ed550cba', '#ff912888', '#ffbc1300'))
      line(g, 'M2 4 C44-23 63 24 99-5 C137-33 147 15 207-28', blue ? i % 4 ? '#73fcffcf' : '#cefcb4' : i % 4 ? '#ff8f20bc' : '#fff68f', r(.7, 3.7))
    }, 1, a)
  }
  const gold = blue ? down(g, -50, 48, '#a7ffd4', '#52dab2', '#256889', '#152039') : down(g, -50, 48, '#fff697', '#fd901c', '#8c3313', '#43202b')
  for (const [u, v, angle] of [[-21, -31, -.18], [17, -29, .09]]) {
    at(g, u, v, () => {
      shape(g, 'M-6 2 Q29-64 110-87 Q72-63 53-35 Q89-48 104-60 Q87-31 43-19 L19 11Z', gold, '#ffdc78', 2)
      shape(g, 'M1 1 Q28-55 91-78 Q28-40 19 0Z', '#ffcc54')
      line(g, 'M11-11 Q37-53 75-70 M33-22 Q65-33 90-51', ivory, 2)
      for (let j = 0; j < 6; j++) at(g, j * 8, -j * 8, () => line(g, 'M0 0 Q5 10 21 4', '#7d3515b5', 2))
    }, 1, angle)
  }
  // Jaw, throat fire, tusks and hanging chin fringe.
  shape(g, 'M-92 16 Q-34 12 42 0 Q58 40-64 82 L-82 75 -51 45Z', blue ? '#102036' : '#481423', blue ? jade : '#e38026', 2)
  shape(g, 'M-69 48 Q-46 50 21 16 Q19 40-72 67Z', blue ? down(g, 19, 58, '#08354b', '#31dbeb', '#afffec') : down(g, 19, 58, '#db2114', '#ff8717', '#fff48a'))
  shape(g, 'M-97 73 Q-76 69-66 57 Q-34 53-8 34 Q14 19 36 28 Q21 57-38 71 L-75 89 -69 80 -94 89 -82 76Z',
    gold, '#ffbd4b', 2)
  line(g, 'M-93 75 Q-76 72-68 61 Q-37 55-7 35', ivory, 2)
  for (let j = 0; j < 8; j++) {
    const u = -68 + j * 7, v = 60 - j * 3.3
    polygon(g, [u, v, u - 5, v - (j === 0 ? 17 : 9), u + 6, v - 2], '#fff1ac', '#db8e32')
  }
  for (let j = 0; j < 13; j++) {
    const x = -69 + j * 4.9
    at(g, x, 73 - j * 2, () => line(g, 'M0 0 Q13 1 12 11 Q11 24 32 17', j % 3 ? blue ? jade : '#f68717' : ivory, r(.8, 2.8)), r(.35, 1.32), r(-.7, .72))
  }
  shape(g, 'M-118 16 Q-112 4-87 9 L-48-8 Q-35-47 3-41 Q46-55 79-27 L60-24 87-17 54 8 66 23 30 17 Q23 35-4 28 L-25 16 -85 33 -116 34Z',
    gold, blue ? jade : '#ffc55c', 2.6)
  for (let j = 0; j < 6; j++) {
    at(g, -7 + j * 13, -1 - j * 3, () => {
      shape(g, 'M-3-9 Q35 4 68-27 Q42-6 80-16 Q50 5 13 7 Q44 16 61 6 Q35 25 4 11Z',
        blue ? down(g, -16, 16, '#76ffef', '#036471', '#151835') : down(g, -16, 16, '#ffb043', '#8e3211', '#411225'), blue ? jade : '#e87521', 1.6)
      line(g, 'M0-7 Q33 2 56-19', '#ffe471', 1.4)
    }, 1, j * .21 - .41)
  }
  shape(g, 'M-50-2 Q-9-39 30-31 Q-15 3-40 6Z', '#531323', '#ffdf52', 2)
  shape(g, 'M-37-3 Q-26-2-10-14 Q-19 4-37-3Z', ivory, '#ffbf19', 3)
  glow(g, -24, -6, 32, 21, '#ff9e05', .75)
  oval(g, -23, -6, 4, 3, '#fffede')
  shape(g, 'M-52-2 Q-43-29-24-32 L-9-52 -12-40 40-63 Q30-34-12-22 L-1-21Z', gold, '#ffc559', 2)
  line(g, 'M-51-4 Q-23-22-11-28 L28-47 M-36-23 Q-24-25-17-39', '#fff691', 3.2)
  shape(g, 'M-114 22 Q-114 2-89 7 Q-62 9-46-4 L-39 2 -72 18 Q-36 6-10 11 Q-31 11-41 24 L-92 35 -123 32Z',
    blue ? down(g, 6, 35, '#cefca4', '#12aa89', '#152336') : down(g, 6, 35, '#ffcb4b', '#b34b1b', '#451825'), blue ? '#a9fff4' : '#ffcd68', 1.9)
  shape(g, 'M-115 26 Q-119 6-97 5 Q-82 2-76 16 L-95 17 -93 31Z', gold, '#ffdc67', 2)
  shape(g, 'M-108 14 Q-101 7-91 17 L-99 24Z', '#4a1a1d', '#ffab21', 2)
  line(g, 'M-117 31 Q-80 38-35 20 T38 27', '#ffdf78', 3)
  for (let j = 0; j < 10; j++) {
    const u = -107 + j * 7.2, y = 33 - j * j * .14
    polygon(g, [u, y, u + 4, y + (j === 2 ? 20 : 8), u + 7, y - 1], ivory, '#d77f23', .8)
  }
  for (const d of [
    'M-108 26 C-180 31-140-36-213-14 C-254-1-237 44-202 30',
    'M-110 26 C-143 55-166 39-182 8 C-230-98-273 11-336-26',
    'M-85 22 C-123 32-174 97-201 49 Q-213 21-242 37',
  ]) {
    at(g, -108, 19, () => {
      if (blue) g.scale(.6, 1.2)
      g.translate(108, -19)
      line(g, d, blue ? '#23caa4' : '#df751b', 3)
      line(g, d, blue ? '#cbffce' : '#ffe09a', 1.15)
    })
  }
}

function firmament(g: Pen) {
  const r = randomSeed(187)
  sunrise(g, pass, 503, 113)
  box(g, 0, 0, 2100, 425, down(g, 0, 350, '#051223', '#0e3543cc', '#274e5800'))
  for (let i = 0; i < 55; i++) {
    const x = r(0, 2100), y = r(-60, 160)
    cloud(g, r, x, y, r(96, 350), r(19, 94), i % 3 ? '#347788' : '#050d1a', r(.24, .73))
  }
  range(g, pass, 623)
  glow(g, 1212, 130, 800, 239, '#e96826', .41)
  glow(g, 435, 145, 455, 210, '#31aec0', .18)
  for (let i = 0; i < 45; i++) {
    const x = r(0, 2100), y = r(207, 375)
    cloud(g, r, x, y, r(75, 276), r(9, 45), i % 4 ? '#b7d5d0' : '#295a6b', r(.23, .64))
  }
  for (let k = 0; k < 460; k++) {
    const x = r(0, 2100), y = r(0, 364)
    const s = r(.4, 1.6)
    oval(g, x, y, s * r(1, 4), s * .46, k % 3 ? '#ffae529e' : '#ffebbcee', undefined, 1, -.45)
  }
  grain(g, .046)
}

const route = trail([258, 816, 1238, 1838], [
  [0, 430], [121, 471], [377, 471], [661, 355], [918, 355],
  [1118, 441], [1345, 441], [1709, 389], [1950, 389], [2100, 431],
], 'stone')

export const dragon: World = {
  trail: route,
  sights: [
    { x: 531, y: 288, rx: 76, ry: 77, name: '转动水轮', result: '闸门放水，青铜轮带动飞瀑' },
    { x: 1534, y: 282, rx: 82, ry: 76, name: '撞响山钟', result: '铜钟摆动，白鹤飞越山门' },
  ],
  duet: '双龙戏珠',
  title: '苍龙剑崖', accent: '#ffcd70', labels: [235, 123, 192, 112],
  sky: firmament,
  scenery: shan,
  air: torrent,
  deck: relics,
  animate: wake,
  foreground: embers,
}

function banner(g: Pen, x: number, y: number, s: number, wave = 0) {
  at(g, x, y, () => {
    g.transform(1, wave, 0, 1, 0, 0)
    const cloth = 'M0-63 C48-52 40-89 98-71 L120-55 91-60 Q80-57 79-53 L107-50 Q115-44 121-45 L90-42 98-39 80-40 Q49-42 26-29 L0-24Z'
    shape(g, cloth, gradient(g, 0, -67, 101, -45, '#681924', '#bf1a15', '#fc4d15', '#8d1b21', '#ed4a15'))
    clip(g, cloth, () => {
      line(g, 'M0-59 C48-48 43-85 99-66 L119-55 M0-28 C43-32 43-53 98-42', '#feac3e', 2)
      shape(g, 'M0-50 Q23-42 52-68 L35-45 65-58 Q27-28 15-29Z', '#8315219c')
      shape(g, 'M16-48 L24-56 32-48 24-39Z', null, '#ffd475', 2)
      line(g, 'M25-62 L25-31', '#ffbe51')
    })
  }, s)
}

function shan(g: Pen) {
  const r = randomSeed(937)
  for (const [x, y, s] of [[-39, 190, .81], [187, 246, .68], [524, 243, .52], [666, 219, .62],
  [899, 247, .51], [1286, 227, .72], [1460, 217, .49], [1711, 268, .72], [1999, 180, .81]]) {
    const palette = ['#112d40', '#21475a', '#386074']
    crag(g, r, x, y + 194, 150 * s, 203, palette, '#598588')
    for (const u of [-1, 1]) {
      crag(g, r, x + 55 * u * s, y + 214, 82 * s, 174, palette, '#84aaa3')
      pagoda(g, x + 60 * u * s, y + 48, s * .32, 1)
    }
    box(g, x - 49 * s, y - 6, 104 * s, 26, '#1b2834')
    pagoda(g, x, y, s * .52, 2)
    for (let i = 0; i < 13; i++) {
      const u = x + r(-82, 86), v = y + r(37, 78)
      box(g, u, v, r(1, 4), r(2, 6), '#ffcc74')
      glow(g, u, v, 12, 11, '#ff7915', .71)
    }
  }
  for (let i = 0; i < 33; i++) cloud(g, r, r(0, 2100), r(249, 343), r(124, 283), r(12, 43), '#86b3ba', .69)
  box(g, 0, 170, 2100, 210, down(g, 170, 380, '#22485f00', '#1a475e6d', '#226677c2'))
  for (let j = 0; j < 4; j++) {
    const x = 49 + 519 * j, y = 267 + 13 * Math.sin(j * 7)
    at(g, x, y, () => {
      shape(g, 'M0 9 Q248 109 519 0 L519 44 Q286 113 0 50Z', down(g, 14, 86, '#142030', '#172736', '#40727e'))
      line(g, 'M0 8 Q248 108 519 0', '#ffa84c', 2)
      for (let k = 0; k < 32; k++) {
        const t = k / 32, u = t * 519, v = 9 * (1 - t) ** 2 + 216 * (1 - t) * t
        box(g, u, v - 6, 7, 12, '#19222e')
        if (k % 2 === 0) {
          box(g, u, v - 6, 4, 7, '#ffdb7a')
          glow(g, u, v - 1, 24, 16, fire, .57)
        }
        if (k % 3 === 0) {
          box(g, u, v + 11, 7, 15, '#091225', 3.5)
          box(g, u, v + 12, 5, 7, '#c45b21', 2)
        }
      }
    })
  }
  for (const [x, y, s] of [[-31, 190, 1.1], [181, 299, .67], [559, 268, .71], [748, 319, .51], [1087, 280, .82],
  [1443, 316, .69], [1617, 253, .87], [1908, 280, .62], [2094, 193, .95]]) {
    crag(g, r, x, 448, 165 * s, 449 - y, basalt, '#b48650')
    crag(g, r, x - 58 * s, 416, 68 * s, 366 - y, basalt, '#67746c')
    polygon(g, [x - 64 * s, y + 2, x + 65 * s, y + 2, x + 60 * s, y + 28, x + 19 * s, y + 12, x - 37 * s, y + 15], '#17293a')
    box(g, x - 64 * s, y - 7, 129 * s, 17, '#101e2c')
    box(g, x - 69 * s, y + 4, 139 * s, 3, '#6c5139')
    pagoda(g, x, y, s * .61, x === 559 || x === 1617 ? 3 : 2, true)
    box(g, x + 62 * s, y - 59 * s, 3 * s, 56 * s, '#271622')
    banner(g, x + 63 * s, y - 20 * s, s * .56)
    glow(g, x, y - 15, 96 * s, 97 * s, '#ff701a', .41)
  }
  for (let i = 0; i < 25; i++) cloud(g, r, r(-15, 2100), r(335, 411), r(129, 313), r(14, 32), '#8dc2c5', .54)
  grain(g, .06)
}

function masonry(g: Pen, r: Dice, x: number, y: number, w: number, h: number) {
  const bevel = r(5, 14), chip = r(0, 7), skew = (x - 1050) * h * .00043
  const slab = [x, y + chip, x + bevel, y, x + w - 5, y + 1, x + w, y + 6, x + w + skew, y + h - 4,
    x + w + skew - 17, y + h - 1, x + skew + 8, y + h - 2, x + skew, y + h - 7]
  const bright = r() < .4
  polygon(g, slab, down(g, y, y + h, bright ? '#47606c' : '#334659', bright ? '#293b4c' : '#1b293c'), '#040d1a', 2)
  polygon(g, [x, y + chip, x + bevel, y, x + w - 5, y + 1, x + w - 12, y + 3, x + bevel, y + 2], '#829391')
  for (let i = 0; i < Math.floor(w * .32); i++) {
    const a = r(8, w - 9), b = r(3, h - 2)
    const u = x + a + skew * b / h
    polygon(g, [u, y + b, u + r(6, 27), y + b - r(.3, 1.5), u + r(-7, 12), y + b + 1], i % 3 ? '#0d1e334d' : '#b5c1bc2b')
  }
  if (r() < .6) {
    const u = x + r(15, w - 31)
    polygon(g, [u, y, u + 14, y + h * .38, u + 9, y + h * .54, u + 42, y + h * .94, u + 6, y + h * .55, u + 9, y + h * .44], '#0f1728')
  }
}

const pennants = [[46, 178, .94], [951, 216, .76], [1370, 243, .49], [1987, 177, .91]]

function chain(g: Pen, a: number, b: number, y: number, sag: number) {
  const left = route.y(a) + y, right = route.y(b) + y
  const wire = 'M' + a + ' ' + left + ' Q' + (a + b) / 2 + ' ' + ((left + right) / 2 + sag) + ' ' + b + ' ' + right
  line(g, wire, '#071321', 5.8)
  line(g, wire, '#be7742', 1.6)
  for (let n = 1; n < 14; n += 2) {
    const z = n / 14, angle = Math.atan((right - left + sag * (2 - 4 * z)) / (b - a))
    oval(g, a + (b - a) * z, left + (right - left) * z + 2 * sag * z * (1 - z), 6.1, 3.58, null, '#f1be69', 1.4, angle)
  }
}

function terrace(g: Pen, r: Dice, from: number, to: number) {
  span(g, route, from, to, 5, 325, down(g, 354, 554, '#2d4551', '#142635', '#081320'))
  for (let x = from; x < to;) {
    const w = r(37, 89), y = route.y(x), h = r(17, 68), u = x + w
    const c = r() < .4 ? '#2b4251' : '#1d2d3e'
    polygon(g, [x, y, x + w, y + 20, u - 12, y + h + 51, x - 12, y + h + 76], c, '#101b2c', 2)
    polygon(g, [x - 2, y, x + 18, y + 20, x - 13, y + h + 80], '#466372')
    if (r() < .39) {
      polygon(g, [x + 8, y + 23, x + 18, y + 36, x + 14, y + 61, x + 31, y + h + 65], null, '#fc8625', 1.3)
      glow(g, x + 22, y + 54, 19, 58, fire, .38)
    }
    x += w * .8
  }
  for (let x = from + 24; x < to - 39; x += r(48, 86)) {
    const h = 560 - route.y(x)
    crag(g, r, x, 585, r(42, 98), h * r(.34, .87), basalt, '#486778')
  }
}

function copperArch(g: Pen, x: number, width: number) {
  const y = route.y(x)
  at(g, x, y, () => {
    g.scale(width / 112, 1)
    shape(g, 'M-107 2 L-112 168 -83 168 Q-78 50 0 47 Q84 51 85 168 L110 168 103-7Z',
      down(g, 10, 161, '#213c4a', '#39556a', '#131d2d'), '#050e18', 3)
    line(g, 'M-95 165 Q-91 38 0 36 Q94 39 96 165', '#ba7b3f', 4)
    line(g, 'M-89 166 Q-86 45 0 43 Q90 44 90 165', '#fabc4c', 1.4)
    for (let i = 0; i < 15; i++) {
      const a = i * Math.PI / 14
      polygon(g, [96 * Math.cos(a), 152 - 111 * Math.sin(a), 116 * Math.cos(a), 151 - 133 * Math.sin(a)], null, '#0e1a2b', 2)
    }
    for (const sign of [-1, 1]) {
      box(g, sign * 73 - 3, 83, 5, 58, '#211822')
      box(g, sign * 73 - 6, 133, 12, 22, '#fa7422', 4)
      glow(g, sign * 73, 144, 44, 61, fire, .58)
    }
  })
}

function platform(g: Pen) {
  const r = randomSeed(406)
  for (const [x, s] of [[-21, .94], [946, .42], [1069, .32], [1378, .48], [2097, .89]]) {
    const y = route.y(x) - 36
    pine(g, r, x, y, s, x > 1100, true)
    crag(g, r, x, y + 7, s * 126, s * 81, basalt, '#b77236')
  }
  for (const [x, y] of pennants) {
    box(g, x - 3, y, 6, route.y(x) - y - 26, across(g, x - 3, x + 3, '#e6983f', '#712e1e', '#111424'))
    polygon(g, [x - 6, y + 3, x, y - 21, x + 6, y + 3, x, y + 11], '#8c5c32', '#ffd16a', 1.6)
    box(g, x - 8, route.y(x) - 67, 16, 39, '#211927')
    for (let i = 0; i < 4; i++)box(g, x - 8, route.y(x) - 63 + i * 8, 16, 2, '#ffa337')
  }
  // The crossing leaves a real opening below its bronze links. Falling water
  // and drifting mist stay visible between these two separate abutments.
  for (const [left, right] of [[-25, 382], [651, 942], [1120, 1418], [1652, 2109]]) terrace(g, r, left, right)
  for (const [x, w] of [[1030, 100], [1534, 127]]) copperArch(g, x, w)
  chain(g, 373, 656, 18, 114)
  chain(g, 367, 655, 8, 45)
  for (let i = 0; i < 11; i++) {
    const t = i / 10, u = 373 + 283 * t
    const v = route.y(373) + 18 + t * (route.y(656) - route.y(373)) + 228 * t * (1 - t)
    polygon(g, [u, route.y(u) + 4, u, v], null, '#172433', 6)
    polygon(g, [u - 2, route.y(u) + 3, u - 2, v], null, '#cc944d', 1.6)
  }
  const rail = [-5, 116, 258, 370, 468, 561, 657, 807, 919, 1012, 1127, 1244, 1377, 1457, 1610, 1705, 1854, 1955, 2088]
  for (const [i, x] of rail.entries()) {
    if (i < rail.length - 1) chain(g, x, rail[i + 1], -79, 33)
    at(g, x, route.y(x) - 42, () => {
      box(g, -9, -47, 19, 49, across(g, -9, 10, '#8e652e', '#3c2532', '#111928'))
      box(g, -12, -42, 25, 6, down(g, -42, -36, '#ffcb63', '#72381e'))
      shape(g, 'M-11-43 L-8-52 -3-54 0-62 4-53 10-49 9-43Z', '#12212f', '#af743b', 1.6)
      shape(g, 'M0-35 L5-26 0-18 -5-26Z', '#ffa338')
    })
  }
  span(g, route, -1, 2101, -43, 27, obsidian)
  for (let x = 0; x < 2100;) {
    const slope = Math.abs(route.slope(x)), overWater = x > 367 && x < 649
    const size = overWater ? 22 : slope > .05 ? 32 : r(54, 101)
    const w = Math.min(size, 2101 - x)
    const y = route.y(x), v = route.y(x + w)
    if (overWater) {
      polygon(g, [x, y - 42, x + w - 2, v - 42, x + w - 5, v + 10, x - 4, y + 10],
        down(g, y - 38, y + 5, '#dba260', '#8d4b33', '#502530', '#9e5d2e'), '#261b29', 1.7)
      polygon(g, [x - 3, y + 9, x + w - 5, v + 9, x + w - 7, v + 17, x - 5, y + 17], '#3e2329')
      oval(g, x + 5, y + 4, 2.7, 2.2, '#ffce60', '#5a3425')
    } else {
      at(g, x, y, () => {
        g.transform(1, (v - y) / w, 0, 1, 0, 0)
        masonry(g, r, 0, -43, w, 24)
        masonry(g, r, 0, -19, w, 35)
        box(g, 0, 15, w, 7, gold(g, 15, 7))
      })
    }
    x += w
  }
  edge(g, route, -42, '#ce9258', 2.5)
  edge(g, route, 18, '#b77438', 2)
  edge(g, route, 24, '#fabf63', 1.5)
  for (let x = 18; x < 2100; x += 56) {
    onPath(g, route, x, 24, () => {
      shape(g, 'M-9 0 L0-6 9 0 0 6Z', '#b07938', '#f6bf67')
      oval(g, 0, 0, 3, 2, '#072031')
    })
  }
  box(g, 0, 492, 2100, 68, down(g, 492, 560, '#08132000', '#0508168f'))
}

function gold(g: Pen, y: number, h: number) {
  return down(g, y, y + h, '#fff4a4', '#f9b535', '#a34910', '#6b2917', '#ce7923')
}

function foot(g: Pen, w: number) {
  cast(g, 1, 1, w)
  polygon(g, [-w, 0, -w + 12, -13, w - 12, -13, w, 0], '#503338', '#c7823e', 2)
  box(g, -w, -1, w * 2, 6, '#111320', 2)
  box(g, 3 - w, -4, w * 2 - 6, 4, gold(g, -4, 4), 2)
  box(g, 7 - w, -14, w * 2 - 14, 6, gold(g, -14, 6))
}

function chronicle(g: Pen) {
  const r = randomSeed(508)
  foot(g, 95)
  for (const u of [-58, 58]) {
    at(g, u, 0, () => {
      box(g, -6, -149, 12, 135, across(g, -6, 6, '#f39f37', '#7e281c', '#321125'), 2)
      box(g, -10, -29, 20, 15, gold(g, -29, 15), 3)
      oval(g, 0, -151, 7, 10, gold(g, -161, 20))
    })
  }
  line(g, 'M-51-149 L0-170 51-149', gilding, 2.2)
  shape(g, 'M-67-148 Q0-151 67-148 L67-31 Q0-29 -67-31Z',
    across(g, -69, 69, '#aa581e', '#e4ad58', '#fceeb1', '#e6a95a', '#c16f2b'), '#8a441a', 2)
  box(g, -56, -138, 112, 100, '#83351a')
  box(g, -53, -136, 106, 96, down(g, -136, -40, '#db8644', '#ffe5a0', '#f5aa54'))
  const scene = 'M-49-132 H49 V-44 H-49Z'
  clip(g, scene, () => {
    oval(g, 16, -109, 14, 14, '#ffdb74', '#fff3b1', 2)
    shape(g, 'M-56-59 L-37-86 -30-79 -3-111 4-92 10-100 21-87 58-101 V-41 H-54Z', '#975338')
    shape(g, 'M-56-59 L-37-86 -33-83 -44-69 -27-77 -6-103 -16-79 -5-82 -17-63Z', '#4b362d')
    shape(g, 'M-51-67 L-29-65 -17-70 7-62 44-84 57-77 55-40 -53-43Z', '#3a3131')
    line(g, 'M-52-102 H-18 L-27-105 -39-106 M19-95 H48 L40-98 H27 M-21-69 Q5-76 28-70', '#ffdc86', 2.4)
    pagoda(g, 32, -63, .13, 2)
    for (let i = 0; i < 100; i++) box(g, r(-48, 48), r(-130, -44), r(1, 6), r(.5, 1.5), '#fff7ba57')
    shape(g, 'M-14-45 Q-6-61 12-58 Q-7-62-1-72 Q11-73 5-79 Q20-71 10-70 Q2-64 18-60 Q22-55 6-55 Q-8-54 11-43Z', '#f7c879')
    box(g, -44, -128, 10, 14, '#b23518')
    line(g, 'M-42-117 V-126 H-37 V-117 H-39 V-123', '#ffd895', 1.2)
  })
  for (const y of [-150, -36]) {
    box(g, -81, y, 162, 12, gold(g, y, 12), 5)
    box(g, -68, y - 1, 136, 14, down(g, y - 1, y + 13, '#fff2b0', '#df9851', '#954226'), 4)
    for (const x of [-72, 64]) {
      box(g, x, y - 2, 8, 16, gold(g, y - 2, 16), 2)
      box(g, x + 2, y - 2, 4, 16, '#7c2023', 1)
    }
  }
  for (const side of [-1, 1]) {
    at(g, 57 * side, -115, () => {
      g.scale(side, 1)
      shape(g, 'M0-21 L12-10 Q19 25 27 37 L22 34 22 46 Q3 26 1 5Z', '#cc2522', '#f6a53d')
      line(g, 'M5-11 Q13 13 18 32', '#711120', 2)
      shape(g, 'M-3-4 L8-16 20-4 8 7Z', gold(g, -16, 23), '#f8d675')
      oval(g, 8, -4, 5, 5, '#bb1820', '#ff9e2d', 1.4)
    })
  }
}

function blade(g: Pen, x: number, y: number, angle: number, size: number, ember: boolean) {
  at(g, x, y, () => {
    const core = ember ? '#ffb022' : '#95eeea'
    const edge = ember ? '#ffe9a3' : '#e8ffff'
    const side = ember ? '#d74411' : '#34758d'
    const sheet = across(g, -10, 10, edge, side, core, edge)
    shape(g, 'M0-155 L10-128 7-41 4-17 -5-17 -8-41 -10-128Z', sheet, edge, 1.6)
    shape(g, 'M0-153 V-20 L-8-36 -9-126Z', core)
    shape(g, 'M0-134 L4-116 0-44 -3-116Z', side)
    line(g, 'M0-129 V-46', ivory, 1.7)
    shape(g, 'M-33-44 Q-15-27 0-49 Q15-27 33-44 L28-32 13-24 6-17 -6-17 -14-25 -27-31Z',
      gold(g, -46, 31), '#ffcb70', 1.8)
    shape(g, 'M-16-35 L0-44 16-35 0-20Z', '#622430', '#fac658', 2)
    oval(g, 0, -34, 6, 7, core, '#f8e7ba')
    box(g, -5, -20, 10, 36, '#6e1723', 2)
    for (let i = -19; i < 13; i += 5) polygon(g, [-5, i + 2, 5, i], null, '#e6922a', 1.5)
    shape(g, 'M-8 14 L-9 21 0 31 9 21 8 14Z', gold(g, 14, 17), '#ffc775')
    glow(g, 0, -96, 27, 67, core, .32)
  }, size, angle)
}

function casket(g: Pen) {
  cast(g, 0, -1, 96)
  for (const s of [-1, 1]) {
    blade(g, s * 9, -52, s * .72, .99, s < 0)
    at(g, s * 76, -5, () => {
      for (let i = 0; i < 6; i++) {
        const y = -3 * i
        oval(g, Math.sin(i) * 3, y, 13, 4, gold(g, y - 5, 11), '#ae5217')
      }
      oval(g, 0, -16, 5, 2, '#914422')
    })
  }
  shape(g, 'M-69-77 Q-66-119-38-125 H48 Q73-117 73-77Z', down(g, -126, -73, '#fd6932', '#9b1923', '#431323'), obsidian, 3)
  for (const x of [-63, -34, 26, 56]) {
    at(g, x, -78, () => shape(g, 'M0 0 Q0-31 10-45 H22 Q11-32 12 0Z', gold(g, -43, 43), '#703225', 1.3))
  }
  line(g, 'M-62-105 Q0-113 70-105 M-64-98 Q-3-104 70-98', '#6d2322', 1.7)
  box(g, -69, -85, 142, 13, gold(g, -85, 13), 3)
  box(g, -68, -76, 139, 19, '#2b101f', 2)
  glow(g, 0, -68, 80, 28, '#ff720e', .85)
  box(g, -65, -69, 132, 4, '#ffeb99', 2)
  shape(g, 'M-71-62 H74 L66-7 Q61 1 0 1 L-66-4Z',
    down(g, -62, -2, '#e04020', '#8c1426', '#350f1e'), '#120c19', 3)
  for (const y of [-45, -27, -10]) {
    box(g, -63, y, 124, 2, '#4f1620')
    box(g, -63, y + 2, 124, 1, '#f46435')
  }
  for (const x of [-66, -40, 32, 58]) {
    box(g, x, -61, 11, 53, across(g, x, x + 11, '#ffec78', '#fc9e34', '#82391f'), 1)
    for (const y of [-48, -23]) oval(g, x + 5, y, 3, 3, '#673129', ivory)
  }
  box(g, -73, -66, 149, 12, gold(g, -66, 12), 3)
  box(g, -70, -12, 141, 10, gold(g, -12, 10), 3)
  shape(g, 'M-25-58 L0-81 26-58 20-44 0-27 -19-43Z', gold(g, -78, 48), '#ffc564', 2.2)
  shape(g, 'M-14-58 L0-73 15-58 0-40Z', '#391a24', '#fff28c', 2)
  oval(g, 0, -60, 6, 6, '#ffc842')
  shape(g, 'M0-58 L-4-49 4-49Z', '#fff2ad')
}

function gate(g: Pen) {
  foot(g, 109)
  box(g, -82, -128, 165, 116, down(g, -128, -12, '#291425', '#9e2c1a', '#321726'))
  shape(g, 'M-42-15 V-91 Q-42-121 0-123 Q42-121 42-91 V-15Z', down(g, -125, -15, '#ff8912', '#ffef7d', '#fffac2'), '#eb912b', 5)
  for (const sign of [-1, 1]) {
    at(g, sign * 61, -13, () => {
      box(g, -11, -122, 22, 122, across(g, -11, 11, '#3c1520', '#f15126', '#92201c', '#260e20'))
      for (const y of [-114, -98, -29, -16]) box(g, -13, y, 26, 7, gold(g, y, 7))
      box(g, -16, -14, 32, 14, down(g, -14, 0, '#b0976c', '#272533'))
      box(g, -13, -21, 26, 7, '#7c5942')
    })
    const x = sign * 87
    box(g, x - 3, -124, 5, 97, '#502025')
    oval(g, x, -88, 16, 26, across(g, x - 16, x + 16, '#66111f', '#d32417', '#ff9c36', '#da181b', '#610e20'), '#d5772c')
    glow(g, x, -87, 36, 46, fire, .65)
    for (const y of [-115, -67]) box(g, x - 9, y, 18, 5, gold(g, y, 5))
    for (let j = -1; j < 2; j++) box(g, x - 1 + j * 3, -57, 2, 19, '#e84324')
  }
  box(g, -91, -127, 183, 14, gold(g, -127, 14), 2)
  eaves(g, 0, -128, .91, true)
  box(g, -35, -134, 70, 24, '#fad467', 3)
  box(g, -33, -132, 66, 20, '#2b1520', 3)
  for (const n of [-1, 1]) {
    at(g, 14 * n, -122, () => shape(g, 'M-11 0 L0-5 11 0 0 5Z', '#d17529', '#fbd872'))
  }
  for (let j = 0; j < 3; j++) {
    const y = -23 + j * 7, u = 43 + j * 7
    box(g, -u, y, u * 2, 7, down(g, y, y + 7, '#dac08e', '#594435', '#311b28'))
  }
}

function crucible(g: Pen) {
  foot(g, 79)
  for (const sign of [-1, 1]) {
    at(g, sign * 55, -61, () => {
      g.scale(sign, 1)
      shape(g, 'M-25 2 Q8 15 14 47 L3 47 Q-1 27-37 24Z', '#492a2b', '#cb8034', 3)
      shape(g, 'M6-23 Q26-54 36-32 C52-10 26 0 6-2Z', '#351b26', '#eea641', 3)
      oval(g, 24, -19, 10, 11, obsidian, '#de7124', 3)
      oval(g, 28, -39, 4, 3, '#ffcc38')
    })
  }
  const urn = 'M-72-89 Q-73-45 -46-33 Q0-2 46-33 Q73-45 72-89Z'
  shape(g, urn, across(g, -73, 72, '#e5892d', '#5a2324', '#281525', '#4d2323', '#ba6620'), '#1c0e1e', 3)
  line(g, 'M-67-67 Q-55-20 0-24 Q59-22 68-67 M-72-75 Q-2-46 72-75', '#e8a345', 2)
  for (let k = -4; k <= 4; k++) {
    at(g, k * 13, -47 - k * k * .87, () => {
      shape(g, 'M-5-3 L0-10 5-3 0 9Z', '#d64c10', '#ffb531', 1.4)
      oval(g, 0, -1, 2, 4, '#ffea7e')
    }, 1, -.17 * k)
  }
  oval(g, 0, -85, 76, 19, gold(g, -92, 22), '#faac31', 1.6)
  oval(g, 0, -88, 67, 13, '#8a2212', '#ffde7e', 2.6)
  oval(g, 0, -87, 59, 11, '#ff9a1f', '#ff5e0a', 2)
  glow(g, 0, -86, 122, 63, '#ff570c', .75)
}

function relics(g: Pen) {
  wheelHousing(g, randomSeed(678))
  bellFrame(g)
  platform(g)
  const stations = [chronicle, casket, gate, crucible]
  route.stops.forEach((x, i) => at(g, x, route.y(x) - 11, () => {
    glow(g, 0, -72, 171, 167, '#341428', .58)
    glow(g, 0, -57, 155, 119, '#ef8221', .26)
    stations[i](g)
  }))
  grain(g, .035)
}

function door(g: Pen, open: number) {
  for (const side of [-1, 1]) {
    at(g, side * 42, -23, () => {
      g.scale(-side * (1 - open * .82), 1)
      g.transform(1, open * .16, 0, 1, 0, 0)
      box(g, 0, -88, 41, 88, across(g, 0, 42, '#38162a', '#ac281a', '#5f1921'), 1)
      for (let j = 0; j < 4; j++) box(g, 10 * j, -88, 1, 88, '#440e22')
      box(g, 39, -88, 2, 88, '#ef9a36')
      for (let j = 0; j < 3; j++) {
        box(g, 0, -78 + j * 32, 41, 6, '#58181b')
        for (let k = 0; k < 3; k++) {
          oval(g, 7 + k * 13, -75 + j * 32, 2.4, 2.4, '#ffba35', '#b34313')
        }
      }
      shape(g, 'M15-43 L27-55 39-43 27-34Z', gold(g, -56, 22), '#ffbb3f')
      oval(g, 27, -39, 7, 8, null, '#ffe994', 2)
    })
  }
}

function heat(g: Pen, t: number, power: number, burst: number) {
  const intensity = .7 + power * .36
  const flicker = (row: number) => {
    for (let i = -4; i <= 4; i++) {
      const x = i * 12 + row * 4
      const v = .8 + .2 * Math.sin(t * 7 + i * 4.31)
      const s = (1 - Math.abs(i) * .095) * intensity * v * (row ? .71 : 1.2)
      at(g, x, -89 + row * 4, () => {
        g.scale(1, s)
        shape(g, 'M-14 2 C-23-23 2-33-6-62 Q11-53 1-31 Q8-34 14-41 Q8-26 19-15 Q17 0 0 4Z',
          row ? '#ffbd15db' : '#ff520eeb')
        shape(g, 'M-8 1 Q-14-14 1-35 Q5-19 12-8 L8 2Z', row ? '#fff091' : '#ffbd17')
      }, 1, Math.sin(i * 7 + t * 4.8) * .27)
    }
  }
  glow(g, 0, -105, 144, 112, '#f94601', intensity * .77)
  flicker(0)
  const angle = .19 + burst * .27
  clip(g, 'M-110-280 H140 V-83 H-110Z', () => {
    blade(g, -19, -53 - burst * 17, angle, 1.03, true)
    line(g, 'M-12-100 Q-5-118 27-127 C49-134 41-143 16-146', '#ffac20', 2.4)
    line(g, 'M-12-101 Q-5-119 27-128 C49-135 41-144 16-147', ivory, 1)
  })
  flicker(1)
  glow(g, 0, -90, 76, 26, '#ffe531', .83)
  for (let i = 0; i < 22; i++) {
    const a = (t * (.41 + i % 9 * .04) + i * .164) % 1
    const x = Math.sin(i * 7) * (62 + burst * 47 * a) + 23 * a
    const y = -99 - a * (71 + 33 * Math.abs(Math.sin(i)) + burst * 53)
    fade(g, 1 - a, () => oval(g, x, y, 1.4, 3, ivory, undefined, 0, .4))
  }
  glint(g, -19 + 156 * Math.sin(angle), -53 - 156 * Math.cos(angle) - burst * 17, 4 + 9 * power, ivory)
}

function wake(g: Pen, f: WorldFrame) {
  const t = f.reduced ? 0 : f.t
  turnWheel(g, f)
  toll(g, f)
  for (const [x, y, s] of pennants) {
    if (onStage(f, x)) {
      banner(g, x, y + 14 + 63 * s, s, Math.sin(t * 2.9 + x) * .089)
    }
  }
  route.stops.forEach((x, i) => {
    if (!onStage(f, x)) return
    const { power, age, burst, visited, hover } = light(f, i, route)
    at(g, x, route.y(x) - 11, () => {
      glow(g, 0, 1, 122, 15, '#ff8c26', .19 + power * .36)
      if (i === 0) {
        glow(g, 16, -109, 74, 76, '#ff9c21', power * .77)
        glint(g, 16, -109, 5 + 9 * power, '#fff4a5')
        for (const n of [-65, 65]) glint(g, n, -120, 3 + power * 4, '#ffed94')
        if (burst > 0) {
          fade(g, burst, () => {
            oval(g, 16, -109, 19 + 37 * age, 19 + 37 * age, null, '#fff5bc', 1.9)
            for (let j = 0; j < 10; j++) {
              const a = tau * j / 10 + age
              const r = 25 + age * 56
              glint(g, 16 + r * Math.cos(a), -109 + r * Math.sin(a), 5.6, '#fffca5')
            }
          })
        }
      } else if (i === 1) {
        glow(g, 0, -65, 96, 38, '#ff940e', power * .61)
        glint(g, 0, -62, 6 + 12 * power, ivory)
        fade(g, burst, () => {
          for (let j = 0; j < 13; j++) {
            const u = j - 6
            const y = -65 - (44 + 70 * Math.abs(Math.sin(j * 8))) * burst
            const a = (4 + Math.cos(9 * age + j) * 3)
            oval(g, u * (7 + 12 * age), y, a, 7, '#ffbb00', ivory, 2.2, u * .18)
          }
          at(g, -83 + age * 158, -62, () => {
            shape(g, 'M-79 57 Q3-26 79-60 Q22-22-79 57Z', '#fff3ae', '#ffae28', 2)
            glint(g, 9, -10, 21, ivory)
          })
        })
      } else if (i === 2) {
        const open = Math.min(.98, .08 + power * .23 + (visited ? .32 : 0) + .57 * burst + .14 * hover)
        door(g, open)
        glow(g, 0, -49, 77, 93, '#ffa522', open)
        glint(g, 0, -122, 6 + power * 9, ivory)
        for (const u of [-87, 87]) glow(g, u, -88, 48, 52, '#ff9328', power * .72)
        polygon(g, [-35 * open, -23, 35 * open, -23, 117, 17, -117, 17],
          down(g, -23, 18, '#ffef918c', '#ffae3800'))
      } else {
        heat(g, t, power, burst)
      }
      if (visited) glint(g, 0, -7, 7, '#fff09f')
    })
  })
}

function embers(g: Pen, f: WorldFrame) {
  blossoms(g, f)
  if (f.reduced) return
  for (let i = 0; i < 110; i++) {
    const v = 16 + (i % 9) * 4
    const x = (i * 177.12 + f.t * v * .74) % 2150 - 25
    if (!onStage(f, x, 15)) continue
    const y = 540 - (i * 69.23 + f.t * v) % 562
    const size = .48 + (i % 8) * .24
    const power = .58 + Math.sin(f.t * 3 + i) * .38
    fade(g, power, () => {
      if (size > 1.37) glow(g, x, y, 10, 10, '#ff5d17', .68)
      oval(g, x, y, size * .63, size * 1.8, i % 2 ? ivory : '#ff9f2e', undefined, 0, .72)
    })
  }
}

const jade = '#80fff0'
const fallsX = 531
const bellX = 1534
function wheelHousing(g: Pen, r: Dice) {
  at(g, fallsX, 288, () => {
    for (const sign of [-1, 1]) {
      at(g, 0, 0, () => {
        g.scale(sign, 1)
        for (let i = 0; i < 4; i++) {
          const x = 104 + i * 15
          crag(g, r, x, 104 - 26 * i, 58 - i * 5, 170 - i * 11, basalt, '#3d877b')
        }
        shape(g, 'M67 4 L102 12 96 83 67 78Z', across(g, 67, 101, '#b06b29', '#542e20', '#252631'), '#2a1c1a', 2)
        line(g, 'M69 0 L84 26 88 77', '#ffbe53', 2)
        box(g, 58, -86, 17, 166, across(g, 58, 75, '#598880', '#1d4d59', '#213043'))
        box(g, 56, -93, 20, 12, gold(g, -93, 12))
        for (let j = 0; j < 11; j++) {
          const u = r(75, 148), v = r(-92, 33)
          oval(g, u, v, r(4, 11), r(1.4, 4), j % 3 ? '#116355' : '#60976a', undefined, 0, r(-1, 1))
        }
      })
    }
    box(g, -81, -104, 162, 21, down(g, -104, -83, '#df9e43', '#552c28', '#1c2930'))
    eaves(g, 0, -103, .69)
  })
}

function waterfall(g: Pen, f: WorldFrame) {
  const { time } = event(f)
  const { active, emphasis, burst, age } = signal(f.sights[0], f.reduced)
  if (!onStage(f, fallsX, 256)) return
  const rush = active ? 1 : 0
  const water = 46 + rush * 28 + burst * 8
  at(g, fallsX, 188, () => {
    const shade = across(g, -water, water, '#297d98', '#74ecdb', '#f7fff9', '#39c3bb', '#d8fff1', '#387794')
    glow(g, 0, 128, 191, 274, '#1effec', .26 + burst * .22)
    polygon(g, [-water, 0, water, -1, water - 5, 67, water + 34, 328, -water - 17, 366, -water + 5, 98],
      down(g, 0, 336, '#75d9d2', '#28779c', '#38b0b2', '#4eacc7'))
    for (let i = -5; i <= 5; i++) {
      const u = i * water / 5, sway = 7 * Math.sin(i * 2 + time * 2)
      polygon(g, [u - 5, 0, u + 5, 0, u + 3, 95, u + sway + 7, 217, u * 1.38 + 6, 358, u * 1.4 - 8, 347, u + sway - 7, 204, u - 5, 115],
        i % 2 ? shade : '#b7f4f3ae')
    }
    for (let i = 0; i < 45; i++) {
      const k = wrap(i * 54.32 + time * (121 + rush * 94 + (i % 7) * 17), 357)
      const u = water * Math.sin(i * 1.3489) * (.91 + k * .001)
      polygon(g, [u, k, u + 1, k, u + 3, k + 18 + i % 6 * 11], i % 3 ? '#ffffffb3' : '#57ffffb0')
    }
    for (let i = 0; i < 31; i++) {
      const u = Math.cos(i * 8.3) * 111, v = 333 + 19 * Math.sin(time * 3.1 + i)
      oval(g, u, v, 27, 9 + i % 3 * 5, i % 3 ? '#cff6ec85' : '#91fff7a7')
    }
    glow(g, 0, 343, 207, 68, '#b0ffff', .74)
    glow(g, 0, 255, 205, 74, '#38aabb', .43)
    for (let i = 0; i < 18; i++) {
      const v = wrap(time * 1.45 + i * .32, 1)
      const u = Math.sin(i * 7 + v * .5) * (81 + v * 84)
      oval(g, u, 349 - Math.sin(v * Math.PI) * 58, 1.7, 3.3, '#cfffff')
    }
    const raised = active ? (Number.isFinite(age) ? Math.min(1, age * 2.8) : 1) : 0
    box(g, -68, 0, 137, 41 - 31 * raised, down(g, 0, 42, '#19303c', '#2f6159', '#875426'))
    box(g, -71, 36 - 31 * raised, 142, 6, gold(g, 36 - 31 * raised, 6))
    glow(g, 0, 97, 109, 113, jade, emphasis * .53)
  })
}

function turnWheel(g: Pen, f: WorldFrame) {
  if (!onStage(f, fallsX, 124)) return
  const { time } = event(f)
  const { hits, active, burst, age, emphasis } = signal(f.sights[0], f.reduced)
  const turn = (active ? hits * .227 + time * 1.04 : .12 * Math.sin(time * 1.42)) + .1 * emphasis
    + (age < 1.8 ? tau * (1 - (1 - age / 1.8) ** 3) : 0)
  at(g, fallsX, 288, () => {
    const metal = gold(g, -84, 169)
    oval(g, 0, 0, 73, 73, null, obsidian, 13)
    oval(g, 0, 0, 70, 70, null, metal, 8)
    oval(g, 0, 0, 64, 64, null, '#102331', 3)
    oval(g, 0, 0, 34, 34, '#3b1d21', gilding, 3)
    for (let k = 0; k < 12; k++) {
      at(g, 0, 0, () => {
        shape(g, 'M-5-63 L7-64 1-29 -11-14 -12-34Z', '#844320', '#ffbf56', 1.5)
        shape(g, 'M-6-61 L-2-45 -8-32 -7-46Z', '#ffad4c')
        shape(g, 'M-11-86 L10-82 7-69 -16-69 -15-75Z',
          k % 2 ? '#692e1f' : '#87421c', '#ffc872', 1.7)
        box(g, -10, -80, 16, 4, k % 2 ? '#ffa628' : '#346557')
        oval(g, 0, -68, 4.4, 4.4, '#321b23', '#ed992d', 1.5)
        oval(g, 0, -68, 2.1, 2.1, active ? jade : gilding)
      }, 1, k * tau / 12 + turn)
    }
    oval(g, 0, 0, 37, 37, '#194953', '#f5aa41', 2.8)
    oval(g, 0, 0, 32, 32, '#0c2330', '#9f6320', 2.1)
    at(g, 0, 0, () => {
      for (let j = 0; j < 6; j++) {
        at(g, 0, 0, () => {
          shape(g, 'M-3-9 Q-10-24 5-28 Q14-15-3-9Z', active ? '#12bda8' : '#ab5622', '#ffbb52', 1.1)
          line(g, 'M0-13 Q3-17 5-24', active ? jade : ivory, 1.6)
        }, 1, j * tau / 6)
      }
    }, 1, -turn)
    oval(g, 0, 0, 13, 13, metal, '#102033', 2)
    oval(g, 0, 0, 9, 9, active ? '#22f4d4' : '#962e1e', '#ffe899', 1.3)
    glint(g, -2, -2, 5 + emphasis * 7 + burst * 12, ivory)
    if (active) {
      for (let j = 0; j < 16; j++) {
        const k = wrap(j * .376 + time * 1.2, 1)
        const u = Math.sin(j) * 56 + (j % 2 ? -1 : 1) * 39 * k
        oval(g, u, 32 + 77 * k * k, 1.5, 3.5, '#d9fff7', undefined, 0, Math.sin(j) * .42)
      }
    }
  })
}

function bellFrame(g: Pen) {
  at(g, bellX, 282, () => {
    for (const x of [-85, 85]) {
      const h = route.y(bellX + x) - 313
      box(g, x - 9, -103, 18, h + 103, across(g, x - 9, x + 9, '#522923', '#ed7932', '#812023', '#311921'))
      box(g, x - 15, h - 32, 31, 39, down(g, h - 32, h + 7, '#a8834c', '#304354', '#112431'), 4)
      for (const y of [h - 38, h - 27, -77, -89]) box(g, x - 13, y, 27, 6, gold(g, y, 6), 2)
    }
    box(g, -99, -105, 199, 14, gold(g, -105, 14))
    eaves(g, 0, -106, .97)
    for (const side of [-1, 1]) {
      at(g, 0, 0, () => {
        g.scale(side, 1)
        shape(g, 'M42-89 H75 V-54 Q59-80 42-89Z', '#5f271f', gilding, 2)
        line(g, 'M54-86 Q67-84 71-67', gilding, 1.4)
      })
    }
    line(g, 'M-13-93 L0-64 13-93', '#132132', 6)
    line(g, 'M-13-93 L0-64 13-93', '#e8aa58', 2)
  })
}

function toll(g: Pen, f: WorldFrame) {
  if (!onStage(f, bellX, 159)) return
  const { time } = event(f)
  const { hits, active, emphasis, burst, age } = signal(f.sights[1], f.reduced)
  const swing = (age < 5 ? Math.sin(age * 10) * .38 * Math.exp(-age * .78) : 0) + .04 * emphasis * Math.sin(time * 4)
  at(g, bellX, 282, () => {
    at(g, 0, -72, () => {
      oval(g, 0, 5, 15, 12, null, '#ffbe59', 5)
      shape(g, 'M-57 111 Q-40 95-40 53 Q-39 18-13 16 H13 Q40 14 41 52 Q39 94 58 111Z',
        across(g, -49, 49, '#83512c', '#4e7562', '#885e28', '#224c49', '#103638', '#e18023'), '#201725', 3.4)
      for (const y of [29, 39, 71, 96]) {
        const w = y === 29 ? 31 : y === 96 ? 49 : 40
        box(g, -w, y, 2 * w, 7, gold(g, y, 7), 2)
      }
      for (let n = -2; n <= 2; n++) {
        const u = n * 15
        polygon(g, [u, 46, u + 5, 58, u, 70, u - 5, 58], active ? '#fdb445' : '#475344', '#f2ac56')
        oval(g, u, 88, 4, 4, active ? jade : '#773e21', gilding, 1.4)
      }
      oval(g, 0, 112, 59, 12, '#381f24', '#ffbb4b', 4)
      oval(g, 0, 111, 53, 8, active ? '#df6b16' : '#120e18')
      line(g, 'M0 112 V146', '#cf3817', 5)
      oval(g, 0, 123, 11, 12, gold(g, 111, 22), '#89251e', 1.7)
      shape(g, 'M0 131 L10 153 -10 153Z', active ? '#ffac2c' : '#c33215')
      glow(g, 0, 109, 67, 56, active ? fire : ivory, .17 + emphasis * .42 + burst * .34)
    }, 1, swing)
    at(g, -81, -91, () => {
      line(g, 'M-26 0 V77 M24 0 V77', gilding, 2)
      box(g, -45, 74, 89, 17, down(g, 74, 92, '#aa6738', '#53232a', '#9b4128'), 5)
      box(g, 28, 74, 8, 17, gold(g, 74, 17))
      oval(g, 42, 82, 6, 9, '#db7831', ivory)
    }, 1, -.13 - (age < 1.2 ? .34 * Math.sin(age * 7) : 0) - .1 * emphasis)
    if (active) {
      for (const side of [-1, 1]) oval(g, side * 85, -55, 4.5, 7.5, hits % 2 ? jade : ivory)
      if (age < 2.6) {
        for (let j = 0; j < 3; j++) {
          const k = wrap(age * .68 + j / 3, 1)
          fade(g, burst * (1 - k), () => oval(g, 0, 32, 49 + k * 119, 14 + k * 40, null, '#ffcc60', 2.8))
        }
      }
    }
  })
}

function crane(g: Pen, x: number, y: number, scale: number, phase: number) {
  at(g, x, y, () => {
    const flap = Math.sin(phase)
    for (const side of [-1, 1]) {
      at(g, -1, 0, () => {
        g.scale(1, side * (.68 + .44 * flap * side))
        shape(g, 'M2-1 Q-9-25-45-38 L-35-25 -42-25 -28-16 -34-16 -18-8 -23-8 -3 2Z',
          side > 0 ? '#ffefd1' : '#cbdad5', '#59454b', 1.2)
        shape(g, 'M-45-38 L-20-25 -35-25 -42-25 -15-18 -28-16 -34-16 -16-11Z', '#202433')
      }, 1, flap * .56)
    }
    shape(g, 'M-12 0 Q-10-7 11-3 L29-12 Q24-4 12 1 Q0 9-12 0Z', '#fff6de', '#59434a', .9)
    oval(g, 28, -10, 4, 4, '#9b3e29')
    polygon(g, [28, -11, 47, -9, 29, -8], '#e9b555')
    line(g, 'M-9 0 L-36 8 M-9 1 L-30 11', '#211b25', 1.75)
  }, scale, -.12)
}

const goldSpine = stamp(-26, -146, 1272, 354, g => coils(g, randomSeed(471)), 1.02)
const goldMane = stamp(-345, -205, 710, 429, g => dragonHead(g, randomSeed(284)), 1.32)
const greenSpine = stamp(-26, -146, 1272, 354, g => coils(g, randomSeed(907), true), 1.02)
const greenMane = stamp(-258, -207, 608, 430, g => dragonHead(g, randomSeed(122), true), 1.32)

function talons(g: Pen, blue: boolean) {
  shape(g, 'M-13-9 Q19 1 17 20 Q13 34-6 42 Q3 53 12 57 Q16 64 5 67 L-19 59 -27 38 -9 21Z',
    blue ? down(g, -9, 67, '#d1fff6', '#20a491', '#064056', '#e8af5e') : down(g, -9, 67, '#ffad34', '#ac4113', '#572324', '#fba429'),
    blue ? jade : gilding, 1.9)
  for (let k = 0; k < 5; k++) {
    at(g, 2 - k * k, 3 + k * 8, () => line(g, 'M-8-5 Q-3 3 8 1', blue ? jade : gilding, 1.1))
  }
  for (const k of [-1, 0, 1]) {
    at(g, -12 + k * 11, 57, () => {
      shape(g, 'M-3-6 C16-5 14 9 2 16 Q7 3-10 0Z',
        down(g, -7, 16, '#ffc866', '#fff8f2', '#b08849'), '#352539', 1.3)
    }, 1, k * .42)
  }
}

function pearl(g: Pen, t: number, heat: number) {
  glow(g, 0, 0, 77, 77, '#fffacc', .32 + heat * .26)
  glow(g, 0, 0, 48, 48, '#ffc949', .53)
  at(g, 0, 0, () => {
    oval(g, 0, 0, 21, 21, down(g, -22, 21, '#fffcce', '#fdb74a', '#df5d10'), ivory, 2.7)
    shape(g, 'M0-20 A20 20 0 0 1 0 20 C-16 20-16 0 0 0 C16 0 16-20 0-20Z',
      across(g, -19, 21, '#1f9e85', '#84f1cf', '#e0ffcf'), ivory, 1.1)
    oval(g, 0, -10, 3.5, 3.5, '#36b29e', ivory)
    oval(g, 0, 10, 3.5, 3.5, '#ffae31', ivory)
    oval(g, 0, 0, 25, 25, null, '#fff9c378')
  }, 1, t * 1.96)
  at(g, 0, 0, () => {
    oval(g, 0, 0, 44, 10, null, '#fff4b6c9', 1.4)
    glint(g, -36, -5, 9, ivory)
  }, 1, -t * 1.54 - .51)
  glint(g, 10, -17, 12 + heat * 8, '#fffdd2')
}

function skySerpent(g: Pen, f: WorldFrame) {
  const { time, age, both } = event(f)
  const k = both ? Math.min(1, age / 1.56) : 0
  const rise = k * k * (3 - 2 * k)
  // The first dragon keeps its former .32 sky parallax until the second
  // landmark wakes. Their snouts now approach one shared target from opposite
  // sides. Pull both inward for a phone and leave the outer tails in the haze.
  const center = f.camera + f.width / 2
  const pulse = Math.sin(time * 1.72)
  const pearlX = center + Math.sin(time * 1.03) * 19
  // The mill and bell eaves occupy a different height in the close-up. Let
  // the pair gain altitude there, keeping the pearl in view above both roofs.
  const clear = Math.min(Math.abs(center - fallsX), Math.abs(center - bellX))
  const u = Math.min(1, Math.max(0, (clear - 144) / 174))
  const altitude = u * u * (3 - 2 * u)
  const size = .47 + (Math.min(.74, Math.max(.47, .38 + f.width * .00026)) - .47) * altitude
  const pearlY = 28 + 141 * size + 13 * altitude + Math.sin(time * 1.62) * 6
  const gap = (121 * size + 61) + 6 * pulse
  const startX = 878 + .68 * (center - 1050)
  const amberX = startX + (pearlX + gap - startX) * rise
  const amberY = (114 + 3 * pulse) * (1 - rise) + (pearlY - 27 * size - 7 + 4 * pulse) * rise
  const goldSize = (1 - rise) * .77 + size * rise
  const ease = both && age < 4.6 ? Math.sin(Math.PI * age / 4.6) : 0
  if (both) {
    const greenX = pearlX - gap - (1 - rise) * 142
    const greenY = pearlY - 26 * size + 3 - 3 * pulse + (1 - rise) * 111
    fade(g, Math.min(1, k * 2.7), () => {
      at(g, greenX, greenY, () => {
        g.scale(-1, 1)
        at(g, 0, 0, () => greenSpine(g), 1, .023 * Math.cos(time * 1.63))
        at(g, 181, 46, () => talons(g, true), .71, -.62 + Math.cos(time * 2.2) * .08)
        at(g, 0, 0, () => greenMane(g), 1, .053 * Math.sin(time * 1.27))
        glow(g, -24, -8, 21, 15, jade, .66)
        glint(g, -24, -7, 6 + 3 * ease, '#e6ffd4')
      }, size * .96, .091 + .027 * Math.sin(time))
    })
  }
  at(g, amberX, amberY, () => {
    at(g, 0, 0, () => goldSpine(g), 1, .016 * Math.sin(time * 1.84))
    at(g, 170, 58, () => talons(g, false), .7, -.36 + .06 * Math.cos(time * 1.74))
    at(g, 0, 0, () => goldMane(g), 1, .035 * Math.sin(time * 1.19))
    glint(g, -24, -6, 5 + ease * 7, '#fff9a6')
  }, goldSize, -.055 - .04 * rise)
  if (both) {
    fade(g, Math.min(1, k * 3), () => {
      at(g, pearlX, pearlY + 104 * (1 - rise), () => {
        if (ease > 0) {
          fade(g, ease, () => {
            for (const side of [-1, 1]) {
              at(g, 0, 0, () => {
                g.scale(side, 1)
                line(g, 'M16 8 Q33 24 56 4 C80-17 98-1 122 12', side === 1 ? gilding : jade, 2.3)
                line(g, 'M23-2 Q56 15 66-2 Q74-15 96-2', ivory, 1)
              })
            }
          })
        }
        pearl(g, time, ease)
      }, .84 + size * .21)
    })
  }
}

function torrent(g: Pen, f: WorldFrame) {
  waterfall(g, f)
  const { active, age } = signal(f.sights[1], f.reduced)
  const { time } = event(f)
  const flight = Number.isFinite(age) ? age : time
  for (let i = 0; i < (active ? 8 : 3); i++) {
    const x = wrap((active ? 1265 : 23) + i * (active ? 91 : 664) + flight * (active ? 97 : 29), 2244) - 57
    const y = (active ? 127 : 177) - 49 * Math.sin(flight * .63 + i * .9) + 22 * Math.sin(i * 7.3)
    if (onStage(f, x, 72)) crane(g, x, y, (active ? .6 : .43) + (i % 3) * .16, time * 4.15 + i * .59)
  }
  skySerpent(g, f)
}

function blossoms(g: Pen, f: WorldFrame) {
  const { time } = event(f)
  for (const x of [23, 359, 667, 980, 1400, 1654, 2038]) {
    if (!onStage(f, x, 95)) continue
    at(g, x, route.y(x) + 56, () => {
      g.scale(x % 2 ? 1 : -1, .92 + .05 * Math.sin(x))
      const bark = down(g, -48, 73, '#13131b', '#10212b', '#08182700')
      shape(g, 'M-19 73 Q-25 32-23 14 Q-11-15-6-24 Q-37-38-44-61 Q-27-39-7-33 L-6-52 3-32 Q17-29 49-58 Q31-29 3-24 L-12 7 7 33 -2 29 -15 14Z', bark)
      line(g, 'M-17 22 Q-19-3-3-27 L-4-42 M19-32 Q35-44 46-54', '#8c5934', 1.35)
      for (let k = 0; k < 11; k++) {
        const u = k * 8 - 40, v = -23 - Math.abs(u) * .68
        oval(g, u, v + 5, 8, 3.1, k % 3 ? '#244c42' : '#378779', undefined, 1, .74 * Math.cos(k * 4.1 + x))
      }
      for (let n = 0; n < 10; n++) {
        const u = -40 + n * 9, v = -25 - Math.abs(u) * .67 + 6 * Math.cos(n * 2.1 + x)
        at(g, u, v, () => {
          for (let k = 0; k < 4; k++) {
            at(g, 0, 0, () => oval(g, 0, -4, 3, 5, k % 2 ? '#d64330' : '#fb6b31'), 1, k * 1.57)
          }
          oval(g, 0, 0, 2, 2, ivory)
        }, .7 + Math.sin(n * 4.7) * .32, .42 + Math.sin(time * 1.36 + n) * .19)
      }
    })
  }
}
