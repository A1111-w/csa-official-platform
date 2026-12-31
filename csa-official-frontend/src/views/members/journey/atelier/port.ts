import { randomSeed, STOPS, type Pen, type World } from '../world'
import { across, box, cat, dot, down, glint, grain, haze, line, linear, oval, place, poly, radial, response, shadow, shape, visible } from './paint'

const ink = '#243344'
const cocoa = '#63322e'
const pine = '#184947'
const paper = '#ffeab6'
const awningColors = ['#ff8c35', '#ffba44', '#45ab95', '#ee6654']
const bronze = (g: Pen, x: number, w: number) => across(g, x, x + w, '#8a4630', '#f29f49', '#ffe9a6', '#d88337', '#973929')
const walnut = (g: Pen, y: number, h: number) => down(g, y, y + h, '#ffd073', '#c37139', '#8b3b27', '#542934')

function bay(g: Pen) {
  const r = randomSeed(270)
  box(g, 0, 0, 2100, 560, down(g, 0, 269, '#65b8bd', '#f7d596', '#ffa655', '#e96948'))
  haze(g, 1041, 176, 691, 275, '#ffe598f9')
  dot(g, 1041, 164, 77, '#fff5c3')
  for (let j = 0; j < 41; j++) {
    const x = r(0, 2100), y = r(0, 187)
    place(g, x, y, () => {
      shape(g, 'M-144 0Q-104 -7 -98 -6Q-77 -27 -48 -21Q-27 -37 23 -16Q72 -26 87 -6L146 -1Q40 5 -144 0Z',
        down(g, -29, 2, '#fff9c791', '#ffd29a9c', '#ff88546d'))
      shape(g, 'M-187 5L28 0L132 -1L211 5Z', '#fff3c98c')
    }, r(.29, 1.08))
  }
  for (let j = 0; j < 3; j++) {
    const hillside = [0, 310]
    for (let x = 0; x < 2140; x += 14) {
      const y = 194 + j * 34 + 29 * Math.sin(x * .008 + j * 1.27) + 18 * Math.sin(x * .015 + j) + r(-2, 2)
      hillside.push(x, y)
    }
    hillside.push(2140, 310)
    poly(g, hillside, ['#dd835890', '#c05c4ab7', '#924645'][j])
  }
  for (let j = 0; j < 93; j++) {
    const x = j * 24, y = r(216, 273) + Math.sin(.035 * x) * 22
    if (Math.abs(x - 1063) < 174) continue
    const h = r(12, 33)
    box(g, x - 8, y, 39, 305 - y, across(g, x - 8, x + 31, '#ffbc67', '#de7c49', '#854744'))
    poly(g, [x - 10, y, x + 4, y - h, x + 19, y], '#ffbb68')
    poly(g, [x + 4, y - h, x + 26, y - h, x + 36, y, x + 19, y], '#854346')
    for (let i = 0; i < 4; i++) box(g, x - 4 + i * 8, y + 5, 4, 11, i === 1 ? '#ffe99b' : '#894446', 2)
  }
  box(g, 0, 278, 2100, 282, down(g, 277, 399, '#ffc372', '#aeb993', '#599895', '#246277'))
  haze(g, 1041, 287, 261, 201, '#ffe084bf')
  for (let j = 0; j < 1904; j++) {
    const x = r(0, 2100), y = r(279, 420)
    const c = Math.abs(x - 1041) < r(14, 206) ? '#ffeb96d9' : (j % 2 ? '#ecf6c37e' : '#3d697a69')
    oval(g, x, y, r(1, 27), r(.3, 1.3), c)
  }
  grain(g, .044)
}

function sail(g: Pen, x: number, y: number, scale: number, c: string) {
  place(g, x, y, () => {
    haze(g, -8, 4, 73, 6, '#2a4d5d91')
    line(g, 0, -6, 0, -111, cocoa, 2.2)
    poly(g, [0, -111, 0, -100, 24, -108], '#d64b2b')
    shape(g, 'M-2 -104Q-24 -47 -56 -22L-2 -24Z', linear(g, -32, -77, -9, -31, '#fffde3', '#f9ddb0'), '#ffebbd')
    shape(g, 'M6 -91Q50 -46 32 -27L6 -27Z', c, '#fff9c4')
    shape(g, 'M-62 -19L47 -15L30 -1L-39 0Z', '#345162')
    shape(g, 'M-58 -16L44 -13L41 -10L-52 -11Z', '#ffc270')
    line(g, -78, 2, 51, 2, '#fff8cc', 1.7)
    for (let i = 0; i < 6; i++) line(g, -39 + i * 5, i * 3 + 5, 23 + Math.sin(i) * 15, i * 3 + 5, '#f7c87c9c', 1.6)
  }, scale)
}

