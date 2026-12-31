import { trail } from '../trail'
import { randomSeed, type Pen, type World, type WorldFrame } from '../world'
import {
  across, along, band, box, crane, dot, down, duet, gesture, glint, grain, haze,
  line, linear, oval, place, poly, radial, response, seam, shadow, shape, visible,
} from './paint'

const brass = (g: Pen, x: number, w: number) => across(g, x, x + w, '#b77530', '#ffeb93', '#fffcda', '#eaa144', '#a7572c')
const enamel = (g: Pen, y: number, h: number) => down(g, y, y + h, '#5ba9f7', '#265cc0', '#2a3c87', '#101e50')
const porcelain = (g: Pen, y: number, h: number) => down(g, y, y + h, '#fffff9', '#ffefd8', '#a6bad4')
const path = trail([321, 834, 1365, 1845], [
  [0, 475], [173, 403], [456, 403], [703, 474], [965, 474],
  [1232, 365], [1504, 365], [1738, 470], [1953, 470], [2100, 408],
], 'glass')
const sights: World['sights'] = [
  { x: 583, y: 186, rx: 106, ry: 105, name: '转动摩天轮', result: '座舱加速转过一圈，接上纸鹤乘客' },
  { x: 1095, y: 230, rx: 85, ry: 91, name: '拨云竖琴', result: '琴弦依次起伏，琴架张开翅膀' },
]

const navy = '#172e5c'

function cloud(g: Pen, x: number, base: number, w: number, h: number, seed: number) {
  const r = randomSeed(seed)
  place(g, x, base, () => {
    haze(g, 0, -h * .24, w * 1.3, h, '#effffff0')
    for (let j = 0; j < 3; j++) {
      const y = h * (j * .21 - .51)
      let u = -w
      while (u < w) {
        const a = r(16, 59), b = r(.41, 1.1) * a
        const v = y * (1 - (u / w) ** 2) + r(-b * .35, b * .23)
        oval(g, u, v, a * 1.3, b, radial(g, u - a * .44, v - b * .68, a * 1.67, '#fffef0', '#e7faff', '#a2d2f0', '#91bce6'))
        for (let k = 0; k < 6; k++) {
          const d = r(-2.8, -.62), f = r(3, a * .32)
          const p = u + Math.cos(d) * a, q = v + Math.sin(d) * b * .93
          oval(g, p, q, f * 1.14, f, down(g, q - f, q + f, '#fffef6e3', '#e8f5ff3a'))
        }
        u += a
      }
    }
    haze(g, 0, 5, w * 1.3, h * .55, '#d4f4faff')
    for (let j = 0; j < 13; j++) {
      const u = r(-w, w), v = r(-16, 28)
      haze(g, u, v, r(30, 150), r(1.5, 11), '#f4ffffd0')
    }
  })
}

function balloon(g: Pen, x: number, y: number, scale: number, color: string) {
  place(g, x, y, () => {
    for (const u of [-12, 12]) line(g, u, 30, u * .5, 55, '#7d7590', 1)
    shape(g, 'M-8 39C-16 30 -36 10 -35 -11C-33 -56 35 -56 35 -11C36 10 16 30 8 39Z',
      radial(g, -18, -23, 59, '#ffeed4', color, '#8d648a'))
    for (const s of [-1, 1]) place(g, 0, 0, () => {
      shape(g, 'M-5 38C-41 -10 -25 -42 -2 -44C-13 -39 -19 -4 -2 38Z', '#fff2ddc7')
      shape(g, 'M0 5Q-9 18 -20 5Q-26 13 -34 1', undefined, '#fff1ce', 1.4)
    }, s, 0, 1)
    box(g, -7, 53, 14, 10, '#ab7155', 2)
    box(g, -8, 51, 16, 4, '#fbd080', 1)
  }, scale)
}

function vault(g: Pen) {
  const r = randomSeed(208)
  box(g, 0, 0, 2100, 560, down(g, 0, 426, '#287ac6', '#4eb8e5', '#9adcfa', '#d9f4f6', '#f6efe0'))
  haze(g, 732, 89, 355, 326, '#fffde8c7')
  haze(g, 732, 89, 128, 124, '#fffdf6e6')
  dot(g, 732, 89, 37, '#fffef3')
  for (let j = 0; j < 19; j++) {
    const x = r(0, 2100), y = r(0, 208)
    place(g, x, y, () => {
      shape(g, 'M-200 12Q-50 -6 178 -3L49 0L173 6Q7 1 -200 12Z', '#ffffff56')
    }, r(.5, 1.1), r(-.18, -.05))
  }
  shape(g, 'M375 166Q895 -32 1828 -26', undefined, '#fffef2bc', 1.6)
  shape(g, 'M375 169Q895 -29 1828 -23', undefined, '#fffeed8c')
  dot(g, 375, 167, 2.3, '#ffffeb')
  for (let j = 0; j < 3; j++) {
    shape(g, 'M397 202Q1084 4 2100 184', undefined, ['#f4b78e57', '#ffe89155', '#d1f8ba3d'][j], 6)
    g.translate(0, 6)
  }
  g.translate(0, -18)
  for (let j = 0; j < 10; j++) cloud(g, j * 212, r(152, 288), r(98, 175), r(57, 173), j + 3)
  box(g, 0, 130, 2100, 380, down(g, 130, 437, '#defdff00', '#c7e5f9', '#fcfbec'))
  grain(g, .027)
}

