import { GROUND, STOPS, WIDTH, type Pen } from './world'

export type Stations = readonly [number, number, number, number]
export type Surface = 'wood' | 'stone' | 'sand' | 'metal' | 'water' | 'snow' | 'paper' | 'glass' | 'grass'
type Knot = readonly [number, number]

export interface Trail {
  stops: Stations
  knots: readonly Knot[]
  surface: Surface
  // Height of the walking line at any x. The same curve is drawn by trace().
  y(x: number): number
  slope(x: number): number
  // Appends the profile, left to right. Default starts with moveTo.
  trace(g: Pen, offset?: number, connect?: boolean): void
}

export function trail(stops: Stations, knots: readonly Knot[], surface: Surface): Trail {
  if (knots.length < 2 || knots[0][0] !== 0 || knots[knots.length - 1][0] !== WIDTH ||
    knots.some(([x], i) => i && x <= knots[i - 1][0])) throw new RangeError('Trail must cover the world in order')
  function segment(x: number) {
    let low = 0, high = knots.length - 1
    while (high - low > 1) {
      const mid = (high + low) >> 1
      if (x >= knots[mid][0]) low = mid
      else high = mid
    }
    return low
  }
  const unit = (i: number, x: number) => Math.min(1, Math.max(0, (x - knots[i][0]) / (knots[i + 1][0] - knots[i][0])))
  function y(x: number) {
    const i = segment(x), s = unit(i, x)
    return knots[i][1] + (knots[i + 1][1] - knots[i][1]) * s * s * (3 - 2 * s)
  }
  function slope(x: number) {
    const i = segment(x), s = unit(i, x)
    return 6 * s * (1 - s) * (knots[i + 1][1] - knots[i][1]) / (knots[i + 1][0] - knots[i][0])
  }
  function trace(g: Pen, offset = 0, connect = false) {
    if (connect) g.lineTo(0, knots[0][1] + offset)
    else g.moveTo(0, knots[0][1] + offset)
    for (let i = 1; i < knots.length; i++) {
      const [x, a] = knots[i - 1], [x2, b] = knots[i]
      const third = (x2 - x) / 3
      g.bezierCurveTo(x + third, a + offset, x2 - third, b + offset, x2, b + offset)
    }
  }
  return { stops, knots, surface, y, slope, trace }
}

export const flat = trail(STOPS, [[0, GROUND], [WIDTH, GROUND]], 'stone')
