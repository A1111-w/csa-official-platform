import type { Trail } from '../trail'
import { randomSeed, type Pen, type Sight, type WorldFrame } from '../world'
import {
  box,
  contour,
  cos,
  disc,
  ease,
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
  response,
  rivet,
  sin,
  spark,
  strip,
  time,
  tint,
  together,
  v,
  visible,
} from './studio'

export const gilding = ['#633b24', '#bf8846', '#ffdd96', '#fff8d2', '#9a6033', '#502d1f', '#deab56']
export const enamel = ['#13223d', '#5178a0', '#365484', '#1a365b', '#0d203e', '#071022', '#31547d']
const glowBlue = '#81efff'
const pearl = '#effdff'
const gold = '#ffcf75'

function observatory(g: Pen, x: number, y: number, s: number) {
  local(g, x, y, 0, s)
  const dome = 'M-44 0 A44 44 0 1 1 44 0Z'
  path(g, dome, h(g, -44, 88, '#79c2e6', '#3e6b99', '#203569'), '#7fb0db')
  path(g, 'M-8 0 Q-13 -31 -4 -44H6Q23 -22 20 0Z', '#101e4b', '#97c7e2', 2)
  rect(g, -47, 0, 94, 78, h(g, -48, 96, '#355581', '#1a3361', '#18264f'))
  for (let i = -3; i < 4; i++) {
    rect(g, i * 12 - 3, 11, 6, 16, '#ffd18b')
    glow(g, i * 12, 18, 16, 18, gold, 0.5)
  }
  for (const y of [0, 32, 60]) rect(g, -52, y, 104, 4, '#92b4bf')
  local(g, 9, -18, 0.5)
  rect(g, -8, -52, 16, 48, h(g, -8, 16, ...enamel))
  rect(g, -10, -52, 20, 6, h(g, -10, 20, ...gilding))
  g.restore()
  line(g, -43, -6, -43, -47, '#19254a', 2)
  poly(g, [-43, -49, -68, -43, -43, -36], '#f07050')
  g.restore()
}

export function alpineDistance(g: Pen) {
  for (const [x, y, s] of [
    [90, 208, 0.89],
    [404, 248, 0.51],
    [946, 217, 0.67],
    [1554, 252, 0.44],
    [1887, 215, 0.92],
  ]) {
    local(g, x, y, 0, s)
    poly(g, [-160, 143, -64, 54, -24, 44, 46, 40, 162, 161, 52, 154], v(g, 40, 117, '#689cc2', '#213d70', '#10244f'))
    poly(g, [-98, 88, -50, 44, 18, 41, -35, 64, -11, 61, -36, 88], '#c4ecfa')
    poly(g, [11, 45, 49, 40, 130, 126, 74, 87, 74, 102, 20, 77], '#669fc8')
    g.restore()
    observatory(g, x, y, s)
    local(g, x, y, 0, s)
    poly(g, [-113, 126, -53, 67, 46, 67, 140, 145, 84, 179, -108, 165], v(g, 64, 118, '#5f8db2', '#2c537b', '#12375e'))
    poly(g, [-87, 101, -53, 67, 46, 67, 81, 99, 32, 79, 14, 97, -16, 76, -63, 108, -45, 81], '#badbe5')
    line(g, -51, 67, 48, 67, '#83afc4', 4)
    g.restore()
  }
  rect(g, 0, 215, 2100, 158, v(g, 215, 158, '#769bc100', '#38548b28', '#36518378'))
}

function lantern(g: Pen, x: number, y: number) {
  local(g, x, y)
  box(g, -14, -57, 28, 69, 2, h(g, -14, 28, ...enamel), '#bb893d')
  for (const y of [-61, -44, -9]) box(g, -17, y, 34, 8, 2, h(g, -17, 34, ...gilding))
  disc(g, 0, -81, 16, radial(g, -4, -85, 22, '#ffffdf', '#ffe595', '#c48131'), '#ffe298', 1.5)
  oval(g, 0, -81, 23, 6, null, '#d49e4d', 3, -0.44)
  glow(g, 0, -81, 66, 69, gold, 0.61)
  spark(g, 0, -82, 14, '#fffddb')
  g.restore()
}

