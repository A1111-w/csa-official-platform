import { STOPS, randomSeed, type Pen, type World } from '../world'
import {
  box,
  cos,
  disc,
  glow,
  gradient,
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

const cyan = '#5dfff5'
const pink = '#ff49b2'
const ember = '#ffb862'
const porcelain = '#fff1db'
const chrome = ['#291543', '#966cb6', '#ffddbf', '#fff2e8', '#965876', '#301644', '#150f29', '#ff78af']
const lacquer = ['#2a0b46', '#62166d', '#c23585', '#872684', '#51156c', '#270d44', '#150925']
const ink = '#0f0928'
const orbColors = ['#ffd9a2', '#ff9843', '#ff436b', '#dd62d9', '#9f70fb', '#42aedf', '#44eccc']

function skyline(g: Pen) {
  const rand = randomSeed(179)
  rect(g, 0, 0, 2100, 560, v(g, 0, 390, '#0f092a', '#25114e', '#6b207b', '#e83493', '#fe7154'))
  glow(g, 978, 185, 442, 229, '#f855a9', 0.61)
  glow(g, 1334, 160, 274, 184, '#564bff', 0.46)
  for (let i = 0; i < 770; i++) {
    const x = rand(0, 2100),
      y = rand(0, 270)
    if (i % 19) rect(g, x, y, rand(0.5, 1.5), 1, '#f5bcffba')
    else spark(g, x, y, rand(2, 6), pink)
  }
  local(g, 959, 160)
  const sun = 114
  g.save()
  disc(g, 0, 0, sun, '#ff599e')
  g.clip()
  rect(g, -sun, -sun, sun * 2, sun * 2, v(g, -sun, sun * 2, '#ffe688', '#ff9b69', '#ff5791', '#d21488'))
  for (let j = 0; j < 12; j++) rect(g, -sun, -48 + j * 16, sun * 2, 1 + j * 0.94, '#541069')
  g.restore()
  for (const r of [132, 138, 167]) disc(g, 0, 0, r, null, '#ffb88a92', 1)
  oval(g, 0, 0, 213, 53, null, '#eb88ff96', 1.6, -0.42)
  g.restore()
  for (let j = 0; j < 3; j++) {
    const color = ['#5e1f80', '#3c1863', '#180e3e'][j]
    for (let x = -20; x <= 2100; x += rand(22, 66)) {
      const top = rand(111, 212) + j * 41 + (Math.abs(x - 959) < 135 ? 89 : 0)
      const w = rand(42, 92)
      const c = rand() > 0.49 ? cyan : pink
      rect(g, x, top, w, 313, h(g, x, w, color, '#30104a'))
      rect(g, x + 4, top - 12, w * 0.61, 15, color)
      rect(g, x, top, w, 2, tint(c, 0.61))
      line(g, x + 12, top - 58, x + 12, top - 12, color, 2)
      disc(g, x + 12, top - 58, 1.8, pink)
      glow(g, x + 12, top - 58, 9, 9, pink, 0.62)
      for (let y = top + 6; y < 396; y += 8)
        for (let a = x + 4; a < x + w - 8; a += 9) {
          if (rand() < 0.32) rect(g, a, y, rand(2, 7), rand(2, 4), tint(c, rand(0.15, 0.64)))
        }
      if (rand() < 0.28) rect(g, x + 4, top, 2, 97, tint(c, 0.86))
    }
    rect(g, 0, 98 + j * 64, 2100, 264, v(g, 98 + j * 64, 264, '#b12cb500', '#8c30cd13', '#d958ac80'))
  }
  grain(g, 0.055)
}

function hangingSign(g: Pen, x: number, y: number, color: string, variant: number) {
  local(g, x, y)
  glow(g, 0, 0, 81, 118, color, 0.26)
  box(g, -26, -78, 52, 154, 18, '#190b37', color, 2)
  box(g, -22, -74, 44, 146, 16, null, tint(color, 0.48))
  for (let j = 0; j < 3; j++) {
    const z = j * 45 - 46
    glow(g, 0, z, 26, 24, color, 0.35)
    if (variant === 0) {
      const light = [pink, cyan, ember][j]
      bead(g, 0, z, 13, light)
      glow(g, 0, z, 21, 21, light, 0.52)
    } else if (variant === 1) {
      local(g, 0, z, j % 2 ? -0.7 : 0.57, 0.4)
      if (j % 2) g.scale(-1, 1)
      koi(g, 0, 0, 0, 1, j % 2 === 0, 0.36)
      g.restore()
    } else if (!j) {
      disc(g, 0, z, 12, null, color, 2)
      oval(g, 0, z, 18, 4, null, color, 2, -0.43)
    } else if (j === 1) spark(g, 0, z, 17, color)
    else {
      for (let k = -1; k <= 1; k++) poly(g, [-10, z + k * 10 - 6, 0, z + k * 10 + 1, 10, z + k * 10 - 6], null, color, 3)
    }
  }
  g.restore()
}

function overpass(g: Pen) {
  const rand = randomSeed(216)
  for (const [x, top, w] of [
    [36, 124, 114],
    [294, 81, 145],
    [592, 149, 101],
    [1134, 96, 116],
    [1509, 48, 124],
    [1936, 126, 94],
  ]) {
    const color = x % 3 === 0 ? cyan : pink
    for (const z of [-37, -15]) rect(g, x + 26, top + z, w - 53, 53, '#1a123e')
    rect(g, x, top, w, 415 - top, h(g, x, w, '#0c0c28', '#211542', '#0e0c31'))
    for (let y = top + 7; y <= 380; y += 31) {
      rect(g, x, y, w, 20, '#090925')
      for (let a = 7; a < w - 9; a += 19) {
        rect(g, x + a, y + 3, 13, 12, tint(color, rand(0.07, 0.54)))
        rect(g, x + a, y + 8, 13, 2, '#160d28')
      }
      rect(g, x - 7, y - 3, w + 14, 3, tint(color, 0.37))
    }
    rect(g, x, top, 3, 253, color)
    glow(g, x + 2, top + 111, 20, 161, color, 0.4)
    hangingSign(g, x + w, top + 64, color, Math.floor(x / 119) % 3)
    for (const a of [13, 35]) line(g, x + a, top - 108, x + a, top, '#100c23', 3)
  }
  for (let x = 0; x < 2100; x += 234) {
    poly(g, [x, 310, x + 72, 372, x + 98, 423, x + 134, 423, x + 161, 372, x + 234, 310], null, '#130a28', 23)
    line(g, x, 306, x + 229, 306, '#311652', 34)
    line(g, x - 5, 317, x + 235, 317, '#820d68', 5)
    line(g, x - 5, 317, x + 235, 317, pink, 1.8)
    for (let j = 0; j < 9; j++) {
      const u = x + j * 26
      rect(g, u, 297, 17, 9, '#120c28')
      rect(g, u + 2, 300, 13, 3, rand() > 0.3 ? '#6d89f9' : '#dc529b')
    }
  }
  rect(g, 0, 290, 2100, 121, v(g, 290, 122, '#11073300', '#31116a6f', '#10102c'))
  for (const x of [3, 516, 1274, 1754]) {
    const curve = `M${x - 33} -42q198 155 430 -6`
    path(g, curve, null, '#0d0729', 5)
    for (let j = 0; j < 6; j++) {
      const k = (j + 1) / 7
      const x0 = x - 33 + 396 * k + 34 * k * k
      const y = -42 + 310 * k - 316 * k * k
      line(g, x0, y, x0, y + 17, '#100824', 2)
      box(g, x0 - 12, y + 16, 24, 34, 10, h(g, x0 - 12, 24, '#9e1e5f', '#ff966e', '#ed366b'))
      for (const dy of [23, 30, 37, 44]) line(g, x0 - 11, y + dy, x0 + 11, y + dy, '#9d275bbb', 1)
      for (const dy of [14, 48]) rect(g, x0 - 7, y + dy, 14, 4, '#300d35')
      line(g, x0, y + 50, x0, y + 65, '#f45477', 3)
      glow(g, x0, y + 34, 37, 46, '#ff3869', 0.48)
    }
  }
  rect(g, 0, 0, 2100, 360, v(g, 0, 360, '#0e0d2d19', '#15102824', '#0b032841'))
  grain(g, 0.066)
}

function boulevard(g: Pen) {
  const rand = randomSeed(37)
  rect(g, 0, 380, 2100, 180, v(g, 380, 180, '#201243', '#4f1b77', '#291453', '#160f37', '#0b0720'))
  for (const y of [379, 390, 414, 439, 479]) {
    rect(g, 0, y, 2100, 2, '#0d0b2b')
    rect(g, 0, y + 2, 2100, 0.9, '#ab52e1')
  }
  for (let x = -80; x < 2280; x += 92) {
    const end = x + (x - 1050) * 0.17
    line(g, x, 387, end, 479, '#0c0d27', 2)
    line(g, x + 2, 387, end + 2, 479, '#9554cc', 0.88)
  }
  for (let x = 7; x < 2100; x += rand(46, 134)) {
    const color = x % 3 > 1 ? pink : cyan
    glow(g, x, 409, rand(13, 47), 85, color, 0.37)
    for (let i = 0; i < 27; i++) {
      const z = rand(386, 472),
        dx = rand(-14, 14)
      line(g, x + dx, z, x + dx + rand(3, 32), z, tint(color, rand(0.1, 0.57)), rand(0.5, 1.5))
    }
  }
  rect(g, 0, 480, 2100, 12, v(g, 480, 12, ...chrome))
  for (let x = 0; x < 2210; x += 149) {
    box(g, x, 495, 149, 77, 5, v(g, 495, 75, '#2c1953', '#0d0923'), '#050615', 3)
    box(g, x + 14, 505, 118, 45, 5, '#090a1b', '#582451', 2)
    for (let j = 0; j < 6; j++) line(g, x + 24, 510 + j * 6, x + 120, 510 + j * 6, '#67377e', 1.5)
    for (const a of [7, 141]) rivet(g, x + a, 511, 2, true)
  }
  rect(g, 0, 490, 2100, 3, pink)
  rect(g, 0, 492, 2100, 29, v(g, 492, 29, '#ff4c9088', '#ff498700'))
  for (let x = 51; x < 2170; x += 308) {
    path(g, `M${x} 490q149 102 289 0`, null, ink, 10)
    path(g, `M${x} 488q149 102 289 0`, null, '#7e2f6f', 2)
    for (let j = 0; j < 5; j++) {
      const a = x + j * 12 + 124
      poly(g, [a, 527, a + 8, 535, a, 543], null, cyan, 3.4)
    }
  }
  for (const x of [52, 526, 1015, 1570, 2054]) {
    local(g, x, 406)
    groundShadow(g, 0, 1, 43, 8)
    rect(g, -5, -178, 10, 178, h(g, -5, 10, ...chrome))
    box(g, -9, -107, 18, 107, 3, h(g, -9, 18, ...lacquer))
    for (const y of [-116, -42, -16]) {
      box(g, -13, y, 26, 12, 3, h(g, -13, 26, ...chrome))
    }
    for (let j = 0; j < 4; j++) {
      box(g, -14, -175 + j * 16, 28, 12, 4, j % 2 ? cyan : pink)
      glow(g, 0, -169 + j * 16, 43, 27, j % 2 ? cyan : pink, 0.46)
    }
    g.restore()
  }
  for (let x = 110; x < 2100; x += 258) {
    box(g, x, 374, 179, 10, 4, '#120b27')
    rect(g, x + 3, 376, 172, 3, x % 4 ? pink : cyan)
  }
}

// The tails trail each fish, while its paired fins keep the turn readable
// even at the scale of the cabinet screen. Parse the silhouettes only once.
const shapes = new Map<string, Path2D>()
function outline(d: string) {
  if (!shapes.has(d)) shapes.set(d, new Path2D(d))
  return shapes.get(d)!
}

function koi(g: Pen, x: number, y: number, angle: number, scale: number, blue: boolean, beat: number) {
  local(g, x, y, angle, scale)
  const color = blue ? cyan : pink
  const light = blue ? '#e1ffff' : '#fff7c9'
  const deep = blue ? '#2b4ecd' : '#b01a71'
  const fin = v(g, -22, 44, light, color, deep)
  local(g, -26, 5, beat * 0.27)
  path(
    g,
    outline('M4 -4 C-26 -14 -27 -27 -46 -18C-29 -17 -33 5 -17 3C-34 8 -34 29 -48 27C-30 33 -14 18 4 4Z'),
    fin,
    color,
    1.4,
  )
  g.restore()
  path(g, outline('M10 -9 Q-8 -35 -21 -29 Q-15 -22 -15 -7Z M9 12 Q-11 37 -23 25 Q-12 21 -17 5Z'), fin, light, 0.7)
  path(
    g,
    outline('M-32 6C-17 -18 19 -28 39 -8 Q45 -2 36 6C13 26 -7 4 -32 10Z'),
    v(g, -16, 33, light, color, color, deep),
    color,
    1.5,
  )
  path(
    g,
    outline('M22 -15 Q14 -2 21 13 Q11 18 4 11 Q10 -5 1 -15 Q12 -20 22 -15Z M-5 -10 Q-9 -4 -3 6 L-12 3 L-16 -4 Z'),
    light,
  )
  path(g, outline('M24 -14 Q17 -5 23 9 M36 3 Q49 8 46 18 M37 -5 Q49 -8 47 -16'), null, light, 1.4)
  disc(g, 31, -5, 4, ink, light, 1.6)
  disc(g, 32, -6, 1, porcelain)
  g.restore()
}

function bead(g: Pen, x: number, y: number, r: number, c: string) {
  oval(g, x + 1, y + 2, r * 0.92, r, '#090520b0')
  oval(
    g,
    x,
    y,
    r * 0.87,
    r,
    radial(g, x - r * 0.38, y - r * 0.48, r * 1.48, porcelain, c, c, '#58256c', '#171127'),
    tint(porcelain, 0.64),
    0.8,
  )
  oval(g, x - r * 0.25, y - r * 0.42, r * 0.18, r * 0.26, '#fff7e2a8', undefined, 1, 0.57)
}

function abacusPosition(g: Pen) {
  g.translate(10, 0)
  g.scale(0.93, 1)
}

function abacus(g: Pen) {
  abacusPosition(g)
  groundShadow(g, 0, 0, 125)
  const side = 'M-111 -9L-114 -74Q-101 -187 -65 -194H93Q128 -194 129 -90V-9Z'
  path(g, side, gradient(g, -116, -176, 241, 143, lacquer), '#ffa9b2', 2)
  path(g, 'M-111 -9L-114 -74Q-101 -187 -65 -194H75Q104 -189 104 -93L104 -9Z', h(g, -111, 211, ...lacquer), '#ff92e1', 2.1)
  box(g, -103, -158, 201, 113, 13, v(g, -158, 113, ...chrome), ink, 3)
  box(g, -96, -153, 187, 100, 9, '#100c21', pink, 1.3)
  for (const y of [-135, -102, -67]) rect(g, -95, y - 4, 186, 8, v(g, y - 4, 8, ...chrome))
  for (const x of [-101, 97]) for (const y of [-148, -60]) rivet(g, x, y, 4, true)
  box(g, -72, -181, 144, 10, 4, v(g, -181, 10, ...chrome))
  rect(g, -57, -176, 112, 2, pink)
  glow(g, 0, -177, 103, 18, pink, 0.59)
  box(g, -112, -33, 241, 24, 5, v(g, -33, 24, ...lacquer), '#ffa4d1', 1.7)
  for (const a of [-89, 92]) box(g, a - 14, -9, 28, 10, 4, h(g, a - 14, 28, ...chrome))
  rect(g, -82, -25, 158, 4, cyan)
  glow(g, 0, -25, 107, 17, cyan, 0.6)
}

function cabinet(g: Pen) {
  groundShadow(g, 0, 1, 97)
  const side = 'M-86 -3L-87 -75L-71 -109L-71 -207L-87 -225V-262H75V-224L65 -206V-108L84 -86V-3Z'
  g.save()
  g.translate(13, -2)
  path(g, side, v(g, -265, 265, ...lacquer), '#29113f', 3)
  g.restore()
  path(g, side, v(g, -261, 255, '#6c2794', '#241441', '#561b6a', '#211543'), pink, 3)
  box(g, -79, -253, 146, 27, 3, '#170b32', cyan, 1.6)
  for (let j = 0; j < 5; j++) {
    const x = -61 + j * 27
    spark(g, x, -240, j === 2 ? 11 : 7, j % 2 ? cyan : pink)
  }
  box(g, -66, -211, 125, 103, 12, ink, '#a864ad', 3)
  box(g, -59, -204, 111, 88, 14, radial(g, -12, -159, 74, '#5e1996', '#261345', '#100e29'), cyan, 1)
  for (let j = 0; j < 20; j++) line(g, -52, -198 + j * 4, 45, -198 + j * 4, '#fb89fb33')
  path(g, 'M-69 -103 H64 L84 -79H-87Z', v(g, -104, 27, ...lacquer), pink, 2)
  for (let i = 0; i < 3; i++) oval(g, 8 + i * 21, -92, 9, 5, [pink, cyan, ember][i], ink, 2)
  box(g, -74, -72, 148, 55, 3, ink, '#ae52c7')
  box(g, -23, -63, 46, 38, 4, h(g, -23, 46, ...chrome))
  box(g, -17, -59, 34, 29, 3, '#211134')
  for (const a of [-8, 8]) box(g, a - 3, -54, 6, 17, 2, '#070b22', pink)
  for (const a of [-70, 34]) for (let i = 0; i < 5; i++) rect(g, a, -58 + 6 * i, 34, 2, '#9246ac')
  line(g, -82, -7, 80, -7, cyan, 3)
}

function claw(g: Pen) {
  groundShadow(g, 0, -1, 104)
  box(g, -89, -235, 188, 215, 8, h(g, -89, 188, ...lacquer), pink, 1.8)
  box(g, -83, -218, 161, 159, 9, v(g, -217, 164, '#0b0a2f', '#18245c', '#1b5e83'), cyan, 2.3)
  rect(g, -75, -208, 143, 8, v(g, -208, 8, ...chrome))
  for (const a of [-88, 78]) rect(g, a, -224, 10, 185, h(g, a, 10, ...chrome))
  box(g, -95, -250, 194, 28, 7, v(g, -250, 28, ...lacquer), '#fba1e8', 1.8)
  for (let i = -5; i <= 5; i++) {
    disc(g, i * 16, -237, 4, i % 2 ? pink : cyan)
    glow(g, i * 16, -237, 11, 11, i % 2 ? pink : cyan, 0.7)
  }
  box(g, -91, -68, 188, 64, 6, v(g, -70, 69, ...lacquer), '#ffa9b0', 2)
  box(g, -66, -54, 83, 33, 5, '#190b25', cyan, 2)
  rect(g, -57, -48, 64, 4, '#9734ba')
  disc(g, 55, -36, 16, v(g, -52, 32, ...chrome), ink, 2)
  disc(g, 55, -36, 10, pink, ember)
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 6; k++) {
      bead(g, -62 + k * 23 + (1 - j) * 6, -99 + 18 * j + sin(k) * 3, 13, orbColors[(j * 3 + k) % 7])
    }
  poly(g, [-78, -188, -38, -211, -19, -211, -78, -171], '#ffffff1f')
  poly(g, [-75, -137, 53, -211, 65, -211, -75, -126], '#faefea12')
}

