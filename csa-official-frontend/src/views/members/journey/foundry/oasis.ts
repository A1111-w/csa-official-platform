import type { Trail } from '../trail'
import { randomSeed, type Pen, type Sight, type WorldFrame } from '../world'
import {
  box,
  contour,
  cos,
  disc,
  ease,
  glow,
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
  sin,
  spark,
  strip,
  tau,
  ticks,
  time,
  tint,
  together,
  v,
  visible,
} from './studio'

const gold = '#ffd571'
const apricot = '#ffa047'
const turquoise = '#4ee8cc'
const sandstone = ['#fff3a2', '#ffa741', '#dd6030', '#aa382a', '#4f1629']
const leaf = ['#ffbf5c', '#ee613b', '#933240', '#443043']
const teal = ['#e2fff1', '#65efda', '#0daaaa', '#176272', '#232642']

function frond(g: Pen, x: number, y: number, length: number, reach: number, fresh: boolean) {
  const color = fresh ? '#2e7f61' : '#a83033'
  const edge = fresh ? '#82c871' : '#ffb946'
  for (let j = 0; j < 15; j++) {
    const u = j / 15,
      z = reach * u - 70 * u * (1 - u)
    const a = x + length * u,
      b = y + z
    const w = 14 - 6 * u,
      k = length / 15
    poly(g, [a, b, a + k, b + (reach - 70 + 140 * u) / 15, a + k * 1.83, b + w * 1.4, a + k * 0.9, b + 4], color)
    poly(g, [a, b, a + k, b + (reach - 70 + 140 * u) / 15, a + k * 0.46, b - w * 0.67], edge)
  }
  g.beginPath()
  g.moveTo(x, y)
  g.quadraticCurveTo(x + length / 2, y + reach * 0.5 - 35, x + length, y + reach)
  g.strokeStyle = color
  g.lineWidth = 2
  g.stroke()
}

function palm(g: Pen, x: number, y: number, size: number, flip: number) {
  local(g, x, y, 0, size)
  g.scale(flip, 1)
  path(g, 'M-10 0 Q-24 -74 18 -138L25 -138 Q-8 -66 10 0Z', h(g, -20, 49, ...sandstone), '#712238', 2)
  for (let i = 0; i < 13; i++) {
    const u = i / 14,
      dx = -21 * u + 37 * u * u,
      z = -i * 10
    poly(g, [dx - 9, z - 3, dx + 7, z - 7, dx, z + 1], '#85322a')
  }
  for (const [end, reach] of [
    [-88, -8],
    [83, -24],
    [-41, -34],
    [65, 13],
    [-57, 21],
    [24, -38],
  ]) {
    frond(g, 21, -134, end, reach, true)
  }
  for (let i = 0; i < 4; i++) disc(g, 10 + i * 6, -129 + sin(i * 5) * 5, 5, '#75302b', '#ffaf45')
  g.restore()
}