export function iceViaduct(g: Pen, route: Trail) {
  const rand = randomSeed(472)
  // Arch spandrels follow the terrain. The sunken bays retain views of the valley.
  rect(g, 0, 376, 2100, 184, v(g, 376, 184, '#112343', '#224a7d', '#3d75a1', '#10254a'))
  for (let j = 0; j < 1900; j++) {
    const x = rand(0, 2100),
      y = rand(436, 561)
    rect(g, x, y, rand(1, 19), 1, rand() > 0.5 ? '#a2e6ff26' : '#68a6de53')
  }
  for (let x = 0; x < 2280; x += 180) {
    const y = route.y(x + 90)
    local(g, x + 90, y)
    const left = route.y(x) - y + 36,
      right = route.y(x + 180) - y + 36
    path(
      g,
      `M-92 ${left}L0 32L92 ${right} V241H64V102A64 51 0 0 0 -64 102V241H-92Z`,
      h(g, -90, 180, '#051635', '#517bac', '#345581', '#1c345f', '#0c1434'),
    )
    path(g, 'M-65 206V104A65 53 0 0 1 65 104V206', null, '#0e1c38', 9)
    path(g, 'M-72 203V104A72 58 0 0 1 72 104V203', null, '#92cbe9', 2)
    for (const dx of [-87, 86]) box(g, dx - 9, 101, 18, 121, 3, h(g, dx - 9, 18, ...enamel), '#78869c')
    const max = rand(25, 74)
    for (let k = 0; k < 12; k++) {
      const dx = rand(-56, 56),
        len = rand(5, max)
      poly(g, [dx - 4, 39, dx + 6, 38, dx + 2, len + 42], v(g, 40, len, '#316099', '#bcf6feaa', '#ecfaff'))
      line(g, dx + 2, 45, dx + 2, len + 40, '#c3effc94', 0.8)
    }
    g.restore()
  }
  for (let x = 5; x < 2100; x += 91) {
    const y = route.y(x)
    rect(g, x - 3, y - 90, 7, 67, h(g, x - 3, 7, ...gilding))
    local(g, x + 45, route.y(x + 45) - 65, Math.atan(route.slope(x + 45)))
    for (const s of [-1, 1]) oval(g, 0, 0, 35, 13, null, '#c6a160', 1.5, s * 0.41)
    disc(g, 0, 0, 8, '#183653', gold)
    spark(g, 0, 0, 7, gold)
    g.restore()
  }
  for (const y of [-94, -90, -39]) {
    contour(g, route, y, '#122546', 6)
    contour(g, route, y - 1, '#f7dca0', 2)
  }
  for (const x of [42, 951, 1596, 2052]) lantern(g, x, route.y(x) - 28)
  strip(g, route, -34, 47, h(g, 0, 2100, '#789cca', '#c7e3ee', '#739fcd', '#a8d8e9', '#6481af', '#bed7e9'))
  for (let x = 0; x < 2230; x += 103) {
    const x2 = x + 0.048 * (x - 1050)
    line(g, x, route.y(x) - 34, x2, route.y(x2) + 35, '#37648c', 2)
    line(g, x + 2, route.y(x) - 34, x2 + 2, route.y(x2) + 35, '#ecfaff')
  }
  for (let i = 0; i < 2600; i++) {
    const x = rand(0, 2100),
      z = rand(-32, 33)
    rect(g, x, route.y(x) + z, rand(1, 14), 1, rand() > 0.56 ? '#4d89ad28' : '#edffff68')
  }
  for (const y of [-34, -16, 24, 34]) {
    contour(g, route, y, '#27436c', 1.6)
    contour(g, route, y + 1, pearl, 0.75)
  }
  strip(g, route, 34, 49, '#163560')
  contour(g, route, 40, '#93b7cf', 3)
  contour(g, route, 46, '#e1b76c', 3)
  for (let x = 0; x < 2300; x += 180) {
    const y = route.y(x) + 54
    disc(g, x, y, 17, '#0d2448', gold, 1.8)
    spark(g, x, y, 15, gold)
  }
  for (let x = -25; x < 2100; x += rand(25, 71)) {
    const y = route.y(x)
    local(g, x, y - 31, Math.atan(route.slope(x)))
    oval(g, 0, 0, rand(13, 41), rand(4, 10), v(g, -7, 15, pearl, '#cedbf1', '#7dc4e1'))
    g.restore()
  }
  grain(g, 0.036)
}