function aquarium(g: Pen) {
  groundShadow(g, 0, 0, 121)
  box(g, -99, -51, 198, 46, 10, v(g, -51, 46, ...lacquer), cyan, 2)
  for (const y of [-42, -25]) box(g, -85, y, 170, 8, 4, v(g, y, 8, ...chrome))
  local(g, 0, -129)
  glow(g, 0, 0, 172, 171, '#6726fd', 0.69)
  disc(g, 0, 0, 117, gradient(g, -90, -90, 164, 192, lacquer), pink, 3)
  disc(g, 0, 0, 108, null, gradient(g, -95, -91, 175, 168, chrome), 6)
  disc(g, 0, 0, 96, radial(g, -22, -48, 146, '#7428a9', '#34126c', '#131339', '#041527'), cyan, 2.7)
  ticks(g, 0, 0, 114, 76, 12, '#f9a8e2', 0, tau, 4)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    disc(g, 108 * cos(a), 108 * sin(a), 5.5, i % 2 ? pink : cyan, ink, 2)
  }
  path(g, 'M-76 -49Q-31 -109 35 -83Q-31 -89 -76 -49', '#d0ffff65')
  g.restore()
}

function pointers(g: Pen, t: number, power: number, aim: number, pulse: number, phase: number) {
  const turn = t * 0.47 + phase * tau + aim + power * 2.5
  for (let row = 0; row < 2; row++) {
    const z = row ? -85 : -120
    const slider = sin(turn + row * 2) * (32 + power * 18) + pulse * (row ? 23 : -23)
    for (let j = 0; j < 12; j++) {
      const x = -75 + j * 13.15
      const dx = x - slider
      const light = 1 - Math.min(1, Math.abs(dx) / 18)
      if (light > 0.2) glow(g, x, z, 26, 23, row ? cyan : pink, light)
      const offset = Math.tanh(dx * 0.14) * (3 + 3 * power + 2 * pulse)
      bead(g, x + offset, z, 8.4 + light * 1.8, orbColors[(row * 4 + j) % 7])
    }
    local(g, slider, row ? -49 : -160)
    if (row) g.scale(1, -1)
    box(g, -10, -8, 20, 15, 2, h(g, -10, 20, ...chrome))
    poly(g, [-16, 0, 0, 26, 16, 0], row ? cyan : pink, porcelain, 1.3)
    poly(g, [-9, 4, 0, 19, 9, 4], null, row ? '#21669b' : '#9b1a52', 2)
    glow(g, 0, 9, 36, 30, row ? cyan : pink, 0.29 + power * 0.5)
    g.restore()
  }
  const tip = sin(turn) * 10,
    y = -97 + cos(turn) * 32
  line(g, 113, -97, 121 + tip, y, ink, 9)
  line(g, 113, -97, 121 + tip, y, '#f2adbd', 5)
  box(g, 117 + tip, y - 7, 19, 14, 5, v(g, y - 7, 14, ...chrome), ink, 1)
  rivet(g, 113, -97, 7, true)
}

