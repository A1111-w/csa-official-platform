import type { Companion, CompanionFrame, SkyFrame } from '../companion'
import type { Pen } from '../world'
import { across, box, dot, down, glint, haze, line, linear, oval, place, poly, radial, shape } from './paint'
import { blink, cream, eye, ink, jewel, stamp, stars, tau, visible } from './buddy-light'

const fur = '#9b5533'
const honey = '#eaa154'
const blue = '#124367'
const pearlLight = '#ffe398'
const green = '#087c83'

function scallop(g: Pen, f: CompanionFrame) {
  const tone = ['#f79267', '#4fbab2', '#edbd55', '#c889d8'][f.chapter]
  // Each radiating rib has its own return fold and a pearl edge.
  for (let k = -3; k <= 3; k++) {
    place(g, 0, 4, () => {
      shape(g, 'M0 0Q-1 -3 -3 -11Q-4 -16 0 -16Q4 -16 3 -11Q2 -5 0 0Z',
        across(g, -4, 4, tone, '#fffcde', tone), fur, .68)
      line(g, 0, -1, 1, -13.7, tone, 1.12)
    }, 1 - .042 * Math.abs(k), k * .34)
  }
  dot(g, 0, 1, 4.53, tone, cream)
  if (f.chapter === 0) jewel(g, 0, 0, 3.6, '#fff5ba')
  if (f.chapter === 1) glint(g, 0, 0, 5.4)
  if (f.chapter === 2) {
    line(g, 0, -3.75, 0, 3.5, blue, 1.04)
    shape(g, 'M-4 0Q-2 6 0 3Q3 6 4 0M-2 -1H2', undefined, blue, 1.18)
  }
  if (f.chapter === 3) {
    shape(g, 'M-3 -2Q-5 3 0 3Q5 3 3 -2ZM3 -2Q9 -2 4 1', '#fff2b4', blue, .92)
  }
}

function otter(g: Pen, f: CompanionFrame) {
  const { joy, chapter, lookX, lookY, run } = f
  const t = f.reduced ? 0 : f.t
  const kick = Math.sin(t * 3.3 + (f.reduced ? 0 : f.stride * .54))
  const wag = .16 * kick + .09 * Math.cos(5 * t) + .23 * joy
  place(g, -10, 12, () => {
    shape(g, 'M6 2C-12 2 -19 11 -29 1C-23 21 -4 14 7 9Z',
      down(g, 0, 16, honey, fur, '#572e30'), ink, 1.6)
    shape(g, 'M-28 2Q-15 16 -3 7', undefined, '#fead62', 1.21)
  }, 1, wag)
  for (const k of [-1, 1]) {
    place(g, -13 + k * 4, 15 + k * 2.5, () => {
      shape(g, 'M-1 4Q-8 4 -14 -8Q-18 -11 -12 -11Q-15 -17 -9 -14Q-9 -19 -5 -14L4 -1Z',
        down(g, -15, 2, '#673135', fur, honey), ink, 1.55)
      line(g, -12, -11, -7, -6, '#e69950', 1.1)
      line(g, -8, -13, -4, -8, '#e69950', 1.1)
    }, .83, (.16 + .26 * run) * k * kick + .16 * joy)
  }
  shape(g, 'M-18 13C-13 1 -3 -5 12 -7C29 -6 27 20 11 24Q-3 29 -16 22Q-23 19 -18 13Z',
    radial(g, 0, 0, 31, '#ffe7a9', '#e69149', '#8d422c'), ink, 1.82)
  shape(g, 'M-15 15Q-1 1 17 7Q21 22 6 24Q-11 26 -15 15Z', down(g, 10, 28, '#fff6cb', '#edbd76'))
  shape(g, 'M-9 6L-2 2L16 21L9 25Z', green, ink, 1.1)
  line(g, -7, 6, 10, 23, '#ffce58', 1.24)
  place(g, -4, 12, () => jewel(g, 0, 0, 2.9, '#ffdf6d'))
  place(g, 8 + 1.3 * lookX, -7.5 + lookY - joy * 1.7, () => {
    for (const side of [-1, 1]) {
      const u = side * 16.5
      dot(g, u, -6.3 + .63 * kick * side, 6.04, '#ad5936', ink, 1.57)
      dot(g, u, -6.4 + .63 * kick * side, 3.4, '#582f37')
    }
    shape(g, 'M-18 3C-23 -20 17 -22 20 -2C25 15 7 17 -5 14Q-18 13 -18 3Z',
      radial(g, 2, -13, 28, '#eca654', '#be6b35', '#7f3b31'), ink, 1.77)
    shape(g, 'M-13 -4Q-8 -9 -3 -4M7 -5Q13 -9 16 -5', undefined, '#ffd687', 1.75)
    const open = blink(f, .48)
    for (const side of [-1, 1]) {
      const x = 3 + side * 9.5
      if (joy > .51) place(g, x, 0, () => shape(g, 'M-3 1Q0 -4 3 1', undefined, ink, 2.26))
      else eye(g, f, x, -.3, 3.03, '#604548', open)
      oval(g, x, 5.4, 4.12, 2, '#ff896a')
    }
    oval(g, 4, 8.2, 11.6, 6.8, '#ffdda5')
    for (const k of [-1, 1]) {
      const x = 4.55 + k * 4
      oval(g, x, 6.6, 5.35, 3.9, '#fff1bf')
      for (let j = 0; j < 2; j++) {
        dot(g, x + 1.83 * k, 6 + j * 1.65, .65, fur)
        line(g, x + k * 4, 6 + j * 2.04, x + k * 14, 4 + j * 7, '#fff3ca', 1)
      }
    }
    oval(g, 4.4, 3.4, 3.89, 2.27, ink)
    oval(g, 3.3, 2.37, 1.42, .56, '#f8d4a9')
    shape(g, 'M1 9Q3 11 4 8Q6 11 8 9', undefined, '#63332f', 1.24)
    // Soft sailor cap, with the brim lifted off the ears.
    place(g, -6, -11, () => {
      shape(g, 'M-9 1Q-16 -11 0 -10Q12 -10 12 1Z', down(g, -10, 2, '#ffffea', '#ffd57f'), ink, 1.43)
      box(g, -10, -2, 24, 6, blue, 2, ink, .92)
      glint(g, 3, -.5, 3.9, '#fff7ab')
      line(g, -12, -3, -15, -8, green, 2.2)
    }, .93, -.17 - .04 * kick)
  }, 1, lookX * .048 + .04 * kick)
  place(g, 19, 20 - 6.5 * joy + .81 * kick, () => {
    oval(g, 7.5, -6, 4.35, 7.87, fur, ink, 1.3, .26)
    place(g, .9, -1.3, () => scallop(g, f), 1.04, -.08 + .09 * kick)
    oval(g, -8.9, -.45, 6.5, 4.4, '#995232', ink, 1.32, .21)
    for (let j = 0; j < 3; j++) line(g, -11 + j * 2.5, -3.8 + .35 * j, -11 + j * 2.5, -2, '#e9ac78')
  })
  if (joy > .1) {
    jewel(g, 32.8, 9 - joy * 21, 3.9 * joy, chapter % 2 ? '#84f6de' : pearlLight)
    glint(g, 31, 9 - joy * 22, 3.9 * joy)
  }
}

