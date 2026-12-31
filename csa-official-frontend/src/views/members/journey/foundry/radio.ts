import { STOPS, randomSeed, type Pen, type World } from '../world'
import {
  box,
  cos,
  disc,
  glow,
  gradient,
  grain,
  groundShadow,
  h,
  line,
  local,
  oval,
  path,
  poly,
  radial,
  rect,
  rivet,
  signal,
  sin,
  spark,
  tau,
  ticks,
  time,
  tint,
  v,
  visible,
} from './studio'

const brass = ['#40221a', '#be7436', '#ffe598', '#a86431', '#5c2e1d', '#261a19', '#b45b2c']
const iron = ['#121c21', '#344749', '#57645b', '#202b2d', '#13181b', '#20282a', '#080f12']
const copper = ['#431713', '#d45923', '#ffb449', '#a63411', '#741d10']
const butter = '#ffcd75'
const mint = '#8dffcb'

function tower(g: Pen, x: number, y: number, s: number) {
  local(g, x, y, 0, s)
  const metal = '#1d4045'
  for (let i = -1; i <= 1; i += 2) {
    line(g, 0, -26, i * 14, 164, metal, 3)
    for (let j = 0; j < 12; j++) {
      line(g, i * (j + 2), 14 * j, -i * (j + 3), 14 * (j + 1), metal, 1.7)
      line(g, i * 12, 20 * j, -i * 12, 20 * j, metal, 1.3)
    }
    line(g, 0, 8, i * 83, 200, '#17333d93')
    line(g, i * 10, 14, i * 10, 58, metal, 3)
  }
  line(g, 0, 16, 0, -48, metal, 2)
  disc(g, 0, -48, 2.8, '#ffc497')
  glow(g, 0, -48, 13, 13, '#ff5d41', 0.84)
  g.restore()
}

function nightWindows(g: Pen) {
  const rand = randomSeed(621)
  rect(g, 0, 0, 2100, 560, v(g, 0, 390, '#071925', '#20535c', '#519182', '#b7a474', '#203936'))
  glow(g, 878, 175, 400, 234, '#b9ffe6', 0.35)
  disc(g, 878, 155, 37, '#cdf5d8')
  glow(g, 878, 155, 88, 88, '#fef4b6', 0.32)
  for (let i = 0; i < 110; i++) {
    const x = rand(0, 2100),
      y = rand(100, 258)
    glow(g, x, y, rand(50, 285), rand(5, 24), '#698d7e', 0.29)
  }
  for (const [x, y, size] of [
    [394, 159, 1.15],
    [998, 166, 0.92],
    [1135, 134, 1.52],
    [1649, 183, 0.8],
  ]) {
    tower(g, x, y, size)
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < 2100; x += rand(14, 38)) {
      const y = 246 + layer * 38 + rand(-45, 38)
      const w = rand(22, 76)
      rect(g, x, y, w, 170, ['#386161', '#244849', '#153335'][layer])
      rect(g, x + 5, y - 8, w / 3, 8, '#244648')
      if (rand() < 0.26) line(g, x + 10, y - 22, x + 10, y, '#20383c', 1.5)
      for (let yy = y + 6; yy < 395; yy += 10) {
        for (let xx = x + 4; xx < x + w - 5; xx += 9) {
          if (rand() < 0.67) continue
          const c = rand() < 0.8 ? '#ffcc77' : '#a9ecdb'
          rect(g, xx, yy, 4, 4, tint(c, rand(0.18, 0.74)))
          if (rand() < 0.18) glow(g, xx, yy, 12, 10, c, 0.52)
        }
      }
    }
  }
  rect(g, 0, 0, 2100, 560, v(g, 0, 390, '#041119bf', '#0c302f30', '#072022b0'))
  grain(g, 0.075)
}

function cable(g: Pen, curve: string, color = '#0d1516', width = 4) {
  path(g, curve, null, '#110f10c2', width + 2)
  path(g, curve, null, color, width)
  g.save()
  g.translate(0, -width * 0.3)
  path(g, curve, null, '#ffdf8b55', width * 0.18)
  g.restore()
}