export function launchPlatform(g: Pen, route: Trail, rocket: Sight) {
  const x = rocket.x,
    y = rocket.y
  local(g, x, y)
  const h0 = route.y(x) - y - 16
  groundShadow(g, 0, h0, 75)
  box(g, -64, 74, 128, h0 - 72, 4, h(g, -64, 128, ...enamel), '#9abfd4', 2)
  for (const s of [-1, 1]) {
    const u = s * 50
    box(g, u - 9, -40, 18, h0 + 40, 3, h(g, u - 9, 18, ...enamel), '#c9f1ff')
    for (let z = -30; z < h0; z += 14) {
      line(g, u - 7, z, u + 7, z + 10, '#c7aa67', 2)
      line(g, u + 7, z, u - 7, z + 10, '#8390ae', 1.3)
    }
    disc(g, u, -46, 4, '#ff7c58')
    glow(g, u, -46, 13, 13, '#ff754a', 0.8)
  }
  for (const z of [64, 77, h0 - 13]) {
    box(g, -72, z, 144, 11, 3, v(g, z, 10, ...enamel), '#afddf4')
    rect(g, -62, z + 5, 124, 2, gold)
  }
  for (let i = -2; i <= 2; i++) box(g, i * 15 - 3, 99, 6, 21, 3, '#85d2ff')
  g.restore()
}

function satellite(g: Pen, x: number, y: number, f: WorldFrame) {
  const t = time(f)
  const { powered, ready, surge, attention, cycle } = response(f, 0)
  local(g, x, y + sin(t * 1.15) * 4, -0.15 + sin(t * 0.9) * 0.08 + surge * 0.41)
  const c = cycle % 2 ? glowBlue : gold
  glow(g, 0, 0, 132, 96, c, 0.13 + attention * 0.4 + surge * 0.5)
  for (const s of [-1, 1]) {
    g.save()
    g.scale(s, 1)
    const span = 12 + 31 * ready + 3 * attention
    rect(g, 13, -4, 19 + span, 8, v(g, -4, 8, ...gilding))
    local(g, 27, 0, (1 - ready) * 0.13)
    box(g, 0, -24, span, 48, 2, gradient(g, 0, -21, span, 43, ['#85dbfe', '#3660b4', '#1c407e', '#28326a']), gold, 2)
    for (let k = 1; k < 5; k++) {
      const lineColor = powered ? '#89e8ff' : '#385495'
      line(g, (span * k) / 5, -22, (span * k) / 5, 22, lineColor, 0.87)
      line(g, 0, -24 + 9.6 * k, span, -24 + 9.6 * k, lineColor, 0.87)
    }
    if (powered) {
      const u = ((t * 0.48 + 0.03 * cycle) % 1) * span
      line(g, u, -23, u, 23, '#edffffa8', 2.7)
      glow(g, u, 1, 24, 36, c, 0.29)
    }
    g.restore()
    g.restore()
  }
  box(g, -20, -27, 40, 51, 9, h(g, -20, 40, ...gilding), '#152c45', 1.6)
  box(g, -14, -19, 28, 29, 4, v(g, -19, 29, ...enamel), '#e4f3ff')
  for (let k = -1; k <= 1; k++) disc(g, k * 8, -5, 2.4, powered ? c : pearl)
  for (const side of [-1, 1]) line(g, side * 10, 23, side * 17, 36, gold, 3)
  oval(g, 0, 33, 21, 5, v(g, 27, 12, ...gilding))
  local(g, -3, -27, 0.4 + surge * 0.54)
  path(g, 'M-32 -17Q0 20 32 -17Z', v(g, -19, 25, '#efffff', '#7292be', '#214069'), '#b8e1fa', 1.8)
  oval(g, 0, -17, 31, 8, v(g, -24, 13, ...enamel), pearl)
  line(g, 0, -17, 0, -38, gold, 2.8)
  disc(g, 0, -38, 5, c)
  if (powered) {
    glow(g, 0, -38, 22, 22, c, 0.63 + surge * 0.27)
    for (let j = 0; j < 3; j++) {
      const q = (t * 0.66 + j / 3) % 1
      g.beginPath()
      g.arc(0, -38, 11 + q * 48, Math.PI * 1.19, Math.PI * 1.81)
      g.strokeStyle = tint(c, (1 - q) * 0.9)
      g.lineWidth = 2
      g.stroke()
    }
  }
  g.restore()
  g.restore()
}

