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

const gilding = ['#633b24', '#bf8846', '#ffdd96', '#fff8d2', '#9a6033', '#502d1f', '#deab56']
const enamel = ['#13223d', '#5178a0', '#365484', '#1a365b', '#0d203e', '#071022', '#31547d']
const white = '#e7fcff'
const ice = '#98f9ff'
const gold = '#ffcf75'

function moon(g: Pen) {
  const rand = randomSeed(407)
  local(g, 934, 79)
  glow(g, 0, 0, 308, 308, '#86dcff', 0.55)
  glow(g, 0, 0, 137, 137, ice, 0.58)
  disc(g, 0, 0, 64, radial(g, -16, -15, 83, '#fffee5', '#dff7ff', '#a0d2f5', '#517eb5'), white, 1.3)
  g.clip()
  for (let i = 0; i < 72; i++) {
    const x = rand(-65, 69),
      y = rand(-63, 63),
      r = rand(1, 14)
    oval(g, x, y, r * 0.92, r * 0.7, '#79b0dd40', '#98badb5e', 0.6, rand(0, 4))
    glow(g, x + 2, y, r * 1.4, r, '#407dbc', 0.21)
  }
  for (let i = 0; i < 50; i++) {
    const x = rand(-66, 65),
      y = rand(-66, 62),
      r = rand(0.6, 6)
    disc(g, x, y, r, v(g, y - r, 2 * r, '#7ca7cc99', '#fffde85e'), '#86b5d956')
  }
  glow(g, -29, -33, 88, 93, '#fffedc', 0.61)
  g.restore()
}

function skyAtlas(g: Pen) {
  const rand = randomSeed(1709)
  rect(g, 0, 0, 2100, 560, v(g, 0, 408, '#030d2b', '#0e2d63', '#27679a', '#77c3c7', '#eebea0'))
  glow(g, 1330, 188, 536, 308, '#464bca', 0.53)
  for (let i = 0; i < 140; i++) {
    const x = rand(0, 2100)
    const y = 120 + 92 * sin(x * 0.005 - 3.5) + rand(-40, 50)
    glow(g, x, y, rand(25, 117), rand(17, 61), i % 3 ? '#55c9f7' : '#c8ace7', rand(0.035, 0.18))
  }
  for (let i = 0; i < 6400; i++) {
    const x = rand(0, 2100)
    const y = i % 2 ? rand(0, 297) : 120 + 92 * sin(x * 0.005 - 3.5) + rand(-62, 62) * rand()
    const size = rand(0.45, 1.5)
    rect(g, x, y, size, size, tint(i % 4 ? white : gold, rand(0.16, 0.81) * Math.min(1, (315 - y) / 115)))
  }
  moon(g)
  for (const coords of [
    [206, 97, 281, 72, 377, 133, 463, 81, 539, 114, 589, 68],
    [919, 78, 993, 114, 1036, 91, 1000, 34, 972, 78, 993, 114, 1091, 151, 1128, 112],
    [1257, 214, 1364, 168, 1443, 119, 1518, 145, 1591, 57, 1684, 69, 1712, 24],
    [1728, 185, 1791, 104, 1842, 131, 1890, 105, 1924, 137, 1976, 57],
  ]) {
    g.setLineDash([2, 3])
    poly(g, coords, null, '#a1deff9c')
    g.setLineDash([])
    for (let j = 0; j < coords.length; j += 2) {
      glow(g, coords[j], coords[j + 1], 13, 13, '#8ddbff', 0.69)
      spark(g, coords[j], coords[j + 1], rand(3, 8), '#fff7c0')
    }
  }
  for (let j = 0; j < 200; j++) {
    const x = rand(0, 2100),
      y = rand(158, 310)
    glow(g, x, y, rand(9, 193), rand(2, 8), '#b1ddff', 0.12)
  }
  grain(g, 0.052)
}

