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
  tau,
  time,
  tint,
  together,
  v,
  visible,
} from './studio'

export const chrome = ['#291543', '#966cb6', '#ffddbf', '#fff2e8', '#965876', '#301644', '#150f29', '#ff78af']
export const lacquer = ['#2a0b46', '#62166d', '#c23585', '#872684', '#51156c', '#270d44', '#150925']
export const cyan = '#5dfff5'
export const pink = '#ff49b2'
export const ember = '#ffb862'
export const porcelain = '#fff1db'
export const ink = '#0f0928'
const indigo = ['#21174f', '#376caa', '#9deaf6', '#477aac', '#241039', '#0c0930', '#5f49b6']
const blue = '#3481ff'

function railY(x: number, line: number) {
  return 146 - 15 * sin(x * 0.0044 - 0.52) + cos(x * 0.013) * 7 - line * (35 + 7 * cos(x * 0.008))
}
function railAngle(x: number, n: number) {
  return Math.atan((railY(x + 6, n) - railY(x - 6, n)) / 12)
}

export function skyway(g: Pen) {
  for (let x = 49; x < 2110; x += 328) {
    const y = railY(x, 1)
    box(g, x - 9, y, 19, 397 - y, 2, h(g, x - 9, 19, '#251139', '#523067', '#1e1236'))
    for (let j = 0; j < 8; j++) {
      const z = y + 43 * j
      rect(g, x - 8, z, 15, 7, '#110d2a')
      line(g, x - 6, z + 7, x + 6, z + 36, '#66428e', 1.5)
    }
    for (const n of [0, 1]) {
      const base = railY(x, n)
      poly(g, [x - 42, railY(x - 42, n), x, base + 30, x + 42, railY(x + 42, n)], null, '#26133f', 7)
    }
  }
  for (const n of [1, 0]) {
    const points = []
    for (let x = -16; x < 2120; x += 8) points.push(x, railY(x, n))
    poly(g, points, null, '#100b2a', 12)
    poly(g, points, null, '#694591', 8)
    poly(g, points, null, '#241239', 5)
    poly(g, points, null, tint(n ? pink : cyan, 0.43), 1.3)
    for (let x = 3; x < 2100; x += 31) {
      const z = railY(x, n)
      line(g, x - 2, z - 3, x + 2, z + 3, '#8b6ab9', 2)
    }
  }
}