function headland(g: Pen) {
  for (const [x, y, s] of [[435, 289, .93], [1631, 278, .7]]) {
    place(g, x, y, () => {
      const trunk = 'M-34 0L-21 -135L22 -135L34 0Z'
      shape(g, trunk, across(g, -34, 34, '#ffdca0', '#fff1c7', '#c97957'), '#c55e44')
      shape(g, 'M-29 -41L-26 -65H26L29 -41ZM-24 -90L-22 -112H22L24 -90Z', across(g, -24, 24, '#ec5a3b', '#ff9564', '#a04748'))
      for (let j = 0; j < 3; j++) box(g, -6, -31 - 46 * j, 12, 17, '#445064', 6, '#ffd67c')
      box(g, -32, -143, 64, 9, '#453846')
      box(g, -21, -175, 42, 32, '#472d3f')
      for (const u of [-17, -5, 7]) box(g, u, -171, 10, 25, '#fff8ac')
      shape(g, 'M-28 -175Q0 -217 28 -175Z', across(g, -29, 29, '#f16a3d', '#a43d3e'))
      line(g, 0, -191, 0, -214, ink, 2)
      dot(g, 0, -214, 3, '#fffaac')
      haze(g, 0, -158, 99, 57, '#ffdc76db')
      shape(g, 'M0 -166L252 -198L279 -144L0 -155Z', across(g, 0, 260, '#ffe998c1', '#fffab200'))
      for (let j = 0; j < 19; j++) {
        const v = -64 + j * 7, h = 15 * Math.abs(Math.sin(j * 2.55)) + 5
        oval(g, v, 0, 12, h, down(g, -h, 4, '#659374', '#324e55'))
        oval(g, v, -h + 1, 6, 2, '#afb673')
      }
      oval(g, 0, 9, 90, 1, '#ffdb7f')
      haze(g, 0, 15, 108, 11, '#234e5986')
    }, s)
  }
  for (const [x, y, s] of [[65, 334, .93], [262, 311, .42], [628, 325, .72], [848, 304, .29], [1133, 343, 1.16], [1454, 315, .54], [1844, 340, .76], [2019, 313, .5]]) {
    sail(g, x, y, s, x % 2 ? '#fcf1b3' : '#e8714b')
  }
  g.globalAlpha = .22
  box(g, 0, 0, 2100, 362, down(g, 0, 369, '#fffbcc00', '#ffe498', '#fbc589'))
  g.globalAlpha = 1
  grain(g, .046)
}

function leaves(g: Pen, x: number, y: number, size: number, light = false) {
  const r = randomSeed(x + 23)
  const colors = light ? ['#b84925', '#d65c22', '#ed861f', '#fcae2d', '#ffdf5e'] : ['#143640', '#1a534b', '#287056', '#579549', '#99b749']
  place(g, x, y, () => {
    for (let j = 0; j < 52; j++) {
      const u = r(-67, 65), v = r(-16, 19) - Math.sin(u * .09) * 9
      const n = Math.min(4, Math.max(0, Math.floor((j / 13) + r(-1.1, 1))))
      dot(g, u, v, r(9, 22), colors[n])
      oval(g, u, v - 6, 10, 4.5, colors[Math.min(4, n + 1)], undefined, 0, r(-2, 1))
      if (j > 29) dot(g, u + 11, v + 18, r(1.1, 3.4), light ? '#ffe998' : '#f7b24a')
    }
  }, size)
}