function tram(g: Pen, x: number, y: number, angle: number, cars: number) {
  place(g, x, y, () => {
    for (let i = 0; i < cars; i++) place(g, 40 * i, 0, () => {
      box(g, -16, -18, 33, 15, '#274474', 3)
      box(g, -19, -25, 39, 18, porcelain(g, -25, 18), 8)
      box(g, -17, -21, 34, 8, '#385988', 3)
      for (let j = 0; j < 4; j++) box(g, -14 + j * 8, -20, 5, 5, '#a3e1e8', 1.5)
      line(g, -16, -11, 18, -11, '#fc9e4f', 2)
      for (const u of [-12, 11]) dot(g, u, -5, 3, '#37416f', '#b7eefa', .8)
    })
  }, 1, angle)
}

function skyCity(g: Pen) {
  const r = randomSeed(331)
  const rise = 'M-30 161C280 371 615 60 933 228Q1248 364 1550 188Q1770 46 2200 245'
  place(g, 0, 5, () => shape(g, rise, undefined, '#5891bd', 8))
  shape(g, rise, undefined, '#fffbe9', 7)
  tram(g, 583, 191, -.111, 3)
  tram(g, 1292, 286, -.175, 2)
  for (let j = 0; j < 6; j++) {
    place(g, j * 365 + 95, 237 + Math.sin(j * 3.8) * 56, () => {
      for (let k = 0; k < 8; k++) {
        const p = r(-70, 70), v = -r(31, 90)
        box(g, p - 12, v, 26, 96, across(g, p - 12, p + 14, '#fff9d6', '#e6f0f8', '#88b6da'), 8)
        oval(g, p, v, 14, 9, '#6496c8')
        for (let i = 0; i < 3; i++) box(g, p - 9 + i * 7, v + 12, 3, 8, '#84b1cd', 1)
      }
      if (j % 2 === 0) {
        box(g, -12, -133, 24, 156, across(g, -12, 12, '#fffdeb', '#adcae2'), 7)
        line(g, 0, -118, 0, -178, '#9fa5b7', 2)
        shape(g, 'M0 -176Q14 -183 36 -178L0 -169Z', '#fb9659')
        oval(g, 0, -129, 30, 11, '#789dc3', '#e5f4ff', 4)
        shape(g, 'M-26 -131C-25 -163 24 -163 26 -131Z', across(g, -26, 26, '#eef5ff', '#3d9ac5', '#6c86b1'), '#dbf5ff', 2)
      } else {
        poly(g, [-39, -6, 0, -91, 39, -6, 26, -6, 0, -73, -26, -6], '#477bb0')
        for (const size of [50, 54]) dot(g, 0, -91, size, undefined, '#548fbb', 2)
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6, x = Math.cos(a) * 54, y = Math.sin(a) * 54 - 91
          line(g, 0, -91, x, y, '#5588b1')
          box(g, x - 5, y, 10, 13, k % 2 ? '#ff9468' : '#5171a5', 3)
          box(g, x - 3, y + 3, 6, 4, '#ffe9b2', 1)
        }
        dot(g, 0, -91, 9, '#ffc275', '#f7fff5', 3)
      }
      shape(g, 'M-100 -9Q-91 43 0 87Q89 44 100 -9Z', across(g, -100, 100, '#a6d2e8', '#fff5df', '#7eabce'))
      for (const y of [-9, 4]) oval(g, 0, y, 107, 10, '#83bbd9', '#fff7dd', 4)
    }, r(.61, .99))
  }
  box(g, 0, 0, 2100, 362, down(g, 12, 312, '#f9fff127', '#d9fcff67', '#b6e5ffe6'))
  for (let j = 0; j < 11; j++) cloud(g, 207 * j, r(305, 369), 144, r(36, 102), 865 + j)
  for (let j = 0; j < 7; j++) balloon(g, 27 + j * 334, r(51, 203), r(.43, .84), ['#ff927a', '#345ccc', '#ffa733'][j % 3])
  grain(g, .035)
}

function key(g: Pen, x: number, y: number, scale: number, blue: boolean) {
  place(g, x, y, () => {
    const paths = 'M-54 -6Q-58 -10 -53 -24L-42 -46Q-40 -52 -28 -52H34Q43 -52 45 -43L55 -15Q57 -4 44 0H-42Q-53 0 -54 -6Z'
    shape(g, paths, blue ? enamel(g, -48, 56) : across(g, -55, 55, '#aabddc', '#fff6eb', '#eae1de', '#91a6c2'), '#eae9ea', 1.4)
    shape(g, 'M-39 -42Q-42 -50 -28 -53H33Q44 -53 41 -44L38 -35Q36 -31 26 -31H-28Q-40 -31 -39 -42Z',
      blue ? down(g, -51, -30, '#2654b4', '#528bf2') : '#fffaf0', blue ? '#7edfff' : '#ffffff', 2.4)
  }, scale)
}