function shelves(g: Pen, x: number, y: number, seed: number) {
  const rand = randomSeed(seed)
  local(g, x, y)
  rect(g, 0, 0, 230, 364, h(g, 0, 230, '#101c1e', '#22312b', '#0a1617'))
  for (let j = 0; j < 4; j++) {
    const bottom = 87 * (j + 1)
    rect(g, -4, bottom, 238, 10, v(g, bottom, 10, '#896240', '#382920', '#111717'))
    rect(g, 0, bottom + 10, 230, 30, v(g, bottom + 10, 30, '#081214cc', '#0d151600'))
    if ((seed + j) % 3 === 0) {
      for (let a = 8; a < 205; a += rand(12, 24)) {
        const height = rand(34, 72)
        const color = ['#664534', '#49302b', '#216062', '#86674e'][Math.floor(rand(0, 4))]
        box(g, a, bottom - height, 14, height, 2, h(g, a, 14, '#191813', color, '#272421'))
        for (const b of [6, 9, height - 12]) rect(g, a, bottom - b, 14, 1.5, '#d4ae7066')
      }
    } else {
      const tall = rand(40, 66)
      box(g, 8, bottom - tall, 214, tall, 4, v(g, bottom - tall, tall, '#41463a', '#112024'), '#775642')
      for (const a of [24, 67, 110, 153]) {
        box(g, a - 6, bottom - tall + 5, 33, 18, 2, '#151816')
        if (rand() < 0.64) {
          rect(g, a - 4, bottom - tall + 7, 29, 13, '#986840')
          line(g, a + 10, bottom - tall + 20, a + rand(3, 18), bottom - tall + 8, '#2a251d')
          glow(g, a + 12, bottom - tall + 14, 34, 19, '#e79547', 0.25)
        }
        for (let k = 0; k < 3; k++) disc(g, a + k * 12, bottom - 9, 4.5, '#10161a', '#755235')
      }
      for (let k = 0; k < 5; k++) {
        const c = k % 2 ? '#ff9649' : '#b4fd8b'
        const y = bottom - 7 - k * 7
        disc(g, 204, y, 2, c)
        glow(g, 204, y, 10, 10, c, 0.46)
      }
    }
  }
  for (const a of [-2, 222]) rect(g, a, 0, 10, 374, h(g, a, 10, ...iron))
  rect(g, 0, 0, 230, 360, v(g, 0, 350, '#040e13ae', '#0b1a1c55', '#06171c89'))
  g.restore()
}

function workshop(g: Pen) {
  const rand = randomSeed(605)
  for (let x = 0; x < 2100; x += 130) {
    rect(g, x, 0, 11, 399, h(g, x, 11, ...iron))
    rect(g, x + 11, 0, 4, 399, '#85dac21d')
    poly(g, [x + 11, 100, x + 118, 33, x + 118, 69, x + 11, 136], '#8bead213')
  }
  for (const y of [83, 208, 368]) rect(g, 0, y, 2100, 9, v(g, y, 9, ...iron))
  for (let i = 0; i < 900; i++) {
    const x = rand(0, 2100),
      y = rand(30, 360)
    line(g, x, y, x - 0.4, y + rand(3, 34), '#c9f5dd29', rand(0.3, 1))
  }
  for (const x of [160, 698, 1375, 1850]) {
    shelves(g, x, rand(31, 66), x)
    cable(g, 'M' + (x + 4) + ' 0q115 175 208 5', '#261c17')
  }
  for (const x of [35, 462, 1160, 1710, 2090]) {
    rect(g, x, 0, 32, 425, h(g, x, 32, ...iron))
    for (let i = 0; i < 8; i++) rivet(g, x + 19, 40 + 43 * i, 2.1)
    rect(g, x - 9, 0, 8, 415, h(g, x - 9, 8, ...brass))
    for (const y of [126, 304]) rect(g, x - 10, y, 11, 10, h(g, x - 10, 11, ...iron))
    poly(g, [x - 84, 32, x + 19, 158, x + 32, 158, x + 107, 30], null, '#172326', 15)
  }
  rect(g, 0, 0, 2100, 48, v(g, 0, 48, '#060e13', '#252820', '#0a1112'))
  for (const y of [9, 26, 45]) rect(g, 0, y, 2100, 9, v(g, y, 9, '#8a532f', '#472a1a', '#191616'))
  for (let i = 0; i < 12; i++) {
    const start = rand(-40, 1900)
    cable(g, 'M' + start + ' 0q265 ' + rand(90, 205) + ' 480 -20', '#161a19', rand(2, 5))
  }
  rect(g, 0, 365, 2100, 67, v(g, 365, 65, '#141b1a', '#544330', '#0b1014'))
  rect(g, 0, 0, 2100, 426, v(g, 0, 420, '#03151988', '#08242724', '#03191bbf'))
  grain(g, 0.054)
}