function peaks(g: Pen, far: boolean) {
  const rand = randomSeed(far ? 71 : 18)
  const low = far ? '#306993' : '#143862'
  const light = far ? '#7ec4d9' : '#5b93bc'
  const snow = far ? '#b4e5eb' : '#a9d6ec'
  for (let x = -55; x < 2280; x += rand(91, 256)) {
    const y = rand(157, 258) + (far ? -9 : 38)
    const w = rand(125, 238)
    const high = 386 - y
    local(g, x, y)
    poly(g, [-w, high, 0, 0, w, high], v(g, 0, high, low, '#37628b'))
    for (const s of [-1, 1]) {
      const left = s < 0
      for (let i = 0; i < 14; i++) {
        const x0 = (w * s * i) / 14,
          x1 = (w * s * (i + 1)) / 14
        const y0 = (high * i) / 14 + rand(-9, -1)
        const y1 = (high * (i + 1)) / 14 + rand(-14, 1)
        const dx = rand(-0.32, 0.6) * w * s
        const end = [x0 + dx, y1 + rand(42, 158)]
        const ink = left ? (i % 2 ? low : light) : i % 3 ? '#214877' : '#24587f'
        poly(g, [x0, y0, x1, y1, ...end, x0 + dx - 14, end[1] - 14], v(g, y0, high, ink, low))
        if (i < 7) {
          const span = rand(10, 79)
          poly(
            g,
            [x0, y0, x1, y1, x1 + dx * 0.45, y1 + span, x0 + dx * 0.31, y1 + span * 0.6, x0 - 3, y0 + 13],
            left ? snow : tint(light, 0.85),
          )
        }
      }
    }
    g.restore()
  }
}

function pine(g: Pen, x: number, bottom: number, height: number, color: string, snow = false) {
  local(g, x, bottom, 0, height / 100)
  const rand = randomSeed(Math.round(x * 18 + bottom))
  line(g, 0, -94, 0, 0, color, 3)
  for (let j = 1; j <= 10; j++) {
    const w = (j + 1) * 2.12
    const y = -101 + j * 8
    for (const s of [-1, 1]) {
      const end = y + rand(8, 18)
      poly(g, [0, y - 9, w * s * 0.73, y + 6, w * s, end, 3 * s, end - 4, 0, end + 5], color)
      if (snow && j % 3) line(g, w * s * 0.26, y - 2, w * s * 0.86, end - 4, '#9bd7ff87', 1.4)
    }
  }
  g.restore()
}

function valley(g: Pen) {
  const rand = randomSeed(219)
  peaks(g, true)
  rect(g, 0, 150, 2100, 261, v(g, 150, 232, '#9de5fa00', '#88c5ed1e', '#93c9e5', '#3978a4'))
  peaks(g, false)
  rect(g, 0, 176, 2100, 237, v(g, 176, 237, '#22477e00', '#4c89c38c', '#305581'))
  for (let j = 0; j < 3; j++) {
    const color = ['#245083', '#17365e', '#0f2547'][j]
    const base = 306 + j * 44
    for (let x = 0; x < 2120; x += rand(7, 15)) {
      const y = base + 14 * cos(x * 0.02 + j) + 19 * sin(x * 0.008 - j * 2)
      rect(g, x - 8, y, 17, 114, color)
      pine(g, x, y + 4, rand(26, 65), color)
    }
    if (j === 2) break
    for (let i = 0; i < 110; i++) {
      const x = rand(0, 2100)
      glow(g, x, base + rand(-24, 34), rand(85, 222), rand(10, 36), '#8bcff3', 0.19)
    }
  }
  for (const x of [189, 267, 569, 1011, 1095, 1510, 1777, 2005]) {
    pine(g, x, 426, rand(102, 186), '#0e2542', true)
  }
  grain(g, 0.062)
}