function piano(g: Pen) {
  shadow(g, 6, 0, 121, navy)
  for (const p of [-75, 55, 109]) {
    place(g, p, -8, () => {
      box(g, -7, -85, 14, 83, across(g, -7, 7, '#0f1748', '#5282ba', '#1b2964'), 4)
      box(g, -10, -18, 20, 8, brass(g, -10, 20), 2)
      dot(g, 0, -1, 7, brass(g, -7, 14), '#504662')
      dot(g, 0, -1, 2.5, navy)
    })
  }
  line(g, -9, -74, -8, -20, brass(g, -14, 14), 10)
  for (let i = 0; i < 3; i++) oval(g, -15 + i * 7, -19, 3, 7, '#f8bb5e', '#c18131', 1, .45)
  shape(g, 'M-91 -121L-64 -202Q-59 -221 -30 -219C27 -221 26 -183 82 -182Q121 -183 113 -151L103 -123Z',
    linear(g, -52, -215, 62, -130, '#78c1ff', '#203b84', '#061637'), navy, 3)
  shape(g, 'M-86 -123L-59 -200Q-55 -215 -27 -214C24 -214 22 -177 82 -177Q111 -178 107 -151L100 -126Z',
    linear(g, -46, -216, 19, -115, '#ffe892', '#d58342', '#ffdf86', '#c28233'), '#fff0ad', 2.4)
  for (let i = 0; i < 22; i++) {
    const x = -49 + i * 6, y = i < 12 ? -200 + i * i * .26 : -166
    line(g, x, y, x + 13, -125, '#ffed9ece')
    dot(g, x, y, 2, '#a26632')
  }
  line(g, 68, -123, 93, -171, navy, 5)
  line(g, 67, -124, 92, -172, '#e6a348', 2)
  shape(g, 'M-96 -123H110Q148 -126 134 -97Q129 -83 68 -78L-91 -70Z', enamel(g, -130, 62), navy, 2)
  line(g, -94, -120, 126, -120, '#efbf65', 2)
  shape(g, 'M-96 -124L-116 -95V-75L-90 -68H66L96 -99V-123Z', enamel(g, -125, 60), navy, 2)
  poly(g, [-112, -86, -83, -104, 85, -104, 58, -86], '#e2ebf9')
  for (let i = 0; i < 21; i++) {
    const u = -107 + 7.65 * i
    box(g, u, -93, 7.45, 14, porcelain(g, -93, 14), .7, '#475686', .5)
    if (![2, 6].includes(i % 7)) box(g, u + 5, -96, 4.6, 10, '#14183b', 1)
  }
  line(g, -112, -75, 56, -75, '#ffce59', 3)
  box(g, -48, -138, 69, 39, '#234177', 3, '#ffbe5f', 2)
  shape(g, 'M-44 -102L-49 -146Q-26 -151 -13 -141Q-1 -150 17 -145L23 -101Q8 -106 -10 -100Q-24 -106 -44 -102Z', '#fffcdf', '#d8ad56')
  for (let i = 0; i < 5; i++) {
    line(g, -40, -136 + 5 * i, -18, -133 + 5 * i, '#bd8363', .75)
    line(g, -7, -134 + 5 * i, 13, -136 + 5 * i, '#bd8363', .75)
  }
  line(g, -13, -141, -10, -100, '#c6a281')
  key(g, -103, -5, .57, true)
}

function direction(g: Pen) {
  shadow(g, 0, 0, 101, navy)
  key(g, 2, -1, 1.65, true)
  box(g, -36, -102, 72, 36, brass(g, -36, 72), 16)
  oval(g, 0, -74, 60, 13, enamel(g, -85, 26), '#ffdf96', 3)
  dot(g, 0, -138, 88, radial(g, -34, -200, 159, '#fff4c1', '#cc8442', '#4f3e6c', '#f8be61'), navy, 3)
  dot(g, 0, -138, 82, radial(g, 28, -164, 107, '#499ad6', '#153979', '#101d56'), '#ffe490', 3)
  dot(g, 0, -138, 59, undefined, '#74bdf2', 1.2)
  oval(g, 0, -138, 25, 60, undefined, '#abdef3a6')
  oval(g, 0, -138, 60, 21, undefined, '#abdef3a6')
  for (let i = 0; i < 48; i++) place(g, 0, -138, () => {
    const major = i % 6 === 0
    line(g, 0, -79, 0, major ? -62 : -72, major ? '#fffcee' : '#ffe09e', major ? 3 : 1)
    if (major) poly(g, [-5, -55, 0, -62, 5, -55, 0, -39], '#fff8ce')
  }, 1, i * Math.PI / 24)
  for (const side of [-1, 1]) place(g, side * 79, -136, () => {
    for (let i = 0; i < 3; i++) place(g, 0, 13 * i, () => {
      shape(g, 'M1 15Q8 28 39 8Q55 -3 59 -21Q34 -3 0 -3Z', porcelain(g, -15, 35), '#dca259', 1.7)
      shape(g, 'M4 9Q32 12 52 -10', undefined, '#ffdaa0', 2)
    }, 1 - .15 * i, .14 * i)
    dot(g, 0, 5, 10, brass(g, -10, 20), '#a17543')
  }, side, 0, 1)
  dot(g, 0, -228, 10, brass(g, -10, 20), '#b47c49')
  key(g, 87, -13, .65, false)
}

