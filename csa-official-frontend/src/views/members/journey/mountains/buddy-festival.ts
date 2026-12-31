import type { SkyFrame } from '../companion'
import type { Pen } from '../world'
import { at, box, down, fade, glint, glow, line, oval, polygon, shape, tau } from './brush'
import { stamp, wrap } from './terrain'
import { gold, pearl, visible } from './buddy-trim'

const colors = ['#ff916d', '#74ffe2', '#ffd45e', '#f7a6ff']
const shells = [
  [140, 51, 64, .32, 1], [305, 76, 95, .52, 0], [567, 62, 45, .12, 2],
  [743, 95, 87, .74, 3], [1018, 88, 111, .46, 1], [1165, 111, 49, .29, 2],
  [1334, 77, 89, .83, 0], [1538, 62, 62, .37, 2], [1795, 79, 99, .59, 3], [1978, 96, 58, .15, 1],
]

const wick = stamp(-8, -8, 16, 16, g => {
  glow(g, 0, 0, 8, 8, '#ffb260', .73)
  oval(g, 0, 0, 1.65, 1.65, '#fffbe2')
}, 1.3)

const sprays = shells.map(([, , radius, delay, n]) => [38, 17].map((count, layer) => {
  const scale = layer ? .48 : 1
  return Array.from({ length: count }, (_, j) => {
    const theta = j * tau / count + delay * 4 + layer * .35
    const r = radius * scale * (.9 + .1 * Math.cos(j * 9.3 + delay))
    return { x: r * Math.cos(theta), y: r * Math.sin(theta), fall: 1 + .27 * Math.sin(j * 1.45 + n) }
  })
}))

function bloom(g: Pen, t: number, index: number) {
  const [x, y, radius, delay, n] = shells[index]
  const cycle = wrap(t * .204 + delay, 1)
  const hue = colors[n]
  if (cycle < .19) {
    const height = (1 - cycle / .19) ** 2
    const u = x + 22 * Math.sin(delay * 92) * height, v = y + 206 * height
    polygon(g, [u, v, u + 7 * Math.sin(delay * 92), v + 72], null, down(g, v, v + 72, hue, hue + '00'), 1.5)
    glint(g, u, v, 5.2, pearl)
    return
  }
  const age = (cycle - .19) / .81
  const open = 1 - (1 - age) ** 3
  const fall = age ** 2 * radius * .79
  const pop = Math.max(0, 1 - age * 6)
  glow(g, x, y, radius * 1.73, radius * 1.63, hue, .3 * (1 - age) + pop * .45)
  glow(g, x, y, radius * .43, radius * .43, pearl, pop * .8 + (1 - age) * .43)
  // Split each chrysanthemum into two rings. Batch the long exposed trails
  // while leaving the last embers to fall farther than the moving core.
  const start = .067 + .8 * age
  for (const [layer, sparks] of sprays[index].entries()) {
    const color = layer ? '#ffe6a1' : hue
    fade(g, Math.min(1, (1 - age) * 2.4), () => {
      g.beginPath()
      for (const spark of sparks) {
        const u = spark.x * open, v = spark.y * open, drop = fall * spark.fall
        g.moveTo(x + u * start, y + v * start + drop * start ** 2)
        g.quadraticCurveTo(x + u * .91, y + v * .87 + drop * .49, x + u, y + v + drop)
      }
      g.lineWidth = layer ? 1.45 : 1.24
      g.strokeStyle = color + 'd8'
      g.stroke()
      for (const [j, spark] of sparks.entries()) {
        const u = x + spark.x * open, v = y + spark.y * open + fall * spark.fall
        const size = 1.4 + .4 * Math.cos(t * 7 + j)
        if (j % 4 === 0) at(g, u, v, () => wick(g))
        else oval(g, u, v, size, size, j % 3 ? color : pearl)
        if (j % 3 === 1) {
          const k = .38 + .5 * age
          oval(g, x + spark.x * open * k, y + spark.y * open * k + fall * k, 1, 1, pearl)
          oval(g, u - 3, v + 6 * age, .83, .94, pearl)
        }
      }
    })
  }
}

