import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { profile } from './ride-art'
import { blink, dust, near, reflections, time } from './buddy-ink'
import { box, cos, disc, glow, h, line, local, oval, path, poly, rect, sin, spark, tint, v } from './studio'

const deep = '#131135'
const ice = '#78fff6'
const rose = '#ff54bc'
const pearl = '#fff4f6'
const chips = ['#7ffff8', '#ff95d3', '#ffcf5e', '#bc93ff']

function fin(g: Pen, f: CompanionFrame, s: number, c: string) {
  const phase = sin(time(f) * 3.5 + f.stride * 0.64 + s * 0.64)
  local(g, 2, s * 4)
  g.scale(1, s * (0.63 + phase * 0.107 + f.joy * 0.18))
  path(
    g,
    profile('M-18 0H15V6H10V11H6V15H2V19H-5V23H-13V26H-24V22H-21V15H-19V9H-21V4H-18Z'),
    v(g, 0, 24, '#3c279a', '#7768f5', '#592bb5', '#de56e9'),
    deep,
    2.4,
  )
  path(g, profile('M13 5H8V10H4V14H0V18H-7V22H-14V24H-22'), null, c, 2.2)
  poly(g, [-14, 7, -4, 7, -4, 11, -9, 11, -9, 16, -14, 16], null, ice, 2)
  rect(g, -17, 18, 3, 3, pearl)
  g.restore()
}

function ray(g: Pen, f: CompanionFrame) {
  const t = time(f)
  const color = chips[f.chapter]
  const tail = []
  for (let i = 0; i < 9; i++) {
    const x = -13 - i * 3
    const y = 3 + Math.round(sin(t * 2.7 + f.stride * 0.3 - i * 0.59) * i * 0.92) + i * 0.67
    tail.push(x, y)
  }
  poly(g, tail, null, deep, 5)
  poly(g, tail, null, rose, 2.5)
  box(g, -40, tail.at(-1)! - 2.6, 5.5, 5.5, 1, ice, deep, 1.3)
  local(g, 0, 0, 0.1 * f.lookY - 0.06 * f.run)
  for (const s of [-1, 1]) fin(g, f, s, s === 1 ? color : rose)
  path(
    g,
    profile('M-18 -6H-14V-11H-6V-15H11V-13H18V-10H25V-6H30V-1H34V6H28V10H22V13H4V11H-7V8H-16V4H-21V-2H-18Z'),
    v(g, -15, 30, '#c7afff', '#9146f9', '#4732cc', '#2fa9d5', '#eaffff'),
    deep,
    2.6,
  )
  path(g, profile('M-16 -5H-12V-9H-5V-13H11V-11H17'), null, ice, 2.6)
  box(g, 3, -9, 25, 16, 5, deep, ice, 1.6)
  const eyes = blink(f, 4.87)
  for (const s of [-1, 1]) {
    const x = 15 + s * 5.5 + f.lookX * 2,
      y = -1 + f.lookY * 1.9
    if (f.joy > 0.73) {
      poly(g, [x - 2.5, y + 1, x - 2.5, y - 1, x + 2.5, y - 1, x + 2.5, y + 1], null, pearl, 1.8)
    } else {
      rect(g, x - 2.1, y - 3.3 * eyes, 4.2, 6.6 * eyes, ice)
      rect(g, x - 2, y - 3.2 * eyes, 2, 2.15 * eyes, pearl)
    }
    box(g, x - 2.2, y + 5, 4.4, 1.66, 0.5, rose)
  }
  for (let k = 0; k < 4; k++) rect(g, -15 + k * 4, -2 + (k % 2 ? 2 : -1), 3, 4, k <= f.chapter ? color : deep)
  rect(g, 27, 1, 5, 3, pearl)
  if (f.season > 0.4) {
    line(g, -6, -10, -1, -5, pearl, 1.6)
    line(g, -6, -5, -1, -10, pearl, 1.6)
  }
  g.restore()
  if (f.joy > 0.3) {
    local(g, 24, -18, -0.05, f.joy)
    path(g, profile('M0 5H-3V2H-6V-4H-2V-2H2V-4H6V2H3V5Z'), rose, pearl, 1.4)
    g.restore()
  }
}