function lamp(g: Pen, x: number, height: number, lean: number) {
  local(g, x, height)
  cable(g, 'M0 0v-202', '#271b13', 5)
  local(g, 0, 0, lean)
  const spread = 471 - height
  poly(g, [-37, 22, -183, spread, 175, spread, 36, 22], v(g, 20, spread, '#ffbc556b', '#ffbe581d', '#ffc25603'))
  glow(g, 0, 56, 142, 146, '#ff9f33', 0.37)
  box(g, -13, -23, 26, 25, 4, h(g, -13, 26, ...brass))
  for (let j = 0; j < 4; j++) rect(g, -15, -22 + j * 5, 30, 2, '#2215188e')
  path(g, 'M-46 21 Q-35 -10 0 -8 Q36 -8 46 21 Z', h(g, -46, 92, '#1b1616', '#3f3529', '#7f623c', '#1d1a18', '#a06538'))
  oval(g, 0, 22, 46, 8, '#ffe38a', '#c18240', 3)
  oval(g, 0, 22, 31, 6, '#ffffda')
  glow(g, 0, 23, 69, 38, '#ffbd52', 0.6)
  g.restore()
  glow(g, sin(lean) * -spread, spread - 6, 177, 49, '#ff9f45', 0.39)
  g.restore()
}

function counter(g: Pen) {
  const rand = randomSeed(482)
  rect(g, 0, 391, 2100, 169, v(g, 391, 170, '#321e1a', '#936037', '#3a201b', '#120d0f'))
  for (let j = 0; j < 1850; j++) {
    const x = rand(-95, 2100),
      y = rand(391, 474)
    line(g, x, y, x + rand(3, 90), y + rand(-1, 1), rand() < 0.4 ? '#ffd2803b' : '#190d115c', rand(0.4, 1.6))
  }
  for (let x = -32; x < 2300; x += 235) {
    const foot = x + (x - 1050) * 0.088
    line(g, x, 391, foot, 474, '#261616', 2)
    rivet(g, foot + 10, 466, 3)
  }
  for (const y of [393, 423, 454]) {
    line(g, 0, y, 2100, y, '#321816', 1.4)
    line(g, 0, y + 1, 2100, y + 1, '#e29e536e')
  }
  rect(g, 0, 475, 2100, 85, v(g, 475, 85, '#1c1714', '#3f392a', '#191716', '#080e12'))
  rect(g, 0, 474, 2100, 18, v(g, 474, 18, ...brass))
  for (let x = 30; x <= 2100; x += 150) {
    rivet(g, x, 482, 4)
    box(g, x + 6, 504, 134, 49, 5, '#0c181a', '#653b25', 3)
    for (let k = 0; k < 7; k++) rect(g, x + 12, 510 + k * 6, 122, 2, '#89613a5f')
  }
  for (let x = -15; x < 2100; x += 410) {
    cable(g, 'M' + x + ' 493q128 129 273 2', '#1e2524', 9)
    cable(g, 'M' + (x - 35) + ' 495q157 88 329 0', '#732e18', 6)
    for (const a of [x, x + 285]) box(g, a - 14, 480, 28, 31, 5, h(g, a - 14, 28, ...iron), '#916237')
  }
  rect(g, 0, 475, 2100, 85, v(g, 475, 85, '#060c0d00', '#040c10b0'))
}

