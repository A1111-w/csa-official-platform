import { STOPS, randomSeed, type Pen, type World, type WorldFrame } from '../world'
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
function coils(g: Pen, r: Dice) {
  const bends = [
    [72, 38, 233, 162, 247, -79, 475, -27],
    [475, -27, 669, 19, 503, 141, 442, 80],
    [442, 80, 382, 21, 604, -91, 862, -28],
    [862, -28, 1006, 7, 1117, 10, 1218, -116],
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
    if (s > .28) glow(g, x, y, 93 * s, 88 * s, '#f5720d', .11)
  }
  for (const { x, y, s, tilt } of vertebrae.reverse()) {
    at(g, x, y, () => {
      const fin = r(4, 37)
      polygon(g, [-7, -25, 5, -36, 35, -32 - fin, 20, -32, 24, -32, 7, -24],
        down(g, -68, -24, '#ffeb7b', '#ff901b', '#9b3014'), '#ffac20', 1.35)
      shape(g, 'M-12-30 C12-38 32-20 32 0 Q32 33-12 30Z',
        down(g, -34, 32, '#fff28a', '#e57919', '#79361a', '#43202a', '#b75e20'), '#ec8926', 1.5)
      for (let ry = -24; ry <= 16; ry += 10) {
        const u = Math.abs(ry) % 20 === 4 ? 22 : 15
        at(g, u, ry, () => {
          shape(g, 'M-10-6 C2-8 18-4 18 1 Q10 8-10 5Z',
            down(g, -6, 6, ry < -6 ? '#ed8625' : '#6c2719', ry === -24 ? '#ffca55' : '#522124', '#b34c13'),
            ry < -10 ? '#ffd15d' : '#dd7320', 1.2)
          line(g, 'M2-5 Q11-5 16-1', ry < -9 ? '#fff2a2' : '#f59520', 1.1)
        })
      }
      line(g, 'M-10 24 Q5 28 10 23 M-11-29 Q8-35 20-27', '#ffdd6b', 2.4)
    }, s, tilt)
  }
}

