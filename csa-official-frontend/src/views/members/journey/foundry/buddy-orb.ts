import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { profile } from './ride-art'
import { arc, blink, dust, near, reflections, skyX, time } from './buddy-ink'
import {
  box,
  cos,
  disc,
  glow,
  h,
  line,
  local,
  oval,
  path,
  poly,
  radial,
  rect,
  rivet,
  sin,
  spark,
  tau,
  tint,
  v,
} from './studio'

const edge = '#102141'
const shell = ['#fffbe5', '#e1eeff', '#86b6db', '#4661a2']
const aqua = '#8cfff8'
const gold = '#ffbd4c'
const stripe = ['#ff8036', '#3bdad3', '#be8cff', '#ffc923']

function arm(g: Pen, f: CompanionFrame, s: number) {
  const t = time(f)
  local(g, s * 16, 2, 0, 0.815)
  g.scale(s, 1)
  const turn = -0.3 - f.joy * 1.46 + sin(t * 2 + s) * 0.16 - f.run * 0.29
  g.rotate(turn)
  line(g, 0, 0, 6, 10, edge, 6)
  line(g, 0, 0, 6, 10, '#949bc4', 3)
  local(g, 6, 10, 0.3 * sin(t * 2.4 + s) + 0.42 * f.joy)
  box(g, -4, 0, 8, 9, 3, h(g, -4, 8, ...shell), edge, 1.65)
  disc(g, 0, 0, 3.2, stripe[f.chapter], edge, 1.05)
  for (const d of [-1, 1]) {
    const x = d * (3.2 + 1.5 * f.joy)
    poly(g, [x * 0.5, 8, x, 10, x * 0.76, 13], null, edge, 2.6)
    disc(g, x * 0.76, 13, 1.2, aqua)
  }
  g.restore()
  g.restore()
}

function orb(g: Pen, f: CompanionFrame) {
  const t = time(f),
    c = stripe[f.chapter]
  for (const s of [-1, 1]) arm(g, f, s)
  const fan = sin(f.stride * 2 + t) * 1.15
  const ring = 18 + f.joy * 6
  local(g, -1, 19, fan * 0.05)
  box(g, -12, -9, 24, 11, 5, h(g, -12, 24, ...shell), edge, 1.5)
  oval(g, 0, -1, 13, 4, edge, aqua)
  oval(g, 0, 3 + fan, ring, 4.2, null, '#3155a0', 3.5)
  const ringColor = f.season > 0.5 ? '#ffd089' : aqua
  oval(g, 0, 3 + fan, ring, 4.2, null, ringColor, 1.65)
  glow(g, 0, 3, 22, 9, ringColor, 0.68)
  oval(g, 7 * cos(t * 4), 4 + fan + 2 * sin(t * 4), 3, 1.35, '#fff7cf')
  g.restore()
  local(g, 1, -1 + fan * 0.4, f.lookX * 0.09)
  line(g, -10, -16, -13, -24, edge, 2.7)
  local(g, -13, -22, -0.33 + 0.19 * f.lookX + f.joy * 0.4, 0.88)
  path(g, profile('M-10 -3Q0 9 10 -3Z'), v(g, -5, 8, ...shell), edge, 1.5)
  oval(g, 0, -3, 10, 2.3, '#405d91', edge)
  line(g, 0, -3, 0, -6, gold, 2)
  disc(g, 0, -6, 1.9, c, edge, 0.8)
  g.restore()
  disc(g, -1, 0, 21, radial(g, -7, -14, 36, '#fff8d6', '#e2f6fe', '#9fb5e0', '#364878'), edge, 1.9)
  for (const s of [-1, 1]) {
    box(g, 20 * s - 4, -8, 8, 14, 4, h(g, 20 * s - 4, 8, ...shell), edge, 1.4)
    rivet(g, s * 21, -1, 2.5, true)
  }
  local(g, 2 + f.lookX * 2, -2 + f.lookY * 2)
  box(g, -17, -11, 34, 23, 10, v(g, -11, 23, '#335882', '#0a2250', '#101333'), edge, 1.5)
  const lid = blink(f, 5.21)
  for (const s of [-1, 1]) {
    const x = 7.4 * s + f.lookX * 2,
      y = 0.5 + f.lookY * 2
    if (f.joy > 0.8) arc(g, x, y + 2, 3.5, -3.02, -0.1, aqua, 2.9)
    else {
      box(g, x - 2.65, y - 5 * lid, 5.3, 10 * lid, 2.6, v(g, -5, 11, '#f8fff4', aqua, '#1daeff'))
      glow(g, x, y, 6, 8, aqua, 0.28)
    }
  }
  path(g, profile('M-12 -5Q-10 -10 5 -8Q-5 -8 -12 -5'), '#a8fcff7a')
  g.restore()
  for (let k = 0; k < 4; k++) rect(g, -8.5 + k * 4.5, 13, 3.4, 2.5, k <= f.chapter ? c : '#495787')
  arc(g, 0, -1, 18.3, -1.78, -0.58, c, 3)
  spark(g, 0, -17, 3.3, '#fffed6')
  g.restore()
}