function knob(g: Pen, x: number, y: number, r: number, theta = -0.5) {
  disc(g, x + 2, y + 2, r + 2, '#0c1112')
  disc(g, x, y, r, v(g, y - r, 2 * r, ...iron), '#ae7943')
  ticks(g, x, y, r - 0.5, Math.round(r * 2.9), r * 0.22, '#bb8b5b')
  disc(g, x, y, r * 0.69, gradient(g, x - r, y - r, r * 2, r * 2, brass), '#231812', 1.2)
  line(g, x, y, x + sin(theta) * r * 0.86, y - cos(theta) * r * 0.86, '#ffe6aa', 2)
}

function pedestal(g: Pen, width: number, height: number) {
  const left = -width / 2
  groundShadow(g, 0, -4, width * 0.55)
  for (const x of [left + 12, -left - 29]) box(g, x, -22, 17, 18, 3, h(g, x, 17, ...iron))
  box(g, left, -height, width, height - 13, 7, v(g, -height, height, '#69361f', '#35251c', '#321916'), '#120f10', 3)
  box(g, left - 1, -height, width + 2, 10, 2, v(g, -height, 10, ...brass))
  box(g, left, -23, width, 10, 3, v(g, -23, 10, ...iron), '#ab6d35')
  const middle = height - 42
  if (middle > 14) {
    box(g, left + 9, -height + 14, width - 18, middle, 3, v(g, -height + 14, middle, '#27302d', '#111c1b'), '#865331')
    for (let j = 1; j < 10; j++) {
      box(g, left + 15 + ((width - 33) * j) / 10, -height + 18, 4, middle - 8, 2, '#0b1011', '#50412f')
    }
    for (const a of [left + 16, -left - 16]) rivet(g, a, -height / 2 - 6)
  }
}

function casework(g: Pen, x: number, y: number, w: number, height: number, wood = false) {
  const rand = randomSeed(w * 400)
  box(g, x, y - 5, w + 11, height + 6, 14, h(g, x, w + 10, '#201814', '#b7763a', '#2d1b13', '#3e211c'), '#140f12', 2)
  box(
    g,
    x,
    y,
    w,
    height,
    13,
    v(g, y, height, ...(wood ? ['#a45728', '#733825', '#321916'] : ['#586458', '#36473e', '#132523'])),
    '#2c1814',
    3,
  )
  if (wood)
    for (let i = 0; i < 410; i++) {
      const u = rand(x + 5, x + w - 15),
        z = rand(y + 5, y + height - 6)
      line(g, u, z, u + rand(5, 11), z, '#22100c42', 0.8)
    }
  box(g, x + 4, y + 4, w - 8, height - 8, 9, null, v(g, y, height, '#ffe5a1', '#9d632f', '#643421', '#d68d44'), 2)
  for (const a of [x + 11, x + w - 11]) for (const b of [y + 11, y + height - 11]) rivet(g, a, b, 2.4)
}