function footbridge(g: Pen, route: Trail) {
  const rand = randomSeed(179)
  // Open trusses reveal the canals and the far half of the city below the road.
  rect(g, 0, 332, 2100, 228, v(g, 332, 228, '#311249', '#14102e', '#301453', '#140d2f'))
  for (let x = 0; x < 2100; x += rand(9, 56)) {
    const y = rand(388, 483),
      c = x % 4 > 2 ? cyan : pink
    glow(g, x, y + 94, rand(11, 30), 122, c, 0.32)
    for (let j = 0; j < 46; j++) {
      const z = y + rand(0, 135)
      rect(g, x + rand(-19, 13), z, rand(5, 21), 1, tint(c, rand(0.13, 0.45)))
    }
  }
  for (let x = -22; x < 2250; x += 163) {
    const y = route.y(x) + 60
    line(g, x, y, x + 75, route.y(x + 75) + 163, ink, 12)
    line(g, x, y, x + 75, route.y(x + 75) + 163, '#573175', 4)
    line(g, x + 163, route.y(x + 163) + 62, x + 75, route.y(x + 75) + 163, ink, 11)
    if (x % 2 === 0) rect(g, x - 16, y, 33, 173, h(g, x - 16, 33, '#201038', '#502d70', '#10091e'))
  }
  for (let x = 46; x < 2100; x += 221) {
    local(g, x, route.y(x) + 71, Math.atan(route.slope(x)))
    path(g, 'M-55 -6Q31 109 165 -3', null, ink, 7)
    path(g, 'M-54 -4Q40 84 166 -2', null, '#954f9f', 2)
    g.restore()
  }
  strip(g, route, -44, 49, h(g, 0, 2100, '#3d235f', '#712576', '#35175a', '#3b1561', '#65337a', '#311558', '#40226b'))
  for (const z of [-42, -18, 9, 38]) {
    contour(g, route, z, '#160a37', 2)
    contour(g, route, z + 2, '#9c6ee4', 0.7)
  }
  for (let x = -48; x < 2210; x += 87) {
    const end = x + (x - 1050) * 0.08
    line(g, x, route.y(x) - 42, end, route.y(end) + 38, '#130d28', 2.4)
    line(g, x + 2, route.y(x) - 42, end + 2, route.y(end) + 38, '#b17bd1', 0.85)
  }
  for (let x = 20; x < 2100; x += rand(42, 108)) {
    const c = x % 3 > 2 ? pink : cyan,
      y = route.y(x)
    glow(g, x, y - 12, rand(17, 46), 68, c, 0.29)
    for (let j = 0; j < 43; j++) {
      const u = x + rand(-21, 12)
      rect(g, u, route.y(u) + rand(-39, 36), rand(2, 24), rand(0.5, 1.5), tint(c, rand(0.1, 0.57)))
    }
  }
  strip(g, route, 41, 71, '#140b30')
  for (const [z, color, w] of [
    [42, '#0c0a23', 6],
    [43, '#efc3ef', 1.6],
    [47, '#754a9e', 3],
    [69, '#090525', 7],
    [67, pink, 2],
  ] as const)
    contour(g, route, z, color, w)
  for (let x = 23; x < 2110; x += 83) {
    local(g, x, route.y(x) + 57, Math.atan(route.slope(x)))
    box(g, -34, -7, 68, 14, 4, '#0b0822', '#643674', 1.4)
    for (let j = -2; j <= 2; j++) rect(g, -4 + j * 12, -3, 8, 6, j % 2 ? '#b6339d' : '#76375e')
    for (const dir of [-1, 1]) rivet(g, dir * 37, 0, 2, true)
    g.restore()
  }
}

function canopy(g: Pen, x: number, y: number, n: number) {
  local(g, x, y)
  const c = n % 2 ? cyan : pink
  const accent = n % 2 ? pink : ember
  const rand = randomSeed(x)
  rect(g, -78, -161, 155, 153, h(g, -78, 155, '#150e30', '#311044', '#120b2c'))
  box(g, -74, -113, 147, 76, 6, v(g, -113, 76, '#511e53', '#ec6078', '#ffd476'), ink, 2)
  for (let a = -3; a <= 3; a++) {
    const z = rand(-99, -69)
    rect(g, a * 19 - 6, z, 10, -33 - z, '#261034')
    rect(g, a * 19 - 3, z - 8, 4, 12, '#261034')
    rect(g, a * 19 - 4, z + 10, 6, 13, tint(accent, 0.68))
  }
  rect(g, -81, -53, 162, 8, '#1e0e31')
  rect(g, -80, -49, 160, 3, c)
  for (let j = -5; j <= 5; j++) {
    const a = j * 14
    poly(g, [a, -165, a + 14, -165, a * 1.19 + 17, -119, a * 1.19, -119], v(g, -165, 46, '#331343', j % 2 ? c : '#a8468a'))
    box(g, a * 1.19, -121, 17, 15, 6, j % 2 ? c : '#922574', ink)
  }
  for (const dir of [-1, 1]) {
    rect(g, dir * 68 - 4, -147, 8, 133, h(g, dir * 68 - 4, 8, ...chrome))
    line(g, dir * 48, -120, dir * 48, -85, ink, 2)
    oval(g, dir * 48, -88, 12, 17, h(g, dir * 48 - 12, 24, '#8c1748', accent, '#ae316b'), '#ffc38c')
    glow(g, dir * 48, -88, 49, 45, accent, 0.36)
  }
  box(g, -82, -21, 164, 21, 3, v(g, -21, 21, ...lacquer), ink, 1.5)
  line(g, -69, -15, 69, -15, pink, 3)
  g.restore()
}