function planter(g: Pen, x: number, y: number, size: number) {
  const r = randomSeed(485)
  place(g, x, y, () => {
    shadow(g, 0, 0, 25, ink)
    for (let j = 0; j < 17; j++) {
      const u = r(-32, 32), v = r(-68, -21)
      line(g, u * .34, -21, u, v, pine, 2)
      oval(g, u, v, 5, 12, j % 2 ? '#2f855c' : '#144f48', undefined, 0, u * .04)
      if (j % 2) {
        const c = j % 3 ? '#ffcc45' : '#ff6648'
        for (let i = 0; i < 5; i++) dot(g, u + Math.sin(i * 1.257) * 4, v - 9 + Math.cos(i * 1.257) * 4, 3.4, c)
        dot(g, u, v - 9, 2.7, '#fffba3')
      }
    }
    shape(g, 'M-24 -29L-18 -1Q0 4 18 -1L24 -29Z', across(g, -22, 23, '#a34332', '#f98a4e', '#b5432f'))
    box(g, -25, -34, 50, 8, '#ef8a47', 3, '#9d392b')
    box(g, -21, -21, 42, 3, '#f5c870')
  }, size)
}

function cycle(g: Pen, x: number, y: number, size: number) {
  place(g, x, y, () => {
    shadow(g, 0, 1, 95, ink)
    for (const u of [-45, 45]) {
      dot(g, u, -29, 28, undefined, ink, 5)
      dot(g, u, -29, 24, undefined, '#ffdeaf', 2)
      for (let j = 0; j < 12; j++) {
        const a = j * Math.PI / 6
        line(g, u, -29, u + 23 * Math.cos(a), -29 + 23 * Math.sin(a), '#8d714d', .8)
      }
      dot(g, u, -29, 4, '#f7c464')
    }
    shape(g, 'M-45 -29L-17 -64L-2 -30H-45M-2 -30L30 -63L-17 -64L-22 -74M45 -28L27 -77L15 -80', undefined, '#d94526', 5)
    box(g, -36, -78, 27, 8, cocoa, 4)
    dot(g, -2, -30, 10, undefined, cocoa, 2)
    line(g, -8, -38, 4, -22, '#966844', 3)
    box(g, 34, -81, 25, 18, '#d8842f', 4, cocoa)
    for (let j = 0; j < 4; j++) line(g, 36, -79 + j * 4, 58, -79 + j * 4, '#ffcc68')
  }, size)
}

function canopy(g: Pen, x: number, y: number, width: number, color: string, depth = 33) {
  const count = Math.max(5, Math.floor(width / 15))
  place(g, x, y, () => {
    for (let k = 0; k < count; k++) {
      const u = width * k / count, n = width / count
      const a = u * .89 + width * .055
      const c = k % 2 === 0 ? color : '#fff1ba'
      poly(g, [a, 0, a + n * .89, 0, u + n, depth + 1, u, depth + 1], c, c)
      box(g, u, depth - 1, n, 14, down(g, depth, depth + 16, '#62312184', '#68372600'))
      place(g, u, depth, () => {
        shape(g, 'M0 0H16V5C16 18 0 18 0 5Z', c, '#79391447', 1.3)
      }, n / 16)
    }
    poly(g, [width * .055, 0, width * .945, 0, width, depth, 0, depth], down(g, 0, depth, '#982c2048', '#fff4a500', '#ffefbb69'))
    line(g, 0, depth, width, depth, '#fff9be', 1.2)
  })
}

function coffee(g: Pen, x: number, y: number, s: number) {
  place(g, x, y, () => {
    oval(g, 0, -1, 21, 4, '#fff1c2', cocoa)
    oval(g, 14, -11, 8, 6, undefined, '#fff6ce', 4)
    shape(g, 'M-15 -18Q-16 4 5 -2Q15 -3 15 -18Z', across(g, -15, 15, '#d6844c', '#fffde0', '#ffcd86'), '#803323')
    oval(g, 0, -18, 15, 4, '#6e2d22', '#fff1bd', 2)
    oval(g, -1, -18, 7, 1.4, '#eeae68')
  }, s)
}

function shopWindow(g: Pen, x: number, y: number, w: number, h: number) {
  const r = randomSeed(371 + x)
  place(g, x, y, () => {
    box(g, 0, 0, w, h, down(g, 0, h, '#3c3031', '#ac5925', '#ffd478'), 2, ink, 4)
    for (let j = 0; j < 2; j++) {
      const y = h * (.46 + j * .46)
      box(g, 1, y, w - 2, 4, '#743524')
      for (let u = 5; u < w - 9; u += 13) {
        const a = r(6, h * .28)
        box(g, u, y - a, 8, a, j ? '#fde593' : '#da8335', 1.5)
        box(g, u + 1, y - a - 2, 6, 3, cocoa, 1)
        box(g, u + 1, y - a * .7, 6, a * .5, j ? '#ce5132' : '#ffe79d')
      }
    }
    poly(g, [0, 0, w * .72, 0, w * .23, h, 0, h], '#fffcdc2d')
    for (let j = 1; j < 4; j++) line(g, w * j / 4, 0, w * j / 4, h, ink, 3)
    line(g, 0, h * .44, w, h * .44, ink, 3)
    box(g, -5, h, w + 10, 8, walnut(g, h, 8), 2)
  })
}

