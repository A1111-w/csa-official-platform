import type { Pen } from '../world'
import { across, dot, line, radial } from './paint'

export const outline = '#28203c'
export const brass = (g: Pen, x: number, w: number) =>
  across(g, x, x + w, '#8a462b', '#ffd76e', '#fffbc9', '#d8903d', '#994b2b')

export function pin(g: Pen, x: number, y: number, radius = 2) {
  dot(g, x, y, radius, radial(g, x - .3 * radius, y - .5 * radius, 1.5 * radius, '#fffdd7', '#ffcd6c', '#963f34'), outline, .75)
  line(g, x - radius * .42, y + radius * .32, x + radius * .42, y - radius * .32, '#733d2c', .72)
}

export function rod(g: Pen, x: number, y: number, u: number, v: number, color = '#ffd579', width = 3.6) {
  line(g, x, y, u, v, outline, width + 2)
  line(g, x, y, u, v, color, width)
  line(g, x - .36, y - .56, u - .36, v - .56, '#ffffcd96', .84)
}