function receiver(g: Pen) {
  pedestal(g, 177, 49)
  for (const x of [-1, 1]) {
    line(g, x * 37, -191, x * 83, -260, '#362116', 5)
    line(g, x * 37 - 1, -191, x * 83 - 1, -260, '#ffcb81', 2)
    disc(g, x * 83, -260, 4, '#ffc069', '#4d311c')
  }
  box(g, -43, -228, 86, 43, 12, null, '#211b17', 10)
  box(g, -43, -228, 86, 43, 12, null, '#be864b', 4)
  casework(g, -103, -201, 200, 153, true)
  box(g, -89, -181, 102, 117, 13, '#241914', '#e49e51', 2)
  for (let b = -177; b < -65; b += 4) line(g, -84, b, 7, b, '#86604066')
  for (let a = -84; a < 9; a += 4) line(g, a, -175, a, -70, '#36231a')
  disc(g, -38, -123, 45, radial(g, -35, -125, 45, '#0f1512', '#312018', '#080e0b'), '#9c5e34', 2)
  for (let i = 0; i < 9; i++) {
    const y = -173 + i * 12
    box(g, -85, y, 94, 6, 3, v(g, y, 6, ...brass))
  }
  disc(g, -38, -123, 14, v(g, -138, 30, ...brass), '#2b100e', 2)
  disc(g, -38, -123, 9, '#402015', '#d59852')
  spark(g, -38, -123, 7, '#f6c174')
  box(g, 20, -181, 64, 116, 7, '#171914', '#f0b968', 1.4)
  box(g, 24, -176, 56, 38, 5, v(g, -176, 38, '#9a5124', '#ffe78d', '#ffb343'), '#51331e')
  ticks(g, 52, -145, 24, 26, 7, '#4c2c1e', -2.68, 2.24)
  knob(g, 52, -108, 20)
  for (const x of [36, 68]) knob(g, x, -78, 7, 0.5)
  glow(g, 52, -155, 53, 39, '#ffae43', 0.34)
}

function scope(g: Pen) {
  pedestal(g, 185, 87)
  casework(g, -120, -222, 235, 143)
  box(g, -106, -205, 157, 82, 18, '#11211f', '#965b32', 3)
  box(g, -102, -202, 149, 76, 16, radial(g, -35, -162, 78, '#29784c', '#143e35', '#0a1916'), '#10181a', 3)
  for (let j = 0; j < 11; j++) line(g, -92 + j * 13, -197, -92 + j * 13, -132, '#81ffab66', 0.65)
  for (let j = 0; j < 6; j++) line(g, -96, -197 + j * 13, 41, -197 + j * 13, '#81ffab60', 0.65)
  path(g, 'M-95 -176Q-100 -197 -80 -198L14 -198Q-68 -187 -95 -176', '#fff6ca23')
  glow(g, -28, -162, 112, 66, mint, 0.12)
  ticks(g, 80, -176, 27, 35, 5, '#e2c180', -3.95, 4.95)
  knob(g, 80, -176, 20, 0.43)
  knob(g, 80, -131, 14)
  for (let a = -93; a <= 92; a += 22) {
    disc(g, a, -102, 7.6, h(g, a - 7, 14, ...brass), '#211912', 1.7)
    disc(g, a, -102, 4.2, '#0d1315')
    rect(g, a - 5, -116, 10, 2, '#d4b98285')
  }
  for (const [a, b, dip, c] of [
    [-93, 39, 66, '#e34f16'],
    [-49, 83, 101, '#b04b18'],
  ] as const) {
    cable(g, `M${a} -102q-15 ${dip} 71 ${dip * 0.71} Q${b + 12} ${dip - 108} ${b} -102`, c, 6)
    for (const u of [a, b]) box(g, u - 5, -108, 10, 19, 2, h(g, u - 5, 10, ...brass))
  }
}

function recorder(g: Pen) {
  pedestal(g, 155, 41)
  casework(g, -101, -231, 195, 191)
  box(g, -93, -212, 179, 115, 8, '#1d2623', '#9a763e')
  for (const a of [-46, 46]) {
    disc(g, a, -165, 42, '#140f12', '#120d11', 5)
    disc(g, a, -165, 39, radial(g, a, -165, 36, '#322119', '#1d1512', '#4c301c'))
    for (let r = 26; r < 37; r += 2) disc(g, a, -165, r, null, '#85553868')
  }
  poly(g, [-79, -156, -56, -109, 55, -109, 80, -155], null, '#ab783e', 3)
  for (const a of [-58, 55]) knob(g, a, -111, 8)
  box(g, -24, -124, 47, 17, 3, v(g, -124, 17, ...brass))
  for (const x of [-79, -21]) {
    box(g, x, -89, 50, 28, 3, v(g, -89, 28, '#aa6933', '#ffdd83', '#df964b'), '#201614', 3)
    ticks(g, x + 25, -64, 20, 15, 5, '#562e1d', -2.6, 2.15)
    glow(g, x + 25, -75, 45, 30, '#ffad41', 0.3)
  }
  knob(g, 58, -74, 17)
}