const harbourStars = stars(419, 320, 220)
const boat = stamp(116, 160, g => {
  place(g, 0, 43, () => {
    oval(g, 0, 0, 55, 4, '#85f3fc87')
    shape(g, 'M-43 -14Q13 -6 47 -18Q38 2 26 -1H-25Q-36 -2 -43 -14Z', down(g, -15, -2, '#348998', '#1b315a'), '#ffec9a', 1.8)
    line(g, 1, -113, 1, -12, '#d5be91', 2.3)
    line(g, 3, -98, 44, -17, '#aed6dd')
    shape(g, 'M-2 -106Q-7 -73 -47 -21L-2 -23Z',
      linear(g, -43, -39, 3, -16, '#fff6cb', '#7cddec', '#247d9f'), '#b8fff4', 1.61)
    shape(g, 'M6 -83Q11 -50 37 -26L6 -23Z', down(g, -81, -23, '#edfdf6', '#f8b159'), '#fff1a8', 1.34)
    shape(g, 'M-17 -59L-2 -60M-27 -45L-2 -47M-36 -32L-2 -34', undefined, '#13678e91', 1.43)
    poly(g, [1, -111, -27, -107, 1, -102], '#f7775c', '#ffdd8d')
    for (const u of [-21, -7, 7, 21]) dot(g, u, -6, 1.9, '#ffd174')
    haze(g, 0, -13, 35, 16, '#ffbe6187')
  })
})

const docks = stamp(255, 116, g => {
  for (let i = 0; i < 10; i++) {
    const x = -112 + i * 25
    const y = Math.sin(i * 3.72) * 11 + 6 * Math.cos(2.51 * i)
    box(g, x - 13, y, 26, 40 - y, down(g, -20, 37, '#642e62', '#243252'))
    poly(g, [x - 14, y, x, y - 14, x + 14, y], '#202445')
    line(g, x, y - 13, x - 14, y, '#e89b82')
    for (let k = 0; k < 3; k++) {
      box(g, x - 9 + k * 7, y + 5, 3, 5, (i + k) % 4 ? '#ffc060' : '#65b8d2', 1)
      if (k % 2) box(g, x - 9 + k * 7, y + 19, 3, 7, '#ffbe54', 1)
    }
    if (i % 2) {
      haze(g, x, y + 6, 16, 15, '#ffb45da1')
      line(g, x, y - 5, x, y - 22, '#202445', 2)
      dot(g, x, y - 22, 1.4, '#ffda8c')
      for (let j = 0; j < 4; j++) oval(g, x + j * 1.14, 41 + j * 3.2, 6 - j, 1, '#ffd463b0')
    }
  }
  line(g, -125, 40, 125, 40, '#2fb7ba', 1.35)
})