function airplane(g: Pen) {
  shadow(g, 3, 0, 133, navy)
  for (const x of [-59, 53]) {
    line(g, -8, -73, x, -24, '#963943', 7)
    line(g, -9, -73, x, -26, '#ffc971', 2)
    dot(g, x, -23, 23, radial(g, x - 9, -32, 35, '#516d93', '#0b2348', '#354460'), navy, 2)
    dot(g, x, -23, 13, brass(g, x - 13, 26), '#55658a', 2)
    dot(g, x, -23, 6, '#415078', '#ffe67c', 2)
  }
  shape(g, 'M42 -89L83 -127C91 -179 145 -175 131 -121L126 -97L149 -93Q156 -85 137 -79L65 -72Z',
    linear(g, 85, -166, 138, -77, '#ffdf8d', '#f35938', '#9a3848'), '#993e4c', 2)
  oval(g, 111, -134, 11, 15, '#fffde0', '#f7bf47', 2, .39)
  shape(g, 'M-13 -133Q-23 -162 4 -161Q21 -157 20 -128', '#a8edfff2', '#ffc859', 3)
  shape(g, 'M-78 -136C-6 -160 32 -116 130 -106L121 -83C5 -66 -11 -45 -80 -67Z',
    down(g, -144, 87, '#fffdd8', '#ff934d', '#dd4032'), '#b24f34', 2)
  shape(g, 'M-78 -95Q40 -87 124 -99L121 -83C5 -66 -11 -45 -80 -67Z', down(g, -90, 37, '#eb552c', '#96233f'))
  line(g, -72, -94, 120, -99, '#fffbe0', 4)
  dot(g, 41, -94, 20, '#fffbe1', '#c96548', 2)
  dot(g, 41, -94, 13, '#357bd6', navy)
  glint(g, 41, -94, 11)
  for (const x of [-47, 15, 71]) {
    line(g, x - 21, -179, x, -67, '#8e4730', 5)
    line(g, x - 23, -179, x - 2, -67, '#fedc83', 2)
    line(g, x - 21, -179, x - 37, -73, '#8c693c', 2)
  }
  for (const [x, y] of [[-17, -181], [5, -63]]) place(g, x, y, () => {
    shape(g, 'M-94 -4L-76 -15H57Q99 -15 106 0Q106 12 84 12H-83Q-104 11 -94 -4Z',
      down(g, -15, 11, '#ffdf69', '#ffffce', '#ff922b', '#c24e36'), '#c36038', 1.6)
    shape(g, 'M41 -14L57 11H73L57 -14ZM29 -14L45 11H50L34 -14Z', '#e2563d')
    line(g, -85, -5, 85, -5, '#fffadd', 2)
  })
  box(g, -95, -137, 35, 73, enamel(g, -137, 73), 13, navy, 2)
  oval(g, -90, -100, 15, 36, brass(g, -105, 29), '#8d6656', 2)
  oval(g, -91, -100, 10, 27, '#32325b', '#fff6ac', 1.4)
  for (let i = 0; i < 7; i++) dot(g, -71, -128 + i * 9, 2, '#fabd63')
  for (let i = 0; i < 10; i++) dot(g, -38 + i * 11, -103, 1.1, '#ad5039')
  line(g, -59, -165, -21, -77, '#965034', .8)
  line(g, -12, -165, -58, -77, '#965034', .8)
  for (let j = 0; j < 6; j++) {
    const x = -45 + j * 15
    line(g, x, -195, x + 13, -171, '#b15d3257', .8)
    line(g, x + 26, -77, x + 39, -53, '#b15d3257', .8)
  }
}

function carousel(g: Pen) {
  shadow(g, 0, 0, 109, navy)
  box(g, -101, -41, 202, 31, enamel(g, -41, 43), 8, navy)
  oval(g, 0, -12, 105, 12, enamel(g, -25, 29), '#fbc664', 3)
  oval(g, 0, -34, 101, 16, porcelain(g, -50, 32), '#f5a839', 3)
  for (let i = 0; i < 16; i++) dot(g, (i - 7.5) * 12.6, -22 + Math.cos(i * .42) * -5, 2.7, '#ffda77', '#fffde8')
  box(g, -16, -191, 32, 157, brass(g, -16, 32), 8)
  for (let i = 0; i < 6; i++) {
    const y = -155 + i * 20
    poly(g, [-16, y, 16, y - 16, 16, y - 8, -16, y + 8], '#f26e42')
  }
  for (const y of [-54, -150]) oval(g, 0, y, 24, 8, brass(g, -24, 48), '#995121')
  oval(g, 0, -165, 111, 20, enamel(g, -183, 46), '#c46b35', 3)
  line(g, 0, -235, 0, -272, '#945839', 4)
  shape(g, 'M0 -269Q24 -280 51 -257L0 -246Z', '#ee7749', '#c15342')
  dot(g, 0, -273, 5, '#ffca54')
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 24
    const y = -167 - x * x * .001
    const a = x * .09, b = y - 8
    const color = i % 2 ? enamel(g, -235, 95) : porcelain(g, -225, 86)
    g.beginPath()
    g.moveTo(a - 2, -229)
    g.quadraticCurveTo(x * .56 - 5, -194, x - 12, b)
    g.lineTo(x - 12, y)
    g.quadraticCurveTo(x, y + 27, x + 12, y)
    g.lineTo(x + 12, b)
    g.quadraticCurveTo(x * .56 + 5, -194, a + 2, -229)
    g.fillStyle = color
    g.fill()
    g.strokeStyle = '#ffc96f'
    g.lineWidth = 1.6
    g.stroke()
    dot(g, x, y + 2, 3.4, '#fff1ad', '#d8994e')
  }
  dot(g, 0, -234, 13, brass(g, -13, 26), '#b47d3d')
}

