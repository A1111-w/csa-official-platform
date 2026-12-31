import { STOPS, randomSeed, type Pen, type World } from '../world'
import {
  box,
  cos,
  disc,
  glow,
  grain,
  groundShadow,
  h,
  line,
  local,
  oval,
  path,
  poly,
  radial,
  rect,
  rivet,
  signal,
  sin,
  spark,
  tau,
  ticks,
  time,
  tint,
  v,
  visible,
} from './studio'

const brass = ['#592019', '#be6124', '#ffc15b', '#fff1a8', '#b8541c', '#783016', '#401321', '#d68131']
const stone = ['#ffb453', '#d85c30', '#a23a2f', '#6d2830', '#472034']
const ochre = '#ffb947'
const lemon = '#fff3ad'

function sun(g: Pen) {
  const rand = randomSeed(156)
  rect(g, 0, 0, 2100, 560, v(g, 0, 432, '#351437', '#8b2749', '#dd4951', '#fd9142', '#ffce74'))
  local(g, 954, 147)
  glow(g, 0, 0, 577, 383, '#ff713d', 0.74)
  glow(g, 0, 0, 221, 221, '#ffa83e', 0.79)
  disc(g, 0, 0, 119, v(g, -119, 238, '#ffac43', '#ffda72', '#ffcf60', '#f88a30'), '#ffc566', 1.2)
  for (const r of [128, 132, 166]) disc(g, 0, 0, r, null, '#ffd27a61', 1)
  ticks(g, 0, 0, 166, 96, 16, '#ffd98c80', 0, tau, 8)
  g.restore()
  for (let i = 0; i < 560; i++) {
    const x = rand(0, 2100),
      y = rand(0, 195)
    if (i % 15) disc(g, x, y, rand(0.28, 1.1), '#ffdd998c')
    else spark(g, x, y, rand(2.8, 6), lemon)
  }
  for (let i = 0; i < 70; i++) {
    const x = rand(-70, 2100),
      y = rand(74, 286),
      width = rand(24, 183)
    const ink = Math.abs(x - 954) < 190 ? '#e45c35' : '#7d2645'
    glow(g, x, y, width, rand(4, 18), ink, 0.39)
    for (let j = 0; j < 9; j++) {
      const dx = rand(-0.7, 0.7) * width
      oval(g, x + dx, y + rand(-6, 2), rand(0.12, 0.32) * width, rand(1, 6), tint(ink, 0.26))
    }
    line(g, x - width * 0.5, y + 6, x + width * 0.5, y + 6, '#ff984554', 0.92)
  }
  for (let i = 0; i < 3; i++) {
    const y = 259 + i * 31
    const ink = ['#a13d4a', '#8d2c42', '#752435'][i]
    for (let x = -33; x < 2150; x += rand(17, 33)) {
      const u = y + sin(x * 0.017 + i) * 15 + rand(-15, 10)
      const width = rand(22, 56)
      const height = rand(16, 45)
      oval(g, x, u, width, height, v(g, u - height, height * 2, '#ffb357', '#da5054', ink))
      for (let j = 0; j < 10; j++) {
        oval(g, x + rand(-0.82, 0.86) * width, u + rand(-height / 2, 8), rand(7, 28), rand(3, 19), '#f3854f76')
      }
    }
    rect(g, 0, y + 19, 2100, 93, v(g, y + 19, 93, '#e4564400', ink))
  }
  grain(g, 0.092)
}

function arcades(g: Pen, x: number, y: number, size: number, count: number) {
  local(g, x, y, 0, size)
  const rand = randomSeed(x)
  for (let j = 0; j < count; j++) {
    local(g, 95 * j, rand(-4, 4))
    const ink = v(g, -10, 173, '#943f43', '#883034', '#6d1f33')
    path(g, 'M0 158V0H96V158H78V72A30 34 0 0 0 18 72V158Z', ink)
    rect(g, 77, 34, 6, 125, '#fd985646')
    path(g, 'M14 148V74A34 42 0 0 1 82 74V148', null, '#642037', 5)
    for (const a of [-4, 74]) {
      rect(g, a, 54, 24, 11, '#692239')
      rect(g, a, 52, 24, 3, '#e8784a')
    }
    for (const z of [-6, 12]) rect(g, -2, z, 98, 5, '#6e263a')
    rect(g, -1, -8, 98, 3, '#e77948')
    for (let j = 0; j < 15; j++) rect(g, rand(1, 94), rand(-16, 0), rand(3, 15), 14, ink)
    g.restore()
  }
  g.restore()
}