function cafe(g: Pen) {
  shadow(g, 14, 0, 144, ink)
  box(g, -99, -166, 201, 165, down(g, -161, -6, '#f6a646', '#ffde90', '#efa459'), 2, cocoa, 2)
  poly(g, [101, -165, 134, -141, 134, -14, 101, 0], '#aa4c2e', cocoa, 2)
  for (let j = 0; j < 11; j++) {
    const y = -156 + j * 15
    line(g, -97, y, 99, y, '#a93b245e')
    if (j < 10) line(g, 103, y, 133, y + 4, '#6c303291', 1.3)
  }
  box(g, -87, -113, 53, 112, '#8a392d', 1, ink, 2)
  box(g, -82, -109, 44, 105, '#cf4c29', 2, '#ec9450', 2)
  for (const x of [-76, -58]) {
    for (let j = 0; j < 3; j++) box(g, x, -100 + j * 23, 15, 20, down(g, -100, -34, '#8c372b', '#ffda79'), 1, '#76311c')
    box(g, x, -27, 15, 17, '#b43523', 1, '#f8844d')
  }
  dot(g, -43, -33, 3, '#ffcc72', cocoa)
  box(g, -93, -7, 64, 7, walnut(g, -8, 9))
  shopWindow(g, -21, -113, 112, 70)
  for (let j = 0; j < 12; j++) box(g, -19 + j * 9, -38, 7, 37, j % 2 ? '#8d4c30' : '#6d3528')
  poly(g, [-110, -156, -72, -208, 95, -208, 116, -155], '#1e435f', ink, 3)
  poly(g, [91, -207, 119, -198, 148, -142, 113, -155], '#173149', ink, 3)
  for (let i = 0; i < 13; i++) {
    const a = -73 + i * 13, b = -112 + i * 17.6
    poly(g, [a, -208, a + 12, -208, b + 16, -156, b, -156], down(g, -208, -155, '#4386ae', '#265179', '#15375d'))
    line(g, a, -208, b, -156, '#7ba2b7', 1.4)
  }
  box(g, -75, -211, 177, 5, '#ffbd63', 2)
  box(g, -111, -159, 225, 8, walnut(g, -159, 8))
  canopy(g, -35, -151, 144, '#ffb528')
  box(g, -29, -44, 128, 7, walnut(g, -44, 7), 2)
  coffee(g, 57, -45, 1.21)
  box(g, -74, -140, 4, 28, ink)
  shape(g, 'M-87 -120Q-74 -143 -57 -120Z', pine, ink, 1.5)
  dot(g, -72, -116, 5, '#fff3a1')
  haze(g, -72, -115, 46, 55, '#ffb333a3')
  dot(g, -6, -187, 32, radial(g, -17, -202, 48, '#237866', '#145152', '#0e2e36'), '#f8b848', 3)
  dot(g, -6, -187, 28, undefined, '#f2c87a')
  for (let j = 0; j < 6; j++) {
    const y = -114 + j * 12
    line(g, 109, y, 127, y + 4, '#eb7840')
    if (j % 2) line(g, 119, y + 3, 119, y + 14, '#9c3a32')
  }
  coffee(g, -9, -177, 1.05)
  for (let j = 0; j < 3; j++) {
    place(g, -15 + j * 7, -197, () => shape(g, 'M0 0Q5 -3 1 -8Q-2 -11 1 -13', undefined, '#ffedb3', 1.6))
  }
  planter(g, 104, 4, .9)
  planter(g, -101, -4, .66)
}