function arcadeBridge(g: Pen) {
  const r = randomSeed(714)
  // The space between the islands remains transparent under the cantilevers.
  for (const x of [0, 320, 834, 1365, 1845, 2100]) {
    const y = path.y(x) + 58
    place(g, x, y, () => {
      shape(g, 'M-152 -8Q-135 23 -102 33L-64 44L-24 72L0 122L25 71L65 44L120 28L152 -8Z',
        across(g, -150, 150, '#305eb9', '#81aede', '#fff5d4', '#7295c8', '#173777'), '#193872', 2)
      for (let k = 0; k < 3; k++) {
        const w = 118 - 29 * k
        oval(g, 0, 18 + k * 16, w, 15, enamel(g, 5 + k * 16, 32), '#ffd584', 2)
        for (let j = -4; j <= 4; j++) {
          dot(g, w * j * .18, 28 + k * 16 - .29 * j * j, 2.4, '#bafcff')
        }
      }
      poly(g, [0, 52, 22, 73, 2, 132, -22, 71], down(g, 52, 125, '#d0ffff', '#379aea', '#2851b2'), '#f6ce73', 2)
      poly(g, [-22, 71, 2, 132, -3, 76, 0, 52], '#acfcff')
      haze(g, 0, 103, 56, 70, '#79f7ffa3')
    })
  }
  for (let j = 0; j < 13; j++) {
    const x = 19 + j * 174
    const y = path.y(x)
    line(g, x, y + 45, x, y + 124, '#d3b073', 2.1)
    const w = r(4.5, 7)
    box(g, x - w, y + 92, w * 2, 22, brass(g, x - w, w * 2), 3)
    dot(g, x, y + 122, 6, '#8adeff', '#ffda8b')
  }
  for (let x = 0; x < 2133; x += 151) {
    const y = path.y(x)
    for (const v of [-90, -63]) {
      g.beginPath()
      g.moveTo(x, y + v)
      g.quadraticCurveTo(x + 75, path.y(x + 76) + v + 34, x + 151, path.y(x + 151) + v)
      g.strokeStyle = '#6482af'
      g.lineWidth = 3
      g.stroke()
      g.strokeStyle = '#ffedb4'
      g.lineWidth = 1.6
      g.stroke()
    }
    box(g, x - 4, y - 94, 8, 61, brass(g, x - 4, 8))
    box(g, x - 10, y - 61, 20, 21, porcelain(g, y - 63, 23), 5)
    dot(g, x, y - 95, 9, brass(g, x - 9, 18), '#ec9860', 1.4)
    glint(g, x - 3, y - 101, 7)
  }
  band(g, path, -51, 67, '#295288')
  seam(g, path, -48, '#f9bf58', 4)
  seam(g, path, -45, '#ffffdf', 3)
  seam(g, path, 63, '#ffce70', 6)
  seam(g, path, 59, '#51bbfb', 3)
  for (let i = 0; i < 38; i++) {
    const x = 57 * i, y = path.y(x), u = x + 57, v = path.y(u)
    const blue = i % 7 === 5
    const focus = blue ? enamel(g, y - 31, 120) : porcelain(g, y - 42, 89)
    poly(g, [x + 1, y - 43, u - 1, v - 43, u - 1, v + 31, x + 1, y + 31], focus)
    poly(g, [x + 1, y + 29, u - 1, v + 29, u - 1, v + 54, x + 1, y + 54],
      blue ? enamel(g, y + 21, 47) : across(g, x, u, '#e2c9b8', '#fff0d9', '#dfd5cd', '#9dacc9'), '#6488b3')
    line(g, x + 2, y + 28, u - 2, v + 28, '#fffcec', 2)
    line(g, x + 4, y - 41, x + 4, y + 25, '#fffef397', 1.7)
    line(g, u - 4, v - 42, u - 4, v + 26, '#57739a62', 1.8)
    if (blue) along(g, path, x + 29, 10, () => {
      shape(g, 'M-13 -2H2V-8L14 0L2 9V2H-13Z', '#b6ecff')
    })
    if ([0, 1, 3, 4, 5].includes(i % 7)) {
      along(g, path, u, -42, () => {
        box(g, -13, -1, 26, 31, enamel(g, -2, 31), 3)
        box(g, -11, -1, 22, 21, down(g, 0, 21, '#6486b3', '#294278'), 3)
        box(g, -9, 2, 2, 15, '#83acd6')
      })
    }
  }
}

function fairground(g: Pen) {
  const { x, y } = sights[0]
  const base = path.y(x) - 40
  for (const s of [-1, 1]) {
    const u = x + s * 64
    const h = path.y(u) - 47
    line(g, x, y, u, h, navy, 25)
    line(g, x, y, u, h, '#3374c9', 17)
    line(g, x - 2, y, u - 2, h, '#c8f1ee', 4)
    line(g, x, y + 49, u, h, '#c58f37', 3)
    key(g, u, h + 14, .62, false)
  }
  haze(g, x, base, 100, 16, '#152b6149')
  dot(g, x, y, 98, radial(g, x, y, 99, '#e2fdff63', '#5fb6ec1e', '#fcf4ae74'), '#2766a2', 4)
  for (const w of [80, 94, 100]) dot(g, x, y, w, undefined, w === 80 ? '#3570b3' : '#ffcc71', 2.6)
  for (let j = 0; j < 56; j++) place(g, x, y, () => {
    line(g, 0, -94, 7, -81, j % 2 ? '#ffac4f' : '#477cb1', 1.4)
    dot(g, 0, -98, 2.5, j % 4 ? '#fffde0' : '#fd8138')
  }, 1, j * Math.PI / 28)
}