export function causeway(g: Pen, route: Trail) {
  const rand = randomSeed(408)
  const shafts = [49, 651, 995, 1282, 1677, 1986]
  for (const x of shafts) palm(g, x, route.y(x) - 38, x % 2 === 1 ? 0.74 : 0.89, x % 2 === 1 ? 1 : -1)
  // The sheltered lower valley is made of wind-shaped sand. Only the
  // elevated stretches retain limestone paving and the buried ceremonial wall.
  strip(g, route, -39, 204, h(g, 0, 2100, '#88332c', '#e79242', '#ab4527', '#97332f', '#b34b23', '#7a2430'))
  for (let x = 0; x < 2100; x += 128) {
    const y = route.y(x + 64)
    local(g, x + 64, y + 76, Math.atan(route.slope(x + 64)))
    box(g, -63, -35, 126, 176, 2, h(g, -61, 123, '#9a3528', '#bb482a', '#74232a'), '#47132a', 3)
    box(g, -57, -26, 114, 78, 5, '#77222d', '#e98940', 2)
    for (let j = 0; j < 2; j++) {
      g.save()
      if (j === 1) g.scale(-1, 1)
      poly(g, [-15, 25, -44, 25, -44, -6, -24, -6, -24, 11, -36, 11], null, '#e28039', 5)
      g.restore()
    }
    poly(g, [-18, 11, 0, -14, 18, 11, 0, 36], '#a74826', '#f49538', 1.4)
    spark(g, 0, 11, 14, '#ffbb44')
    rect(g, -59, 66, 119, 49, v(g, 66, 49, '#822436', '#4c132c'))
    g.restore()
  }
  strip(g, route, -41, 42, h(g, 0, 2100, '#f6a046', '#ffbb57', '#ef8035', '#d5672a', '#b74627', '#eb7b31'))
  for (const z of [-41, -14, 22, 38, 47]) {
    contour(g, route, z, '#802321', 1.8)
    contour(g, route, z + 2, '#ffdb76', 1.2)
  }
  for (let x = 0; x < 2200; x += 106) {
    const x2 = x + (x - 1050) * 0.05
    line(g, x, route.y(x) - 39, x2, route.y(x2) + 38, '#7c2225', 1.9)
    line(g, x + 1, route.y(x) - 39, x2 + 1, route.y(x2) + 38, '#ffd282', 1)
    if (rand() < 0.6) {
      const y = route.y(x)
      poly(g, [x + 36, y - 39, x + 51, y - 23, x + 47, y - 16, x + 57, y - 8, x + 62, y + 13], null, '#78351291')
    }
  }
  for (let j = 0; j < 1600; j++) {
    const x = rand(0, 2100)
    rect(g, x, route.y(x) + rand(-38, 37), rand(0.6, 7), rand(0.4, 1.24), j % 2 ? '#fff2a27c' : '#7e36235a')
  }
  for (const [x, w] of [
    [-6, 151],
    [518, 240],
    [849, 199],
    [1127, 189],
    [1832, 123],
    [2103, 217],
  ]) {
    const front = []
    for (let i = -w; i <= w; i += 5) {
      const u = i / w,
        a = x + i
      front.push(a, route.y(a) - 42 + u * u * 91 + u ** 4 * 198 + sin(i * 0.023) * 6)
    }
    poly(g, [...front, x + w, 580, x - w, 589], v(g, route.y(x) - 45, 132, '#ffc34f', '#fa9b35', '#e2742e', '#9a3329'))
    poly(g, front, null, '#ffdf90', 2)
    for (let i = 0; i < 28; i++) {
      const dx = rand(-w * 0.72, w * 0.72),
        z = route.y(x + dx) + rand(-8, 43) + (42 * dx * dx) / w / w
      line(g, x + dx - 9, z, x + dx + rand(10, 64), z + rand(-3, 4), '#e6702c88', 1.2)
    }
    for (let j = 0; j < 550; j++) {
      const dx = rand(-w * 0.82, w * 0.82)
      disc(
        g,
        x + dx,
        route.y(x + dx) + rand(-27, 85) + (82 * dx * dx) / w / w,
        rand(0.22, 0.93),
        j % 2 ? '#fff4988e' : '#91372248',
      )
    }
  }
  // The dry channel behind the path fills when the water clock opens.
  for (const z of [-47, -38]) contour(g, route, z, '#832d26', 3)
  rect(g, 0, 482, 2100, 78, v(g, 482, 78, '#5b162900', '#311129b3'))
}

