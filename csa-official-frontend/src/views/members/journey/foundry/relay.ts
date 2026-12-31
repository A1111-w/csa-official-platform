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
  rect,
  response,
  rivet,
  sin,
  strip,
  tau,
  ticks,
  time,
  tint,
  together,
  v,
  visible,
} from './studio'

export const brass = ['#40221a', '#be7436', '#ffe598', '#a86431', '#5c2e1d', '#261a19', '#b45b2c']
export const iron = ['#121c21', '#344749', '#57645b', '#202b2d', '#13181b', '#20282a', '#080f12']
export const copper = ['#431713', '#d45923', '#ffb449', '#a63411', '#741d10']
const amber = '#ffd480'
const mint = '#6fffcc'

function cog(g: Pen, x: number, y: number, r: number, angle: number, cool = false) {
  local(g, x, y, angle)
  const color = cool ? '#719491' : '#ba6933'
  const rim = cool ? '#a3afa5' : '#efb558'
  const count = r > 35 ? 24 : 16
  g.beginPath()
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count
    g.moveTo(r * 0.78 * cos(a), r * 0.78 * sin(a))
    g.lineTo(r * cos(a), r * sin(a))
  }
  g.lineWidth = r * 0.146
  g.strokeStyle = color
  g.stroke()
  disc(g, 0, 0, r * 0.78, '#251f1b', rim, r * 0.16)
  disc(g, 0, 0, r * 0.7, '#182222', color, 3)
  for (let i = 0; i < 6; i++) {
    g.rotate(tau / 6)
    box(g, -r * 0.066, -r * 0.69, r * 0.132, r * 0.63, 2, color, rim, 0.7)
  }
  disc(g, 0, 0, r * 0.29, color, rim, 1.1)
  rivet(g, 0, 0, r * 0.18)
  g.restore()
}

function wheelPit(g: Pen, route: Trail, x: number) {
  const bottom = route.y(x)
  local(g, x, bottom + 102)
  box(g, -84, -42, 168, 86, 13, '#111a19', '#774127', 5)
  box(g, -78, -37, 156, 75, 11, '#151313', '#d09855')
  for (let k = -3; k <= 3; k++) rect(g, -72, k * 10, 144, 3, '#352220')
  for (const dx of [-76, 76]) for (const dy of [-33, 33]) rivet(g, dx, dy, 3)
  glow(g, -16, 0, 82, 36, '#df7631', 0.27)
  g.restore()
}

export function oakDeck(g: Pen, route: Trail) {
  const rand = randomSeed(482)
  strip(g, route, -58, 233, '#0b1215')
  strip(g, route, -48, 38, h(g, 0, 2100, '#43241b', '#91502c', '#55261c', '#a2663c', '#51291b', '#79472c', '#744021'))
  for (let i = 0; i < 2150; i++) {
    const x = rand(-45, 2100),
      x2 = x + rand(5, 75),
      z = rand(-47, 35)
    line(
      g,
      x,
      route.y(x) + z,
      x2,
      route.y(x2) + z + rand(-0.65, 0.65),
      rand() < 0.41 ? '#ffc78145' : '#1e10125a',
      rand(0.36, 1.3),
    )
  }
  for (let x = -42; x < 2300; x += 173) {
    const end = x + 0.048 * (x - 1050)
    line(g, x, route.y(x) - 48, end, route.y(end) + 36, '#251010', 2)
    line(g, x + 1, route.y(x) - 48, end + 1, route.y(end) + 36, '#ecab5277')
    for (const dx of [-7, 7]) rivet(g, end + dx, route.y(end + dx) + 25, 2.4)
  }
  for (const y of [-51, -19, 14, 35]) {
    contour(g, route, y, '#261514', 2.3)
    contour(g, route, y + 1.5, '#efae5a9e')
  }
  strip(g, route, 40, 173, h(g, 0, 2100, '#2e1514', '#1d2825', '#143434', '#291f19', '#2b1c16'))
  for (const [y, color, w] of [
    [42, '#392019', 14],
    [39, '#e49450', 3],
    [42, '#ffd087', 2],
    [48, '#683a22', 4],
    [52, '#110c0f', 4],
    [69, '#8b431d', 13],
    [67, '#e08133', 6],
    [65, '#ffd99a', 1],
    [85, '#341914', 9],
    [84, '#d4712d', 3],
    [146, '#130e12', 12],
    [143, '#715240', 5],
  ] as const)
    contour(g, route, y, color, w)
  for (let x = 22; x < 2120; x += 119) {
    rivet(g, x, route.y(x) + 43, 3.3)
    local(g, x, route.y(x) + 72, Math.atan(route.slope(x)))
    box(g, -8, -15, 16, 31, 3, v(g, -16, 34, ...iron), '#8b6844', 1.3)
    for (let j = -1; j <= 1; j++) line(g, j * 4, -12, j * 4, 13, '#141e1f')
    g.restore()
  }
  for (const x of [235, 785, 1264, 1790]) wheelPit(g, route, x)
  for (const x of [12, 382, 996, 1500, 1923]) {
    const y = route.y(x) + 42
    const to = route.y(x + 209) - route.y(x)
    local(g, x, y)
    const wire = `M0 0 C31 98 184 ${to + 103} 209 ${to}`
    path(g, wire, null, '#08080d', 10)
    path(g, wire, null, '#402226', 6)
    path(g, wire, null, '#ba633a', 1)
    for (const [u, z] of [
      [0, 0],
      [209, to],
    ])
      box(g, u - 8, z - 5, 16, 27, 4, h(g, u - 8, 16, ...brass), '#241118')
    g.restore()
  }
  // A continuous rail carries the mail trolley, including across both inclines.
  for (const [z, c, w] of [
    [23, '#100e11', 11],
    [21, '#977157', 6],
    [19, '#f5c976', 1.25],
  ] as const)
    line(g, 0, z, 2100, z, c, w)
  for (let x = 0; x < 2100; x += 76) {
    poly(g, [x - 13, -8, x - 4, 19, x + 4, 19, x + 13, -8], '#152121', '#6d5141')
    rivet(g, x, 10, 2.6)
  }
}