export function market(g: Pen, route: Trail) {
  footbridge(g, route)
  canopy(g, 63, route.y(63) - 38, 0)
  canopy(g, 962, route.y(962) - 31, 1)
  canopy(g, 2039, route.y(2039) - 33, 2)
  for (const x of [414, 863, 1388, 1658, 1925]) {
    const y = route.y(x) - 30
    local(g, x, y)
    rect(g, -4, -68, 8, 68, h(g, -4, 8, ...chrome))
    box(g, -9, -75, 18, 56, 6, h(g, -9, 18, ...lacquer), pink)
    for (let j = 0; j < 4; j++) box(g, -7, -67 + j * 12, 14, 6, 2, j % 2 ? cyan : pink)
    glow(g, 0, -49, 25, 51, cyan, 0.31)
    g.restore()
  }
}

export function kiosks(g: Pen, route: Trail, targets: readonly Sight[]) {
  for (const [i, { x, y }] of targets.entries()) {
    const base = route.y(x) - 14 - y
    groundShadow(g, x, y + base, 72)
    local(g, x, y)
    if (!i) {
      box(g, -53, 21, 106, base - 28, 7, h(g, -53, 106, ...lacquer), pink, 2)
      box(g, -41, 54, 82, base - 77, 9, v(g, 54, base - 77, '#4f154e', '#a52876'), ink, 3)
      box(g, -32, base - 54, 64, 25, 8, ink, cyan, 1.3)
      disc(g, 0, 0, 64, radial(g, -24, -38, 103, '#874a9c', '#3f215f', '#17152e', '#402d99'), cyan, 2.5)
      for (let j = 0; j < 4; j++)
        for (let k = 0; k <= 3 - j; k++) {
          const u = -34 + k * 20 + j * 11,
            z = 28 - j * 18
          const c = [pink, cyan, ember, '#8567ff'][(k + j) % 4]
          disc(g, u, z, 11, radial(g, u - 4, z - 5, 15, porcelain, c, '#702974', '#150f36'), '#231034')
          line(g, u - 9, z + 3, u + 9, z - 3, '#f9e9f4a9', 1.2)
        }
      path(g, 'M-51 -16Q-29 -63 18 -53Q-15 -43 -29 -18Z', '#eefbff58')
      box(g, -27, -65, 54, 10, 4, v(g, -65, 10, ...chrome), '#a844aa')
      box(g, -54, 43, 108, 12, 4, v(g, 43, 12, ...chrome), ink)
    } else {
      for (const s of [-1, 1]) {
        const u = s * 28
        rect(g, u - 6, -62, 12, base + 62, h(g, u - 6, 12, ...indigo))
        for (let z = 47; z < base - 18; z += 21) {
          line(g, u, z, -u, z + 21, '#260d39', 6)
          line(g, u, z, -u, z + 21, '#77378d', 2)
        }
      }
      box(g, -47, -69, 94, 140, 14, gradient(g, -41, -70, 92, 148, chrome), ink, 3)
      box(g, -41, -63, 82, 128, 12, ink, '#6e326c', 2)
      for (const dir of [-1, 1]) {
        local(g, 0, -69, dir * 0.48)
        box(g, -62, -5, 124, 11, 3, ember, ink, 2)
        for (let j = -3; j <= 3; j++) rect(g, j * 16 - 6, -4, 9, 8, ink)
        g.restore()
      }
      for (const y of [90, base - 24]) box(g, -46, y, 92, 11, 4, v(g, y, 11, ...chrome))
      box(g, -31, base - 116, 62, 70, 12, v(g, base - 116, 70, ...lacquer), cyan, 1.6)
    }
    box(g, -62, base - 15, 124, 14, 5, v(g, base - 15, 14, ...chrome), ink, 1.4)
    g.restore()
  }
}