export function oasisBases(g: Pen, route: Trail, targets: readonly Sight[]) {
  for (const [index, s] of targets.entries()) {
    const h0 = route.y(s.x) - s.y - 22
    local(g, s.x, s.y)
    groundShadow(g, 0, h0, 89)
    if (index === 0) {
      poly(g, [-68, h0, -37, 10, 37, 10, 68, h0], h(g, -65, 130, ...sandstone), '#6d2131', 3)
      poly(g, [-21, 66, 21, 66, 23, h0 - 18, -23, h0 - 18], '#72203a', '#e98039', 2)
      for (let j = 0; j < 4; j++) {
        const z = 83 + j * 20
        poly(g, [-12, z, 0, z + 9, 12, z], null, gold, 3.5)
      }
      disc(g, 0, 0, 69, v(g, -69, 138, ...sandstone), '#792135', 3)
      disc(g, 0, 0, 62, radial(g, -12, -35, 98, '#a84d2b', '#661330', '#301525'), '#682034', 3)
      ticks(g, 0, 0, 60, 54, 9, '#ffca71')
    } else {
      for (const dir of [-1, 1]) {
        local(g, dir * 43, 0)
        poly(g, [-14, h0, -9, 57, 0, 28, 9, 57, 14, h0], h(g, -10, 21, ...sandstone), '#91382c', 1.8)
        line(g, 0, 62, 0, h0 - 8, gold, 1.5)
        g.restore()
      }
      oval(g, 0, 51, 56, 16, h(g, -55, 110, ...sandstone), gold, 2)
      for (const y of [52, 139]) {
        path(g, `M-64 ${y} Q0 ${y + 66} 64 ${y} Q0 ${y + 20} -64 ${y}`, v(g, y, 38, ...sandstone), gold, 2)
        oval(g, 0, y, 61, 10, '#77312b', '#ff983f', 2)
      }
      rect(g, -8, 81, 16, 49, h(g, -8, 16, ...sandstone))
    }
    for (let j = 0; j < 3; j++) {
      const w = 83 - j * 7,
        z = h0 - 12 * j
      box(g, -w, z, 2 * w, 13, 2, v(g, z, 13, ...sandstone), '#752129', 1.5)
    }
    g.restore()
  }
}

function scarab(g: Pen, target: Sight, f: WorldFrame) {
  const { ready, powered, cycle, surge, attention } = response(f, 0, 3.4)
  const t = time(f)
  const c = cycle % 2 === 1 ? turquoise : gold
  local(g, target.x, target.y)
  const spread = 0.15 + 0.75 * ready + 0.17 * attention
  glow(g, 0, 2, 99, 95, c, attention * 0.51 + surge * 0.5)
  local(g, 0, 0, powered ? t * 0.33 + surge * 0.58 : 0)
  for (let i = 0; i < 12; i++) {
    g.rotate(tau / 12)
    const p = powered ? c : '#ffbd5a'
    disc(g, 0, 45, 3.7, p, '#58271d', 0.9)
    if (i % 3 === 0) spark(g, 0, 50, 6, p)
  }
  g.restore()
  local(g, 0, -8 * ready + sin(t * 1.62) * 2, 0, 1 + 0.04 * surge)
  for (const dir of [-1, 1]) {
    g.save()
    g.scale(dir, 1)
    local(g, 14, -8, -spread * 0.57 - 0.18 * surge)
    g.scale(0.23 + spread, 0.65 + spread * 0.37)
    path(g, 'M-3 -4 Q24 2 74 -30 Q57 -3 39 12 Q16 28 0 9Z', h(g, 0, 75, ...sandstone), gold, 2)
    for (let i = 0; i < 6; i++) {
      const x = i * 10
      poly(
        g,
        [x, 4 - i * 2.8, x + 14, 4 - i * 3.7, x + 22, 22 - i * 5, x + 4, 32 - i * 3],
        i % 2 ? v(g, -7, 35, ...teal) : v(g, -21, 50, ...sandstone),
        gold,
        1.4,
      )
    }
    g.restore()
    poly(g, [5, -11, 19, -34, 12, -43], null, gold, 2)
    g.restore()
  }
  oval(g, 0, -24, 15, 14, v(g, -38, 28, ...teal), '#ffc663', 2)
  oval(g, 0, 3, 22, 29, h(g, -20, 40, '#075453', '#0da18b', '#146b69', '#162d50'), '#ffda77', 3)
  for (let k = -2; k <= 2; k++) {
    const y = 5 + k * 8
    line(g, -16, y - 3, 0, y + 4, '#ffcc5b', 1.8)
    line(g, 0, y + 4, 16, y - 3, '#ffcc5b', 1.8)
  }
  disc(g, 0, -36, 11, radial(g, -4, -41, 17, '#fff6bf', c, '#7a1e22'), gold, 1.8)
  disc(g, 0, -1, 10, radial(g, -4, -5, 13, pearl, c, '#921e1e'), gold, 1.7)
  if (powered) {
    for (let j = 0; j < 3; j++) {
      const p = (t * 0.72 + j / 3) % 1
      oval(g, 0, 109 + p * 55, 27 + p * 21, 5, null, tint(c, 0.73 * (1 - p)), 2.7)
    }
    glow(g, 0, -36, 46, 46, c, 0.67 + surge * 0.25)
  }
  g.restore()
  g.restore()
}