function vessel(g: Pen, x: number, y: number, scale: number, t: number, c: string) {
  local(g, x, y, 0.05 * cos(t), scale)
  glow(g, 0, -8, 209, 112, c, 0.21)
  local(g, -101, -7, 0.29 * sin(t * 1.73))
  path(
    g,
    profile('M14 -13 Q-17 -6 -28 -15 L-76 -37 Q-65 -7 -38 -6 Q-61 -2 -71 26L-25 10Q-4 4 14 14Z'),
    h(g, -72, 88, '#4b87e4', '#711b84', '#43164d', '#201c47'),
    c,
    2.5,
  )
  poly(g, [-66, -30, -24, -8, -3, -7], null, pearl, 1.7)
  poly(g, [-56, 15, -24, 4, -3, 3], null, ice, 2)
  g.restore()
  path(
    g,
    profile('M-119 -15 L-74 -23 L-51 -49 L-36 -35 Q62 -61 117 -21Q142 -1 110 23 L74 38L-2 38L-54 22L-115 6Z'),
    v(g, -51, 98, '#4756ac', '#48245b', '#23134e', '#17385a', '#2747ae'),
    c,
    2.4,
  )
  path(
    g,
    profile('M-91 -15L-53 -27Q58 -57 116 -16L91 -15L77 -24L23 -29L-20 -23L-54 -9Z'),
    v(g, -41, 28, '#2df9e3', '#4196cf', '#283766'),
    ice,
    1.4,
  )
  path(g, profile('M32 17Q81 23 122 3L107 19L72 32L14 34L-15 25Z'), v(g, 9, 27, '#1593b7', '#baffe9', '#2382b8'), ice)
  for (let j = 0; j < 7; j++) {
    const u = 10 + 11 * j
    line(g, u, 21, u + 9, 31, '#252658', 1.6)
  }
  for (let j = 0; j < 11; j++) {
    const u = j * 10 - 53
    rect(g, u, -10, 7, 8, (j + Math.floor(t * 3)) % 4 === 0 ? pearl : rose)
    rect(g, u + 1, -9, 5, 4, '#ffe59e')
  }
  for (let k = 0; k < 3; k++) {
    const r = 18 + k * 5
    oval(g, -69, -4, r * 0.33, r, null, k === 1 ? rose : c, 1.5, -0.26)
  }
  local(g, -15, 9, -0.17 + 0.23 * sin(t * 1.84))
  path(g, profile('M-23 3Q-4 -7 26 -2L17 19L-28 36L-56 30Z'), h(g, -56, 84, '#366bbe', '#4b3289', '#3ac6cf'), ice, 1.8)
  poly(g, [-43, 29, -11, 20, 11, 7], null, rose, 2.6)
  g.restore()
  disc(g, 79, -4, 9, deep, c, 2.4)
  disc(g, 80, -5, 4, pearl)
  glow(g, 79, -4, 24, 23, c, 0.72)
  for (const dx of [-52, -13, 24, 59]) line(g, dx, -31, dx + 5, -22, '#24205a', 2)
  g.restore()
}

function monsoon(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  rect(g, 0, 0, 2100, 560, v(g, 0, 428, '#041b30e6', '#023656d8', '#0b5063bc', '#172360aa', '#071938bb'))
  dust(g, f, '#b8ffff', '#79f7ff72', 15, 239)
  for (let j = 0; j < 97; j++) {
    const x = (j * 193.7) % 2100
    if (!near(f, x, 22)) continue
    const d = ((t * (41 + (j % 6) * 11) + j * 481.19) % 576) - 63
    const c = j % 5 === 0 ? '#ff89d2' : '#49f8ee'
    for (let i = 0; i < 8; i++) {
      const y = d - i * 8
      rect(g, x, y, 3 + (i % 2), 5, tint(c, 0.49 - 0.052 * i))
      if (i % 3 === 0) rect(g, x + 6, y, 2.5, 2, tint(c, 0.51 - 0.04 * i))
    }
    glow(g, x, d, 5, 12, c, 0.44)
  }
  for (let x = 0; x < 2140; x += 154) {
    if (!near(f, x, 136)) continue
    const y = 195 + 48 * sin(0.011 * x + t * 0.6)
    glow(g, x, y, 153, 112, x % 3 ? ice : rose, 0.13)
  }
  for (let j = 0; j < 4; j++) {
    const x = ((512 + 655 * j + t * 22) % 2620) - 177
    const y = 56 + 8 * sin(t * 0.72 + j * 1.8)
    if (!near(f, x, 273)) continue
    const color = j % 2 ? rose : ice
    for (let k = 0; k < 3; k++) {
      const z = y + (k - 1) * 9
      line(g, x - 184, z + 4 * sin(k + t * 2), x - 69, z, h(g, x - 184, 115, tint(color, 0), tint(color, 0.48)), 1.3)
    }
    vessel(g, x, y, [0.8, 0.61, 0.76, 0.57][j], t + j, j % 2 ? rose : ice)
  }
}

function puddles(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = time(f)
  for (let j = 0; j < 100; j++) {
    const x = (j * 158.22 + 2100 - ((t * 39) % 2100)) % 2100
    if (!near(f, x)) continue
    const y = (t * 229 + j * 37.37) % 479
    line(g, x, y, x + 4, y - 19, '#c3fff570', 1)
  }
  for (let j = 0; j < 33; j++) {
    const x = (j * 137.52) % 2100
    if (!near(f, x, 140)) continue
    const y = f.floor(x)
    glow(g, x, y + 5, 72, 38, j % 4 ? ice : rose, 0.29)
    const p = (j * 0.43 + t * 0.88) % 1
    oval(
      g,
      x,
      y + 16,
      3 + 34 * p,
      1 + 4 * p,
      null,
      tint(ice, 0.85 * (1 - p)),
      1.5,
      Math.atan((f.floor(x + 2) - f.floor(x - 2)) * 0.25),
    )
  }
  reflections(g, f, '#c1ffec', -28, 63)
  spark(g, f.x + 25, f.y - 19, 4 + f.joy * 6, pearl)
}

export const rayGuide: Companion = {
  title: '像素鳐',
  sky: '霓虹鲸雨',
  motion: 'float',
  draw: ray,
  skyLight: monsoon,
  radiance: puddles,
}