function angelHarp(g: Pen) {
  const { x, y } = sights[1]
  const base = path.y(x) - 32
  haze(g, x, base, 78, 12, '#34588f93')
  box(g, x - 10, y + 78, 20, base - y - 85, brass(g, x - 10, 20), 5)
  key(g, x, base, 1.45, false)
  oval(g, x, base - 57, 52, 13, enamel(g, base - 67, 22), '#ffc863', 3)
  place(g, x, y, () => {
    shape(g, 'M-27 71L-70 -66Q-25 -42 12 -74Q55 -104 63 -63L56 47L12 80Z',
      linear(g, -59, -66, 55, 67, '#734f9db8', '#234688de', '#2d72b8bd'), '#a85f32', 8)
    shape(g, 'M-63 -64Q-25 -39 15 -74C54 -101 86 -69 53 -43M-60 -67Q-86 1 -8 81',
      undefined, '#975430', 20)
    shape(g, 'M-63 -64Q-25 -39 15 -74C54 -101 86 -69 53 -43M-60 -67Q-86 1 -8 81',
      undefined, linear(g, -40, -78, 56, 2, '#ffce72', '#fff6c7', '#ea9041', '#fff290'), 15)
    box(g, 39, -70, 19, 134, brass(g, 39, 19), 6, '#b56d35', 1.3)
    for (let k = 0; k < 6; k++) line(g, 40, -50 + 18 * k, 58, -43 + 18 * k, '#955032', 1.4)
    shape(g, 'M-39 52L38 40L64 60Q48 98 -2 94Q-33 91 -39 52Z', enamel(g, 38, 72), '#ffdb75', 4)
    dot(g, 14, 68, 17, '#1b2860', '#f9c875', 4)
    glint(g, 14, 68, 12, '#ffe38e')
    for (const [u, v] of [[-65, -65], [46, -74], [46, 53]]) dot(g, u, v, 10, brass(g, u - 10, 20), '#b2703a', 2)
  })
}

function runway(g: Pen) {
  const r = randomSeed(523)
  for (let i = 0; i < 11; i++) cloud(g, i * 215, 563, 154, r(35, 119), 79 + i)
  arcadeBridge(g)
  fairground(g)
  angelHarp(g)
  for (const x of [28, 1595, 2027]) {
    place(g, x, path.y(x) - 23, () => {
      key(g, 42, -97, .48, true)
      key(g, 21, -68, .57, false)
      key(g, -8, -35, .66, false)
      haze(g, -8, -4, 54, 8, '#20437d57')
      crane(g, 45, -119, .64, .22, true, .2)
    }, r(.83, 1.07))
  }
  const attractions = [piano, direction, airplane, carousel]
  path.stops.forEach((x, i) => place(g, x, path.y(x) - 19, () => attractions[i](g)))
  for (const x of [60, 269, 1007, 1564, 1990]) cloud(g, x, 592, 81, r(39, 108), 307 + x)
  grain(g, .038)
}

function turnWheel(g: Pen, f: WorldFrame, t: number) {
  const { x, y } = sights[0]
  if (!visible(f, x, 132)) return
  const { hits, pulse, progress, focus } = gesture(f.sights[0], f.reduced, 3.21)
  const angle = .097 * t + (hits ? (hits - 1 + progress) * Math.PI / 5 + 2 * Math.PI * progress : 0)
  place(g, x, y, () => {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + angle, u = Math.cos(a) * 89, v = Math.sin(a) * 89
      line(g, 0, 0, u, v, '#31538a', 2.6)
      line(g, 0, -1, u, v - 1, '#ffefb5', 1.3)
      line(g, 28 * Math.cos(a + .63), 28 * Math.sin(a + .63), u, v, '#e39b5b')
    }
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + angle, u = Math.cos(a) * 89, v = Math.sin(a) * 89
      const color = ['#fb7341', '#4278cc', '#e58b2b', '#74b8b9', '#6f65b6'][i % 5]
      place(g, u, v, () => {
        line(g, 0, -2, 0, 12, navy, 3)
        box(g, -16, 8, 32, 27, color, 8, navy, 1.5)
        box(g, -13, 10, 26, 15, down(g, 9, 25, '#bdeeff', '#fff4bb'), 3, '#fffde1')
        if (hits && (i + hits) % 3) crane(g, 1, 19, .49, Math.sin(t * 3 + i) * .3, true)
        else line(g, 0, 10, 0, 24, color, 2.4)
        shape(g, 'M-19 10Q-18 -3 0 -1Q19 -4 19 10Z', color, '#ffefcb', 1.6)
        box(g, -12, 29, 24, 3, '#ffe991', 1.5)
        dot(g, 0, -2, 4, '#ffef8f', '#8f573a')
      }, 1, .12 * Math.sin(t + i) - pulse * Math.cos(a) * .27)
    }
    dot(g, 0, 0, 27, brass(g, -27, 54), '#995146', 2)
    dot(g, 0, 0, 20, enamel(g, -20, 42), '#fff8d4')
    haze(g, 0, 0, 31 + focus * 20, 26 + focus * 20, '#ffef99ae')
    place(g, 0, 0, () => glint(g, 0, 0, 19 + 6 * pulse), 1, angle)
  })
}