function cutter(g: Pen, x: number, y: number, s: number, t: number, reverse: boolean) {
  place(g, x, y, () => {
    boat(g, 0, -43)
    for (let j = 0; j < 10; j++) {
      const dx = 11 * Math.sin(j * 12.16 + t * 1.7)
      oval(g, dx, 5 + j * 3.1, 17 - j * .96, .9, j % 2 ? '#8df3e278' : '#fbd28894')
    }
  }, s * (reverse ? -1 : 1), .043 * Math.sin(t * 1.77 + x * .05), s)
}

function harbour(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  box(g, f.left, 0, f.width, 560, down(g, 0, 520, '#131436fc', '#39235de8', '#794668c5', '#062c54cf', '#113551ed'))
  harbourStars(g, '#fff7c791')
  // The far hillside lights move with the skyline, not with the promenade.
  const shift = (f.left + f.width / 2 - 1050) * .68
  const moon = 1041 + shift
  if (visible(f, moon, 340)) {
    haze(g, moon, 128, 250, 155, '#bf84ff91')
    place(g, moon, 134, () => {
      shape(g, 'M10 -41C62 -22 44 47 -2 42Q-34 40 -41 10C-4 45 40 3 10 -41Z',
        down(g, -41, 42, '#fff9cb', '#ffb679'), '#fff7dd', 1.2)
      glint(g, -9, -14, 8.4, '#fff79a')
      line(g, -13, -25, -2, 5, '#ffda726e', .71)
      dot(g, -2, 5, 2.1, '#fede6e')
    })
    haze(g, moon, 175, 235, 6, '#fe938983')
  }
  box(g, f.left, 278, f.width, 282, down(g, 278, 454, '#24718f63', '#003e62c1', '#112741bd'))
  for (let j = -4; j <= 4; j++) {
    const x = moon + j * 248
    if (j && visible(f, x, 129)) docks(g, x, 238)
  }
  if (visible(f, moon, 109)) {
    haze(g, moon, 305, 95, 71, '#ffaa769f')
    for (let i = 0; i < 22; i++) {
      const u = moon + (20 + i) * Math.sin(i * 9.76 + .62 * t)
      oval(g, u, 281 + i * 4, 12 + 8 * Math.cos(i * 2 + t), .84, '#ffefa4b9')
    }
  }
  for (let i = 0; i < 156; i++) {
    const x = (i * 211.21 + 12 * Math.cos(t + i)) % 2112
    if (!visible(f, x, 36)) continue
    const y = 280 + i * 67.3 % 268
    const s = Math.sin(t * 2.32 + i) * .5 + .5
    oval(g, x, y, 3 + 23 * s, .75, i % 3 ? '#5ceee2c2' : '#95ebf096')
    if (s > .92) haze(g, x, y, 42, 9, '#52fff2ba')
  }
  for (let j = 0; j < 10; j++) {
    const x = (j * 409 + t * (j % 2 ? 8 : -11) + 2360) % 2350 - 105
    if (!visible(f, x, 81)) continue
    cutter(g, x, 299 + (j * 43 % 45), .45 + .16 * (j % 4), t, j % 2 === 0)
  }
}

function lightTide(g: Pen, f: SkyFrame) {
  g.globalAlpha *= f.season
  const t = f.reduced ? 0 : f.t
  for (let j = 0; j < 16; j++) {
    const x = 70 + j * 134
    if (!visible(f, x, 75)) continue
    const y = f.floor(x)
    haze(g, x, y + 7, 67, 19, '#ffb54488')
    for (let i = 0; i < 2; i++) {
      const u = x + 57 * Math.sin(j * 137) - 31 * i
      const v = f.floor(u) + 77 + 10 * Math.cos(i + t * 1.23 + j)
      if (v > 557) continue
      glint(g, u, v, 3.5 + 2.8 * Math.cos(t * 1.6 + i + j), '#9fffdc')
      if (i) haze(g, u, v, 27, 13, '#60e5d693')
    }
  }
  const lift = f.floor(f.x)
  haze(g, f.x, f.y, 50 + 21 * f.joy, 48, '#ffba65af')
  for (let j = 0; j < 4; j++) {
    const phase = .71 * t + j * tau / 4
    oval(g, f.x, lift + j * 1.9, 15 + 12 * j + 5 * Math.sin(phase), 3 + j, undefined, '#fcf6b792', .98)
  }
}

export const otterGuide: Companion = {
  title: '抱贝獭', sky: '夜光帆海', motion: 'float',
  draw: otter, skyLight: harbour, radiance: lightTide,
}
