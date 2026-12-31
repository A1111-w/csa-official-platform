import type { CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { at, down, glint, line, oval, shape } from './brush'

export const ink = '#122139'
export const pearl = '#fff9d7'
export const gold = '#ffca56'

export function visible(f: SkyFrame, x: number, padding: number) {
  return x >= f.left - padding && x <= f.left + f.width + padding
}

export function eye(g: Pen, f: CompanionFrame, x: number, y: number, size: number, iris: string) {
  at(g, x, y, () => {
    // A short blink follows a much slower idle cycle. Keep the catchlight
    // independent of gaze so the pupil still reads at normal zoom.
    const blink = f.reduced ? 0 : Math.max(0, 28 * (Math.cos(1.82 * f.t - 2.93) - .964))
    if (f.joy > .76 || blink > .87) {
      line(g, 'M-3 1 Q-.4-3.6 3 1', pearl, 3.25)
      line(g, 'M-3 1 Q-.4-3.6 3 1', ink, 1.9)
      return
    }
    g.scale(1, 1 - .82 * blink)
    oval(g, 0, 0, 4, 4.55, '#fffce8', ink, 1.15)
    const dx = f.lookX * .97, dy = f.lookY * 1.05
    oval(g, dx, dy, 3.05, 3.46, ink)
    oval(g, dx, dy + 1.25, 2.31, 1.82, iris)
    oval(g, dx, dy - .48, 2, 2.58, '#10172f')
    oval(g, dx - .85, dy - 1.58, 1.13, 1.14, '#ffffff')
    oval(g, dx + 1.24, dy + 1.84, .61, .62, '#fff6e1')
  }, size)
}

// Enamel set into four different objects. Both colour and outline change,
// so readers can recognise the selected chapter even in a still photograph.
const settings = [
  ['#ff5d42', '#a42139', 'M0-5.3 L4 0 0 5.3 -4 0Z'],
  ['#46eddc', '#1068a4', 'M-4-2.7 L0-4.8 4-2.7 4 2.7 0 4.8 -4 2.7Z'],
  ['#c499ff', '#7936aa', 'M0-5.1 L1.7-1.9 5-1.4 2.8 1.4 3.1 4.7 0 3.2 -3.1 4.7 -2.8 1.4 -5-1.4 -1.7-1.9Z'],
  ['#ffd359', '#e0601f', 'M0 4.7 C-11-2.8 -2.2-7 0-3 C2.5-7 10-2.8 0 4.7Z'],
]
export function jewel(g: Pen, f: CompanionFrame, x: number, y: number, scale = 1) {
  const [lit, shade, cut] = settings[f.chapter]
  at(g, x, y, () => {
    shape(g, cut, null, ink, 2.8)
    shape(g, cut, down(g, -4, 4, lit, shade), pearl, 1.18)
    oval(g, -1, -1.4, 1.1, .7, pearl, undefined, 1, -.55)
    if (f.joy > 0) glint(g, 2.8, -2.8, 4.5 * f.joy, pearl)
  }, scale)
}