function machinePost(g: Pen, height: number) {
  for (const s of [-1, 1]) {
    const x = s * 28
    rect(g, x - 6, 0, 12, height, h(g, x - 6, 12, ...iron))
    for (let y = 23; y < height - 5; y += 27) {
      line(g, x, y, -x, Math.min(height, y + 27), '#241e1a', 5)
      line(g, x, y, -x, Math.min(height, y + 27), '#a77040', 1.7)
      rivet(g, x, y)
    }
  }
  rect(g, -39, height - 22, 78, 17, h(g, -39, 78, ...brass))
  box(g, -55, height - 8, 110, 13, 5, v(g, height - 8, 13, ...iron), '#a67440')
}

export function relayBases(g: Pen, route: Trail, targets: readonly Sight[]) {
  for (let i = 0; i < 2; i++) {
    const { x, y } = targets[i]
    const floor = route.y(x) - 22
    local(g, x, y)
    const dz = floor - y
    groundShadow(g, 0, dz, 70)
    machinePost(g, dz)
    if (i === 0) {
      for (const side of [-1, 1]) {
        const u = side * 58
        const curve = `M${u} 27Q${u + side * 47} 91 ${u + side * 30} ${dz - 22} L${u + side * 21} ${dz + 2}`
        path(g, curve, null, '#241413', 12)
        path(g, curve, null, '#935534', 9)
        path(g, curve, null, '#f09b53', 2.3)
        box(g, u - 9, -79, 18, 114, 5, h(g, u - 9, 18, ...brass))
        box(g, u - 14, -87, 28, 18, 3, h(g, u - 14, 28, ...iron), '#d99a4f')
        rect(g, u - 10, -93, 20, 7, h(g, u - 10, 20, ...brass))
      }
      box(g, -37, 51, 74, 59, 6, v(g, 51, 59, ...iron), '#af7337', 2)
      for (let j = 0; j < 8; j++) rect(g, -34, 54 + j * 7, 68, 3, '#101615')
      disc(g, 0, 0, 64, '#122325', '#3c2015', 7)
      disc(g, 0, 0, 63, null, h(g, -66, 132, ...brass), 5)
      ticks(g, 0, 0, 59, 60, 4, '#fcdd91')
      glow(g, 0, -4, 92, 90, '#dd822c', 0.16)
    } else {
      box(g, -69, -37, 138, 103, 7, h(g, -69, 138, '#132026', '#264343', '#0f2826'), '#ca8c48', 3)
      path(g, 'M-69 -35Q-57 -88 0 -84Q56 -88 69 -35Z', v(g, -87, 56, '#304a43', '#14201e'), '#c18444', 3)
      for (let j = -4; j <= 4; j++) line(g, j * 14, -36, j * 10, -68, '#86644b', 1.6)
      for (const yy of [-42, 55, 65]) box(g, -76, yy, 152, 11, 3, v(g, yy, 11, ...brass), '#48281d')
      box(g, -21, -91, 42, 13, 5, h(g, -21, 42, ...brass))
      disc(g, 0, -95, 10, '#6a3218', '#dd9f56', 3)
      rect(g, -4, -y + 20, 8, y - 125, h(g, -4, 8, ...brass))
      for (const u of [-56, 56]) rect(g, u - 4, -37, 8, 93, h(g, u - 4, 8, ...brass))
      glow(g, 0, -4, 64, 73, mint, 0.18)
    }
    g.restore()
  }
}