const outlines = new Map<string, Path2D>()
function cut(d: string) {
  if (!outlines.has(d)) outlines.set(d, new Path2D(d))
  return outlines.get(d)!
}

function jelly(g: Pen, x: number, y: number, scale: number, phase: number, c: string) {
  local(g, x, y, 0.11 * sin(phase), scale)
  glow(g, 0, 0, 62, 71, c, 0.44)
  for (let j = -2; j < 3; j++) {
    const u = j * 8
    g.beginPath()
    g.moveTo(u, 3)
    const a = sin(phase * 1.61 + j)
    g.bezierCurveTo(u + a * 26, 24, u - 16 * a, 31, u + sin(phase * 2 + j) * 14, 48 + 12 * cos(j))
    g.strokeStyle = j % 2 ? porcelain : c
    g.lineWidth = 2.5
    g.stroke()
    disc(g, u + sin(phase * 2 + j) * 14, 48 + 12 * cos(j), 2.9, c)
  }
  local(g, 0, 0)
  g.scale(0.97 + 0.09 * sin(phase), 0.96 - 0.07 * sin(phase))
  path(
    g,
    cut('M-32 3C-37 -48 31 -56 34 3Q24 14 15 7Q4 20 -7 7Q-20 18 -32 3'),
    v(g, -36, 52, porcelain, c, '#9943b4', '#311258'),
    porcelain,
    1.8,
  )
  for (const dir of [-1, 1]) {
    oval(g, dir * 10, -6, 3, 5, ink)
    disc(g, dir * 10, -9, 1, porcelain)
    oval(g, dir * 18, -2, 4, 2, pink)
  }
  spark(g, -11, -25, 7, porcelain)
  g.restore()
  g.restore()
}

export function liveKiosks(g: Pen, route: Trail, targets: readonly Sight[], f: WorldFrame) {
  const t = time(f)
  const capsule = response(f, 0, 3.4),
    sign = response(f, 1, 2.7)
  const hue = [pink, cyan, '#ffcb53'][capsule.cycle % 3]
  const { x, y } = targets[0]
  if (visible(f, x, 214)) {
    local(g, x, y)
    const turn = capsule.phase * tau + capsule.attention * 0.5 + capsule.cycle * 0.48
    disc(g, 0, 80, 19, v(g, 60, 39, ...chrome), ink, 2)
    disc(g, 0, 80, 15, '#240f3c', pink)
    local(g, 0, 80, turn)
    box(g, -20, -5, 40, 10, 4, v(g, -5, 10, ...indigo), cyan, 1.5)
    g.restore()
    const base = route.y(x) - 14 - y
    glow(g, 0, 82, 39, 37, hue, capsule.attention * 0.7 + capsule.surge)
    if (capsule.powered) {
      const height = 12 + capsule.ready * 89 + capsule.surge * 32
      for (const s of [-1, 1]) {
        local(g, 0, base - 44)
        path(g, s > 0 ? 'M-17 3Q0 30 17 3Z' : 'M-17 -2Q0 -29 17 -2Z', s > 0 ? hue : porcelain, ink, 1.4)
        g.restore()
      }
      jelly(g, 39 * sin(0.94 * t) + 19, -height + cos(t * 2) * 8, 0.92 + capsule.surge * 0.26, t * 2.35, hue)
      jelly(g, -42, -21 + 6 * sin(t + 2), 0.46, t * 2 + 1, cyan)
    } else {
      jelly(g, 24, -18 + sin(t * 1.6) * 2, 0.45, t * 2, hue)
    }
    g.restore()
  }
  const house = targets[1]
  const upper = sign.cycle % 2 === 1
  if (visible(f, house.x, 142)) {
    local(g, house.x, house.y)
    for (const z of [-29, 30]) {
      const c = z < 0 ? pink : cyan
      const on = upper === z < 0
      disc(g, 0, z, 26, v(g, z - 26, 52, ...chrome), ink, 2)
      disc(g, 0, z, 22, on ? radial(g, -6, z - 7, 29, porcelain, c, '#642876') : '#121334', ink, 2)
      const dir = z < 0 ? -1 : 1
      poly(g, [-12, z - dir * 5, 0, z + dir * 6, 12, z - dir * 5], null, on ? ink : c, 5)
      if (on) glow(g, 0, z, 56, 55, c, 0.34 + sign.attention * 0.3 + sign.surge * 0.32)
    }
    const base = route.y(house.x) - 14 - house.y
    local(g, 0, base - 69, (upper ? 0.7 : -0.7) * (1 - sign.surge * 0.62))
    line(g, 0, 0, 0, -39, ink, 10)
    line(g, 0, 0, 0, -39, '#e5e2f6', 4)
    rivet(g, 0, 0, 10, true)
    disc(g, 0, -42, 13, radial(g, -5, -47, 16, porcelain, upper ? pink : cyan, '#361447'), porcelain)
    g.restore()
    g.restore()
  }
  if (together(f)) {
    for (let i = 0; i < 7; i++) {
      const x = ((75 + i * 337 + t * 27) % 2240) - 70
      if (!visible(f, x, 46)) continue
      jelly(g, x, 186 + 52 * cos(0.72 * t + i * 2), 0.37 + (i % 3) * 0.11, t * 2 + i, i % 2 ? pink : cyan)
    }
  }
}