function desk(g: Pen) {
  shadow(g, 2, 1, 127, ink)
  for (const x of [-84, 77]) {
    box(g, x - 6, -86, 16, 86, across(g, x - 6, x + 10, '#834131', '#dc9951', '#71362c'), 4)
    box(g, x - 9, -13, 22, 13, bronze(g, x - 9, 22), 3)
  }
  box(g, -88, -74, 173, 45, walnut(g, -74, 45), 4)
  for (const u of [-75, 6]) {
    box(g, u, -66, 69, 29, walnut(g, -69, 33), 3, '#e2a259')
    box(g, u + 22, -57, 25, 9, bronze(g, u + 22, 25), 4)
  }
  poly(g, [-114, -82, -91, -100, 97, -100, 116, -82], '#d89551', cocoa, 2)
  box(g, -116, -84, 234, 13, walnut(g, -84, 14), 3)
  box(g, -89, -95, 31, 7, pine, 3)
  shape(g, 'M-77 -94L-113 -169L-63 -215L-35 -205', undefined, ink, 6)
  shape(g, 'M-68 -95L-105 -168L-57 -208L-35 -198', undefined, pine, 4)
  for (const [x, y] of [[-108, -169], [-59, -213], [-34, -203]]) dot(g, x, y, 6, bronze(g, x - 6, 12), ink, 2)
  place(g, -34, -199, () => {
    shape(g, 'M-29 19C-26 -28 23 -28 29 19Z', across(g, -27, 29, '#1e4e4f', '#36837a', '#132e3c'), ink, 2)
    oval(g, 0, 19, 29, 6, '#ffe362', '#b4702b', 2)
    dot(g, 0, 21, 6, '#ffffce')
  }, 1, -.46)
  place(g, 3, -94, () => {
    box(g, -63, -73, 128, 77, '#a64e29', 3, cocoa, 3)
    box(g, -61, -70, 123, 74, '#fee7ad', 2)
    for (let j = 0; j < 13; j++) line(g, j * 9 - 53, -69, j * 9 - 53, 2, '#95a88774')
    for (let j = 0; j < 8; j++) line(g, -60, j * 9 - 65, 60, j * 9 - 65, '#95a88774')
    shape(g, 'M-52 -56H-31L-15 -37L-28 -21L8 -13L19 -33L38 -29', undefined, '#cd5030', 3)
    for (const [x, y] of [[-52, -56], [-27, -21], [19, -33]]) dot(g, x, y, 5, '#ffe073', cocoa)
    cat(g, 36, -41, .55)
    box(g, -14, -77, 28, 10, bronze(g, -14, 28), 3)
  }, 1, -.055)
  for (let j = 0; j < 5; j++) place(g, 91, -85, () => {
    const y = -64 - j * 5
    box(g, -4, y, 8, -y, awningColors[j % 4])
    poly(g, [-4, y, 0, y - 12, 4, y], '#ffbe73')
    poly(g, [-2, y - 7, 0, y - 13, 2, y - 7], ink)
  }, 1, -.36 + j * .2)
  box(g, 69, -129, 42, 45, across(g, 67, 111, '#913b26', '#f17432', '#a23822'), 5, cocoa)
  for (const y of [-126, -91]) line(g, 71, y, 109, y, '#ffaa47', 3)
  oval(g, -76, -89, 21, 8, '#ec5131', cocoa)
  oval(g, -76, -91, 11, 4, '#ffdc8a')
  planter(g, -45, 5, .76)
}