function pluck(g: Pen, f: WorldFrame, t: number) {
  const { x, y } = sights[1]
  const { hits, pulse, u, focus } = gesture(f.sights[1], f.reduced, 2.69)
  if (visible(f, x, 179)) place(g, x, y, () => {
    for (const s of [-1, 1]) {
      place(g, s * 53, 19, () => {
        const fan = hits ? .23 + .18 * (hits % 3) : 0
        for (let j = 3; j >= 0; j--) {
          place(g, 0, j * 11, () => {
            shape(g, 'M1 10Q28 34 80 -14Q94 -29 95 -44Q62 -25 17 -24Q-4 -18 1 10Z',
              linear(g, 5, 25, 58, -32, '#72a1dd', '#fff4ce', '#ffffff'), '#db9d4c', 1.9)
            shape(g, 'M8 4Q48 6 81 -27', undefined, '#e9bb66', 1.8)
          }, .88 - j * .13 + fan * .38, .46 - fan - pulse * .81 + .04 * Math.sin(t * 2) + j * .15)
        }
        dot(g, 0, 0, 10, brass(g, -9, 19), '#955831')
      }, s, 0, 1)
    }
    for (let i = 0; i < 10; i++) {
      const start = -52 - Math.sin((i - 4) * .32) * (i > 4 ? 19 : 6), end = 54 - 1.19 * i
      const px = -48 + i * 9, tx = -24 + i * 6
      const delay = u - .05 * i
      const k = Math.sin(Math.max(0, Math.min(1, delay * 2)) * Math.PI)
      const lit = hits && (i + hits) % 3 === 0
      g.beginPath()
      g.moveTo(px, start)
      g.quadraticCurveTo((px + tx) / 2 + 17 * k * Math.sin(delay * 68), -4, tx, end)
      g.strokeStyle = k > .1 || lit ? '#acfaff' : '#ffdb83'
      g.lineWidth = k > .1 ? 3 : 1.45
      g.stroke()
      dot(g, px, start, 2.9, '#ffe07e', '#a75d31')
      if (lit || k > .1) glint(g, px + 3, -11 - 24 * k, 5 + 6 * k)
    }
    haze(g, 0, -11, 22 + focus * 45, 38 + focus * 37, '#8feaff6c')
  })
  // Light follows the travelling wave in both directions along the keyboard.
  for (let i = 0; i < 37; i++) {
    const px = i * 57 + 28
    if (!visible(f, px, 60)) continue
    const press = Math.max(0, 1 - Math.abs(f.x - px) / 45)
    const ripple = Math.max(0, 1 - Math.abs(Math.abs(x - px) - u * 1420) / 127) * pulse
    if (press + ripple > 0) along(g, path, px, 8, () => {
      g.globalAlpha = Math.min(1, press + ripple)
      box(g, -26, -19, 52, 42, down(g, -15, 26, '#43d4ff00', '#37ceff96', '#4569efce'), 3)
      glint(g, 0, 18, 9)
    })
  }
}

function squadron(g: Pen, f: WorldFrame) {
  const { active, first } = duet(f, 5.7)
  if (!active) return
  const age = Number.isFinite(f.duetAge) && !f.reduced ? f.duetAge : .7
  const x0 = sights[first ? 0 : 1].x
  const fly = (x: number) => 96 + 31 * Math.sin((x - x0) / 127) + 11 * Math.sin(x / 85)
  const colors = ['#ff6255', '#ffc441', '#48cfae', '#4786f4', '#9066d8']
  // One fly-by crosses each viewport. The five paths follow the same
  // analytic curve as the fuselages so the smoke stays on the tail.
  for (let n = 0; n < 3; n++) {
    const x = (x0 + age * 222 + n * 1000 + 48) % 3000 - 180
    if (x < -140 || x > 2820 || x + 95 < f.camera || x - 438 > f.camera + f.width) continue
    for (let j = 0; j < 5; j++) {
      const u = x - Math.abs(j - 2) * 37 + 66
      const y = fly(u) + (j - 2) * 17
      const c = colors[j]
      g.beginPath()
      for (let k = 420; k >= 0; k -= 10) {
        const q = u - k
        g.lineTo(q, fly(q) + (j - 2) * (17 - k * .023))
      }
      g.strokeStyle = across(g, u - 420, u, c + '00', c + 'b3', c)
      g.lineWidth = 8
      g.stroke()
      if (j % 2 === 0) {
        const bank = Math.atan((fly(u + 1) - fly(u - 1)) / 2)
        place(g, u, y, () => {
          shape(g, 'M-29 0L-36 -17L-27 -17L-15 -8L18 -7Q39 -4 34 4L12 8L-34 4Z', c, navy, 1.5)
          shape(g, 'M-15 -7Q-1 -25 12 -7Z', '#65bfd7', navy, 2)
          poly(g, [-2, -2, 9, 2, -9, 23, -22, 23], '#ffeeb1', navy, 1)
          line(g, -14, 18, -5, 18, c, 3)
          oval(g, 32, 0, 2.8, 18, '#ffffffae')
          dot(g, 34, 0, 4, '#ffd67c')
        }, j === 2 ? 1 : .74, bank)
      }
    }
  }
}