const paperLamp = stamp(-22, -31, 44, 48, g => {
  glow(g, 0, -8, 22, 22, '#ff9939', .76)
  shape(g, 'M-6-14 Q0-17 6-14 L4-1 Q0 1-4-1Z', down(g, -15, 0, '#d61d49', '#ff7931', '#fffaaa'), gold, .68)
  line(g, 'M-2-15 L-1-1 M2-15 L1-1', '#ffe88a', .7)
  oval(g, 0, -.8, 3.3, 1.14, pearl)
}, 1.5)

export function fireworks(g: Pen, f: SkyFrame) {
  box(g, 0, 0, 2100, 352, down(g, 0, 352, '#300d48df', '#6f144881', '#e74f5572', '#ff98283c', '#e75a2300'))
  for (const [index, shell] of shells.entries()) {
    if (visible(f, shell[0], shell[2] * 1.8)) bloom(g, f.t, index)
  }
  for (let i = 0; i < 96; i++) {
    const x = i * 22.3 + 14 * Math.cos(f.t * .72 + i * 2.38)
    if (!visible(f, x, 28)) continue
    const p = wrap(f.t * (.054 + (i % 5) * .004) + i * .307, 1)
    const y = 288 - p * 176 + (.5 + p) * 39 * Math.sin(x * .006 + 1.4)
    fade(g, .92 * Math.sin(p * Math.PI), () => {
      if (i % 3) at(g, x, y, () => paperLamp(g), .43 + (i % 4) * .16, .14 * Math.sin(i + f.t * 1.2))
      else glint(g, x, y, 3.46, '#ffe581')
    })
  }
}

function flower(g: Pen) {
  glow(g, 0, -10, 46, 36, '#ff8944', .76)
  for (let i = -2; i <= 2; i++) at(g, 0, 0, () => {
    shape(g, 'M0 0 Q-12-7 0-22 Q12-8 0 0Z', down(g, -22, 1, '#fff3a6', '#ff8c49', '#be2143'), '#ffdd89', 1)
    line(g, 'M0-14 L0-1', '#ffdb85', .72)
  }, 1, i * .69)
  oval(g, 0, -8, 7.4, 4.4, gold, '#96293c', 1.18)
  oval(g, 0, -12, 3, 6.2, pearl)
  glint(g, 0, -13, 5.8, pearl)
}

export function riverLights(g: Pen, f: SkyFrame) {
  // Match the lanterns on the high posts, including at the boat landing.
  for (const x of [95, 203, 394, 632, 866, 991, 1210, 1486, 1645, 1718, 1963, 2066]) {
    if (!visible(f, x, 51)) continue
    const y = f.floor(x) - 122
    const pulse = .6 + .38 * Math.sin(f.t * 2.32 + x)
    glow(g, x, y, 44, 54, '#ff8938', pulse * .72)
    glint(g, x, y, 4.5 + pulse * 4.3, pearl)
  }
  // Keep the floating flowers in open water below the two existing arches,
  // clear of the deck, its lantern strings and the boat interaction.
  const pools = [591, 685, 769, 918, 1660, 1761, 1882, 1986]
  for (const [i, x] of pools.entries()) {
    if (!visible(f, x, 85)) continue
    const u = x + Math.sin(f.t * .54 + i) * 19, v = 503 + 12 * (i % 2) + 3 * Math.cos(f.t * 2 + x)
    glow(g, u, v + 9, 41, 53, '#fa6a37', .39)
    for (let n = 0; n < 8; n++) {
      const delta = Math.cos(u + n * 10 + f.t * 4) * 11
      oval(g, u + delta, v + 5 + 4 * n, 12 + delta * .64, .73, n % 3 ? '#ffb25499' : '#fff19c')
    }
    oval(g, u, v, 33, 3.5, null, '#ffd69497')
    at(g, u, v, () => flower(g), i % 2 ? .98 : .74, .071 * Math.sin(f.t * 1.8 + i))
  }
  for (let n = 0; n < 27; n++) {
    const x = 23 + 78 * n + 9 * Math.sin(f.t * .84 + n)
    if (!visible(f, x, 30)) continue
    const p = wrap(.29 * f.t + n * .38, 1)
    fade(g, Math.sin(Math.PI * p), () => glint(g, x, f.floor(x) + 11 - p * 66, 3.75, '#ffed9e'))
  }
}