function eclipse(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  rect(g, 0, 0, 2100, 405, v(g, 0, 405, '#090720bd', '#74306ac9', '#e4584cb3', '#ffac478b', '#53163147'))
  dust(g, f, '#ffeab8', '#ffd78e9e', 5, 200)
  // The original moon is on the .32 parallax plane. Keep its disc registered
  // as the camera follows the rover and the lens changes its visible width.
  const x = skyX(f, 934)
  if (near(f, x, 460)) {
    local(g, x, 79)
    glow(g, 0, 0, 424, 293, '#ff7026', 0.82)
    glow(g, 0, 0, 165, 155, '#ffe49e', 0.86)
    for (let j = 0; j < 104; j++) {
      const a = (tau * j) / 104 + t * 0.043
      const reach = 82 + 9 * sin(j * 33.76) + 16 * cos(j * 1.19 + t * 1.32) + 14 * f.joy
      const u = cos(a),
        z = sin(a)
      poly(
        g,
        [58 * u - 3 * z, 58 * z + 3 * u, reach * u, reach * z, 58 * u + 2 * z, 58 * z - 2 * u],
        j % 3 ? '#f9e67572' : '#fffadb9d',
      )
    }
    disc(g, 0, 0, 68, '#fff6bd', gold, 3)
    disc(g, -1, -1, 64.5, radial(g, -12, -17, 89, '#130f2e', '#150e39', '#382351', '#e46a39'), '#fffacf', 2.5)
    const a = 0.5 + t * 0.29
    arc(g, 0, 0, 67, a - 0.22, a + 0.21, '#ffffdf', 5)
    glow(g, 67 * cos(a), 67 * sin(a), 49, 42, '#fffac9', 0.98)
    spark(g, 67 * cos(a), 67 * sin(a), 22, '#fffcea')
    g.restore()
  }
  for (let i = 0; i < 18; i++) {
    const k = (t * 0.23 + i * 0.439) % 1
    const sx = ((i * 337.8 + 370) % 2450) - k * 317,
      z = -41 + (i % 4) * 39 + k * 219
    if (!near(f, sx, 180)) continue
    const len = 69 + (i % 5) * 20
    const c = i % 3 ? '#ffc475' : '#ecfaff'
    const strength = sin(Math.PI * k)
    const end = z - len * 0.69
    poly(
      g,
      [sx + 1.5, z + 1.5, sx + len, end, sx - 1.5, z - 1.5],
      h(g, sx, len, tint(c, strength), '#ff92515c', '#ffc78000'),
    )
    line(g, sx, z, sx + len, end, h(g, sx, len, tint('#fff4bf', strength), '#ff9f3f00'), 1.1)
    glow(g, sx, z, 18, 14, c, 0.62 * strength)
    spark(g, sx, z, 6 * strength, '#fff3d1')
  }
}

function embers(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  for (let i = 0; i < 25; i++) {
    const x = i * 90 + 10 * sin(i * 2.7)
    if (!near(f, x, 116)) continue
    const y = f.floor(x) - 9
    glow(g, x, y, 100, 41, '#ff9646', 0.29)
  }
  reflections(g, f, '#ffebb1', -27, 52)
  for (let i = 0; i < 57; i++) {
    const u = (i * 115 + t * 41) % 2100
    if (!near(f, u, 20)) continue
    const z = f.floor(u) - 18 - ((i * 37.8) % 163) + 8 * sin(t * 1.8 + i)
    spark(g, u, z, 2 + 1.6 * cos(t + i), '#ffefb0a2')
  }
}

export const orbGuide: Companion = {
  title: '探月球',
  sky: '日冕流星',
  motion: 'float',
  draw: orb,
  skyLight: eclipse,
  radiance: embers,
}