function ruins(g: Pen) {
  const rand = randomSeed(689)
  for (const [x, y, w] of [
    [166, 169, 132],
    [337, 212, 105],
    [670, 185, 139],
    [1123, 213, 109],
    [1454, 149, 172],
    [1708, 209, 117],
    [2022, 198, 141],
  ]) {
    poly(g, [x - w, y + w, x, y, x + w, y + w], v(g, y, w, '#a83640', '#ca5d3a'))
    poly(g, [x - 25, y + w, x, y, x + w, y + w], '#82223b')
    for (let j = 1; j < 9; j++) line(g, x - (w * j) / 9, y + (w * j) / 9, x + (w * j) / 9, y + (w * j) / 9, '#f8925252')
  }
  rect(g, 0, 126, 2100, 203, v(g, 126, 203, '#f6753c00', '#f1854347', '#ff932f9d'))
  arcades(g, 69, 124, 1.48, 2)
  arcades(g, 474, 213, 0.88, 4)
  arcades(g, 1134, 187, 1.04, 3)
  arcades(g, 1726, 163, 1.18, 4)
  for (const [x, y] of [
    [438, 148],
    [690, 171],
    [1059, 126],
    [1541, 175],
    [1630, 201],
    [2087, 141],
  ]) {
    poly(g, [x - 21, 340, x - 9, y + 21, x, y, x + 11, y + 21, x + 24, 340], '#782737')
    poly(g, [x + 5, 340, x + 1, y + 21, x, y, x + 11, y + 21, x + 24, 340], '#491531')
    poly(g, [x - 9, y + 21, x, y, x + 11, y + 21], '#ea8140')
    for (let j = 0; j < 4; j++) rect(g, x - 8, y + 32 + j * 7, 9, 2, '#f5893fa1')
  }
  rect(g, 0, 123, 2100, 248, v(g, 123, 248, '#ffc24d00', '#ff993d30', '#fd7f3fb2'))
  for (let i = 0; i < 4; i++) {
    const y = 285 + i * 31
    const coords = []
    for (let x = 0; x <= 2100; x += 3) {
      const z = y + 14 * sin(x * 0.014 + i * 2.1) + 11 * sin(x * 0.0067 - i)
      coords.push(x, z)
    }
    poly(
      g,
      [...coords, 2100, 456, 0, 456],
      v(
        g,
        y - 26,
        100,
        ...[
          ['#f87f39', '#df4d2b', '#972334'],
          ['#feb04f', '#de5835', '#83213b'],
          ['#ff9243', '#c6382e', '#751d37'],
          ['#ea6a34', '#942935', '#612036'],
        ][i],
      ),
    )
    poly(g, coords, null, '#ffca656b', 2)
    for (let j = 0; j < 1200; j++) {
      const k = Math.floor(rand(0, 695)) * 2
      const x = coords[k],
        z = coords[k + 1] + rand(2, 39)
      line(g, x, z, x + rand(1, 6), z + rand(-0.7, 0.7), '#ffda7e33', 0.93)
    }
  }
  grain(g, 0.063)
}

function crest(g: Pen, x: number, y: number, r: number) {
  local(g, x, y)
  poly(g, [-r, 0, 0, -r, r, 0, 0, r], '#8c3028', '#f6a13f', 2)
  poly(g, [-r * 0.55, 0, 0, -r * 0.66, r * 0.55, 0, 0, r * 0.66], '#441a29', '#e78032')
  spark(g, 0, 0, r * 0.5, lemon)
  g.restore()
}