function carriage(g: Pen, front: boolean, c: string, bright: boolean, t: number) {
  if (front) {
    path(
      g,
      cut('M-54 -47L18 -47Q41 -45 63 -14L52 -5H-54Z'),
      v(g, -47, 43, '#faefde', '#9b5fb8', '#622678', '#160f32'),
      ink,
      2,
    )
    path(g, cut('M0 -39L21 -39L47 -23H0Z'), v(g, -39, 17, blue, cyan), ink, 2)
    line(g, 14, -36, 34, -24, '#d1f8ff', 3)
    disc(g, 52, -14, 4, porcelain)
    glow(g, 54, -14, 34, 14, ember, 0.82)
    if (bright) {
      path(g, cut('M-20 -43Q-31 -76 -59 -67Q-32 -58 -44 -43Z'), v(g, -67, 22, porcelain, c), porcelain, 1.3)
      path(g, cut('M21 -44Q38 -67 75 -65Q49 -61 38 -37'), null, c, 3)
      disc(g, -13, -32, 11, ink, porcelain, 2)
      disc(g, -10, -33, 5, cyan)
      disc(g, -7, -35, 2, porcelain)
      local(g, -29, -22, 0.22 * sin(t * 4))
      path(g, cut('M6 -6 Q-12 -13 -48 10 Q-10 27 6 0Z'), v(g, -9, 28, porcelain, c, '#6b2595'), porcelain, 1.5)
      g.restore()
    }
  } else {
    box(g, -48, -44, 96, 40, 7, v(g, -44, 40, '#e7acdd', '#ab4bac', '#3b2268', '#120e2d'), ink, 2.1)
    for (let j = -2; j <= 2; j++) {
      const x = j * 17
      box(g, x - 6.5, -37, 13, 18, 2, v(g, -37, 18, porcelain, bright ? c : '#6fe1ed'), '#161536', 1.4)
      if (j % 2) {
        disc(g, x, -26, 3.5, '#332049')
        oval(g, x, -21, 5, 3, '#25123b')
      }
    }
    rect(g, -36, -47, 72, 4, c)
  }
  line(g, -45, -11, 43, -11, c, 3)
  for (const u of [-31, 31]) disc(g, u, -4, 5, '#120c2f', '#b76392', 1.2)
}