function brassBird(g: Pen, x: number, y: number, turn: number, beat: number, scale: number) {
  local(g, x, y, turn, scale)
  poly(g, [-20, -3, -53, -21, -48, -7, -61, -4, -26, 7], h(g, -55, 33, ...brass), '#40281c', 1.4)
  oval(g, -5, 0, 28, 17, gradient(g, -6, -16, 6, 31, brass), '#16191c', 2)
  disc(g, 17, -16, 16, h(g, 2, 30, ...copper), '#251615', 1.6)
  poly(g, [30, -18, 47, -13, 29, -10], '#ffe08c', '#783d1d', 1)
  disc(g, 20, -18, 8, '#143133', '#ffe197', 2)
  disc(g, 21, -20, 4, mint)
  glow(g, 20, -18, 10, 10, mint, 0.75)
  for (const u of [-15, 0]) line(g, u, 14, u - 4, 24, '#e39938', 3)
  local(g, 1, -2, beat)
  path(
    g,
    'M0 -3Q-8 -22 -26 -10L-47 -5Q-29 12 -11 11Q1 10 0 -3',
    v(g, -16, 30, '#a4d0b5', '#487f74', '#0e3836'),
    '#e3ab5b',
    2,
  )
  for (let j = -2; j <= 1; j++) line(g, -31, j * 3, -8, j * 2 + 1, '#f2c97b90', 1.3)
  rivet(g, -6, -2, 4)
  g.restore()
  g.restore()
}

function envelope(g: Pen, x: number, y: number, stamp: string) {
  local(g, x, y)
  box(g, -19, -11, 38, 23, 2, v(g, -11, 23, '#ffe9b7', '#edb179'), '#713f23')
  poly(g, [-19, -10, 0, 3, 19, -10], null, '#a75936', 1.6)
  disc(g, 0, 1, 4.2, stamp, '#813824')
  g.restore()
}

function trolley(g: Pen, x: number, now: number, c: string, scale: number) {
  local(g, x, 29, 0, scale)
  for (const s of [-1, 1]) {
    disc(g, s * 18, 0, 8, '#121d1f', '#d89744', 3)
    rivet(g, s * 18, 0)
  }
  box(g, -29, 6, 58, 11, 3, v(g, 6, 11, ...iron), '#bf703e')
  local(g, 0, 15, 0.09 * sin(now * 3 + x * 0.024))
  path(g, 'M-16 0L-27 20H26L16 0', null, '#deb772', 3)
  box(g, -32, 18, 64, 35, 8, v(g, 18, 35, ...copper), '#3a1515', 2)
  envelope(g, 0, 33, '#aa3e2f')
  for (const dx of [-27, 27]) {
    disc(g, dx, 36, 3.8, c)
    glow(g, dx, 36, 14, 14, c, 0.58)
  }
  g.restore()
  g.restore()
}

