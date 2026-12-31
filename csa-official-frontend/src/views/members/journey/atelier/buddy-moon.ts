import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { box, crane, dot, down, glint, haze, line, linear, oval, place, poly, radial, shape } from './paint'
import { blink, cream, eye, ink, jewel, stars, tau, visible } from './buddy-light'

const coral = '#df5b53'
const gold = '#ffbc4b'
const rice = '#fff6d2'
const shade = '#c87355'

// Ears fold around the two creases at their bases. Both endpoints and the
// centre fold use the same opening angle, rather than scaling a flat ear.
function ear(g: Pen, f: CompanionFrame, near: boolean, t: number) {
  const wave = (f.reduced ? 0 : f.run * Math.sin(f.stride)) + .33 * Math.sin(3 * t)
  const fold = .11 * wave + .39 * f.joy
  const a = (near ? .53 : .1) + fold + .24 * f.run
  const w = near ? 28.5 : 21
  const x = -Math.sin(a) * w, y = -Math.cos(a) * w
  const inner = x * .44, v = y * .44
  const dx = 6.2 * Math.cos(a), dy = -6.2 * Math.sin(a)
  place(g, near ? 2 : 11, near ? -5 : -9, () => {
    poly(g, [-1, 3, inner - dx, v - dy, x, y, inner + dx, v + dy, 4, -2],
      linear(g, x, y, 0, 0, '#fffdea', rice, '#e89158'), ink, 1.6)
    poly(g, [0, 0, inner - dx * .65, v - dy * .65, x, y, inner + dx * .19, v], near ? '#fc937d' : '#eb7257')
    poly(g, [2, 0, x, y, inner + dx, v + dy], near ? '#ffdc9c' : '#cc785b')
    line(g, x, y, 1, -.5, '#fffbe1', 1.02)
    line(g, inner - dx * .9, v - dy, inner + dx, v + dy, '#ab5a474a', .83)
  })
}

function token(g: Pen, f: CompanionFrame) {
  if (f.chapter === 0) {
    box(g, -8, -5.6, 16, 11.2, cream, .7, ink, 1.24)
    poly(g, [-8, -5, 0, 1.8, 8, -5], rice, shade, .83)
    jewel(g, 0, 1.1, 2.59, coral)
  } else if (f.chapter === 1) {
    for (let j = -2; j <= 2; j++) place(g, 0, 5, () => {
      poly(g, [0, 0, -2.4, -12, 2.4, -12], j % 2 ? '#ed7544' : '#f9ce6a', '#913b43', .8)
      line(g, 0, -3, 0, -10, cream, .6)
    }, 1, j * .32)
    dot(g, 0, 4.6, 1.7, ink)
  } else if (f.chapter === 2) {
    poly(g, [-9, 0, 9, 0, 4, 6, -4, 6], '#52b2c9', ink)
    poly(g, [-5, -1, 2, -8, 2, -1], rice, '#af5946')
    poly(g, [2, -6, 7, -1, 2, -1], coral, shade)
  } else {
    for (const k of [-1, 1, 0]) place(g, 0, 5, () => {
      shape(g, 'M0 0Q-8 -5 0 -14Q8 -5 0 0Z', down(g, -14, 0, '#ffe494', '#f65184'), '#962443', 1)
    }, 1, k * .77)
    dot(g, 0, 4, 2, cream)
  }
}