function gripper(g: Pen, t: number, power: number, aim: number, pulse: number, phase: number) {
  const x = sin(t * 0.89 + aim) * 29 + aim * 26
  const bottom = -178 + power * 5 + pulse * 48
  rect(g, x - 4, -197, 8, bottom + 195, h(g, x - 4, 8, ...chrome))
  local(g, x, bottom)
  box(g, -18, -9, 36, 14, 4, v(g, -9, 14, ...chrome), ink, 1.5)
  for (const dir of [-1, 1]) {
    g.save()
    g.scale(dir, 1)
    g.rotate((1 - pulse) * -0.17)
    poly(g, [12, 2, 22, 16, 9, 31], null, ink, 8)
    poly(g, [12, 2, 22, 16, 9, 31], null, '#e5aece', 4)
    disc(g, 22, 16, 3.5, pink)
    g.restore()
  }
  if (phase > 0.38 && phase < 1) {
    g.save()
    g.globalAlpha *= Math.min(1, (1 - phase) * 8, (phase - 0.38) * 11)
    bead(g, 0, 20, 12, ember)
    glow(g, 0, 20, 29, 27, ember, 0.5)
    g.restore()
  }
  g.restore()
}

export const arcade: World = {
  title: '双鱼霓虹街机城',
  accent: '#65fff3',
  labels: [190, 121, 132, 136],
  sky: skyline,
  scenery: overpass,
  deck(g) {
    boulevard(g)
    const stops = [abacus, cabinet, claw, aquarium]
    STOPS.forEach((x, i) => {
      local(g, x, 433)
      glow(g, -36, 7, 102, 31, pink, 0.46)
      glow(g, 46, 9, 100, 29, cyan, 0.41)
      stops[i](g)
      g.restore()
    })
    grain(g, 0.067)
  },
  air(g, f) {
    const t = time(f)
    for (let j = 0; j < 2; j++) {
      const x = ((j * 1151 + t * 55) % 2450) - 221
      if (!visible(f, x, 250)) continue
      local(g, x, 289)
      glow(g, 83, -12, 123, 38, j ? pink : cyan, 0.49)
      for (let k = 0; k < 3; k++) {
        box(g, k * 76, -25, 74, 24, 6, v(g, -25, 23, '#814cb1', '#262154', '#110c30'), ink)
        for (let a = 0; a < 5; a++) rect(g, k * 76 + 6 + a * 13, -19, 10, 8, j ? '#ffd39a' : '#90faf8')
        rect(g, k * 76 + 1, -7, 72, 2, j ? pink : cyan)
      }
      glow(g, 222, -7, 23, 14, porcelain, 0.8)
      g.restore()
    }
    for (let j = 0; j < 32; j++) {
      const u = (j * 137 + t * 3) % 2100
      if (!visible(f, u, 13)) continue
      const z = 316 - ((j * 57 + t * 13) % 279),
        r = 1.8 + (j % 5)
      disc(g, u, z, r, null, '#99e7ff81', 1)
      disc(g, u - r * 0.41, z - r * 0.41, 1, '#ffeeffb8')
    }
  },
  animate(g, f) {
    const t = time(f)
    STOPS.forEach((x, i) => {
      if (!visible(f, x, 174)) return
      const { power, phase, pulse, aim, seen } = signal(f, i)
      const energy = 0.1 + 0.54 * power + 0.7 * pulse + 0.047 * sin(2.3 * t)
      local(g, x, 433)
      glow(g, 0, 10, 154, 24, i % 2 ? cyan : pink, energy * 0.67)
      if (i === 0) {
        abacusPosition(g)
        pointers(g, t, power, aim, pulse, phase)
      } else if (i === 1) {
        const a = 0.89 * t + aim + power + phase * tau
        for (const dir of [-1, 1]) {
          const u = dir * cos(a) * 31 - 4,
            z = dir * sin(a) * 23 - 159
          glow(g, u, z, 26, 25, dir > 0 ? cyan : pink, energy * 0.66)
          koi(g, u, z, a + (dir > 0 ? 1 : -1) * 1.57, 0.43, dir > 0, sin(t * 4))
        }
        local(g, -44, -90, 0.34 * sin(t * 1.6) + aim * 0.67 + power * 0.23 + 0.52 * pulse)
        line(g, 0, 0, 0, -20, '#ffdcff', 5)
        bead(g, 0, -20, 10, pink)
        g.restore()
        glow(g, 26, -92, 36, 13, cyan, energy * 0.75)
      } else if (i === 2) {
        gripper(g, t, power, aim, pulse, phase)
        glow(g, 0, -97, 91, 61, cyan, energy * 0.43)
        glow(g, 55, -36, 37, 25, pink, energy * 0.87)
      } else {
        const a = t * 0.49 + power * 0.76 + aim + phase * tau
        local(g, 0, -129)
        for (const dir of [-1, 1]) {
          const u = dir * cos(a) * 47,
            z = dir * sin(a) * 47
          glow(g, u, z, 62, 54, dir > 0 ? cyan : pink, 0.47 + 0.4 * energy)
          koi(g, u, z, a + (dir > 0 ? 1 : -1) * 1.57, 1 + energy * 0.14, dir > 0, sin(t * 3 + dir))
          for (let k = 0; k < 5; k++) {
            const angle = a - 0.8 - 0.23 * k
            disc(g, dir * 54 * cos(angle), dir * 54 * sin(angle), 4.5 - k * 0.88, null, dir > 0 ? cyan : pink)
          }
        }
        spark(g, 0, 0, 6 + energy * 13, porcelain)
        g.restore()
      }
      if (seen) {
        glow(g, 0, -12, 31, 17, cyan, 0.94)
        spark(g, 0, -12, 10, porcelain)
      }
      g.restore()
    })
  },
  foreground(g, f) {
    const t = time(f)
    for (let j = 0; j < 36; j++) {
      const x = (j * 139.27) % 2100
      if (!visible(f, x, 46)) continue
      const k = (t * 0.6 + j * 0.431) % 1
      oval(g, x, 441 + ((j * 53) % 39), 3 + 18 * k, 0.6 + 3 * k, null, tint(j % 2 ? cyan : pink, 0.6 * (1 - k)))
    }
  },
}