export function nightTrain(g: Pen, targets: readonly Sight[], f: WorldFrame) {
  const t = time(f),
    combo = together(f)
  const state = response(f, 1, 3.2)
  const high = state.cycle % 2
  const c = high ? pink : cyan
  const lineIndex = state.powered ? high + (high ? -1 : 1) * (1 - ease(state.age, 1)) : 0
  const age = f.reduced ? Infinity : f.duetAge
  const burst = combo ? sin(ease(age, 3.7) * Math.PI) : 0
  const anchor = f.sights[0].age < f.sights[1].age ? targets[0].x : targets[1].x
  const jump = Number.isFinite(age) ? Math.min(age, 3.7) * 156 + age * 49 : 0
  const head = combo
    ? Number.isFinite(age)
      ? anchor - 189 + jump
      : 705
    : state.powered
      ? targets[1].x - 134 + (Number.isFinite(state.age) ? state.age * 115 : 225)
      : t * 74
  if (state.powered || combo) {
    const pts = []
    for (let x = Math.floor(f.camera / 13) * 13 - 39; x <= f.camera + f.width + 39; x += 13) pts.push(x, railY(x, lineIndex))
    poly(g, pts, null, tint(c, 0.26 + burst * 0.19), 14)
    poly(g, pts, null, c, 2)
  }
  const following = combo ? 4 : 2
  const spacing = combo ? 944 : 1260
  for (let j = 0; j < 3; j++) {
    const nose = ((head + spacing * j + 204) % (spacing * 3)) - 204
    if (!visible(f, nose - 158, 494)) continue
    for (let k = following; k >= 0; k--) {
      const x = nose - k * 98
      const y = railY(x, lineIndex)
      if (!visible(f, x, 189)) continue
      local(g, x, y, railAngle(x, lineIndex))
      if (k === following && combo) {
        local(g, -40, -22, sin(t * 3.2) * 0.22)
        path(
          g,
          cut('M0 -8C-37 -5 -45 -57 -102 -27Q-65 -17 -53 -1Q-71 14 -101 18Q-46 50 -15 14 0 7Z'),
          h(g, -99, 105, c, porcelain, c, '#9b2b98'),
          porcelain,
          2,
        )
        g.restore()
      }
      if (combo) glow(g, 0, -17, 88, 55, c, 0.35 + burst * 0.27)
      carriage(g, k === 0, c, combo, t)
      g.restore()
    }
  }
}

export function puddles(g: Pen, route: Trail, f: WorldFrame) {
  const t = time(f)
  for (let j = 0; j < 96; j++) {
    const x = (j * 313.27 + 58 - ((t * 24) % 2100) + 2100) % 2100
    if (!visible(f, x, 30)) continue
    const y = (t * 248 + j * 61.37) % 488
    line(g, x, y, x + 1.15, y - 12, '#acc5ff35', 0.94)
  }
  for (let j = 0; j < 30; j++) {
    const x = (j * 137.53) % 2100
    if (!visible(f, x, 46)) continue
    const k = (t * 0.61 + j * 0.431) % 1
    local(g, x, route.y(x) + ((j * 47) % 37), Math.atan(route.slope(x)))
    oval(g, 0, 0, 3 + 18 * k, 0.6 + 3 * k, null, tint(j % 2 ? cyan : pink, 0.6 * (1 - k)))
    g.restore()
  }
  for (let x = 92; x < 2100; x += 398) {
    if (!visible(f, x, 126)) continue
    local(g, x, route.y(x) + 42, Math.atan(route.slope(x)))
    for (const u of [-62, 62]) {
      box(g, u - 5, -37, 10, 54, 3, h(g, u - 5, 10, ...indigo), ink)
    }
    box(g, -69, -39, 138, 28, 4, '#48195355', '#18112c', 2)
    line(g, -66, -37, 66, -37, cyan, 2)
    for (let j = -2; j <= 2; j++) {
      const u = j * 18
      poly(g, [u, -31, u + 6, -23, u, -15], null, pink, 3)
    }
    g.restore()
  }
}