function parapet(g: Pen) {
  const rand = randomSeed(92)
  for (let x = -50; x < 2130; x += 104) {
    rect(g, x - 3, 333, 7, 88, h(g, x - 3, 7, ...gilding))
    for (const s of [-1, 1]) {
      local(g, x + 52, 375, s * 0.44)
      oval(g, 0, 0, 39, 15, null, '#b78d54', 1.4)
      g.restore()
    }
    disc(g, x + 52, 375, 9, '#183653', gold)
    spark(g, x + 52, 375, 7, '#e5b464')
  }
  for (const y of [331, 398]) rect(g, 0, y, 2100, 8, v(g, y, 8, ...gilding))
  for (let x = 54; x < 2130; x += 520) {
    box(g, x - 15, 325, 30, 85, 2, h(g, x - 15, 30, ...enamel), '#bb893d')
    for (const y of [322, 338, 388]) box(g, x - 18, y, 36, 8, 2, h(g, x - 18, 36, ...gilding))
    disc(g, x, 303, 16, radial(g, x, 300, 19, '#ffffdf', '#ffe595', '#c48131'), '#ffe298', 1.5)
    oval(g, x, 303, 23, 6, null, '#d49e4d', 3, -0.44)
    glow(g, x, 301, 66, 69, gold, 0.61)
    spark(g, x, 302, 14, '#fffddb')
  }
  rect(g, 0, 406, 2100, 154, v(g, 406, 154, '#294c74', '#799bb2', '#31537b', '#172947', '#071224'))
  for (let x = -210; x < 2310; x += 126) {
    line(g, x, 406, x + 0.106 * (x - 1050), 478, '#0c2042', 2.2)
    line(g, x + 2, 406, x + 0.106 * (x - 1050) + 2, 478, '#bbd9e2', 0.8)
  }
  for (const y of [407, 433, 471]) {
    line(g, 0, y, 2100, y, '#1b2a48', 1.5)
    line(g, 0, y + 1, 2100, y + 1, '#d4f6fe', 0.7)
  }
  for (let i = 0; i < 733; i++) {
    const y = rand(409, 477),
      x = rand(0, 2100)
    line(g, x, y, x + rand(1, 24), y, '#deffff43', 0.78)
  }
  rect(g, 0, 474, 2100, 16, v(g, 474, 16, ...enamel))
  rect(g, 0, 487, 2100, 5, v(g, 487, 5, ...gilding))
  for (let x = -20; x < 2150; x += 83) {
    const star = (x + 20) % 332 === 0
    box(g, x - 32, 498, 64, 93, 31, '#081731', '#43618a', 3)
    box(g, x - 25, 505, 50, 80, 25, v(g, 505, 65, '#1684a1', '#124066', '#121c40'), '#162647', 2)
    for (let n = 0; n < 3; n++) line(g, x - 14 + n * 14, 512, x - 14 + n * 14, 560, '#09182e', 4)
    line(g, x - 24, 530, x + 24, 530, '#09182e', 5)
    if (star) {
      disc(g, x, 492, 18, '#0d2448', gold, 2)
      spark(g, x, 492, 16, gold)
    }
  }
  for (const [x, height] of [
    [8, 142],
    [39, 115],
    [442, 63],
    [635, 83],
    [955, 108],
    [1017, 80],
    [1369, 71],
    [1541, 103],
    [1952, 71],
    [2092, 158],
  ]) {
    pine(g, x, 586, height, '#07152b', true)
  }
  rect(g, 0, 485, 2100, 75, v(g, 485, 75, '#050e1700', '#060d20aa'))
}

function plinth(g: Pen, y: number, w: number) {
  groundShadow(g, 0, 0, w * 1.02)
  poly(g, [-w, -8, -w * 0.61, y, w * 0.61, y, w, -8], h(g, -w, w * 2, ...enamel), '#0c1832', 2)
  for (let j = -1; j <= 1; j++) {
    line(g, j * 0.67 * w, -13, j * 0.35 * w, y + 12, '#d6b575', 2)
  }
  for (const [z, spread] of [
    [-17, w],
    [-7, w + 6],
    [y + 9, w * 0.64],
    [y - 2, w * 0.71],
  ]) {
    box(g, -spread, z, spread * 2, 8, 2, h(g, -spread, spread * 2, ...gilding), '#322536')
    oval(g, 0, z, spread, 4, h(g, -spread, spread * 2, ...enamel), '#e3b566')
  }
}

function tube(g: Pen, x: number, length: number, r: number, brass = false) {
  const colors = brass ? gilding : enamel
  box(g, x, -r, length, r * 2, 2, v(g, -r, r * 2, ...colors), '#08142d', 1.5)
  oval(g, x, 0, r * 0.24, r, v(g, -r, r * 2, ...colors))
  oval(g, x + length, 0, r * 0.24, r, v(g, -r, 2 * r, ...colors), brass ? '#ffdc9b' : '#6181ac')
  line(g, x, -r + 1, x + length, -r + 1, brass ? white : '#d6f6ff', 1.1)
}