function dragonHead(g: Pen, r: Dice) {
  glow(g, 1, 9, 260, 155, '#fc7522', .38)
  for (let i = 0; i < 52; i++) {
    const a = r(-.73, .71)
    const len = r(90, 282)
    at(g, 34, r(-13, 19), () => {
      g.scale(len / 200, r(.45, 1.27))
      const ribbon = 'M0 0 C44-27 64 18 98-9 C137-37 150 10 207-28 C151 19 148-21 111 2 C87 12 55 9 46 26 Q17 30 0 0Z'
      shape(g, ribbon, gradient(g, 0, 0, 200, -15, '#641b1c', '#ed550cba', '#ff912888', '#ffbc1300'))
      line(g, 'M2 4 C44-23 63 24 99-5 C137-33 147 15 207-28', i % 4 ? '#ff8f20bc' : '#fff68f', r(.7, 3.7))
    }, 1, a)
  }
  const gold = down(g, -50, 48, '#fff697', '#fd901c', '#8c3313', '#43202b')
  for (const [u, v, angle] of [[-21, -31, -.18], [17, -29, .09]]) {
    at(g, u, v, () => {
      shape(g, 'M-6 2 Q29-64 110-87 Q72-63 53-35 Q89-48 104-60 Q87-31 43-19 L19 11Z', gold, '#ffdc78', 2)
      shape(g, 'M1 1 Q28-55 91-78 Q28-40 19 0Z', '#ffcc54')
      line(g, 'M11-11 Q37-53 75-70 M33-22 Q65-33 90-51', ivory, 2)
      for (let j = 0; j < 6; j++) at(g, j * 8, -j * 8, () => line(g, 'M0 0 Q5 10 21 4', '#7d3515b5', 2))
    }, 1, angle)
  }
  // Jaw, throat fire, tusks and hanging chin fringe.
  shape(g, 'M-92 16 Q-34 12 42 0 Q58 40-64 82 L-82 75 -51 45Z', '#481423', '#e38026', 2)
  shape(g, 'M-69 48 Q-46 50 21 16 Q19 40-72 67Z', down(g, 19, 58, '#db2114', '#ff8717', '#fff48a'))
  shape(g, 'M-97 73 Q-76 69-66 57 Q-34 53-8 34 Q14 19 36 28 Q21 57-38 71 L-75 89 -69 80 -94 89 -82 76Z',
    gold, '#ffbd4b', 2)
  line(g, 'M-93 75 Q-76 72-68 61 Q-37 55-7 35', ivory, 2)
  for (let j = 0; j < 8; j++) {
    const u = -68 + j * 7, v = 60 - j * 3.3
    polygon(g, [u, v, u - 5, v - (j === 0 ? 17 : 9), u + 6, v - 2], '#fff1ac', '#db8e32')
  }
  for (let j = 0; j < 13; j++) {
    const x = -69 + j * 4.9
    at(g, x, 73 - j * 2, () => line(g, 'M0 0 Q13 1 12 11 Q11 24 32 17', j % 3 ? '#f68717' : ivory, r(.8, 2.8)), r(.35, 1.32), r(-.7, .72))
  }
  shape(g, 'M-118 16 Q-112 4-87 9 L-48-8 Q-35-47 3-41 Q46-55 79-27 L60-24 87-17 54 8 66 23 30 17 Q23 35-4 28 L-25 16 -85 33 -116 34Z',
    gold, '#ffc55c', 2.6)
  for (let j = 0; j < 6; j++) {
    at(g, -7 + j * 13, -1 - j * 3, () => {
      shape(g, 'M-3-9 Q35 4 68-27 Q42-6 80-16 Q50 5 13 7 Q44 16 61 6 Q35 25 4 11Z',
        down(g, -16, 16, '#ffb043', '#8e3211', '#411225'), '#e87521', 1.6)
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
    down(g, 6, 35, '#ffcb4b', '#b34b1b', '#451825'), '#ffcd68', 1.9)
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
    line(g, d, '#df751b', 3)
    line(g, d, '#ffe09a', 1.15)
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
  at(g, 878, 114, () => {
    coils(g, r)
    dragonHead(g, r)
  }, .8, -.065)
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

export const dragon: World = {
  title: '苍龙剑崖', accent: '#ffcd70', labels: [212, 207, 198, 166],
  sky: firmament,
  scenery: shan,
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

function platform(g: Pen) {
  const r = randomSeed(406)
  for (const [x, s] of [[-21, .98], [527, .57], [990, .38], [1510, .53], [2085, 1.07]]) {
    pine(g, r, x, 390, s, x > 1100, true)
    crag(g, r, x, 405, s * 139, s * 83, basalt, '#ae7746')
  }
  for (let x = -20; x < 2190; x += 125) {
    at(g, x, 389, () => {
      line(g, 'M0-42 Q66-12 125-42', '#191723', 5)
      line(g, 'M0-43 Q66-13 125-43', '#be8347', 1.5)
      box(g, -10, -51, 21, 56, across(g, -10, 11, '#b57635', '#372536', '#111928'))
      box(g, -14, -47, 29, 7, down(g, -47, -40, '#ffbf56', '#672d19'))
      shape(g, 'M-13-51 L-11-58 -5-60 0-69 6-60 14-55 11-51Z', '#142334', '#a47342', 1.6)
      shape(g, 'M0-38 L5-30 0-22 -5-30Z', '#e88622')
    })
  }
  for (const x of [74, 514, 1038, 1540, 2022]) {
    const y = x === 74 || x === 2022 ? 166 : 248
    box(g, x - 3, y, 6, 399 - y, across(g, x - 3, x + 3, '#e6983f', '#712e1e', '#111424'))
    polygon(g, [x - 6, y + 3, x, y - 21, x + 6, y + 3, x, y + 11], '#8c5c32', '#ffd16a', 1.6)
    box(g, x - 8, 356, 16, 39, '#211927')
    for (let i = 0; i < 4; i++) box(g, x - 8, 361 + i * 8, 16, 2, '#ffa337')
  }
  box(g, 0, 389, 2100, 171, obsidian)
  for (const [y, h, w] of [[390, 21, 104], [411, 33, 147], [445, 46, 205], [493, 66, 233]]) {
    for (let x = -74; x < 2130;) {
      const size = w * r(.75, 1.24)
      masonry(g, r, x, y, size, h)
      x += size
    }
  }
  for (const y of [390, 475, 482, 499]) box(g, 0, y, 2100, 3, down(g, y, y + 3, '#cb8640', '#573025', '#100d1a'))
  for (let x = 0; x < 2130; x += 64) {
    at(g, x, 489, () => {
      line(g, 'M-32 0 H-19 L-10-8 H10 L19 0 H32 M-12 0 L0 8 12 0 0-6Z', '#bc813f', 1.7)
      oval(g, 0, 0, 3, 2, '#f1c46e')
    })
  }
  for (let x = 0; x < 2160; x += r(46, 134)) {
    const s = r(.24, 1.34)
    crag(g, r, x, 567, s * 90, 51 * s, basalt, '#79583b')
    crag(g, r, x + 53, 563, s * 35, 25 * s, basalt, '#856346')
  }
  box(g, 0, 500, 2100, 60, down(g, 500, 560, '#04091200', '#060e18bb'))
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
  platform(g)
  const stations = [chronicle, casket, gate, crucible]
  STOPS.forEach((x, i) => at(g, x, 431, () => {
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
  for (const x of [74, 514, 1038, 1540, 2022]) {
    if (onStage(f, x)) {
      const y = x === 74 || x === 2022 ? 166 : 248
      const s = y === 166 ? 1.17 : .75
      banner(g, x, y + 14 + 63 * s, s, Math.sin(t * 2.9 + x) * .089)
    }
  }
  STOPS.forEach((x, i) => {
    if (!onStage(f, x)) return
    const { power, age, burst, visited, hover } = light(f, i)
    at(g, x, 431, () => {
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
