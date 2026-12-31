import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { profile } from './ride-art'
import { arc, blink, dust, near, reflections, skyX, time } from './buddy-ink'
import { box, cos, disc, glow, h, line, local, oval, path, poly, radial, rect, sin, spark, v } from './studio'

const ink = '#432036'
const cream = '#fff1cc'
const bronze = '#b44e22'
const sun = '#ffc254'
const cyan = '#8ffff4'
const cloth = ['#037b79', '#bf2356', '#5741cc', '#3585bf']

function ear(g: Pen, f: CompanionFrame, s: number) {
  const t = time(f)
  const angle = s * (0.31 - 0.21 * f.joy + 0.07 * sin(t * 2.9 + s)) - 0.23 * f.run
  local(g, 10 * s, -7.2, angle, 0.91)
  g.scale(s, 1)
  path(g, profile('M-8 0 Q-7 -14 3 -20 Q12 -8 6 5Z'), v(g, -20, 22, '#9e382b', '#ff9439', '#ffdb8b'), ink, 1.5)
  path(g, profile('M-4 -2Q-2 -13 3 -15Q8 -8 4 0L3 -3L0 0Z'), v(g, -16, 15, '#a43936', '#ff8583', '#fff2c6'))
  g.restore()
}
function fennec(g: Pen, f: CompanionFrame) {
  const t = time(f),
    scarf = cloth[f.chapter]
  const step = f.reduced ? 0 : f.stride
  const lift = sin(step) * f.run * 1.4
  local(g, -13, 14, -0.07 + 0.17 * sin(t * 2.5) + 0.17 * f.joy)
  path(
    g,
    profile('M6 1C-5 17 -28 7 -24 -17 Q-17 -10 -15 -14L-13 -11Q-4 -15 6 1Z'),
    v(g, -17, 26, '#ffe577', '#f49129', '#d74a2a'),
    ink,
    1.65,
  )
  path(g, profile('M-23 -15Q-19 -10 -16 -12L-13 -9Q-9 -12 -7 -9L-11 -4L-13 -5L-18 2Q-24 -4 -23 -15'), cream)
  g.restore()
  for (const s of [-1, 1]) {
    const dx = sin(step + s) * f.run * 4
    const up = 3.4 * f.run * Math.max(0, cos(step + s))
    oval(g, s * 8 + dx, 22 - up, 6, 4, '#b46838', ink, 1.45)
  }
  local(g, -1, 7 + lift, -0.05 + 0.1 * f.run)
  oval(g, 0, 4, 16, 12, v(g, -7, 22, '#f9b444', '#f07d2b', '#c64326'), ink, 1.7)
  path(g, profile('M-11 6Q5 -8 12 7Q6 21 -8 13Z'), cream)
  path(g, profile('M-2 -5Q-15 -9 -26 -4L-23 -9L-31 -10Q-20 -20 -3 -12Z'), scarf, ink, 1.45)
  line(g, -20, -13, -16, -7, '#ffdc76', 1.5)
  line(g, -23, -13, -19, -8, cream, 0.8)
  for (const s of [-1, 1]) {
    const dx = sin(step + 1.6 * s) * f.run * 4
    const up = 4 * f.run * Math.max(0, cos(step + 1.6 * s))
    local(g, s * 10 + dx, 14 - up)
    box(g, -4, -5, 8, 10, 3, bronze, ink, 1.4)
    oval(g, 2, 2, 5.7, 3.5, cream, ink, 1.25)
    g.restore()
  }
  g.restore()
  local(g, 7 + f.lookX * 1.6, -2.5 + 1.5 * f.lookY + lift - 0.88 * f.joy, 0.088 * f.lookX + 0.042 * sin(t * 1.8))
  ear(g, f, -1)
  ear(g, f, 1)
  path(
    g,
    profile('M-16 -6Q-9 -16 5 -13Q16 -12 19 -2L23 3L19 4L23 7Q4 23 -17 10L-21 7L-17 5L-21 3Z'),
    radial(g, 0, -9, 21, '#fff794', '#ffb83f', '#e96822'),
    ink,
    1.7,
  )
  path(g, profile('M-18 2 Q-9 -1 1 7 Q13 -1 20 3L16 5L20 7 Q3 21 -16 9L-13 8L-18 6L-14 5Z'), cream)
  for (const s of [-1, 1]) {
    const x = 2 + s * 9
    if (f.joy > 0.74) arc(g, x, 0.5, 3.3, -2.93, -0.2, ink, 1.75)
    else {
      const lid = blink(f, 4.26)
      local(g, x + f.lookX * 1.9, 0.8 + f.lookY * 1.55)
      g.scale(1, lid)
      oval(g, 0, 0, 2.65, 3.75, ink)
      disc(g, 0.9, -1.3, 1.18, cream)
      g.restore()
    }
    oval(g, x, 5.4, 3.4, 1.55, '#f89068')
  }
  poly(g, [-1, 5, 6, 5, 2.5, 8.7], ink)
  path(g, profile('M2.5 8Q0 12 -2 8.5M2.5 8Q6 12 8 8.3'), null, ink, 1)
  spark(g, 2, -7, 3.4, cream)
  g.restore()
  local(g, 4, 12 + lift)
  path(g, profile('M-12 -4Q0 1 14 -3L7 4L3 7L-3 3Q-11 1 -12 -4'), scarf, ink, 1.25)
  disc(g, 4, 4, 3.3, f.season > 0.5 ? cyan : sun, ink, 1)
  spark(g, 4, 4, 2.65, cream)
  g.restore()
}

