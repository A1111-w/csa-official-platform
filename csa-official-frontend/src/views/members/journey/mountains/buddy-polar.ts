import type { SkyFrame } from '../companion'
import type { Pen } from '../world'
import { at, box, down, fade, glint, glow, line, oval, tau } from './brush'
import { stamp, wrap } from './terrain'
import { visible } from './buddy-trim'

const ice = '#a2fffa'
const lavender = '#c8a4ff'

// Cache just two strips of sky. Adjacent field lines share a curved base,
// then vary in length and intensity. Packing many soft edges into one
// transparent strip avoids building hundreds of gradients on every frame.
const span = 1240
function veil(back: boolean) {
  return stamp(0, -24, span, 217, g => {
    for (let x = 0; x < span; x++) {
      const a = x / span
      const wave = (speed: number, phase = 0) => Math.sin(a * tau * speed + phase)
      const bend = tau * 4 * a + .83 * wave(7, .13) + .22 * wave(13, .7)
      const base = back
        ? 118 + 31 * wave(3) + 17 * wave(5, 1.1) + 13 * wave(9, 1.5)
        : 99 + 35 * Math.sin(bend) + 21 * wave(2, .28) + 12 * wave(8, 3.1)
      const rays = .55 + .16 * wave(51, .68) + .14 * wave(93, 1.6) + .11 * wave(411, .33)
      const height = 87 + 38 * wave(5, 1.2) + 48 * rays
      const color = back ? lavender : wave(3, .65) > .75 ? '#89ffe2' : '#52ffc4'
      const gradient = g.createLinearGradient(0, base - height, 0, base + 21)
      gradient.addColorStop(0, color + '00')
      gradient.addColorStop(.33, back ? '#906cff19' : '#3473fb29')
      gradient.addColorStop(.65, back ? '#9a63ff66' : '#24ebd783')
      const peak = height / (height + 21)
      gradient.addColorStop(peak - .04, color + 'dc')
      gradient.addColorStop(peak, back ? '#ffacdcfd' : '#c3fff6')
      gradient.addColorStop(peak + .02, color + '51')
      gradient.addColorStop(1, color + '00')
      g.globalAlpha = Math.min(1, (back ? .7 : .91) * (.29 + .78 * rays + .09 * wave(4)))
      box(g, x, -24, 1, 217, gradient)
    }
  }, 1)
}

const rear = veil(true)
const front = veil(false)

function curtain(g: Pen, f: SkyFrame, back: boolean) {
  const t = f.t * (back ? -.23 : .3)
  const offset = wrap(t * 78 + (back ? 308 : -36), span)
  const tilt = -.26 + .11 * Math.cos(.73 * t)
  const stretch = .98 + .13 * Math.sin(t * 1.17)
  const dy = Math.sin(t) * 12
  const draw = back ? rear : front
  for (let x = offset - span; x < 2190; x += span) {
    if (x + span < f.left || x - 96 > f.left + f.width) continue
    g.save()
    g.transform(1, 0, tilt, stretch, x, dy)
    draw(g)
    g.restore()
  }
}

export function aurora(g: Pen, f: SkyFrame) {
  box(g, 0, 0, 2100, 560, down(g, 0, 418, '#061342fa', '#0c275bda', '#2a337fa5', '#0a35698c', '#19709a5c'))
  for (let i = 0; i < 148; i++) {
    const x = (43 + i * 728.78) % 2100
    if (!visible(f, x, 13)) continue
    const y = (23 + i * 83.1) % 149
    const r = .97 + .51 * Math.cos(f.t * 1.54 + i)
    if (i % 11) oval(g, x, y, r, r, '#deffffd1')
    else glint(g, x, y, r * 5.2, '#ffeacf')
  }
  curtain(g, f, true)
  curtain(g, f, false)
  for (let i = 0; i < 5; i++) {
    const x = 198 + 404 * i + Math.cos(f.t * .31 + i) * 147
    if (visible(f, x, 284)) glow(g, x, 198, 284, 113, i % 2 ? '#21ebd6' : '#b392ff', .26)
  }
}

const flake = 'M0 0 V-8 M-2-6 L0-4.4 2-6 M-1.3-2 L0-3.5 1.3-2'
function crystal(g: Pen, x: number, y: number, size: number, angle: number) {
  glow(g, x, y, 14 * size, 14 * size, '#41e4ff', .66)
  at(g, x, y, () => {
    for (let n = 0; n < 6; n++) {
      line(g, flake, '#eeffff', 1.14)
      g.rotate(tau / 6)
    }
    oval(g, 0, 0, 1.46, 1.46, ice)
  }, size, angle)
}

export function snowStars(g: Pen, f: SkyFrame) {
  // The tent, trail and foreground ice are a separate layer. Follow the
  // local height of the snow to keep the reflected light below the props.
  for (let i = 0; i < 11; i++) {
    const x = 207 * i + 58 * Math.cos(.41 * f.t + i)
    if (!visible(f, x, 276)) continue
    const y = f.floor(x)
    const slope = (f.floor(x + 46) - f.floor(x - 46)) / 92
    at(g, x, y + 63, () => {
      glow(g, 0, 0, 276, 101, i % 2 ? '#22dcbf' : '#513fb8', .39)
    }, 1, Math.atan(slope))
  }
  for (let i = 0; i < 73; i++) {
    const x = wrap(i * 597.38 + 52 + f.t * (13 + i % 4) + 46 * Math.sin(f.t * .93 + i), 2186) - 43
    if (!visible(f, x, 26)) continue
    const p = wrap(f.t * (.123 + i % 5 * .011) + .43 * i, 1)
    const y = f.floor(x) + 96 - 364 * (1 - p)
    fade(g, Math.sin(Math.PI * p), () => {
      if (i % 5 === 0) crystal(g, x, y, .78 + .26 * (i % 3), f.t * .69 + i)
      else oval(g, x, y, 1.8, 1.46, '#edffff')
    })
  }
  for (let n = 0; n < 16; n++) {
    const x = n * 132 + 87
    if (!visible(f, x, 14)) continue
    const r = 5.3 + 4.6 * Math.sin(f.t * 2.74 + n * 43.8)
    glint(g, x, f.floor(x) + 9 + n % 3 * 12, r, '#fcffff')
  }
}