function workshop(g: Pen) {
  shadow(g, 3, 1, 135, ink)
  poly(g, [-105, -10, -105, -152, -48, -215, 97, -183, 97, -6], '#ffdc8c', '#8f3923', 2)
  poly(g, [-44, -210, 68, -222, 128, -157, 14, -143], '#b83521', cocoa, 3)
  poly(g, [15, -146, 124, -158, 124, -17, 14, -6], '#d17636', cocoa, 2)
  for (let j = 0; j < 8; j++) {
    const a = -46 + 14 * j
    line(g, a, -211 - j * 1.5, a + 61, -144 - j * 1.5, '#df5932', 10)
    line(g, a - 3, -211 - j * 1.5, a + 58, -144 - j * 1.5, '#fe984c', 2)
  }
  shape(g, 'M-119 -145L-48 -220L22 -146L134 -158', undefined, cocoa, 11)
  shape(g, 'M-119 -148L-48 -223L22 -149L134 -161', undefined, '#ffb457', 4)
  box(g, -111, -14, 130, 13, walnut(g, -14, 13), 2)
  poly(g, [18, -13, 124, -19, 124, -6, 18, 0], '#7a352e')
  dot(g, -48, -164, 20, '#ffac40', pine, 4)
  line(g, -48, -184, -48, -144, pine, 3)
  line(g, -67, -164, -29, -164, pine, 3)
  box(g, -91, -129, 82, 92, pine, 4, cocoa, 3)
  box(g, -84, -123, 68, 80, down(g, -120, -42, '#652c33', '#f58435', '#ffd966'))
  line(g, -84, -104, -17, -104, pine, 5)
  line(g, -48, -122, -48, -104, pine, 4)
  for (const s of [-1, 1]) place(g, -50 + 38 * s, -107, () => {
    box(g, 0, 0, 19, 62, '#227162', 3, pine, 2)
    for (let i = 0; i < 7; i++) line(g, 2, 7 + i * 7, 17, 7 + i * 7, '#5e9b68', 3)
  }, s, 0, 1)
  box(g, -101, -43, 105, 10, walnut(g, -43, 10), 3)
  shopWindow(g, 33, -114, 76, 62)
  canopy(g, 17, -139, 107, '#5caa7f', 26)
  cycle(g, 96, 3, .78)
  planter(g, -76, 6, .66)
  planter(g, 14, -1, .94)
  shape(g, 'M-85 -195Q5 -127 119 -168', undefined, ink, 1.8)
  for (let i = 0; i < 8; i++) {
    const t = (i + .5) / 8
    const x = -85 + 180 * t + 24 * t * t, y = -195 + 136 * t - 109 * t * t
    poly(g, [x - 7, y, x + 7, y, x + 2, y + 16], awningColors[i % 4], '#ffe6a1', .8)
  }
}

function van(g: Pen) {
  shadow(g, 1, 0, 147, ink)
  shape(g, 'M-129 -34L-127 -126Q-127 -156 -87 -156H42Q62 -156 68 -132L101 -91Q131 -89 131 -66V-30Z',
    down(g, -160, -34, '#ffeec5', '#ffd263', '#e07d36'), cocoa, 3)
  shape(g, 'M61 -127L89 -90H54V-127Z', '#226669', ink, 3)
  shape(g, 'M62 -122L80 -98H55V-122Z', '#78b3a2')
  box(g, -130, -83, 260, 53, down(g, -83, -30, '#79c591', '#2b8a78', '#125154'), 5, ink, 2)
  box(g, -133, -37, 269, 10, walnut(g, -37, 10), 4)
  box(g, -117, -115, 152, 62, '#285756', 2, '#ffdf86', 3)
  box(g, -111, -109, 139, 48, down(g, -109, -61, '#70372e', '#fd9836'))
  box(g, -117, -62, 154, 9, walnut(g, -62, 9), 2)
  for (let j = 0; j < 3; j++) coffee(g, j * 43 - 85, -62, 1)
  canopy(g, -130, -146, 177, '#de5328', 28)
  for (const x of [-77, 77]) {
    dot(g, x, -22, 23, '#213842', ink, 2)
    dot(g, x, -22, 14, '#ffdd9c', '#162738', 3)
    dot(g, x, -22, 8, '#b04d31', '#f0a046')
    dot(g, x, -22, 4, '#ffbd5e')
  }
  box(g, 117, -71, 15, 20, '#ffdb70', 4, '#a95138', 2)
  box(g, 55, -76, 16, 5, '#e9b36b', 2)
  dot(g, -40, -174, 29, paper, cocoa, 3)
  cat(g, -40, -172, .88)
  planter(g, -123, 3, .82)
}