function moonRabbit(g: Pen, f: CompanionFrame) {
  const t = f.reduced ? 0 : f.t
  const { joy, lookX, lookY } = f
  const gait = (f.reduced ? 0 : f.run) * Math.sin(f.stride)
  const cool = f.season > .5
  place(g, -24, 9, () => {
    poly(g, [-12, 1, -9, -8, 1, -10, 8, -1, 0, 8, -8, 8], rice, ink, 1.7)
    poly(g, [-9, -8, 0, 8, -12, 1], '#e49868')
    poly(g, [1, -10, -2, 2, -9, -8], '#ffcd8a')
    glint(g, -3, -2, 3.6, '#fff')
  }, 1, .19 * gait + .18 * Math.sin(t * 2.8))
  ear(g, f, false, t)
  // Far shoe and front haunch unfold into separate triangular planes.
  place(g, 9 + gait * 3.4, 18 - joy * 3, () => {
    const reach=f.frontToe ?? 0
    poly(g, [-6, -2, 6, 1, 12, 8+reach, -4, 8], '#f4a064', ink, 1.6)
    poly(g, [-5, -1, 10, 7+reach*.84, -4, 7], cream)
  }, 1, .15 * gait)
  const edge = cool ? '#7396c8' : '#dd7d51'
  poly(g, [-22, 20, -26, 9, -20, -2, -5, -10, 12, -4, 17, 13, 8, 22, -12, 24],
    linear(g, -15, -5, 4, 24, '#fffef5', cream, edge), ink, 1.83)
  poly(g, [-18, -2, -6, -8, 13, 4, -4, 20], rice)
  poly(g, [-24, 12, -5, -9, -6, 16, -17, 22], '#ffbf74')
  poly(g, [-9, 20, 4, -5, 6, 21], edge)
  place(g, -10, 16, () => {
    poly(g, [-13, 1, -11, -8, -3, -12, 3, -10, 6, 1, -3, 10, -11, 7],
      down(g, -11, 9, rice, '#fac48b'), ink, 1.5)
    poly(g, [-13, 1, 3, -10, -5, 8], '#ffe1a5')
    const reach=f.rearToe ?? 0
    poly(g, [-11, 6, 9, 5, 16, 10, 12, 12, -6, 11+reach], rice, ink, 1.53)
    line(g, -10, 4, 3, -9, '#fffaf2')
    line(g, 9, 6, 5, 11, shade)
  }, 1, -.1 * gait - joy * .29)
  place(g, 8 + lookX * 1.8, -4 + lookY - 3 * joy, () => {
    poly(g, [-14, -6, -4, -13, 10, -12, 22, -2, 18, 10, 1, 13, -12, 7],
      radial(g, 10, -5, 26, '#fffdf1', rice, '#ffc578'), ink, 1.7)
    poly(g, [-14, -6, 1, -10, -3, 11, -12, 7], edge)
    poly(g, [-4, -13, 10, -12, 14, -8, -12, -6], '#fff')
    poly(g, [-1, 11, 15, 4, 21, 0, 18, 9], '#ffca87')
    line(g, 3, 12, 13, 6, '#ffeeb9')
    poly(g, [17, 0, 22, -2, 21, 3], scarletRed)
    const open = blink(f, 2.26)
    if (joy > .73) shape(g, 'M3 -1Q7 -7 11 -2', undefined, ink, 2.1)
    else eye(g, f, 7, -1.3, 3.95, '#a34e6b', open)
    line(g, 18, 5, 15, 6.4, '#803742', 1.35)
    oval(g, 5.5, 5.2, 4.26, 1.59, '#fb8d82')
    for (const u of [-1, 1]) line(g, 13, 3, 23 + u * .74, 3 + u * 2.2, '#be604e', .77)
  }, 1, .068 * lookY)
  ear(g, f, true, t)
  shape(g, 'M-7 -2Q-2 5 11 7L6 12Q-8 10 -11 3Z', coral, ink, 1.56)
  shape(g, 'M-9 1L-22 -8L-15 1L-25 2L-10 6Z', '#f47d44', ink, 1.15)
  jewel(g, -6, 4, 3, gold)
  place(g, 19 + 4 * joy, 15 - 6 * joy + gait * 1.4, () => {
    poly(g, [-10, -2, -13, 3, -1, 8, 2, 2], '#fff5d2', ink, 1.45)
    place(g, 1, -.5, () => token(g, f), 1, .02 + .2 * gait)
    poly(g, [-15, 0, -10, -3, -4, 1, -6, 6, -12, 5], rice, ink, 1.27)
  })
  if (joy) glint(g, 27, -14, 6 * joy, '#fff5b7')
}