export const skyway: World = {
  trail: path,
  sights,
  duet: '彩虹飞行表演',
  title: '云端琴键',
  accent: '#96e9ff',
  labels: [101, 138, 86, 106],
  sky: vault,
  scenery: skyCity,
  deck: runway,
  air(g, f) {
    const t = f.reduced ? 0 : f.t
    for (let j = 0; j < 4; j++) {
      const x = (230 + 556 * j + t * 28) % 2280 - 121, y = 75 + j % 2 * 63 + 12 * Math.sin(.7 * t + j)
      if (!visible(f, x, 139)) continue
      for (let k = 0; k < 3; k++) {
        const a = t * 2.6 + k
        crane(g, x - 38 * k, y + Math.sin(k * 4) * 12 + 5 * Math.sin(a), .72 - k * .1, Math.sin(a), k === 0, -.1)
      }
    }
  },
  animate(g, f) {
    const t = f.reduced ? 0 : f.t
    turnWheel(g, f, t)
    pluck(g, f, t)
    path.stops.forEach((x, i) => {
      if (!visible(f, x)) return
      const { light, pulse, phase, visited, hovering } = response(f, i, path)
      place(g, x, path.y(x) - 19, () => {
        if (i === 0) {
          const k = hovering && f.pointer ? Math.max(0, Math.min(20, Math.round((f.pointer.x - x + 103) / 7.65))) : (visited ? 14 : 5)
          const keyX = -104 + k * 7.65
          haze(g, keyX, -85, 16 + 17 * light, 13 + 12 * light, '#6fe6ffdf')
          box(g, keyX - 3, -90, 7, 11, '#97f8ff', 1)
          if (pulse > 0) {
            for (let j = 0; j < 5; j++) glint(g, -69 + 31 * j, -105 - pulse * (141 - 8 * j), pulse * 11)
          }
          crane(g, 72 + pulse * 32, -126 - pulse * 89 - 3 * light, 1.08, .16 * Math.sin(4 * t) + pulse * Math.sin(19 * t), true)
        } else if (i === 1) {
          const a = hovering && f.pointer ? Math.atan2(f.pointer.x - x, path.y(x) - 157 - f.pointer.y) : .58 + (visited ? .83 : 0)
          place(g, 0, -138, () => {
            poly(g, [0, -60, 12, 0, 0, 59, -12, 0], '#f7ead7', '#ffdd80', 2)
            poly(g, [0, -60, 12, 0, -12, 0], '#ff7c47')
            poly(g, [0, -60, 12, 0, 0, 60], '#62234444')
            dot(g, 0, 0, 10, brass(g, -12, 22), '#924c29')
            haze(g, 0, -56, 14 + light * 30, 17 + light * 21, '#ffe975ef')
            glint(g, 0, -58, 7 + light * 5)
          }, 1, a + Math.PI * 2 * phase)
        } else if (i === 2) {
          haze(g, -107, -100, 27 + 14 * light, 54 + 37 * light, '#ffe2ac83')
          place(g, -109, -100, () => {
            for (let j = 0; j < 2; j++) {
              shape(g, 'M0 0C-20 -51 -6 -78 3 -74Q15 -69 0 0Z', brass(g, -8, 18), '#9e4238', 1.4)
              g.rotate(Math.PI)
            }
            dot(g, 0, 0, 12, brass(g, -14, 28), '#a2523f')
            dot(g, -2, 0, 5, visited ? '#a3f6ff' : '#b0393c')
          }, 1, t * 1.15 + Math.PI * 8 * phase + .55 * light)
          if (pulse) {
            g.globalAlpha = pulse
            for (let j = 0; j < 5; j++) {
              const u = 125 + j * 21
              haze(g, u, -87 - Math.sin(j + phase * 6) * j * 6, 19 + j * 5, 9 + j * 4, '#fffefdce')
            }
          }
        } else {
          for (let j = 0; j < 3; j++) {
            const u = (j - 1) * 63, y = -71 + Math.sin(t * 1.7 + j * 2.52) * 7 - (pulse * 17 + light * 8) * (1 + Math.cos(phase * Math.PI * 3 + j) * .5)
            line(g, u, -157, u, y + 15, '#b47538', 3)
            line(g, u - 1, -156, u - 1, y + 12, '#ffe289')
            key(g, u, y + 21, .49, j !== 1)
            crane(g, u, y, .89, Math.sin(t * 3 + j) * .27, j !== 1 || visited, -.1)
          }
          glint(g, 0, -235, 5 + 10 * light)
        }
        if (visited || light > 0) {
          haze(g, 0, 9, 105, 9, '#8cecff8c')
          for (let j = 0; j < 6; j++) glint(g, j * 38 - 93, 9, 2 + light * (4 + 3 * Math.cos(j + t * 3)), '#cbfaff')
        }
      })
    })
  },
  foreground(g, f) {
    const t = f.reduced ? 0 : f.t
    squadron(g, f)
    for (let j = 0; j < 21; j++) {
      const x = (j * 128 + t * 9) % 2300 - 100
      if (visible(f, x, 121)) haze(g, x, path.y(x) + 97 + 15 * Math.sin(t * .4 + j), 118, 46, '#f1fdff96')
    }
  },
}