const pearl = '#fff8cf'

function waterClock(g: Pen, target: Sight, f: WorldFrame) {
  const t = time(f)
  const { ready, powered, cycle, surge, attention } = response(f, 1, 3.7)
  local(g, target.x, target.y)
  const c = cycle % 2 === 0 ? '#93efff' : turquoise
  if (powered) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const r = s * (31 + j * 5)
        const dy = 55 + sin(t * 3 + j) * 3
        const dx = s * (8 + j * 3)
        path(g, `M${dx} 15 Q${r} 27 ${r} 52 M${r} 55 Q${r + s * 17} 88 ${r * 0.74} 139`, null, tint(c, 0.84), 6)
        path(g, `M${dx} 15 Q${r} 27 ${r} 52 M${r} 55 Q${r + s * 17} 88 ${r * 0.74} 139`, null, '#ffeeb9ab', 1.2)
        const p = (j * 0.43 + t * 1.4) % 1
        disc(g, r + 9 * s * sin(p * 3) - 7 * s * p, dy + 80 * p, 2.4, pearl)
      }
    }
    for (const y of [52, 139]) {
      oval(g, 0, y, 55, 8, v(g, y - 9, 17, ...teal), pearl, 1.4)
      glow(g, 0, y, 76, 19, c, 0.53 + surge * 0.43)
      for (let j = 0; j < 4; j++) {
        const k = (j * 0.25 + t * 0.59) % 1
        oval(g, sin(j) * 31, y, 23 * k, 4 * k, null, tint(pearl, 1 - k), 1)
      }
    }
  }
  local(g, 0, 6 - 25 * ready + sin(t * 2) * 3, -surge * 0.21)
  const dy = 15 * surge
  const ring = 43 + attention * 5 + dy
  for (const sign of [-1, 1]) {
    oval(g, 0, 0, ring, 19, null, gold, 2.2, sign * (0.93 + 0.28 * sin(t + sign)))
  }
  glow(g, 0, 0, 63, 65, c, 0.36 + attention * 0.37 + surge * 0.52)
  poly(g, [0, -43, -24, 1, 0, 39, 24, 1], v(g, -41, 81, ...teal), gold, 2)
  poly(g, [0, -42, -24, 1, -6, 7], pearl)
  poly(g, [0, 39, -24, 1, -6, 7], '#299ab5')
  poly(g, [0, 39, 24, 1, -6, 7], '#115a85')
  spark(g, 0, -7, 11 + attention * 6 + surge * 11, pearl)
  g.restore()
  g.restore()
}

function temple(g: Pen, x: number, y: number, s: number, shade: string) {
  local(g, x, y, 0, s)
  box(g, -25, -55, 50, 58, 3, h(g, -25, 50, ...sandstone), '#54203a', 1.7)
  for (let i = -2; i <= 2; i++) {
    box(g, i * 9 - 2, -47, 5, 31, 2, shade, apricot, 0.8)
    rect(g, i * 9 - 2, -37, 4, 14, apricot)
  }
  for (const z of [-53, -10]) box(g, -29, z, 58, 6, 2, v(g, z, 6, ...sandstone), '#692537')
  path(g, 'M-24 -54Q-26 -71 0 -90 Q25 -72 24 -54Z', h(g, -24, 48, ...teal), gold, 1.7)
  line(g, 0, -88, 0, -105, gold, 2)
  disc(g, 0, -103, 3.3, gold)
  g.restore()
}