function telescope(g: Pen) {
  groundShadow(g, 5, -1, 104)
  for (const end of [-78, 93, 7]) {
    const length = Math.hypot(109, end)
    local(g, 0, -114, -Math.atan2(end, 109))
    box(g, -9, 0, 18, length, 3, h(g, -9, 18, ...enamel), '#071121', 2)
    for (const d of [-4.5, 4.5]) rect(g, d, 6, 1.3, length - 9, '#d6cf9dae')
    for (const y of [11, length * 0.59, length - 10]) {
      box(g, -11, y, 22, 9, 2, h(g, -11, 22, ...gilding), '#211928')
      rivet(g, 0, y + 4, 1.6)
    }
    box(g, -10, length, 21, 5, 2, '#101e32')
    g.restore()
  }
  line(g, -46, -49, 57, -49, '#baa980', 3)
  rect(g, -15, -161, 30, 54, h(g, -15, 30, ...enamel))
  for (const y of [-130, -112]) box(g, -26, y, 52, 12, 3, h(g, -26, 52, ...gilding), '#101021')
  local(g, 0, -166, -0.51)
  tube(g, -120, 29, 12)
  tube(g, -127, 9, 14, true)
  tube(g, -105, 8, 14, true)
  tube(g, -93, 42, 21)
  tube(g, -86, 11, 24, true)
  tube(g, -53, 152, 33)
  tube(g, 72, 54, 39)
  for (const i of [-39, 31, 87]) {
    const width = i === 31 ? 23 : 12
    for (let j = 0; j < width; j += 2) line(g, i + j, -17, i + j + 7, 22, '#b2d2f422', 1)
  }
  for (const [x, y] of [
    [-35, 17],
    [10, 17],
    [90, 21],
  ]) {
    rivet(g, x, y, 2.1)
    rivet(g, x + 15, y, 2.1)
  }
  for (const x of [-56, -13, 68, 121]) tube(g, x, x === -13 ? 16 : 9, x > 60 ? 41 : 35, true)
  for (let k = 0; k < 12; k++) {
    line(g, 13 + k * 4, -28, 13 + k * 4, k % 3 ? -24 : -21, '#dfc793', 0.9)
  }
  for (const x of [-36, 19]) rect(g, x, -54, 6, 21, h(g, x, 6, ...gilding))
  local(g, -3, -53)
  tube(g, -51, 89, 8)
  for (const a of [-47, 30]) tube(g, a, 6, 10, true)
  g.restore()
  oval(g, 133, 0, 13, 39, '#041732', '#fff3b6', 2)
  oval(g, 135, 0, 10, 34, v(g, -34, 68, '#172849', '#286dab', '#67f0ff', '#224889'), '#f2b65c', 2)
  oval(g, 138, -11, 2, 15, '#abffffbf')
  g.restore()
  disc(g, 0, -153, 25, v(g, -178, 50, ...gilding), '#132034', 2)
  disc(g, 0, -153, 19, '#112a4d', white)
  ticks(g, 0, -153, 17, 24, 6, '#eac889')
  rivet(g, 0, -153, 7)
  line(g, 24, -153, 44, -153, '#c49860', 4)
  box(g, 39, -163, 9, 20, 2, v(g, -163, 20, ...gilding))
}

function armillary(g: Pen) {
  plinth(g, -46, 76)
  const y = -143
  local(g, 0, y)
  glow(g, 0, 0, 167, 178, '#377edf', 0.56)
  for (const s of [-1, 1]) {
    path(
      g,
      `M${s * 103} -4 Q${s * 112} 90 ${s * 35} 101L${s * 18} 97Q${s * 90} 67 ${s * 94} -4Z`,
      h(g, -104, 208, ...gilding),
      '#362437',
      2,
    )
    disc(g, s * 100, 0, 12, h(g, s * 100 - 12, 24, ...gilding), '#061128')
    rivet(g, s * 100, 0, 5, true)
  }
  disc(g, 0, 0, 91, '#101c43cd', gradient(g, -90, -90, 180, 190, gilding), 7)
  ticks(g, 0, 0, 86, 96, 9, '#ffdd90', 0, tau, 8)
  oval(g, 0, 0, 78, 41, null, '#b48951', 2, -0.97)
  oval(g, 0, 0, 78, 37, null, '#ddb972', 2, 0.94)
  line(g, -38, 78, 42, -89, '#f7d780', 3)
  disc(g, 0, 0, 37, radial(g, -18, -18, 59, white, '#47b1cf', '#1c5d9e', '#0f2257', '#071435'), '#7adcfc', 1.8)
  g.save()
  g.clip()
  for (const r of [13, 26, 34]) {
    oval(g, 0, 0, r, 37, null, '#e1ffff85', 0.7, 0.49)
    oval(g, 0, 0, 37, r, null, '#c8ffff91', 1, 0.49)
  }
  g.restore()
  glow(g, -14, -19, 47, 35, '#73edff', 0.39)
  oval(g, 0, 0, 111, 27, null, '#4b3829', 6, -0.3)
  oval(g, 0, 0, 111, 27, null, '#fcd37f', 3.6, -0.3)
  oval(g, 0, 0, 89, 71, null, '#b2eaffaa', 1.3, 0.54)
  g.restore()
}