function ramparts(g: Pen) {
  const rand = randomSeed(421)
  const face = v(g, 398, 109, '#d97439', '#c96738', '#a7452c', '#661c28', '#2b0e23')
  rect(g, 0, 397, 2100, 163, face)
  rect(g, 0, 397, 2100, 74, h(g, 0, 2100, '#400d2285', '#ffd2677d', '#fabe544f', '#66172378', '#5511284c'))
  for (let x = -50; x < 2300; x += 119) {
    const end = x + 0.091 * (x - 1050)
    line(g, x, 397, end, 470, '#873228', 2)
    line(g, x + 2, 397, end + 2, 470, '#ffc15f', 1.4)
    if (rand() > 0.24) poly(g, [x + 17, 398, x + 31, 411, x + 29, 415, x + 41, 419, x + 51, 432], null, '#842230a3', 1)
  }
  for (const y of [397, 430, 466]) {
    line(g, 0, y, 2100, y, '#86231f', 2)
    line(g, 0, y + 2, 2100, y + 2, '#ffe493', 1.4)
  }
  for (let i = 0; i < 2080; i++) {
    const x = rand(0, 2100),
      y = rand(401, 477)
    line(g, x, y, x + rand(0.45, 11), y, rand() > 0.56 ? '#78212358' : '#fff09786', rand(0.4, 1.3))
  }
  for (let i = 0; i < 18; i++) {
    const x = i * 124
    box(g, x, 477, 122, 81, 2, v(g, 477, 81, ...stone), '#511327', 2)
    box(g, x + 7, 486, 108, 52, 1, '#68222a', '#ffae40', 1.4)
    for (let j = 0; j < 2; j++) {
      local(g, x + 61, 510)
      if (j) g.scale(-1, 1)
      poly(g, [-16, 9, -42, 9, -42, -13, -24, -13, -24, 0, -34, 0], null, '#de6635', 4)
      g.restore()
    }
    crest(g, x + 61, 510, 18)
  }
  for (const y of [468, 539]) rect(g, 0, y, 2100, 11, v(g, y, 11, ...stone))
  for (const [x, y, size] of [
    [33, 233, 1.4],
    [551, 299, 0.93],
    [1054, 176, 1.24],
    [1530, 292, 0.78],
    [2053, 252, 1.37],
  ]) {
    local(g, x, y, 0, size)
    const n = Math.floor((422 - y) / size / 33)
    for (let j = 0; j < n; j++) {
      const dx = rand(-4, 4)
      box(g, dx - 33, 33 * j, 66, 33, 1, h(g, dx - 33, 66, ...stone), '#6b2730', 1.3)
      line(g, dx - 22, 33 * j + 1, dx - 22, 33 * j + 32, '#ffe18175', 3)
      poly(g, [8, 33 * j, 0, 33 * j + 12, 10, 33 * j + 20, -3, 33 * j + 34], null, '#5d20339c')
    }
    box(g, -35, n * 33, 70, (422 - y) / size - n * 33, 2, h(g, -35, 70, ...stone), '#742331')
    for (const [y, w] of [
      [-6, 45],
      [5, 42],
      [14, 37],
    ])
      box(g, -w, y, 2 * w, 10, 1, h(g, -w, 2 * w, ...stone), '#692334')
    if (y < 267) {
      path(
        g,
        'M-19 -7H18L21 95L4 88L-2 107L-17 83Z',
        h(g, -19, 39, '#7e172c', '#d43835', '#791528', '#901624'),
        '#ef8a35',
        1.4,
      )
      crest(g, 1, 42, 17)
      line(g, 1, 61, 1, 85, '#ffbc5a')
    }
    g.restore()
  }
  for (const x of [0, 474, 1026, 1534, 2003]) {
    local(g, x, 419)
    for (let j = 0; j < 16; j++) {
      const z = rand(-70, 86),
        y = rand(-16, 5),
        w = rand(8, 28)
      poly(g, [z - w, y, z - w * 0.8, y - w * 0.6, z + w * 0.61, y - w, z + w, y], v(g, y - w, w, ...stone), '#75302b', 0.82)
      poly(g, [z - w, y, z - w * 0.8, y - w * 0.6, z + w * 0.61, y - w, z, y - w * 0.5], '#ffab55')
    }
    g.restore()
  }
  for (let i = 0; i < 18; i++) {
    const x = rand(-40, 2130),
      y = rand(522, 565)
    const w = rand(96, 325)
    local(g, x, y)
    path(g, `M${-w} 70Q-48 -29 0 0Q${w * 0.8} 8 ${w} 71Z`, v(g, -2, 75, '#b8462b', '#752036', '#311126'))
    for (let j = 0; j < 67; j++) disc(g, rand(-w * 0.67, w * 0.65), rand(17, 42), rand(0.4, 1.2), '#ffb64055')
    g.restore()
  }
  rect(g, 0, 485, 2100, 75, v(g, 485, 75, '#400e1b00', '#1d081da9'))
}