function valve(g: Pen, x: number, height: number, scale = 1) {
  local(g, x, -99, 0, scale)
  box(g, -23, -height, 46, height, 23, h(g, -23, 46, '#d3a3606e', '#ffb65111', '#5b4a2f33', '#9f6a3577'), '#e0b478a1', 1.6)
  box(g, -19, -height + 6, 38, 36, 18, v(g, -height, 40, '#ffe9ae94', '#58392200'))
  for (const u of [-12, 12]) {
    line(g, u, -height + 28, u, -14, '#db914a', 2)
    line(g, u * 0.46, -height + 33, u * 0.46, -8, '#ef5c19', 3)
  }
  for (let yy = -height + 35; yy < -28; yy += 5) {
    line(g, -12, yy, 12, yy - 3, '#ffae49', 1.8)
    line(g, -12, yy, 12, yy + 3, '#8e4625', 0.8)
  }
  for (const y of [-height + 24, -24]) oval(g, 0, y, 15, 4, h(g, -15, 30, ...iron), '#c88957')
  box(g, -19, -height + 18, 3, height * 0.48, 2, '#fff7d599')
  box(g, -22, -18, 44, 21, 3, h(g, -22, 44, ...iron))
  for (const y of [-20, -6]) rect(g, -24, y, 48, 5, h(g, -24, 48, ...brass))
  glow(g, 0, -height * 0.52, 46, height * 0.72, '#ff8521', 0.74)
  g.restore()
}

function amplifier(g: Pen) {
  pedestal(g, 192, 48)
  casework(g, -112, -110, 218, 69)
  valve(g, 0, 159)
  for (const s of [-1, 1]) {
    valve(g, s * 52, 126, 0.92)
    for (let b = -174; b < -111; b += 4) {
      box(g, s * 88 - 10, b, 20, 4, 2, h(g, s * 88 - 10, 20, ...copper))
    }
    knob(g, s * 77, -75, 17, s * 0.9)
  }
  box(g, -44, -95, 88, 38, 5, '#d58d39', '#201711', 3)
  for (let i = -4; i <= 4; i++) rect(g, i * 9 - 3, -91, 6, 30, '#482413')
}

function microphone(g: Pen) {
  local(g, 522, 425)
  groundShadow(g, 2, 2, 52, 11)
  cable(g, 'M12 -50 C78 -10 16 27 79 5 S122 6 154 -8', '#161d1e')
  oval(g, 0, -1, 38, 8, h(g, -38, 76, ...iron), '#a26a37', 1.7)
  rect(g, -5, -62, 10, 56, h(g, -5, 10, ...brass))
  for (const y of [-52, -18, -9]) box(g, -9, y, 18, 7, 2, h(g, -9, 18, ...iron))
  path(g, 'M-29 -92V-72Q-29 -48 0 -48Q29 -48 29 -72V-92', null, '#231a19', 9)
  path(g, 'M-29 -92V-72Q-29 -48 0 -48Q29 -48 29 -72V-92', null, '#c78749', 5)
  for (const x of [-29, 29]) rivet(g, x, -89, 5)
  local(g, 0, -91, 0.17)
  box(g, -23, -39, 46, 70, 19, h(g, -23, 46, ...brass), '#291413', 1.9)
  for (let j = 0; j < 7; j++) {
    for (const x of [-19, 3]) box(g, x, -26 + j * 7, 16, 4, 2, '#101a1b')
  }
  disc(g, 0, 14, 6, '#674328', '#edbe69')
  spark(g, 0, 14, 4, '#f0b054')
  g.restore()
  g.restore()
}