function vehicle(g: Pen, scale: number, flame: number) {
  g.save()
  g.scale(scale, scale)
  if (flame > 0.03) {
    const h0 = 54 + 87 * flame
    path(g, `M-10 55Q-21 98 0 ${51 + h0}Q21 98 10 55Z`, v(g, 57, h0, '#fbffff', '#ffdb71', '#ff7e3397', '#ff4e1200'))
    poly(g, [-9, 57, 8, 57, 0, 92 + flame * 21], pearl)
    glow(g, 0, 78, 37, 82, '#ffbd64', 0.79)
  }
  for (const s of [-1, 1]) {
    g.save()
    g.scale(s, 1)
    path(g, 'M13 2 Q38 21 37 58L19 46Z', v(g, 3, 55, '#ffaf7c', '#ff694a', '#8b2139'), '#411833', 1.9)
    box(g, 14, -4, 11, 46, 5, h(g, 14, 11, ...gilding))
    g.restore()
  }
  box(g, -13, 41, 26, 15, 4, h(g, -13, 26, ...enamel), '#172843')
  path(
    g,
    'M-13 45Q-30 -23 0 -76Q31 -23 13 45Z',
    h(g, -21, 42, '#446ba4', '#d8ecf9', '#f4f3e9', '#aad5e9', '#1f5180'),
    '#162d49',
    2,
  )
  path(g, 'M-13 -46 Q-9 -64 0 -76 Q11 -57 13 -46Z', h(g, -12, 25, '#a73041', '#ff8468', '#e13934'), '#74201e')
  for (const z of [18, 34]) line(g, -15, z, 15, z, '#bb4b45', 4)
  disc(g, 0, -14, 14, v(g, -28, 27, ...gilding), '#071426', 1.6)
  disc(g, 0, -14, 10, radial(g, -4, -19, 15, '#cffbfb', '#429fe0', '#09285a'), '#132548')
  disc(g, -3, -17, 2.5, pearl)
  g.restore()
}

function mission(g: Pen, rocket: Sight, f: WorldFrame) {
  const t = time(f)
  const { age, powered, ready, attention, cycle } = response(f, 1, 3.7)
  const blast = powered ? ease(age, 0.42) * (1 - ease(age, 1.7, 0.97)) : 0
  const climb = powered ? ease(age, 2.3, 0.34) : 0
  const exit = together(f) && !f.reduced ? ease(age, 1.17, 1.07) : 0
  local(g, rocket.x, rocket.y)
  for (const s of [-1, 1]) {
    local(g, s * 50, -26, s * ready * 1.12)
    rect(g, -s * 15 - 15, -4, 30, 8, v(g, -4, 8, ...gilding))
    rivet(g, 0, 0, 6, true)
    g.restore()
  }
  glow(g, 0, 9, 86, 91, powered ? glowBlue : gold, attention * 0.38 + 0.16)
  if (blast > 0) {
    for (let i = 0; i < 20; i++) {
      const k = (age * 0.88 + i * 0.113) % 1
      const dx = (i % 2 ? 1 : -1) * (k * 105)
      glow(g, dx, 61 - 30 * k + sin(i * 5) * 12, 34 + 22 * k, 28 + k * 22, '#e0fbff', 0.85 * (1 - k) * blast)
    }
  }
  local(g, sin(t * 16) * blast * 1.5 + (cycle % 2 ? 1 : -1) * climb * 45, -11 - climb * 134 - 132 * exit, climb * 0.56)
  vehicle(g, 1 - 0.49 * climb, blast * (0.87 + 0.13 * sin(t * 22)))
  g.restore()
  if (powered) {
    const color = cycle % 2 ? '#6ffcff' : gold
    glow(g, 0, 40, 58, 52, color, 0.42)
    for (let i = -2; i <= 2; i++) {
      rect(g, i * 16 - 3, 54, 6, 7, color)
      line(g, i * 16, 54, i * 29 + 18, -114, tint(color, 0.32), 1.1)
    }
    planet(g, 0, 32, 22 * ease(age, 0.49, 1.33) + 0.01, color)
  }
  g.restore()
}

function planet(g: Pen, x: number, y: number, r: number, c: string) {
  disc(g, x, y, r, radial(g, x - r * 0.43, y - r * 0.46, r * 1.56, pearl, c, '#235e9e', '#0c1744'), c)
  oval(g, x, y, r * 1.64, r * 0.33, null, gold, 2, -0.38)
}

const shapes = new Map<string, Path2D>()
function shape(d: string) {
  if (!shapes.has(d)) shapes.set(d, new Path2D(d))
  return shapes.get(d)!
}