function night(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  rect(g, 0, 0, 2100, 505, v(g, 0, 475, '#05082efa', '#150f53ee', '#332575dc', '#57245cb0', '#30204f9c'))
  const globe = skyX(f, 954)
  if (near(f, globe, 353)) {
    local(g, globe, 147)
    glow(g, 0, 0, 281, 257, '#3965ee', 0.55)
    disc(g, 0, 0, 121, radial(g, -41, -42, 169, '#392c80', '#251e63', '#101839'), '#9c94ec', 1.5)
    path(
      g,
      profile('M-62 -102A119 119 0 1 0 94 73A129 129 0 0 1 -62 -102Z'),
      v(g, -110, 219, '#f6f5fb', '#b8f2fb', '#9eacf9'),
      '#f3fff8',
      1.45,
    )
    arc(g, 0, 0, 133, -2.64, 0.28, '#b49eddaf', 1)
    oval(g, 0, 0, 157, 54, null, '#b0e4ff9c', 1.15, -0.37)
    const p = t * 0.32
    disc(g, 132 * cos(p), 132 * sin(p), 4.2, sun)
    g.restore()
  }
  // A twisting band of stars links the ruins; the separate haze below follows
  // the perspective of the dunes, not the ornamental border of the walking path.
  for (let x = 0; x < 2200; x += 68) {
    if (!near(f, x, 185)) continue
    const z = 133 + 68 * sin(x * 0.0058 + 0.85) + 19 * cos(x * 0.013 + 0.26 * t)
    glow(g, x, z, 121, 63, x % 3 ? '#4868ee' : '#9f63de', 0.32)
    for (let k = 0; k < 24; k++) {
      const a = x + k * 2.8,
        y = z + sin(x + k * 2.82) * 28 * cos(x * 0.1 + k)
      rect(g, a, y, k % 6 ? 1 : 2, 1.5, k % 4 ? '#dedbf8a3' : '#77eaffba')
    }
  }
  dust(g, f, '#fff7d8', '#ecdbffdd', 2, 281)
  for (let x = 80; x < 2120; x += 377) {
    if (!near(f, x, 222)) continue
    const pts = []
    for (let i = 0; i < 5; i++) {
      const z = 67 + 49 * sin(i * 7.81 + x * 1.23)
      pts.push(x + i * 43, z)
      spark(g, x + i * 43, z, 5 + cos(t + i), sun)
    }
    poly(g, pts, null, '#ffcf8d7a', 1.2)
  }
}

function wind(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  rect(g, 0, 0, 2100, 560, v(g, 0, 560, '#17174605', '#16135131', '#1015566e'))
  for (const x of [285, 888, 1326, 1760]) {
    if (!near(f, x, 178)) continue
    const y = f.floor(x)
    glow(g, x, y - 9, 154, 28, '#ffba54', 0.31)
    glow(g, x, y - 137, 62, 85, '#ffd054', 0.13)
  }
  for (let j = 0; j < 11; j++) {
    const x = ((j * 263 + t * 51) % 2460) - 227
    if (!near(f, x, 254)) continue
    const pts = []
    const h0 = f.floor(x) - 49 + sin(j * 32.1) * 64
    for (let k = 0; k < 14; k++) {
      const a = x + 18 * k,
        z = h0 + sin(k * 0.43 + t * 1.24 + j) * 9
      pts.push(a, z)
      rect(g, a, z - 10 * cos(k + j + t), 2.7, 1.26, '#ffce73b7')
    }
    poly(g, pts, null, h(g, x, 234, '#ffe89500', '#ffdc8980', '#ffe89500'), 1.42)
  }
  reflections(g, f, '#fcd183', 0, 45)
  for (let k = 0; k < 6; k++) {
    const x = f.x - 58 + k * 22 + 5 * cos(k + t),
      z = f.floor(x) - 19 - 7 * sin(k + t * 1.6)
    spark(g, x, z, 2.58 + 2 * f.joy, cyan)
  }
}

export const foxGuide: Companion = {
  title: '长耳狐',
  sky: '沙海星河',
  motion: 'hop', perch:'sand',
  draw: fennec,
  skyLight: night,
  radiance: wind,
}