const scarletRed = '#a44144'
const starsAbove = stars(376, 490, 214)
const ridge: Path2D[] = []
function wash(g: Pen) {
  for (let row = 0; row < 3; row++) {
    const y = 176 + 20 * row
    if (!ridge[row]) {
      const path = new Path2D()
      path.moveTo(0, 235)
      for (let x = 0; x <= 2100; x += 3) {
        const a = x * .019 + row * 1.11
        const rough = Math.sin(4.6 * a) * 6 + Math.cos(13 * a) * 2 + Math.cos(53 * a)
        const summit = Math.sin(a) * 18 + 18 * Math.sin(x * .005 - row * .62)
        path.lineTo(x, y - (summit + rough) * (1.1 - .21 * row))
      }
      path.lineTo(2100, 235)
      path.closePath()
      ridge[row] = path
    }
    g.fillStyle = down(g, y - 37, 241, ['#7796c1b6', '#5b80a884', '#315a759e'][row], '#274a7055')
    g.fill(ridge[row])
  }
}

function moonlight(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  const moon = 929 + (f.left + .5 * f.width - 1050) * .68
  box(g, f.left, 0, f.width, 483, down(g, 0, 456, '#111d42f7', '#143463d9', '#24516abf', '#1a415aba', '#44547115'))
  starsAbove(g, '#d5f9ffae')
  if (visible(f, moon, 364)) {
    haze(g, moon, 148, 278, 152, '#8af4fb89')
    dot(g, moon, 156, 50, radial(g, moon - 6, 162, 63, '#fffefa', '#edfffe', '#a3dcf1'), '#f2ffff', 1.7)
    for (const [dx, dy, r] of [[-20, -17, 11], [22, 14, 7], [9, -7, 3], [23, -19, 4], [-26, 7, 5], [-9, 0, 6]]) {
      oval(g, moon + dx, 156 + dy, r, r * .88, '#7dabca46', '#c0ddf17e')
    }
    for (let i = 0; i < 3; i++) {
      const r = 59 + i * 16
      dot(g, moon, 156, r, undefined, '#e0faff67', .87)
    }
    haze(g, moon, 254, 79, 174, '#8bdaf3ab')
    for (let j = 0; j < 31; j++) {
      const dx = 32 * Math.sin(j * 49) + 5 * Math.sin(t + j), y = 236 + 4.23 * j
      oval(g, moon + dx, y, 15 + 8 * Math.sin(1.86 * t + j), .85, '#cbfff7b9')
    }
  }
  wash(g)
  for (let i = 0; i < 15; i++) {
    const x = (14 + 221 * i + 12 * t) % 2220 - 65, y = 95 + 32 * Math.cos(i * 128.45 + .34 * t)
    if (!visible(f, x, 155)) continue
    haze(g, x, y, 127, 5.65, '#c8f2f974')
    if (i % 2) {
      crane(g, x, y - 6, .56, .4 * Math.sin(t * 2.1 + i), false, -.16)
      glint(g, x - 16, y + 3, 4.2, '#e7fffa')
    }
  }
  for (let j = 0; j < 17; j++) {
    const x = 39 + 129 * j, y = 263 + (j % 3) * 41
    if (!visible(f, x, 90)) continue
    const q = (.39 * j + .38 * t) % 1
    for (let k = 0; k < 3; k++) {
      const h = (q + k / 3) % 1
      oval(g, x, y, 8 + h * 56, 1.7 + h * 9, undefined, '#bdfbfc95', 1.07 - h * .76)
    }
    glint(g, x, y, 4.3 + Math.sin(t * 3 + j) * 2.76, '#fff7c5')
  }
}

function riverInk(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 253
    if (!visible(f, x, 135)) continue
    const y = f.floor(x) + 12
    haze(g, x, y, 143, 31, '#8bd7ea9d')
    for (let j = 0; j < 4; j++) {
      const a = t * .91 + j * tau / 4
      const u = x + 37 * Math.cos(a)
      glint(g, u, f.floor(u) + 19 + Math.sin(a) * 4.6, 4 + 3 * Math.sin(a), '#f1ffff')
    }
  }
  haze(g, f.x, f.y, 42 + f.joy * 16, 52, '#bcfcfff0')
  for (let j = 0; j < 3; j++) {
    const u = (t * .48 + j / 3) % 1
    oval(g, f.x, f.floor(f.x) + 4, 7 + 37 * u, 1 + 5.4 * u, undefined, '#e8ffffa5', 1.24 - u * .8)
  }
}

export const moon: Companion = {
  title: '折纸月兔', sky: '水墨星涟', motion: 'hop', perch:'paper',
  draw: moonRabbit, skyLight: moonlight, radiance: riverInk,
}