function collar(g: Pen, y: number, w: number, depth = 10) {
  box(g, -w, y, w * 2, depth, 3, h(g, -w, w * 2, ...brass), '#591e1a', 1.3)
  oval(g, 0, y, w, depth * 0.45, h(g, -w, w * 2, '#832f21', '#eb8a37', '#7a2c20'), '#ffe082', 1.2)
  for (let x = -w + 8; x < w - 3; x += 14) line(g, x, y + depth * 0.45, x, y + depth * 0.86, '#632123af', 1)
}

const glassOutline =
  'M-41 -91 C-64 -51 -23 -30 -6 -9 Q0 -1 -6 9 C-23 30 -64 51 -41 91 H41 C64 51 23 30 6 9 Q0 -1 6 -9 C23 -30 64 -51 41 -91Z'

function glass(g: Pen) {
  for (const s of [-1, 1]) {
    const x = s * 60
    box(g, x - 6, -99, 12, 199, 4, h(g, x - 6, 12, ...brass))
    for (const y of [-94, -85, -12, 0, 12, 85, 94]) {
      box(g, x - 9, y - 3, 18, 7, 2, h(g, x - 9, 18, ...brass), '#592319')
    }
    for (const y of [-118, 95]) disc(g, x, y, 8, radial(g, x - 3, y - 3, 11, '#fff5c6', '#eb963d', '#853518', '#451421'))
  }
  path(g, glassOutline, h(g, -50, 100, '#fff3b7b3', '#ffbb7958', '#ab21401f', '#ffde9260', '#fff9ceab'), lemon, 1.8)
  for (const y of [-110, 93]) {
    collar(g, y, 76, 15)
    collar(g, y + 13, 69, 7)
  }
  glow(g, 0, 0, 87, 105, '#ff7c21', 0.39)
}

function dial(g: Pen) {
  collar(g, 97, 99, 21)
  collar(g, 84, 86, 14)
  disc(g, 0, 0, 96, v(g, -96, 192, ...brass), '#531c22', 4)
  disc(g, 0, 0, 87, radial(g, -16, -55, 152, '#944526', '#551627', '#231022'), '#ffe174', 2)
  for (const r of [63, 49, 32]) disc(g, 0, 0, r, null, '#f4af56', 1.3)
  ticks(g, 0, 0, 83, 96, 16, lemon, 0, tau, 8)
  for (let j = 0; j < 16; j++) {
    local(g, 0, 0, (j * tau) / 16)
    const r = j % 2 ? 45 : 65
    poly(g, [0, -r, 11, -14, 0, -21, -11, -14], v(g, -r, r, '#ffdf74', '#dd6623', '#722121'))
    poly(g, [0, -r, 0, -21, -11, -14], '#f7a644')
    if (j % 2) disc(g, 0, -56, 3, '#f5b442')
    g.restore()
  }
  for (const s of [-1, 1]) {
    local(g, s * 82, 10)
    box(g, -11, 0, 22, 86, 4, h(g, -11, 22, ...brass))
    crest(g, 0, 0, 18)
    g.restore()
  }
}