function dome(g: Pen) {
  groundShadow(g, 0, 0, 120)
  local(g, 0, -118)
  box(g, -88, -2, 176, 110, 5, h(g, -88, 176, ...enamel), '#091730', 3)
  for (let i = -3; i < 4; i++) {
    const x = i * 23
    box(g, x - 7, 33, 14, 51, 7, '#071530', '#9a8c69')
    box(g, x - 5, 36, 10, 45, 5, v(g, 36, 45, '#fed585', '#fdb757', '#b4552f'))
    glow(g, x, 60, 20, 46, gold, 0.38)
    rect(g, x - 5, 55, 11, 3, '#21334a')
  }
  for (const s of [-1, 1]) {
    const x = s * 85
    rect(g, x - 5, 18, 10, 79, h(g, x - 5, 10, ...gilding))
    for (const y of [25, 73]) rivet(g, x, y, 2.4, true)
  }
  for (const y of [11, 91, 104]) box(g, -97, y, 194, 11, 4, h(g, -97, 194, ...gilding), '#151f32')
  const shell = 'M-95 0A95 95 0 0 1 95 0Z'
  path(g, shell, radial(g, -46, -69, 141, '#b2dee7', '#5289a9', '#254674', '#142049', '#0c1125'), '#ffeaa2', 2)
  for (let j = -3; j <= 3; j++) {
    const x = j * 29
    path(g, `M${x} -1 Q${x} -69 0 -95`, null, '#1a3868', 3)
    path(g, `M${x - 2} -1 Q${x - 2} -69 0 -95`, null, '#a3c8d4', 1)
  }
  path(g, 'M-33 0 Q-35 -65 -9 -95 L15 -95 Q52 -57 46 0Z', '#071229', '#ffdb91', 3)
  local(g, 8, -50, -0.95)
  tube(g, -31, 99, 14)
  tube(g, 44, 29, 18, true)
  oval(g, 76, 0, 5, 17, ice, white)
  g.restore()
  box(g, -101, -6, 202, 14, 5, h(g, -101, 202, ...gilding), '#11142b', 2)
  for (let i = -5; i <= 5; i++) rivet(g, i * 18, 0, 2)
  g.restore()
}

function chart(g: Pen) {
  plinth(g, -94, 58)
  local(g, 0, -94)
  box(g, -106, -7, 212, 12, 5, v(g, -7, 12, ...gilding), '#1b2232')
  for (const s of [-1, 1]) {
    g.save()
    g.scale(s, 1)
    path(g, 'M0 0 L99 -7 L91 -85 L0 -81 Z', '#83472f', '#240f1d', 3)
    for (let j = 0; j < 6; j++) {
      g.translate(0, -2.4)
      path(g, 'M0 0 Q25 -17 96 -6 L83 -80 Q30 -97 0 -75Z', '#f8e7bc', '#926d4c')
    }
    path(g, 'M5 -7 Q37 -23 89 -13 L79 -74 Q33 -92 5 -71Z', v(g, -80, 64, '#305580', '#15274e'), '#d09d52', 1.4)
    for (let i = 0; i < 5; i++) {
      line(g, 10, -17 - 12 * i, 77, -25 - 11 * i, '#ffdfa434', 1)
    }
    disc(g, 44, -48, 25, null, '#f4d082', 1.4)
    ticks(g, 44, -48, 23, 24, 4, '#ffecb1')
    oval(g, 44, -48, 23, 8, null, '#b1e4e8', 1, s * 0.9)
    line(g, 30, -63, 67, -29, '#d8edff', 1)
    spark(g, 44, -48, 8, gold)
    g.restore()
  }
  glow(g, 0, -49, 152, 100, ice, 0.26)
  g.restore()
}

function rays(g: Pen, x: number, y: number, angle: number, radius: number, power: number) {
  local(g, x, y, angle)
  poly(
    g,
    [0, -radius, 320, -radius * 2.4, 320, radius * 2.4, 0, radius],
    h(g, 0, 320, tint(ice, 0.08 + 0.35 * power), tint('#65deff', 0.12 * power), '#89eaff00'),
  )
  glow(g, 0, 0, 35, 54, ice, 0.43 + power * 0.4)
  spark(g, 3, -4, 9 + power * 13, white)
  g.restore()
}