function promenade(g: Pen) {
  const r = randomSeed(82)
  for (let k = 0; k < 4; k++) {
    place(g, k * 500 + 44, 0, () => {
      shape(g, 'M0 8Q248 113 500 4', undefined, '#422e31', 3)
      for (let j = 0; j < 15; j++) {
        const a = j / 14, x = a * 500, y = 8 + 210 * a * (1 - a) - 4 * a * a
        box(g, x - 2.5, y, 5, 15, ink)
        oval(g, x, y + 18, 5, 8, '#fffad1', '#ffad49')
        haze(g, x, y + 18, 31, 32, '#ffbd43cb')
        dot(g, x, y + 18, 3.4, '#fffece')
      }
    })
  }
  for (let j = 0; j < 34; j++) {
    const x = j * 65
    box(g, x - 4, 343, 7, 54, ink)
    dot(g, x, 344, 6, bronze(g, x - 5, 11), ink)
    for (const y of [351, 374]) {
      box(g, x, y, 66, 6, pine)
      box(g, x, y, 66, 2, '#ffbd59')
    }
  }
  box(g, 0, 387, 2100, 173, down(g, 387, 546, '#df9951', '#8c5444', '#173743'))
  for (let j = 0; j < 6; j++) {
    const w = 54 + 10 * j, h = 12 + j * 3, y = 389 + 12 * j + 1.5 * j * (j - 1)
    for (let x = -(j % 2) * w / 2; x < 2100; x += w) {
      const tone = ['#df8c55', '#d77f49', '#eaa059', '#efa956'][Math.floor(r(0, 4))]
      box(g, x + 1, y + 1, w - 2, h - 1, down(g, y, y + h, '#ffd57e', tone, '#c36e43'), 3)
      for (let k = 0; k < 9; k++) oval(g, x + r(1, w), y + r(1, h), r(.6, 3.2), .7, '#78352748')
    }
  }
  box(g, 0, 498, 2100, 62, down(g, 498, 560, '#d27c4b', '#703a38', '#1f3943'))
  for (let x = 0; x < 2100; x += 78) {
    box(g, x, 498, 76, 25, walnut(g, 498, 25), 4, '#562e2e')
    for (const k of [10, 66]) dot(g, x + k, 510, 3, bronze(g, x + k - 3, 6))
  }
  for (const x of [46, 547, 1023, 1552, 2055]) {
    place(g, x, 0, () => {
      poly(g, [-16, 386, 23, 386, -139, 495, -218, 495], '#64263050')
      shape(g, 'M-19 401L-9 225Q-9 173 -52 138L-88 67L-40 113L1 147L-2 12L24 50L13 204L62 145L99 105L56 179L12 241L19 401Z',
        across(g, -20, 28, '#703027', '#a74a25', '#753031', '#3f2b32'))
      line(g, -12, 384, 2, 155, '#f7823a', 4)
      leaves(g, 99, 91, .77, true)
      leaves(g, -57, 90, .79)
      for (let k = 0; k < 10; k++) {
        const u = r(-89, 88), v = r(-13, 116)
        leaves(g, u, v, r(.56, 1.42), k > 2)
      }
      shape(g, 'M-18 385L-6 259L-6 311L-1 273L-2 380Z', '#74312593')
      shape(g, 'M5 228L50 179L23 222L11 301Z', '#562836')
      for (const u of [-66, 33, 67]) {
        const v = r(119, 158)
        line(g, u * .53, 109, u, v, '#bc5c26', 1.3)
        for (let i = 0; i < 5; i++) oval(g, u + 8 * Math.sin(i * 2.4), v - i * 4, 8, 3.5, ['#ffdc63', '#dd652a', '#d7451e'][i % 3], undefined, 0, i * .68)
      }
      leaves(g, 12, 375, .83)
      planter(g, 46, 403, .72)
      if (x === 547 || x === 2055) cycle(g, -29, 413, .7)
    })
  }
  for (let j = 0; j < 463; j++) {
    const x = r(0, 2100), y = r(395, 498)
    if (Math.abs(Math.sin((x - 44) / 159)) < .76) oval(g, x - 33, y, r(3, 14), r(1, 3), '#67372d39', undefined, 0, -.34)
  }
  const shops = [cafe, desk, workshop, van]
  STOPS.forEach((x, i) => place(g, x, 423, () => shops[i](g)))
  for (let j = 0; j < 22; j++) leaves(g, j * 103, r(539, 591), r(.65, 1.22))
  grain(g, .055)
}

function steam(g: Pen, x: number, y: number, t: number, force: number) {
  for (let j = 0; j < 3; j++) {
    const h = j * 1.9 + t * 2
    g.beginPath()
    for (let k = 0; k < 9; k++) {
      const p = k / 8
      const u = x + (j - 1) * 6 + Math.sin(h - p * 6) * (p * 8 + 1)
      const v = y - p * (28 + force * 14)
      if (k) g.lineTo(u, v)
      else g.moveTo(u, v)
    }
    g.lineWidth = 2.1 + force
    g.strokeStyle = down(g, y, y - 31 - force * 14, '#fffedbc9', '#ffffea00')
    g.stroke()
  }
}