function gear(g: Pen, x: number, y: number, r: number, angle: number) {
  local(g, x, y, angle)
  const teeth = r > 27 ? 18 : 12
  g.strokeStyle = '#f9ab44'
  g.lineWidth = 6
  g.beginPath()
  for (let i = 0; i < teeth; i++) {
    const a = (i * tau) / teeth
    g.moveTo(r * 0.85 * cos(a), r * 0.85 * sin(a))
    g.lineTo(r * cos(a), r * sin(a))
  }
  g.stroke()
  disc(g, 0, 0, r * 0.8, '#402025', '#e89136', 6)
  disc(g, 0, 0, r * 0.67, '#651b22', '#ffce57')
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 6
    line(g, -r * 0.65 * cos(a), -r * 0.65 * sin(a), r * 0.65 * cos(a), r * 0.65 * sin(a), '#d27c2a', 5)
  }
  disc(g, 0, 0, r * 0.22, '#69241d', '#ffdc6a', 2)
  g.restore()
}

function clockwork(g: Pen) {
  collar(g, 98, 78, 19)
  for (const s of [-1, 1]) {
    local(g, s * 52, 0)
    rect(g, -12, -63, 24, 167, h(g, -12, 24, ...stone))
    for (const y of [-31, 9, 72, 91]) collar(g, y, 16, 9)
    g.restore()
  }
  box(g, -40, -30, 80, 126, 11, v(g, -30, 126, '#270e1d', '#671e1e', '#421422'), '#e59c38', 1.5)
  box(g, -72, -15, 144, 30, 5, v(g, -15, 30, ...stone), '#88311f')
  for (const x of [-58, 58]) rivet(g, x, 3, 4)
  local(g, 0, -60)
  disc(g, 0, 0, 69, v(g, -69, 138, ...brass), '#552126', 3)
  disc(g, 0, 0, 58, radial(g, 0, 0, 59, '#fff2ab', '#ffc35b', '#db6929'), '#5f2020', 3)
  ticks(g, 0, 0, 55, 60, 10, '#6a2118')
  for (let j = 0; j < 12; j++) {
    const a = (tau * j) / 12
    poly(
      g,
      [
        cos(a) * 34,
        sin(a) * 34,
        cos(a - 0.07) * 39,
        sin(a - 0.07) * 39,
        cos(a) * 44,
        sin(a) * 44,
        cos(a + 0.07) * 39,
        sin(a + 0.07) * 39,
      ],
      '#7f2616',
    )
  }
  disc(g, 0, 0, 31, null, '#a0441e')
  g.restore()
}

function gate(g: Pen) {
  for (let j = 0; j < 3; j++) {
    const w = 119 - j * 13,
      y = 106 - j * 14
    box(g, -w, y, 2 * w, 15, 3, v(g, y, 15, ...stone), '#6c1a24')
  }
  const arch = 'M-70 82V-31Q-68 -87 0 -125Q68 -87 70 -31V82Z'
  path(g, arch, v(g, -115, 197, '#310e39', '#63317e', '#e46474', '#ffca55'), '#742433', 27)
  path(g, arch, null, '#ffb23f', 11)
  path(g, arch, null, '#a23825', 6)
  path(g, arch, null, lemon, 2)
  disc(g, 0, -37, 32, radial(g, 0, -37, 38, '#fff5bc', '#ffd251', '#f79641'))
  glow(g, 0, -37, 69, 83, '#ff7931', 0.55)
  for (const s of [-1, 1]) {
    local(g, s * 78, 0)
    box(g, -15, -53, 30, 128, 3, h(g, -15, 30, ...stone), '#701f24', 2)
    for (const y of [-47, -29, 48, 64]) collar(g, y, 22, 10)
    crest(g, 0, 11, 20)
    g.restore()
  }
  poly(g, [-64, 6, -27, 33, 34, 6, 64, 25, 64, 79, -64, 79], v(g, 4, 72, '#fc9d37', '#923134', '#452036'))
  poly(g, [-64, 42, 14, 29, 64, 10, 64, 79, -64, 79], v(g, 20, 62, '#cf4822', '#571b35'))
  for (let j = 0; j < 7; j++) {
    const y = 26 + j * j * 1.41,
      w = 3 + j * j * 0.77
    rect(g, -w, y, 2 * w, 1 + j * 0.96, '#ffd077')
  }
  crest(g, 0, -118, 22)
}

