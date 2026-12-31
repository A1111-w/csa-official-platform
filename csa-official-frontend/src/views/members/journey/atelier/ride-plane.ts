import type { Ride, RideFrame, Seat } from '../transport'
import type { Pen } from '../world'
import { across, box, dot, down, glint, haze, line, linear, oval, place, poly, shape } from './paint'
import { brass, outline, pin, rod } from './ride-trim'

const blue = '#2157b5'
const cobalt = '#172d63'
const coral = '#eb4d2d'
const cream = '#fff3cc'

function pilot(f: RideFrame): Seat {
  const stick = -4 * f.power
  return {
    x: -16, y: -40, scale: .84, lean: .13 + .075 * f.rise * f.power,
    hands: [[12 + stick, -56], [6 + stick, -50]],
    feet: [[6, -20], [-6, -16]], boot: [-.26, -.11],
  }
}

function ribbon(g: Pen, f: RideFrame, index: number) {
  const force = f.power
  const trail = f.movement * .67 + force
  if (trail < .04) return
  const length = 9 + 54 * f.movement + 111 * force
  const color = [coral, '#ffca48', '#25afc7'][index]
  const t = f.t * 8.37
  const w = 1.9 + force
  const y = (u: number) => -31 + (index - 1) * (4 + 15 * u) +
    u * (4 + 10 * Math.sin(7.8 * u - t) + f.rise * force * 57 * u)
  g.beginPath()
  g.moveTo(-74, y(0))
  for (let i = 1; i <= 17; i++) {
    const u = i / 17
    g.lineTo(-74 - length * u, y(u) - w)
  }
  for (let i = 17; i >= 0; i--) {
    const u = i / 17
    g.lineTo(-74 - length * u, y(u) + w)
  }
  g.closePath()
  g.fillStyle = across(g, -74 - length, -74, color + '00', color + 'c7', color)
  g.fill()
  if (trail > .29) {
    for (let j = 1; j <= 4; j++) {
      const u = ((j * .25 + f.t * .56) % 1) * .82
      line(g, -74 - length * u, y(u), -74 - length * (u + .09), y(u + .09), '#fff8e894', .82)
    }
  }
}

function wing(g: Pen, x: number, y: number, width: number, light: boolean) {
  place(g, x, y, () => {
    shape(g, 'M-34 -1Q-31 -7 -24 -7H24C37 -7 40 5 27 6H-29Q-37 5 -34 -1Z',
      down(g, -7, 7, '#ffe287', '#fffcdb', light ? '#fd8b28' : '#4681d7', light ? '#a63b2c' : '#112452'), outline, 1.8)
    shape(g, 'M-20 -6H-11L-2 5H-11ZM-6 -6H-3L6 5H3Z', light ? coral : blue)
    line(g, 9, -4, 28, -4, '#fffee0', 1.28)
    for (let i = 0; i < 4; i++) line(g, 10 + i * 5, -2, 10 + i * 5, 4, '#8246395d', .76)
    line(g, -33, 1, -17, 1, '#fff6bc', .78)
  }, width / 70, 0, 1)
}