export const port: World = {
  title: '港口咖啡馆',
  accent: '#ffd078',
  labels: [132, 132, 134, 154],
  sky: bay,
  scenery: headland,
  deck: promenade,
  air(g, f) {
    const t = f.reduced ? 0 : f.t
    for (let j = 0; j < 14; j++) {
      const x = (j * 376 + t * 29) % 2260 - 80
      if (!visible(f, x, 41)) continue
      const y = 65 + j % 3 * 42 + Math.cos(j + t) * 18
      place(g, x, y, () => {
        shape(g, 'M-21 -7Q-10 -12 0 -2Q14 -13 24 -4Q11 -8 0 4Q-9 -5 -21 -7Z', j % 2 ? '#fffae0' : cocoa)
      }, .61, -.11, Math.sin(t * 2 + j) * .54 + .49)
    }
    for (let j = 0; j < 40; j++) {
      const x = (j * 317 + t * 6) % 2190, y = 284 + j % 9 * 9
      if (visible(f, x)) glint(g, x, y, 2.4 * (1 + Math.sin(4 * t + j)))
    }
  },
  animate(g, f) {
    const t = f.reduced ? 0 : f.t
    STOPS.forEach((x, i) => {
      if (!visible(f, x)) return
      const { light, phase, visited, pulse, hovering } = response(f, i)
      place(g, x, 423, () => {
        if (i === 0) {
          steam(g, 57, -68, t, light + pulse * 1.7)
          haze(g, 23, -79, 35 + light * 46, 32 + light * 37, '#ffe68989')
          if (visited) {
            cat(g, 2, -62 + 5 * Math.cos(phase * Math.PI * 2), .61, hovering || pulse > .3)
            for (const k of [-10, 13]) oval(g, k, -47, 5, 4, '#ffe3a2', cocoa)
          }
          glint(g, -25, -202, light * 9)
        } else if (i === 1) {
          const a = hovering && f.pointer ? Math.max(-41, Math.min(47, f.pointer.x - x)) : 8 + 36 * Math.sin(phase * 2 * Math.PI)
          const beam = down(g, -181, -85, '#fffac2cd', '#fff1ac2a')
          poly(g, [-43, -172, 0, -192, a + 46, -85, a - 53, -85], beam)
          haze(g, a, -128, 38 + 33 * light, 35 + 37 * light, '#ffe67785')
          glint(g, -19, -180, 5 + light * 8)
          if (visited) {
            place(g, 33, -131, () => shape(g, 'M-12 2L-2 11L15 -10', undefined, '#d9532c', 4), 1 + .4 * pulse)
          }
        } else if (i === 2) {
          haze(g, -46, -76, 51, 41 + light * 20, '#ffe988a2')
          oval(g, -50, -46 - 7 * light, 16, 17, '#e99858')
          cat(g, -50, -60 - 5 * light - pulse * 10, .89, hovering || pulse > .34)
          box(g, -85, -42, 72, 12, walnut(g, -43, 13))
          for (const k of [-66, -37]) oval(g, k, -46 - pulse * (k === -37 ? 16 : 1), 8, 6, '#ffd289', cocoa, 1)
          if (visited) glint(g, -44, -165, 12)
        } else {
          for (let j = 0; j < 3; j++) steam(g, j * 43 - 85, -80, t + j, light + pulse)
          haze(g, 123, -62, 14 + light * 41, 16 + light * 31, '#ffec83cf')
          if (pulse > 0) {
            place(g, -34, -167, () => {
              for (let j = 0; j < 7; j++) {
                place(g, 0, 0, () => oval(g, 0, -41 - 42 * pulse, 7, 4, '#a84524', '#ffdc92'), 1, j * .9 + phase * 3)
              }
            }, pulse)
          }
          if (visited) glint(g, -21, -189, 13)
        }
      })
    })
  },
  foreground(g, f) {
    const t = f.reduced ? 0 : f.t
    for (let j = 0; j < 24; j++) {
      const x = 87 * j - 37 * Math.sin(j + t * .62)
      if (!visible(f, x, 26)) continue
      const y = 429 + ((41 * j + 16 * t) % 149)
      oval(g, x, y, 7, 2.7, j % 2 ? '#ffb52d' : '#f97c28', '#ffe28d', .6, .75 * Math.sin(j + t))
    }
  },
}