let bulb: Path2D | undefined
function fallingSand(g: Pen, t: number, power: number, pulse: number, aim: number) {
  const y = -62 + pulse * 31 + power * 6
  const mound = 57 - pulse * 28 - power * 10
  const illumination = power * 0.4 + pulse * 0.45
  g.save()
  bulb ??= new Path2D(glassOutline)
  g.clip(bulb)
  poly(g, [-61, y + aim * 9, 61, y - aim * 9, 61, -3, -61, -3], v(g, y, -y, '#ffcc59', '#f97c21', '#a53113'))
  poly(g, [-54, 87, 0, mound, 54, 87, 54, 91, -54, 91], v(g, mound, 41, lemon, '#ff9223', '#ec6812'))
  line(g, -58, y + aim * 9, 58, y - aim * 9, lemon, 1.6)
  line(g, 0, -5, 0, mound + 2, lemon, 1 + 1.5 * power + 2 * pulse)
  for (let i = 0; i < 95; i++) {
    const f = (t * 0.33 + i * 0.1759) % 1,
      dx = sin(i * 13.2) * 42
    if (i % 3 === 0) {
      const k = (t * 1.77 + i * 0.711) % 1
      disc(g, cos(i) * k * (2 + pulse * 6), k * mound, 0.98, lemon)
    } else if (i % 3 === 1) disc(g, dx, y + f * -y, 0.82, '#fff6b998')
    else disc(g, dx, 89 - f * (1 - Math.abs(dx) / 51) * (88 - mound), 0.78, '#ffffc084')
  }
  for (const s of [-1, 1]) {
    g.save()
    g.scale(1, s)
    path(g, 'M-34 -84Q-53 -52 -10 -20Q-45 -53 -26 -86Z', '#fff3cbbd')
    path(g, 'M40 -75Q46 -52 23 -31', null, '#fffce4bf', 2)
    g.restore()
  }
  g.restore()
  glow(g, 0, mound, 51, 25, ochre, 0.54 + illumination)
  glow(g, 0, 0, 26, 64, ochre, 0.45 + illumination)
  spark(g, 0, mound, 6 + illumination * 13, lemon)
}

function needle(g: Pen, angle: number, length: number) {
  local(g, 0, 0, angle)
  poly(g, [0, -length, -6, -length * 0.59, -3, -3, -4, 11, 4, 11, 3, -3, 6, -length * 0.59], '#6f1e17', '#461224')
  poly(g, [0, -length, 0, 0, 5, -length * 0.59], '#f3991e')
  g.restore()
}