function airframe(g: Pen, f: RideFrame) {
  for (let j = 0; j < 3; j++) ribbon(g, f, j)
  // Rudder, far struts and lower plane sit behind the pilot's legs.
  const flap = f.rise * f.power
  place(g, -61, -34, () => {
    shape(g, 'M-5 3L-19 -18Q-24 -32 -8 -31Q4 -30 15 -3Z',
      linear(g, -17, -28, 6, -3, '#ffca57', '#fc6232', '#ab3227'), outline, 2)
    poly(g, [-15, -29, -7, -29, 5, -8, -2, -8], cream)
    line(g, -17, -23, -7, -7, '#872a33')
  }, 1, .13 * flap)
  for (const x of [22, 45]) rod(g, x + 8, -68 - 3 * f.power, x, -19, '#a27a49', 1.8)
  wing(g, 27, -16, 57, true)
  shape(g, 'M-81 -33Q-71 -41 -48 -38L-34 -44Q-13 -40 1 -42C19 -60 66 -51 66 -35L64 -21Q40 -7 11 -12L-55 -24Z',
    down(g, -52, -10, '#ffe9a6', '#ffa038', '#e74929', '#9c282c'), outline, 2.2)
  shape(g, 'M-79 -33L-43 -30L23 -24L57 -30L56 -23Q27 -16 10 -18L-54 -28Z', cream)
  shape(g, 'M-75 -30L-33 -26L18 -16L55 -22Q41 -11 10 -13L-55 -25Z', blue)
  dot(g, -47, -31, 8, cream, cobalt, 1.24)
  dot(g, -47, -31, 5.5, blue)
  glint(g, -47, -31, 4.42, cream)
  place(g, -65, -34, () => {
    shape(g, 'M-16 -2Q-14 -5 -2 -5L17 -4Q24 0 15 4L-9 4Q-18 4 -16 -2Z', down(g, -5, 4, cream, coral), outline, 1.5)
    line(g, -11, -2, 9, -2, '#ffdb70')
  }, 1, -.14 - flap * .49)
  // Recessed cockpit and two toe stops.
  box(g, -36, -47, 48, 32, down(g, -47, -15, '#6a3534', '#2a2041', '#443465'), 12, '#ffb246', 1.5)
  box(g, -36, -57, 9, 26, '#8a4332', 4, outline, 1.8)
  place(g, 35, -70 - 3 * f.power, () => wing(g, 0, 0, 49, true), 1, f.power * -.04)
  for (const [x, y] of [[6, -20], [-6, -16]]) line(g, x - 5, y + 1, x + 7, y - 1, '#ffc073', 2)
  const shift = -4 * f.power
  rod(g, 17, -23, 9 + shift, -53, '#577fbd', 3)
  rod(g, 6 + shift, -50, 12 + shift, -56, '#795040', 4)
  shape(g, 'M12 -44L13 -60C20 -61 24 -53 25 -46Z', down(g, -59, -46, '#d0fdfd', '#6da5d7'), cobalt, 1.6)
  line(g, 16, -57, 18, -50, '#ffffec', 1.5)
  for (let j = 0; j < 3; j++) box(g, 30 + j * 5, -42, 3.1, 10, cobalt, 1.4)
  for (let j = 0; j < 5; j++) dot(g, 24 + j * 5.7, -28, .95, '#ffe388', '#852732', .5)
  box(g, 47, -50, 18, 37, down(g, -50, -13, '#739ae4', blue, cobalt, '#131830'), 6, outline, 2)
  oval(g, 62, -32, 5.8, 17.8, brass(g, 56, 12), outline, 1.5)
  for (let j = 0; j < 6; j++) dot(g, 52, -45 + j * 5.3, 1.12, '#ffd47b')
}

function propeller(g: Pen, f: RideFrame) {
  const turn = .41 + 12.2 * f.t + f.travel * .019 + (f.action < 1 ? Math.PI * 8 * f.action : 0)
  // The blades rotate around a nearly horizontal shaft. Their apparent
  // length changes with perspective, avoiding a flat wheel on the nose.
  place(g, 69, -32, () => {
    if (!f.reduced) {
      oval(g, 0, 0, 8.5, 32.4, '#fef1a348', '#ffffdeb0', 1.4)
      if (f.power > .2 || f.movement > .44) haze(g, 0, 0, 14, 33, '#fff3a999')
    }
    for (let k = 0; k < 3; k++) {
      const a = turn + k * 2 * Math.PI / 3
      const x = 6.5 * Math.sin(a), y = 31 * Math.cos(a)
      const r = Math.hypot(x, y)
      place(g, 0, 0, () => {
        shape(g, 'M-1 3C-4 13 -6 30 -1 32Q7 31 3 16L2 5Z',
          across(g, -5, 4, '#59343e', '#c87137', '#ffe4a1'), outline, 1.2)
        shape(g, 'M-3.5 25L3.8 25Q4 32 -1 32Q-5 31 -3.5 25Z', cream)
      }, 1, -Math.atan2(x, y), r / 32)
    }
    shape(g, 'M-2 -6Q13 -6 14 0Q13 6 -2 6Z', down(g, -6, 6, '#ffde62', '#ff7041', '#b82f34'), outline, 1.6)
    oval(g, -1, 0, 2.2, 6, '#fff3c2')
    glint(g, 7, -2, 3.2)
  })
}

function rigging(g: Pen, f: RideFrame) {
  const lift = 3 * f.power
  for (const s of [16, 42]) rod(g, s + 3, -66 - lift, s + 13, -11 + lift, '#efb661', 2.3)
  line(g, 19, -66 - lift, 52, -11 + lift, '#643533', 1)
  line(g, 45, -66 - lift, 29, -11 + lift, '#fce0b4', 1)
  for (const x of [19, 45]) pin(g, x, -66 - lift, 1.9)
  place(g, 19, -10 + lift, () => {
    wing(g, 0, 0, 76, false)
    pin(g, 10, -2)
    pin(g, 32, -2)
  }, 1, f.power * .055)
  propeller(g, f)
}

export const ribbonPlane: Ride = {
  title: '双翼机', trick: '彩带爬升', description: '双翼机抬头升空，拉出彩色尾流',
  base: 39, hover: 23, speed: 558, seconds: 1.8, apex: 83,
  bank: f => -.67 * f.rise * f.power - .074 * f.movement + .021 * Math.sin(3.16 * f.t),
  seat: pilot, rear: airframe, front: rigging,
}
