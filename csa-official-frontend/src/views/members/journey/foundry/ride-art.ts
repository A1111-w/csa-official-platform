import type { Pen } from '../world'
import type { GearPoint } from '../transport'
import { box, line, local, rivet } from './studio'

const profiles = new Map<string, Path2D>()
// The cache is used only for fixed outlines. Articulated parts move by context transform.
export function profile(d: string) {
  let p = profiles.get(d)
  if (!p) {
    p = new Path2D(d)
    profiles.set(d, p)
  }
  return p
}
export function strut(g: Pen, x: number, y: number, u: number, w: number, color: string, width: number) {
  line(g, x, y, u, w, '#130f20', width + 2)
  line(g, x, y, u, w, color, width)
  line(g, x, y - width * 0.28, u, w - width * 0.28, '#fff0c99c', width * 0.24)
}
export function stirrup(g: Pen, foot: GearPoint, angle: number, c: string) {
  local(g, foot[0], foot[1], angle)
  box(g, -8, -0.7, 17, 4, 1.5, c, '#201527', 1.1)
  line(g, -5, 0.5, 6, 0.5, '#ffeeac', 0.82)
  g.restore()
}
export function grip(g: Pen, point: GearPoint, color: string) {
  local(g, point[0], point[1], -0.15)
  box(g, -6, -2.5, 13, 5, 2, color, '#1d1521', 1.3)
  rivet(g, 4.7, 0, 1.5)
  g.restore()
}