function citadel(g: Pen, x: number, y: number, s: number, t: number, glory: number, flip: boolean) {
  local(g, x, y, -0.032 * sin(t), s)
  if (flip) g.scale(-1, 1)
  glow(g, 0, -45, 194, 138, '#ffd157', 0.42 + glory * 0.25)
  for (let j = -3; j <= 3; j++) {
    const u = j * 32,
      z = -23 - Math.abs(j) * -4
    temple(g, u, z, 0.56 + 0.22 * cos(j * 4), '#62213d')
  }
  poly(
    g,
    [-132, 0, -97, -26, 93, -23, 125, 0, 96, 24, 78, 19, 58, 57, 33, 42, -3, 78, -29, 39, -45, 55, -76, 24, -92, 21],
    v(g, -21, 87, '#e18129', '#b5412b', '#681e32', '#381937'),
    '#6d1731',
    1.8,
  )
  for (let i = 0; i < 10; i++) {
    const u = i * 22 - 102,
      height = 16 + 19 * cos(i * 2.13)
    poly(g, [u, 1, u + 17, 2, u + 6, 24 + height], i % 2 ? '#7e2235' : '#ae4733')
  }
  for (const y of [-19, -9]) box(g, -107, y, 214, 8, 1, v(g, y, 8, ...sandstone), '#611933')
  for (let i = -4; i <= 4; i++) box(g, i * 22 - 7, -29, 14, 19, 7, '#722038', '#ff9743')
  for (const j of [-1, 1]) {
    temple(g, j * 71, -15, 0.71, '#671b2b')
    local(g, j * 61, -77)
    path(g, 'M0 0 Q13 -13 35 -6 L48 -8L32 3 Q19 -3 0 8Z', '#c33335', '#ffc249')
    g.restore()
    const u = j * 39
    poly(g, [u - 8, -8, u + 8, -8, u + 5, 156, u - 3, 162], v(g, -8, 168, '#eaffe7', '#2fdcd3', '#89ffee7a', '#ebffcc00'))
    for (let k = 0; k < 4; k++) {
      const z = (t * 124 + 37 * k) % 142
      line(g, u + sin(k) * 4, z, u + sin(k) * 4, z + 16, tint(pearl, 1 - z / 154), 1.5)
    }
  }
  temple(g, 0, -17, 1.17, '#5e1830')
  spark(g, 0, -136, 10, gold)
  for (let i = 0; i < 8; i++) {
    const u = (i - 4) * 35,
      z = 35 + 12 * cos(t + i * 9.14) + 6 * (i % 2)
    poly(g, [u - 6, z, u, z - 6, u + 9, z, u + 2, z + 11], v(g, z - 6, 20, ...sandstone))
  }
  g.restore()
}