export const lunar: World = {
  title: '月海观测站',
  accent: '#a1edff',
  labels: [125, 147, 147, 136],
  sky: skyAtlas,
  scenery: valley,
  deck(g) {
    parapet(g)
    const stations = [telescope, armillary, dome, chart]
    STOPS.forEach((x, i) => {
      local(g, x, 434)
      glow(g, 0, 8, 131, 18, '#8edbff', 0.31)
      stations[i](g)
      g.restore()
    })
    grain(g, 0.063)
  },
  air(g, f) {
    const t = time(f)
    for (let i = 0; i < 56; i++) {
      const x = (i * 409.7) % 2100,
        y = 14 + ((i * 145.6) % 195)
      if (!visible(f, x, 9)) continue
      const strength = 0.56 + 0.4 * sin(t * 1.3 + i * 4)
      spark(g, x, y, 1.8 + strength * 4, tint(white, strength))
    }
    for (const x of [45, 995, 1675]) {
      const k = (t * 0.23 + x * 0.0017) % 1
      if (k > 0.47) continue
      const u = x + 324 - k * 680,
        z = 18 + k * 315
      if (!visible(f, u, 114)) continue
      line(g, u, z, u + 105, z - 48, h(g, u, 105, tint(ice, sin(k * 6.6)), '#8ad6ff00'), 1.4)
      spark(g, u, z, 5 * sin(k * 6.6), white)
    }
  },
  animate(g, f) {
    const t = time(f)
    STOPS.forEach((x, i) => {
      if (!visible(f, x, 410)) return
      const { power, pulse, phase, aim, seen } = signal(f, i)
      const strength = 0.09 + 0.055 * sin(1.8 * t + i) + power * 0.59 + pulse * 0.74
      local(g, x, 434)
      glow(g, 8, 9, 119, 18, ice, strength * 0.65)
      if (i === 0) {
        rays(g, 118, -232, -0.51, 32, strength)
        const a = t * 0.21 + power + aim + phase * tau
        line(g, 0, -153, 15 * sin(a), -153 - 15 * cos(a), gold, 2.1)
        glow(g, 0, -153, 36, 36, ice, strength * 0.4)
      } else if (i === 1) {
        local(g, 0, -143, -0.3)
        for (let j = 0; j < 3; j++) {
          const a = t * 0.56 + (j * tau) / 3 + aim + power * 0.73 + phase * tau
          const u = 111 * cos(a),
            z = 27 * sin(a),
            r = 8 + sin(a) * 2
          const c = j === 1 ? ice : gold
          glow(g, u, z, 26, 26, c, 0.46 + strength * 0.45)
          disc(g, u, z, r, radial(g, u - r * 0.25, z - r * 0.37, r * 1.25, white, c, '#885d53', '#25244a'), c)
        }
        glow(g, 0, 0, 83, 77, ice, strength * 0.41)
        g.restore()
      } else if (i === 2) {
        rays(g, 52, -230, -0.95, 15, strength)
        for (let j = -3; j <= 3; j++) {
          glow(g, j * 23, -59, 24, 54, gold, (0.48 + 0.32 * sin(j * 2 + t * 2 + aim)) * strength)
        }
      } else {
        const marks = []
        for (let j = -3; j <= 3; j++) {
          const u = j * 26,
            z = -200 + sin(t * 1.3 + u * 0.06) * 9 - strength * 24 + aim * j * 8 - 17 * cos(j * 2)
          marks.push(u, z)
          glow(g, u, z, 21, 21, ice, 0.37 + strength * 0.35)
          spark(g, u, z, 5 + strength * 4, j % 2 ? white : gold)
          line(g, u * 0.46, -151, u, z, tint(ice, 0.15 + 0.23 * strength), 1.3)
        }
        poly(g, marks, null, ice, 1.2)
        glow(g, 0, -144, 83, 72, ice, 0.25 + 0.26 * strength)
      }
      if (seen) {
        glow(g, 0, -15, 32, 26, gold, 0.8)
        spark(g, 0, -15, 11, '#fff5aa')
      }
      g.restore()
    })
  },
  foreground(g, f) {
    const t = time(f)
    for (let i = 0; i < 24; i++) {
      const x = (i * 233 + sin(i + t * 0.34) * 21) % 2100
      if (!visible(f, x, 18)) continue
      const z = 470 + cos(i * 3 + t * 0.52) * 38
      const bright = 0.46 + 0.31 * sin(t * 1.5 + i)
      glow(g, x, z, 7, 7, ice, bright)
      disc(g, x, z, 0.9, tint(white, bright))
    }
  },
}