function whale(g: Pen, x: number, y: number, size: number, beat: number) {
  local(g, x, y, -0.09 + 0.063 * sin(beat * 0.48), size)
  glow(g, 0, 3, 204, 83, '#65d8ff', 0.27)
  // The caudal peduncle and flukes move together, separately from the pectoral fin.
  local(g, -71, 1, 0.33 * sin(beat))
  path(
    g,
    shape('M8 -13Q-22 -9 -46 -16Q-68 -52 -105 -42Q-89 -24 -57 -16Q-96 -10 -107 20Q-73 19 -47 -6Q-17 17 15 13Z'),
    gradient(g, -80, -36, 14, 56, ['#ade8ff', '#4582c4', '#2865b9', '#3da0c7']),
    glowBlue,
    1.3,
  )
  path(g, shape('M3 -6 Q-13 0 -51 -13L-89 -30 M-51 -13L-93 8'), null, '#cfffffc2', 1.1)
  g.restore()
  path(
    g,
    shape(
      'M-90 -6Q-75 -17 -61 -22Q-63 -38 -75 -45 Q-49 -45 -37 -31 C32 -61 111 -40 116 -7Q116 20 85 30Q36 49 -20 24Q-54 7 -88 8Z',
    ),
    v(g, -45, 84, '#7acedd', '#3e92cc', '#225da9', '#214577', '#85cede'),
    glowBlue,
    1.6,
  )
  path(g, shape('M2 15Q64 19 115 -6Q113 22 78 30Q34 42 2 15'), v(g, 10, 32, '#ecfbff', '#88d1ed', '#4293c2'))
  for (let i = 0; i < 7; i++) {
    const dx = 16 + i * 10
    g.beginPath()
    g.moveTo(dx, 16 - i * 0.96)
    g.quadraticCurveTo(dx + 9, 24, dx + 26, 32 - i * 1.12)
    g.strokeStyle = '#4993c5'
    g.lineWidth = 1.5
    g.stroke()
  }
  local(g, 20, 14, -0.24 * sin(beat + 0.4))
  path(g, shape('M8 -5Q-24 23 -74 36Q-34 -13 0 -13'), v(g, -5, 42, '#2157a2', '#5dc4ea', '#cfffff'), glowBlue, 1)
  g.restore()
  for (let j = 0; j < 18; j++) {
    const u = -66 + j * 8.6,
      z = sin(j * 0.75) * 9 - 9
    if (j % 4) disc(g, u, z, 1.1, '#cffcff')
    else spark(g, u, z, 4.2, pearl)
  }
  disc(g, 73, -3, 3.7, '#0b2c5b', pearl, 1.1)
  glow(g, 74, -4, 19, 19, glowBlue, 0.5)
  g.restore()
}

export function zodiac(g: Pen, targets: readonly Sight[], f: WorldFrame) {
  const t = time(f)
  if (f.sights[0].hits) {
    const rand = randomSeed(923)
    for (let x = 24; x < 2100; x += 286) {
      const pts = []
      for (let k = 0; k < 7; k++) {
        const a = x + k * 42,
          b = rand(31, 119)
        pts.push(a, b)
        if (visible(f, a, 48)) spark(g, a, b, 4 + sin(t + k), pearl)
      }
      if (visible(f, x + 130, 190)) poly(g, pts, null, '#aaffff96', 1.15)
    }
  }
  if (!together(f)) return
  const age = f.reduced ? Infinity : f.duetAge
  const x0 = f.sights[1].age < f.sights[0].age ? targets[1].x : targets[0].x
  const drift = Number.isFinite(age) ? Math.min(3.3, age) * 101 + age * 28 : 0
  const start = Number.isFinite(age) ? x0 - (f.sights[1].age <= f.sights[0].age ? 366 : 215) + drift : 503
  for (let k = 0; k < 3; k++) {
    const ribbon = []
    const from = Math.floor(f.camera / 20) * 20 - 80
    for (let x = from; x <= f.camera + f.width + 120; x += 20) {
      ribbon.push(x, 145 + sin(x * 0.013 + t * 0.82 + k * 0.31) * 20 + cos(x * 0.005 + 0.28 * t - k * 0.29) * 49 + k * 8)
    }
    const ink = ['#61ffd8', '#54faff', '#e9ccff'][k]
    poly(
      g,
      [...ribbon, ribbon.at(-2)! + 90, -80, from - 30, -80],
      v(g, 0, 220, tint(ink, 0), tint(ink, 0.03), tint(ink, 0.18), tint(ink, 0.07), tint(ink, 0.02)),
    )
    poly(g, ribbon, null, tint(ink, 0.18), 1.8)
  }
  for (let j = 0; j < 4; j++) {
    const x = ((start + 650 * j + 210) % 2600) - 210
    if (!visible(f, x, 260)) continue
    const phase = t * 1.82 + j * 5
    const y = 87 + 21 * sin(t * 0.72 + j * 0.73)
    whale(g, x, y, [0.96, 0.6, 1.08, 0.8][j], phase)
    if (j % 2 === 0) whale(g, x - 136, y + 40, 0.35, phase + 1.4)
  }
}

export function instruments(g: Pen, targets: readonly Sight[], f: WorldFrame) {
  if (visible(f, targets[0].x, 151)) satellite(g, targets[0].x, targets[0].y, f)
  if (visible(f, targets[1].x, 162)) mission(g, targets[1], f)
}
