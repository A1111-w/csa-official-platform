import { randomSeed, WIDTH, type Pen } from '../world'
import { box, cloud, down, glow, oval, polygon, type Dice } from './brush'

type Color = [number, number, number]
export interface Summit {
  sky: string[]
  sun: string
  snow: Color[]
  rock: Color[]
  mist: Color
  ridge: number[]
  base: number
  haze: number
}

// Render an eroded snow line from back to front. Each row adds the facets facing
// the valley. A slope's orientation controls its light, steepness its exposed rock.
export function range(g: Pen, cfg: Summit, seed: number) {
  const { ridge, base, haze, snow, rock, mist } = cfg
  const r = randomSeed(seed)
  const tile = document.createElement('canvas')
  const w = tile.width = WIDTH, h = tile.height = base
  const surface = tile.getContext('2d')
  if (!surface) return
  const img = surface.createImageData(w, h)
  const map = img.data
  const noise = Float32Array.from({ length: 256 * 256 }, () => r(-1, 1))
  function rough(x: number, y: number) {
    const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b
    const i = (a + b * 256) & 65535
    return (noise[i] * (1 - u) + noise[(i + 1) & 65535] * u) * (1 - v)
      + (noise[(i + 256) & 65535] * (1 - u) + noise[(i + 257) & 65535] * u) * v
  }
  const spine = new Float32Array(w)
  let n = 0
  for (let x = 0; x < w; x++) {
    if (x > ridge[n + 2]) n += 2
    const f = (x - ridge[n]) / (ridge[n + 2] - ridge[n])
    spine[x] = (1 - f) * ridge[n + 1] + f * ridge[n + 3]
  }
  const front = new Int16Array(w).fill(base)
  let prev = new Float32Array(w).fill(base), row = new Float32Array(w)
  for (let z = 0; z < 290; z += 2) {
    const pitch = z * .63 + z * z / 850
    for (let x = 0; x < w; x++) {
      const q = x + z * .34
      const drift = rough(q / 121, z / 71) * 20 + rough(q / 37, z / 23) * 5
      const u = q + drift
      const y = spine[Math.max(0, Math.min(w - 1, Math.round(u)))]
      row[x] = y + pitch + rough(u / 49, z / 55) * 19 + rough(u / 17, z / 20) * 9 +
        rough(u / 6, z / 8) * 4 + rough(u / 2.5, z / 3) * 2
    }
    for (let x = 0; x < w; x++) {
      const y = Math.round(row[x])
      if (y >= base || y < 0) continue
      if (z === 0 || y < front[x]) {
        front[x] = y
        continue
      }
      const slope = .25 * (row[Math.min(w - 1, x + 2)] - row[Math.max(0, x - 2)])
      const depth = .5 * (row[x] - prev[x])
      const normal = (1 - .46 * depth - .88 * slope) / Math.sqrt(1 + slope * slope + depth * depth * .4)
      const steep = depth + Math.abs(slope) * .83 + rough(x / 37, y / 11) * .52
      const colors = steep > 2.32 + z * .002 ? rock : snow
      const k = normal < -.48 ? 0 : normal < -.2 ? 1 : normal < .08 ? 2 : normal < .41 ? 3 : 4
      const rgb = colors[k]
      const fog = Math.max(0, Math.min(1, (y - haze) / (base - haze)))
      for (let j = front[x]; j <= y; j++) {
        const offset = 4 * (x + j * w)
        const noise = r(-4, 4)
        map[offset] = (1 - fog) * rgb[0] + fog * mist[0] + noise
        map[offset + 1] = (1 - fog) * rgb[1] + fog * mist[1] + noise
        map[offset + 2] = (1 - fog) * rgb[2] + fog * mist[2] + noise
        map[offset + 3] = 255
      }
      front[x] = y
    }
    const swap = prev
    prev = row
    row = swap
  }
  surface.putImageData(img, 0, 0)
  g.drawImage(tile, 0, 0)
  box(g, 0, base - 3, WIDTH, 560 - base + 3, 'rgb(' + mist.join(',') + ')')
}

export function windCloud(g: Pen, r: Dice, x: number, y: number, w: number, color: string) {
  g.save()
  g.translate(x, y)
  g.rotate(-.25)
  cloud(g, r, 0, 0, w * .85, w * .09, color, .36)
  for (let n = 0; n < 52; n++) {
    const u = r(-w, w), v = r(-.09, .07) * w * (1 - u * u / (w * w))
    g.globalAlpha = r(.1, .45)
    polygon(g, [u - r(0, 100), v + 4, u, v, u + r(4, 70), v + r(-4, 0), u, v + r(.4, 2.8)], color)
  }
  g.restore()
}

export function sunrise(g: Pen, cfg: Summit, x: number, y: number) {
  box(g, 0, 0, WIDTH, 560, down(g, 0, 350, ...cfg.sky))
  glow(g, x, y, 520, 325, cfg.sun, .68)
  glow(g, x, y, 160, 150, '#ffe891', .75)
  glow(g, x, y, 95, 95, '#fff4cb', .83)
  oval(g, x, y, 38, 38, '#fffbe2')
}