export const sands: World = {
  title: '沙海时光遗迹',
  accent: '#ffce79',
  labels: [138, 164, 133, 124],
  sky: sun,
  scenery: ruins,
  deck(g) {
    ramparts(g)
    const stops = [glass, dial, clockwork, gate]
    STOPS.forEach((x, i) => {
      groundShadow(g, x, 428, 78 + i * 10)
      local(g, x, 311)
      stops[i](g)
      g.restore()
    })
    grain(g, 0.099)
  },
  air(g, f) {
    const t = time(f)
    for (let i = 0; i < 126; i++) {
      const x = (i * 161.3 + 16 * t) % 2100
      if (!visible(f, x, 6)) continue
      const z = 192 + ((i * 356.41) % 228) + sin(t * 0.9 + i) * 7
      line(g, x, z, x + 1 + 1.8 * sin(i + 1), z - 0.3, tint(lemon, 0.45 + 0.36 * sin(i + t)), 1.4)
    }
    for (let i = 0; i < 9; i++) {
      const x = (563 + i * 33 + t * 11) % 2100,
        y = 145 + sin(i * 4) * 13 + sin(t * 0.7 + i) * 6
      if (!visible(f, x, 16)) continue
      const flap = sin(t * 3.2 + i) * 3 - 2
      poly(g, [x - 7, y + flap, x - 3, y + flap * 0.67, x, y, x + 4, y + flap, x + 7, y + flap - 1], null, '#7c3032', 1.3)
    }
  },
  animate(g, f) {
    const t = time(f)
    STOPS.forEach((x, i) => {
      if (!visible(f, x, 168)) return
      const { power, pulse, phase, aim, seen } = signal(f, i)
      const energy = 0.14 + power * 0.61 + pulse * 0.58 + sin(1.7 * t) * 0.07
      local(g, x, 311)
      glow(g, 0, 124, 127, 19, ochre, energy * 0.72)
      if (i === 0) {
        fallingSand(g, t, power, pulse, aim)
      } else if (i === 1) {
        const a = t * 0.12 + power * 0.51 + aim + phase * tau
        local(g, 0, 0, a)
        glow(g, 0, -74, 58, 45, ochre, 0.36 + energy)
        poly(g, [0, 0, -16, -67, 0, -89, 16, -67], v(g, -84, 84, lemon, '#ffb620', '#a61d18'), '#752811')
        poly(g, [0, 0, -16, -67, 0, -89], '#fff9c6')
        spark(g, 0, -87, 6 + energy * 12, lemon)
        g.restore()
        disc(g, 0, 0, 18, radial(g, -6, -7, 26, '#fff6a7', '#f18816', '#951d19', '#261020'), lemon, 1.5)
        glow(g, 0, 0, 42, 42, ochre, energy * 0.57)
      } else if (i === 2) {
        local(g, 0, -60)
        const angle = t * 0.43 + phase * tau + power * 0.73 + aim
        needle(g, angle, 44)
        needle(g, (angle - phase * tau) / 12 - 1.21 + pulse * 0.53, 30)
        rivet(g, 0, 0, 6)
        glow(g, 0, 0, 66, 68, ochre, energy * 0.39)
        g.restore()
        local(g, 0, 9, (0.25 + 0.23 * energy) * sin(t * 3.1 + aim + phase * tau))
        line(g, 0, 0, 0, 54, '#edd073', 4.6)
        disc(g, 0, 58, 17, radial(g, -6, 52, 21, lemon, ochre, '#aa341a'), '#ffe785', 1.5)
        spark(g, 0, 58, 9, lemon)
        g.restore()
        gear(g, 65, 69, 29, angle)
        gear(g, 91, 29, 21, 0.34 - angle * 1.5)
      } else {
        glow(g, 0, -30, 85, 138, ochre, energy * 0.53)
        for (let j = 0; j < 18; j++) {
          const angle = (j * tau) / 18 + t * 0.33 + phase * tau + aim
          const r = 39 + power * 5 + pulse * 9
          spark(g, r * cos(angle), -35 + r * sin(angle), j % 3 ? 2 : 5, lemon)
        }
        for (let j = -1; j <= 1; j++) {
          const w = j * 46
          line(g, w, 66, w * 0.68, -19, tint(lemon, 0.35 * energy), 2)
        }
      }
      if (seen) {
        glow(g, 0, 105, 32, 17, ochre, 0.82)
        spark(g, 0, 105, 10, lemon)
      }
      g.restore()
    })
  },
  foreground(g, f) {
    const t = time(f)
    for (let i = 0; i < 22; i++) {
      const x = (i * 135.788 + t * 25) % 2100
      if (!visible(f, x, 14)) continue
      const z = 447 + 12 * sin(i + t * 0.64) + 31 * cos(i)
      spark(g, x, z, 2.4 + 2.2 * sin(t + i), '#fff4cba6')
    }
  },
}