export function pneumatics(g: Pen, route: Trail, targets: readonly Sight[], f: WorldFrame) {
  const t = time(f)
  const motor = response(f, 0, 3.1),
    hatch = response(f, 1, 4.1)
  const active = together(f)
  for (const x of [235, 785, 1264, 1790]) {
    const y = route.y(x) + 100
    if (!visible(f, x, 108) || y > 598) continue
    const a = motor.powered ? t * 1.8 + motor.phase * tau * 2 + 0.27 * motor.cycle : 0
    local(g, x, y)
    cog(g, -19, 0, 37, a)
    cog(g, 38, -1, 24, 0.19 - a * 1.5, true)
    if (motor.powered) {
      glow(g, -19, 0, 52, 46, '#ff8d25', 0.38 + 0.28 * motor.surge)
      disc(g, -56, 0, 3, mint)
    }
    g.restore()
  }
  const { x, y } = targets[0]
  if (visible(f, x, 173)) {
    local(g, x, y)
    const a = motor.powered ? t * 2.05 + motor.phase * tau * 2 + motor.cycle * 0.37 : motor.attention * 0.48
    const pin = 34 * cos(a),
      z = 34 * sin(a),
      plunger = z + Math.sqrt(62 * 62 - pin * pin)
    // The rod always joins the crank pin to the piston on its vertical guide.
    box(g, -14, plunger - 7, 28, 17, 4, h(g, -14, 28, ...brass), '#251311', 1.5)
    cog(g, 0, 0, 52, a)
    line(g, pin, z, 0, plunger, '#161717', 12)
    line(g, pin, z, 0, plunger, '#ae8457', 8)
    line(g, pin - 2, z, 0, plunger, '#fee8ba', 1.4)
    rivet(g, pin, z, 6.5)
    rivet(g, 0, plunger, 6)
    const c = motor.powered ? mint : amber
    for (const u of [-58, 58]) {
      disc(g, u, -78, 4.5, c)
      glow(g, u, -78, 25, 21, c, 0.4 + motor.attention + motor.surge)
      if (motor.powered)
        for (let k = 0; k < 8; k++) {
          const q = (k * 0.129 + t * (0.64 + motor.surge * 0.33)) % 1
          const xx = u + sin(k + t + q * 1.8) * 13 * q
          glow(
            g,
            xx,
            -98 - q * (55 + motor.surge * 43),
            10 + q * 21,
            12 + q * 20,
            '#fdf4d6',
            (0.44 + motor.surge * 0.48) * (1 - q),
          )
        }
    }
    glow(g, 0, 0, 72, 70, c, 0.15 * motor.attention + motor.surge * 0.3)
    g.restore()
  }
  const cage = targets[1]
  if (visible(f, cage.x, 255)) {
    local(g, cage.x, cage.y)
    const swing = hatch.ready * 0.82 + hatch.surge * 0.17
    const flutter = hatch.powered ? 1.38 + 0.66 * sin(t * 10) : 0.17 * sin(t * 1.9)
    const drift = hatch.powered ? sin(t * 1.76) * 8 : 0
    const direction = hatch.cycle % 2 === 0 ? -1 : 1
    const flight = hatch.ready * direction * (60 + hatch.surge * 77)
    const altitude = -hatch.ready * 69 + drift - 25 * hatch.surge
    if (hatch.powered) {
      for (let j = 0; j < 4; j++) envelope(g, -20 + j * 12, 28 - j * 4, j % 2 ? '#c94730' : '#3da381')
      glow(g, 0, 28, 55, 46, mint, 0.46)
    }
    brassBird(g, flight, altitude, hatch.surge * -0.14, flutter, 0.92)
    for (const s of [-1, 1]) {
      const w = 50 * (1 - swing * 0.81)
      const u = s * 48 - s * w
      const dx = Math.min(s * 48, u)
      box(g, dx, -32, w, 83, 3, null, '#986338', 3)
      for (let n = 0; n < 4; n++) {
        const p = dx + ((n + 0.45) * w) / 4
        line(g, p, -32, p, 50, '#e4b66b', 1.35)
      }
      rivet(g, u, 13, 4)
    }
    glow(g, 0, 14, 84, 74, mint, 0.19 * hatch.attention)
    g.restore()
  }
  if (active) {
    const age = f.reduced ? Infinity : f.duetAge
    const wave = 1 - ease(age, 3.4)
    const src = f.sights[0].age < f.sights[1].age ? targets[0] : targets[1]
    const launch = f.reduced ? 0 : Math.min(3.4, age)
    const start = src.x + launch * 129 + (Number.isFinite(age) ? age * 72 : 0)
    for (let j = 0; j < 5; j++) {
      const x = ((start + 500 * j + 90) % 2500) - 90
      if (visible(f, x, 70)) trolley(g, x, t, j % 2 ? mint : amber, 1.06 + 0.14 * wave)
    }
    if (wave > 0)
      for (let i = 0; i < 3; i++) {
        const x = src.x + (i - 1) * 102 + launch * 181 - 170
        if (!visible(f, x)) continue
        g.save()
        g.globalAlpha *= ease(age, .28) * (1 - ease(age, .6, 2.8))
        brassBird(g, x, 93 + 9 * sin(t * 4 + i), -0.07, 1.2 + sin(t * 12 + i) * 0.83, 0.47 + i * 0.08)
        g.restore()
      }
    for (let x = 36; x < 2100; x += 76) {
      if (!visible(f, x, 20)) continue
      const y = route.y(x) + 67
      const k = sin(x * 0.052 - t * 5)
      rect(g, x - 18, y - 2, 36, 4, tint(mint, 0.57 + 0.4 * k))
      glow(g, x, y, 37, 16, mint, 0.47 + 0.31 * k)
    }
  }
}

export function instrumentFront(g: Pen, route: Trail, f: WorldFrame) {
  const t = time(f)
  for (const x of [18, 408, 965, 1400, 1980]) {
    if (!visible(f, x, 108)) continue
    local(g, x, route.y(x) + 56)
    box(g, -17, -57, 34, 95, 6, h(g, -17, 34, ...iron), '#100c11', 2)
    box(g, -24, -27, 48, 14, 4, h(g, -24, 48, ...brass), '#201314', 2)
    rivet(g, 0, -8, 6)
    const sway = sin(t * 1.37 + x) * 4
    path(g, `M0 -49 Q${sway + 28} -25 77 38`, null, '#141819', 9)
    path(g, `M0 -51 Q${sway + 28} -27 77 36`, null, '#825131', 1.6)
    g.restore()
  }
}
