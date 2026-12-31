import type { SkyFrame } from '../companion'
import type { Pen } from '../world'
import { at, box, down, fade, glint, glow, line, oval, shape } from './brush'
import { stamp, wrap } from './terrain'
import { pearl, visible } from './buddy-trim'

const mist = '#a3fff4'
const moon = stamp(-144, -144, 288, 288, g => {
  glow(g, 0, 0, 142, 142, '#7fd7f8', .5)
  glow(g, 0, 0, 92, 92, mist, .65)
  for (const radius of [61, 65, 83]) oval(g, 0, 0, radius, radius, null, '#bdfff57a', .84)
  oval(g, 0, 0, 45, 45, down(g, -44, 44, '#fffdee', '#c9f9ff', '#86d2ee'), '#e5ffff', 1.7)
  shape(g, 'M-42-10 Q-22-20-19-6 C-16-1-9-8-5-2 Q1 3-6 8 L-23 12 Q-27 21-35 21 Q-43 11-42-10Z M7 15 L20 15 22 9 30 6 33 12 28 19 19 21 17 28 10 24Z', '#8ed5ed86')
  for (const [x, y, r] of [[-24,-21,6],[-14,-28,2],[14,-19,3],[23,-25,5],[1,22,3],[-26,2,6]]) {
    oval(g, x, y, r, r * .9, '#8acce76b', '#fbffff5c')
    oval(g, x - 1, y + r * .65, r * .6, r * .17, '#ffffff87')
  }
  line(g, 'M-33-22 Q-21-42 6-40 M21 34 Q37 25 40 6', '#ffffff', 1.5)
}, 1.5)

// The two wisps are reused in different scales, directions and depth planes.
const wisp = stamp(-182, -56, 364, 112, g => {
  glow(g, 0, 0, 178, 55, '#81d7fa', .45)
  shape(g, 'M-174 6 Q-121 3-105-1 Q-91-17-61-12 C-56-30-24-31-18-17 C-11-44 38-54 54-25 Q76-28 88-11 Q112-13 120-5 L174 6 Q135 4 116 12 C89 21-21 18-41 27 L-108 33 Q-69 23-63 19 Q-128 18-174 6Z',
    down(g, -42, 29, '#e6ffff', '#93e5ffce', '#6288d591', '#436caa00'))
  line(g, 'M-141 4 Q-115 4-105-1 Q-91-17-61-12 C-56-30-24-31-18-17 C-11-44 38-54 54-25 Q76-28 88-11 Q112-13 120-5',
    '#d5fffe', 1.32)
  line(g, 'M15-21 C-2-30 0-2 18-7 C40-13 28-38 8-33 C-36-22 8 15-47 13 L-100 11 M-43-6 C-36-14-25-6-32-2 Q-42 5-78 4 M63-13 C40-10 55 9 77 4 L122 3',
    '#d1fffbda', 1.3)
  line(g, 'M-10 16 Q59 0 126 10 M-136 12 Q-56 23-21 6', '#9be3ffad', 1)
}, 1.3)

function banks(g: Pen, f: SkyFrame, row: number) {
  const close = row === 1
  const speed = close ? 11 : -6
  for (let i = 0; i < 11; i++) {
    const x = wrap(i * 228 + f.t * speed + row * 103, 2508) - 204
    if (!visible(f, x, 211)) continue
    const y = (close ? 275 : 209) + Math.sin(i * 14.3 + f.t * .28) * 25
    fade(g, close ? .74 : .5, () => at(g, x, y, () => {
      if (i % 2) g.scale(-1, 1)
      wisp(g)
    }, (close ? 1 : .81) + .2 * Math.sin(i * 15.9)))
  }
}

const arch = stamp(0, 0, 2100, 336, g => {
  // A single refracted arch spans the entire valley. The transform only
  // stretches the ring horizontally, keeping the bands concentric.
  at(g, 1050, 336, () => {
    g.scale(3.16, 1)
    const arc = g.createRadialGradient(0, 0, 238, 0, 0, 337)
    const prism = ['#a099ff00', '#b3ceff1c', '#a7e7ff21', '#879aff28', '#6bd3ff54',
      '#8affff83', '#dbffe681', '#ffe0a569', '#f8a4d339', '#986fff00']
    prism.forEach((c, i) => arc.addColorStop(i / (prism.length - 1), c))
    box(g, -337, -336, 674, 336, arc)
    for (const r of [276, 284, 308, 311]) oval(g, 0, 0, r, r, null, '#c5f6ff61', .84)
  })
  g.globalCompositeOperation = 'destination-in'
  box(g, 0, 0, 2100, 336, down(g, 116, 336, '#ffffff', '#ffffffa6', '#ffffff00'))
}, 1)

export function moonbow(g: Pen, f: SkyFrame) {
  const center = f.left + f.width / 2
  box(g, 0, 0, 2100, 560, down(g, 0, 465, '#120a3eea', '#14275fa8', '#488cbb4b', '#607ac899', '#699bdc69'))
  arch(g)
  // Keep the moon clear of the pine at the left edge on small screens.
  const mx = Math.max(172, 191 + (center - 460) * .68)
  if (visible(f, mx, 144)) at(g, mx, 67, () => moon(g))
  for (let i = 0; i < 67; i++) {
    const x = (i * 563.1 + 63) % 2100
    if (!visible(f, x, 8)) continue
    const y = (i * 109.41 + 13) % 160
    const size = 1.06 + .55 * Math.sin(f.t * 1.72 + i)
    if (i % 6) oval(g, x, y, size, size, '#d9fcffda')
    else glint(g, x, y, 4.6 * size, pearl)
  }
  banks(g, f, 0)
  banks(g, f, 1)
  for (const x of [531, 1030, 1534]) {
    if (!visible(f, x, 233)) continue
    glow(g, x, 492, 207, 104, mist, .56)
    at(g, x + Math.cos(f.t * .51 + x) * 46, 513 + Math.sin(x + f.t * .73) * 16, () => {
      if (x === 1534) g.scale(-1, 1)
      wisp(g)
    }, x === 1534 ? 1.04 : 1.22)
  }
}

export function vapor(g: Pen, f: SkyFrame) {
  for (let i = 0; i < 21; i++) {
    const p = wrap(f.t * .18 + i * .71, 1)
    const x = 18 + i * 104 + 49 * p
    if (!visible(f, x, 100)) continue
    const y = f.floor(x) + 48 - 110 * p + 16 * Math.sin(i * 1.5)
    fade(g, Math.sin(p * Math.PI) * .74, () => {
      if (i % 3 === 0) at(g, x, y, () => wisp(g), .3 + .12 * p)
      glint(g, x + 4, y - 7, 4 + (i % 3) * 1.7, mist)
    })
  }
  glow(g, f.x, f.y, 72, 42, mist, .15 + .24 * f.joy)
}