function earphones(g: Pen) {
  local(g, 1037, 430)
  groundShadow(g, 3, 3, 77)
  cable(g, 'M37 -5 C99 7 77 28 5 13 S-84 6 -62 -13', '#27231d', 4)
  oval(g, 0, -7, 40, 7, h(g, -40, 80, ...brass), '#241811', 2)
  rect(g, -6, -112, 12, 101, h(g, -6, 12, ...iron))
  box(g, -27, -112, 54, 10, 4, v(g, -112, 10, ...brass))
  path(g, 'M-51 -48C-65 -155 64 -151 51 -48', null, '#100f12', 14)
  path(g, 'M-51 -48C-65 -155 64 -151 51 -48', null, '#7d5031', 6)
  path(g, 'M-36 -102Q0 -136 36 -102', null, '#321f19', 13)
  path(g, 'M-36 -102Q0 -136 36 -102', null, '#95633d', 1)
  for (const s of [-1, 1]) {
    local(g, 46 * s, -47, s * 0.21)
    oval(g, -s * 9, 0, 16, 29, h(g, -18, 36, ...iron), '#120f12', 2)
    box(g, s * 5 - 10, -23, 20, 46, 9, h(g, -10 + s * 5, 20, ...brass), '#1e1517')
    oval(g, s * 11, 0, 7, 14, '#192a29', '#b08143', 2)
    for (let i = -2; i <= 2; i++) line(g, s * 11 - 3, 4 * i, s * 11 + 3, 4 * i, '#7e5c34')
    rivet(g, s * 6, -19, 3)
    g.restore()
  }
  g.restore()
}

function benchExtras(g: Pen) {
  microphone(g)
  earphones(g)
  for (const [x, size] of [
    [57, 0.88],
    [1510, 0.81],
    [2031, 0.98],
  ]) {
    local(g, x, 432, 0, size)
    groundShadow(g, 0, 0, 62, 10)
    cable(g, 'M-50 -12C-105 40 86 11 47 -18S-9 -54 -21 -22', '#1c201e', 4.5)
    rect(g, -33, -62, 39, 55, h(g, -33, 39, ...copper))
    for (let y = -61; y < -7; y += 3) line(g, -33, y, 6, y, '#3b1211bf', 1.1)
    for (const y of [-63, -7]) oval(g, -13, y, 26, 5, h(g, -39, 52, ...brass), '#251715')
    oval(g, -13, -64, 9, 3, '#161212')
    knob(g, 37, -17, 12)
    local(g, 34, 2, -0.13)
    box(g, 0, -6, 44, 10, 4, v(g, -6, 10, ...iron))
    poly(g, [-28, -1, 0, -3, 0, 1], '#d9b36b')
    g.restore()
    g.restore()
  }
}

function reel(g: Pen, x: number, angle: number) {
  local(g, x, -165, angle)
  disc(g, 0, 0, 39, null, '#c18a47', 3)
  disc(g, 0, 0, 36, null, '#fff2bf83')
  for (let i = 0; i < 3; i++) {
    g.rotate(tau / 3)
    poly(g, [-7, 0, -19, -32, -8, -36, 8, -36, 18, -32, 7, 0], '#9c6d3e', '#f7c67d', 1)
    box(g, -4, -32, 8, 16, 4, '#2c1b14', '#e4a663')
  }
  disc(g, 0, 0, 11, '#c69258', '#503017', 2)
  disc(g, 0, 0, 5, '#341914', '#ffd487')
  g.restore()
}