export function lostCapital(g: Pen, targets: readonly Sight[], f: WorldFrame) {
  if (!together(f)) return
  const t = time(f),
    age = f.reduced ? Infinity : f.duetAge
  const lift = ease(age, 1.82),
    glory = sin(ease(age, 3.8) * Math.PI)
  for (const [i, s] of targets.entries()) {
    const x = s.x + (i ? 59 : -81),
      y = (i ? 119 : 147) + (1 - lift) * 175 + sin(t * 0.84 + i * 2) * 8
    if (!visible(f, x, 228)) continue
    g.save()
    g.globalAlpha *= 0.24 + 0.76 * lift
    citadel(g, x, y, i ? 0.66 : 0.86, t + i, glory, i === 1)
    g.restore()
  }
  if (visible(f, 1016, 300)) {
    const q = 201 + (1 - lift) * 130
    local(g, 1016, q + 0.9 * sin(t))
    poly(g, [-131, 0, 0, -139, 131, 0], v(g, -139, 139, '#ffe079', '#e77b23', '#d24821'), '#ffcd75', 2)
    poly(g, [-18, 0, 0, -139, 131, 0], '#874335')
    poly(g, [-131, 0, 0, 86, 131, 0], v(g, 0, 86, '#793139', '#a53a28'))
    poly(g, [-131, 0, -18, 0, 0, 86], v(g, 0, 86, '#c66737', '#762633'))
    for (let i = 0; i < 9; i++) {
      const dx = -87 + 21 * i
      line(g, dx, 3, dx * 0.74, 18, '#44152d', 1.8)
      line(g, dx * 0.74, 18, dx * 0.74, 27, '#f3ad40', 2)
      disc(g, dx * 0.74, 30, 3, gold)
    }
    for (let k = 0; k < 5; k++) line(g, -111 + k * 18, 13 + 12 * k, 112 - k * 18, 13 + 12 * k, '#ff9f4e8a')
    poly(g, [-26, -111, 0, -139, 26, -111], v(g, -140, 29, '#fffbe3', '#ffb945'), gold)
    spark(g, 0, -141, 17 + glory * 11, pearl)
    glow(g, 0, -141, 77, 64, gold, 0.58)
    for (let j = 0; j < 10; j++) line(g, -124 + j * 12, -j * 13.5, 121 - j * 12, -j * 13.5, '#ffdf808b')
    oval(g, 0, -38, 133, 33, null, '#ffdf73', 2.2, -0.19)
    local(g, -48, -37, -0.29)
    disc(g, 0, 0, 19, v(g, -19, 38, ...teal), gold, 2)
    spark(g, 0, 0, 18, pearl)
    g.restore()
    for (const dir of [-1, 1]) {
      local(g, dir * 101, 28, 0, 0.29)
      g.translate(0, 19 * sin(t * 1.9 + dir))
      temple(g, 0, 0, 0.9, '#5d3035')
      g.restore()
    }
    g.restore()
  }
}

export function awakenOasis(g: Pen, route: Trail, targets: readonly Sight[], f: WorldFrame) {
  const t = time(f)
  if (f.sights[1].hits) {
    const energy = response(f, 1).surge
    strip(g, route, 36, 53, '#633720')
    contour(g, route, 50, '#ffc052', 1.5)
    contour(g, route, 44, '#246464', 11)
    contour(g, route, 39, '#b5f9bd', 1.4)
    contour(g, route, 45, '#30bfb1', 5)
    for (let x = 15; x < 2110; x += 138) {
      local(g, x, route.y(x) + 44, Math.atan(route.slope(x)))
      box(g, -8, -9, 16, 19, 2, v(g, -9, 17, ...sandstone), '#643128', 1)
      rect(g, -4, -7, 8, 14, '#184754')
      g.restore()
    }
    for (let k = 0; k < 95; k++) {
      const x = (k * 217.8 + t * 31) % 2100
      if (!visible(f, x, 27)) continue
      const dz = 44 + sin(t + 3 * k) * 3
      line(g, x, route.y(x) + dz, x + 13, route.y(x + 13) + dz, tint('#dfffe5', 0.42 + 0.36 * sin(k + t)), 1.3 + energy)
    }
  }
  if (visible(f, targets[0].x, 155)) scarab(g, targets[0], f)
  if (visible(f, targets[1].x, 146)) waterClock(g, targets[1], f)
}

export function dateLeaves(g: Pen, route: Trail, f: WorldFrame) {
  const t = time(f)
  for (const x of [5, 415, 742, 1162, 1458, 1992, 2104]) {
    if (!visible(f, x, 106)) continue
    const y = route.y(x) + 67
    oval(g, x + 3, y + 3, 33, 6, '#2e0b1c9d')
    local(g, x, y, 0.025 * sin(t * 1.3 + x))
    for (let j = -2; j < 3; j++) {
      local(g, 0, 0, j * 0.61)
      const height = -53 + 12 * sin(j * 3.19 + x)
      path(g, `M0 0Q-15 -29 4 ${height}Q13 -21 0 0`, v(g, height, -height, ...leaf), '#521730')
      line(g, 0, -7, 3, height + 3, '#e870409e', 0.96)
      g.restore()
    }
    g.restore()
  }
}