export const radio: World = {
  title: '深夜短波电台',
  accent: '#ffca7b',
  labels: [136, 162, 154, 130],
  sky: nightWindows,
  scenery: workshop,
  deck(g) {
    counter(g)
    for (const [x, y, lean] of [
      [442, 71, 0.28],
      [935, 96, 0.26],
      [1457, 63, 0.38],
      [1942, 87, 0.27],
    ])
      lamp(g, x, y, lean)
    benchExtras(g)
    const machines = [receiver, scope, recorder, amplifier]
    STOPS.forEach((x, i) => {
      local(g, x, 437)
      machines[i](g)
      g.restore()
    })
    grain(g, 0.103)
  },
  air(g, f) {
    const t = time(f)
    for (let i = 0; i < 123; i++) {
      const x = (i * 107.7 + 12 * sin(t * 0.5 + i)) % 2100
      if (!visible(f, x, 12)) continue
      const y = 100 + ((i * 31.9 + t * 4) % 282)
      disc(g, x, y, 0.58 + 0.42 * sin(i), tint(butter, 0.46 + 0.32 * sin(t + i)))
    }
  },
  animate(g, f) {
    const t = time(f)
    STOPS.forEach((x, i) => {
      if (!visible(f, x)) return
      const { power, pulse, phase, aim, seen } = signal(f, i)
      const heat = power + 0.64 * pulse
      local(g, x, 437)
      glow(g, 4, 9, 129, 16, i === 1 ? mint : '#ff9237', heat * 0.51)
      if (!i) {
        const a = 0.4 * sin(t * 1.3) + aim + heat * 0.39
        line(g, 52, -145, 52 + sin(a) * 21, -145 - cos(a) * 21, '#b23514', 2)
        disc(g, 52, -145, 3.4, '#422110')
        glow(g, 52, -157, 48, 39, butter, heat * 0.62)
        for (const s of [-1, 1]) {
          glow(g, s * 83, -260, 14, 14, butter, 0.25 + 0.17 * sin(t * 4) + heat)
          for (let j = 0; j < 3; j++) {
            const k = (t * 0.45 + j / 3 + (phase < 1 ? phase * 2 : 0)) % 1
            g.beginPath()
            const start = s < 0 ? -3.1 : -0.85
            g.arc(s * 83, -260, 6 + k * (40 + pulse * 45), start, start + 0.81)
            g.strokeStyle = tint(butter, (0.55 + heat) * (1 - k))
            g.lineWidth = 1.5 + 1.1 * pulse
            g.stroke()
          }
        }
      } else if (i === 1) {
        const points = []
        for (let k = 0; k < 132; k += 1.5) {
          const wave = sin((k + t * 30) * (0.117 + 0.035 * heat) + aim * 4)
          points.push(k - 93, -165 + Math.tanh(wave * 6) * (11 + 9 * heat))
        }
        glow(g, -29, -164, 105, 66, mint, 0.25 * heat)
        poly(g, points, null, '#40ffc243', 7)
        poly(g, points, null, '#a6ffca', 2.2)
        spark(g, ((t * 59) % 125) - 92, -164, 3 + heat * 4, '#bbffd9')
      } else if (i === 2) {
        for (const s of [-1, 1]) {
          reel(g, s * 46, t * (0.74 + s * 0.09) + (phase < 1 ? phase * tau : 0) + aim + power)
          const u = s * 29 - 25
          line(g, u, -64, u + 8 * sin(5 * t + s) + heat * 6, -82, '#5e210c', 1.6)
          glow(g, u, -74, 39, 29, '#ffbd54', heat * 0.5)
        }
      } else {
        for (let s = -1; s <= 1; s++) {
          const y = s ? -156 : -184
          const intensity = 0.57 + heat * 0.35 + sin(t * 3 + s * 2) * 0.12
          glow(g, s * 52, y, 15, s ? 40 : 66, '#ffd17e', intensity)
          glow(g, s * 52, y, 67, 103, '#ff842b', intensity * 0.48)
          if (pulse) spark(g, s * 52, y, pulse * 25, '#fff5bf')
        }
        for (let k = -4; k < 5; k++) {
          const bar = Math.min(29, 10 + 18 * heat + 8 * sin(t * 4.3 + k * 0.95 + aim))
          rect(g, k * 9 - 2, -62 - bar, 4, bar, k < 3 ? mint : butter)
        }
      }
      const c = seen ? mint : butter
      disc(g, 0, -18, 3, c)
      glow(g, 0, -18, 19, 13, c, 0.55 + 0.3 * sin(t * 3) + heat)
      g.restore()
    })
  },
}
