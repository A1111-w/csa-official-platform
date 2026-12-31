import { trail } from '../trail'
import { randomSeed, type Pen, type World, type WorldFrame } from '../world'
import {
  across, along, band, box, crane, dot, down, duet, gesture, glint, grain, haze,
  line, linear, oval, place, poly, radial, response, seam, shadow, shape, visible,
} from './paint'

const path = trail([319, 785, 1315, 1818], [
  [0, 464], [185, 389], [447, 389], [658, 457], [896, 457],
  [1078, 378], [1214, 416], [1453, 416], [1698, 469], [1934, 469], [2100, 421],
], 'paper')
const sights: World['sights'] = [
  { x: 553, y: 237, rx: 83, ry: 75, name: '唤起锦鲤', result: '折纸锦鲤跃过水面，翻出彩色鳞片' },
  { x: 1566, y: 255, rx: 89, ry: 72, name: '打开莲信', result: '纸莲展开，托起一封有蜡印的信' },
]

const sunX = 929
const waterline = 235
const ink = '#382241'
const paper = ['#ffcf4d', '#ff8185', '#6fbce2']
const gold = (g: Pen, x: number, w: number) => across(g, x, x + w, '#863a31', '#ffc577', '#fff1ad', '#e18a4e', '#8b3431')
const wood = (g: Pen, y: number, h: number) => down(g, y, y + h, '#bb6238', '#803a35', '#48253a')

function sunset(g: Pen) {
  const r = randomSeed(301)
  box(g, 0, 0, 2100, 560, down(g, 0, waterline, '#6b5d9a', '#c8779c', '#ffa27a', '#ffdc8d'))
  haze(g, sunX, 187, 530, 305, '#ffd67dc7')
  for (let i = 0; i < 75; i++) {
    const x = r(0, 2100), y = r(0, 170), w = r(39, 326), h = r(1, 18)
    place(g, x, y, () => {
      const c = y > 120 ? '#ffebae9e' : '#ffbb9886'
      shape(g, 'M-130 0Q-85 -3 -62 -5Q-41 -11 -15 -9Q32 -4 113 -7L78 -3L139 -1Q31 4 -130 0Z', down(g, -10, 2, '#96558221', '#e77c766d', c))
      line(g, -91, -.1, 54, 1, c, .76)
    }, w / 170, -.04, h / 11)
  }
  haze(g, sunX, 161, 142, 131, '#fff8b9f7')
  dot(g, sunX, 161, 45, '#fffbd9')
  haze(g, sunX, 157, 340, 6, '#fffdd6e3')
  for (let k = 0; k < 4; k++) {
    const points = [0, 238]
    for (let x = 0; x < 2120; x += 6) {
      const wave = Math.sin(x / 163 + k) * 17 + Math.cos(x / 48 + k) * 12 + Math.sin(x / 20 + 2.7 * k) * 5 + r(-2, 2)
      const dist = Math.min(1, Math.abs(x - sunX) / 264)
      const y = 207 + k * 8 + (wave - 57 + 11 * k) * dist
      points.push(x, y)
    }
    points.push(2112, 242)
    const fill = ['#c87578', '#a45b76', '#794767', '#4d3b60'][k]
    poly(g, points, down(g, 146, 243, fill, fill + 'be', '#ffaf799c'))
  }
  box(g, 0, waterline, 2100, 345, down(g, waterline, 411, '#ffae76', '#ce7082', '#784f7d', '#3f365f'))
  haze(g, sunX, waterline + 13, 349, 279, '#ffd77ae0')
  for (let i = 0; i < 2900; i++) {
    const y = r(0, 178), x = r(0, 2100)
    const len = r(.5, 15) * (1 + y / 89), c = r() < .5 ? '#ffd8a957' : '#492e6140'
    oval(g, x, y + waterline, len, r(.18, .65) * (1 + y / 129), c)
  }
  for (let i = 0; i < 380; i++) {
    const y = r(0, 172), x = sunX + (r() - r()) * (64 + y * .71)
    const len = r(1, 25)
    haze(g, x, waterline + y, len + 12, 4, '#fff7a736')
    oval(g, x, waterline + y, len, r(.23, 1.45), '#fff8b7b8')
  }
  grain(g, .065)
}

function lakeside(g: Pen) {
  const r = randomSeed(229)
  const towers = [241, 347, 418, 1302, 1471, 1558, 1912]
  for (const x of towers) {
    function pagoda() {
      const roof = down(g, -137, -5, '#553b65', '#553154')
      line(g, 0, -132, 0, 0, roof, 4)
      for (let i = 0; i < 3; i++) {
        place(g, 0, i * -33, () => {
          box(g, -21, -33, 42, 35, '#713d57')
          for (let k = -15; k < 20; k += 9) box(g, k, -24, 5, 12, '#ffbd76')
          shape(g, 'M-47 -40Q-25 -32 0 -55Q22 -32 47 -40Q41 -27 0 -28Q-39 -27 -47 -40Z', roof)
          shape(g, 'M-47 -40Q-25 -32 0 -55Q22 -32 47 -40', undefined, '#fdac73', 1.2)
        }, 1 - i * .13)
      }
    }
    const s = r(.36, 1.16)
    g.globalAlpha = .76
    place(g, x, waterline - 5, pagoda, s)
    g.globalAlpha = .19
    place(g, x, waterline + 3, pagoda, s, 0, -.82 * s)
    g.globalAlpha = 1
  }
  for (const [x, s] of [[40, 1], [1280, .86], [1512, .81]]) {
    place(g, x, waterline, () => {
      shape(g, 'M0 1Q125 -161 288 0H254Q136 -109 28 1Z', '#603853')
      shape(g, 'M0 -14Q125 -175 288 -14', undefined, '#633450', 4)
      for (let i = 0; i <= 17; i++) {
        const t = i / 17, u = 250 * t + 38 * t * t, y = -322 * t * (1 - t)
        line(g, u, y, u, y - 22, '#67405a', 3.6)
        dot(g, u, y - 23, 3.2, '#f5a763')
        if (i % 3 === 0) haze(g, u, y - 23, 11, 14, '#ffcc77a7')
      }
      shape(g, 'M0 0Q125 136 288 0H254Q136 101 28 0Z', '#44224650')
    }, s)
  }
  const trees = randomSeed(917)
  for (let x = 1; x < 2100; x += trees(4, 10)) {
    if (x > 621 && x < 1129) continue
    const height = 3 + (13 + 11 * Math.sin(.03 * x) + 4 * Math.sin(.18 * x)) * trees(.52, 1.1)
    const y = waterline + 1.6 * Math.sin(.021 * x)
    const c = down(g, y - height, y + 3, '#964d60', '#673555', '#502348')
    oval(g, x, y - 2, trees(8, 21), 5, '#532b4b')
    if (trees() < .34) {
      poly(g, [x - 5, y, x, y - height * 1.56, x + 6, y], c)
      poly(g, [x - 7, y - 4, x, y - height * 1.15, x + 8, y - 4], c)
    } else {
      oval(g, x, y - height / 2, trees(4, 13), height / 2, c)
    }
    oval(g, x, y + 8, 8, trees(4, 16), '#69325b4a')
    if (trees() < .29) {
      dot(g, x, y - 4, r(1, 2), '#ffcd75')
      haze(g, x, y - 5, 10, 8, '#ff994796')
      line(g, x, y + 5, x, y + trees(9, 33), '#ffdc8685')
    }
  }
  for (let k = 0; k < 76; k++) {
    const y = r(231, 310), x = r(0, 2100)
    oval(g, x, y, r(5, 34), r(.2, 1), '#ffdaa475')
  }
  for (let i = 0; i < 16; i++) {
    const x = r(0, 2100), y = r(271, 376)
    place(g, x, y, () => {
      oval(g, 0, 2, 54, 1, '#ffd88796')
      shape(g, 'M-36 -12Q-7 -5 43 -12L30 -1H-22Z', ink)
      shape(g, 'M-28 -11Q-1 -39 22 -11Z', '#6f3850', '#ffb774')
      box(g, -15, -16, 22, 6, '#ffbc78')
      line(g, 19, -10, 19, -38, ink, 3)
      oval(g, 20, -34, 6, 7, '#ffd277')
      haze(g, 20, -34, 25, 23, '#ffbc5bc7')
      haze(g, 20, 14, 6, 22, '#ffca78b6')
    }, r(.39, 1.1))
  }
  grain(g, .058)
}

function willow(g: Pen, x: number, y: number, scale: number) {
  const r = randomSeed(72 + x)
  place(g, x, y, () => {
    shape(g, 'M-183 -24Q-40 49 193 -26Q59 52 -153 26Z', '#472748')
    for (let j = 0; j < 36; j++) {
      const u = r(-177, 174), length = r(29, 137) + 17 * Math.cos(u * .16)
      const c = ['#4d3858', '#703950', '#bc5b55', '#eb945c', '#5e5258'][j % 5]
      place(g, u, 9 - u * u * .001, () => {
        line(g, 0, 0, -length * .28, length, '#522c47cd', 1.3)
        for (let i = 0; i < length / 9; i++) {
          oval(g, -i * 2.5 + (i % 2 ? 4 : -5), i * 9, r(2, 5), r(7, 15), c, undefined, 0, i % 2 ? -.32 : .74)
        }
      })
    }
  }, scale)
}

function jar(g: Pen, x: number, y: number, s: number) {
  const r = randomSeed(34)
  place(g, x, y, () => {
    shadow(g, 0, 0, 32, ink)
    for (let j = 0; j < 14; j++) {
      const u = r(-52, 42), v = r(-150, -78)
      line(g, -u / 3, -4, u, v, '#5f5550', 1.6)
      oval(g, u * .78 + 8, v * .78, 12, 5, '#958450', undefined, 0, -.93)
      oval(g, u * .76 - 8, v * .76, 13, 6, '#716147', undefined, 0, .75)
      for (let k = 0; k < 5; k++) {
        const a = k * 1.26
        oval(g, u + Math.cos(a) * 6, v + Math.sin(a) * 6, 5, 3.6, '#fff1cd', undefined, 0, a)
      }
      dot(g, u, v, 3.5, '#ffa34c')
    }
    shape(g, 'M-21 -61Q-34 -50 -31 -12C-27 4 25 4 29 -12Q32 -51 21 -61Z',
      across(g, -28, 31, '#ffdc94c9', '#ffc97960', '#753d5994', '#fff5ad91'), '#ffd890', 2)
    for (const v of [-63, -57, -34, -9]) oval(g, 0, v, v < -35 ? 24 : 29, 5, '#ffe4aa55', '#ffd291', 2)
    line(g, -23, -42, -24, -17, '#fff7c5', 3)
    glint(g, -24, -49, 7)
  }, s)
}

function diary(g: Pen) {
  shadow(g, 16, 1, 152, ink)
  jar(g, 104, -6, 1.13)
  for (const s of [-1, 1]) place(g, 0, 0, () => {
    shape(g, 'M0 -12L7 -147L96 -155L123 -6L7 1Z', wood(g, -23, 24), '#523146', 3)
    shape(g, 'M3 -9L9 -146L96 -155L118 -16L6 -1Z', '#d5986a', '#dda56d')
    for (let i = 0; i < 4; i++) line(g, 6, -5 - 2 * i, 118, -17 - 2 * i, '#ffedb7')
    shape(g, 'M0 -12L0 -151Q31 -174 98 -165L114 -23Q48 -32 0 -12Z',
      across(g, 0, 105, '#b16a44', '#ffdaa0', '#fff2c8', '#f3ae7b'), '#ffdda1', 1.5)
    for (let i = 0; i < 12; i++) {
      const y = -31 - 11 * i
      line(g, 9, y, 103 - i * 1.3, y - 9, '#a7656352', .8)
    }
    for (let i = 0; i < 9; i++) line(g, 8 + i * 11.1, -25 - i, 8 + i * 10, -149 - i, '#a7646852', .7)
  }, s, 0, 1)
  for (let j = 0; j < 11; j++) {
    const y = -139 + 11.5 * j
    dot(g, -7, y, 2.6, '#742e28')
    dot(g, 7, y, 2.6, '#742e28')
    place(g, 0, y, () => shape(g, 'M-7 0C-12 -8 9 -8 7 0', undefined, gold(g, -10, 18), 3))
  }
  for (let j = 0; j < 3; j++) {
    const x = j % 2 === 0 ? -56 : 59, y = -118 + 33 * j
    place(g, x, y, () => {
      box(g, -25, -11, 58, 32, '#93403258')
      box(g, -29, -16, 58, 32, down(g, -16, 17, '#fff4be', paper[j], paper[j]))
      poly(g, [18, 16, 29, 6, 29, 16], '#feefc6')
      box(g, -9, -19, 21, 7, '#f0d191aa')
    }, 1, .1 * (j - 1))
  }
  place(g, 76, -14, () => {
    box(g, -46, -6, 109, 12, down(g, -6, 6, '#adceeb', '#3b548b', '#1e2f60'), 2)
    poly(g, [-46, -6, -68, 0, -46, 6], '#ffca84')
    poly(g, [-57, -3, -68, 0, -57, 3], '#223865')
    box(g, 50, -6, 7, 12, gold(g, 50, 7))
  }, 1, -.15)
}

// Queue colors match the yellow, pink and blue notes in the member's story.
const graph = [[-62, -145], [-15, -179], [-15, -112], [41, -188], [50, -142], [39, -90]]
function memory(g: Pen) {
  shadow(g, 6, 2, 122, ink)
  for (const x of [-85, 85]) {
    box(g, x - 6, -171, 12, 152, gold(g, x - 6, 12), 5)
    dot(g, x, -174, 12, gold(g, x - 12, 24), '#673744')
  }
  dot(g, 0, -140, 103, linear(g, -66, -215, 48, -49, '#fff6af', '#da7847', '#77373f', '#ef985f'), ink, 3)
  dot(g, 0, -140, 93, radial(g, 30, -103, 122, '#974756', '#502e54', '#181937'), '#ffbf6c', 3)
  dot(g, 0, -140, 82, undefined, '#ffaf6877')
  for (let j = 0; j < 52; j++) place(g, 0, -140, () => {
    line(g, 0, -91, 0, j % 4 === 0 ? -82 : -87, '#ffce8f', 1.6)
  }, 1, Math.PI * j / 26)
  for (const [a, b] of [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5]]) {
    const [x, y] = graph[a], [u, v] = graph[b]
    line(g, x, y, u, v, '#d0794b', 4)
    line(g, x, y, u, v, '#ffd494', 1.5)
  }
  graph.forEach(([x, y], i) => {
    dot(g, x, y, 16, gold(g, x - 16, 32), '#78333c', 2)
    dot(g, x, y, 13, radial(g, x - 4, y - 8, 24, '#fffbdc', paper[i % 3], '#70334b'))
    dot(g, x - 4, y - 6, 3, '#fff9eb')
  })
  box(g, -98, -54, 196, 53, wood(g, -55, 51), 9, '#44243a', 2)
  box(g, -103, -53, 206, 6, '#ee9c5c', 3)
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 62
    box(g, x - 28, -43, 56, 34, '#512336', 3, '#d58351')
    box(g, x - 23, -40, 46, 18, paper[j])
    box(g, x - 26, -32, 52, 22, wood(g, -32, 19), 2)
    oval(g, x, -23, 9, 4, gold(g, x - 9, 18))
  }
}

function letter(g: Pen, x: number, y: number, size: number, angle = 0, color = '#fff1cb') {
  place(g, x, y, () => {
    box(g, -37, -22, 74, 44, color, 2, '#9d4642', 1.4)
    poly(g, [-37, 22, -1, -4, 37, 22], '#ffcf90', '#c67554')
    poly(g, [-37, -22, -2, 8, 37, -22], color, '#c67554')
    dot(g, 0, 7, 7, '#d54e37', '#9d312d')
    dot(g, 0, 7, 4, undefined, '#ffbf76')
  }, size, angle)
}

function files(g: Pen) {
  shadow(g, 0, 0, 129, ink)
  box(g, -77, -179, 181, 170, '#542237', 4, '#462437', 2)
  box(g, -93, -188, 184, 177, wood(g, -186, 177), 5, '#542134', 2)
  box(g, -99, -192, 196, 13, wood(g, -193, 14), 3, '#f3a555')
  box(g, -97, -14, 200, 14, wood(g, -16, 17), 5, '#663139')
  for (let j = 0; j < 26; j++) {
    const y = -173 + j * 5.7
    line(g, 94, y, 101, y - 2, '#b3534680')
    line(g, -89, y, -85, y - 1, '#ffba6244')
  }
  for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) {
    const x = (k - 1) * 56, y = -155 + j * 40
    box(g, x - 25, y - 17, 50, 32, down(g, y - 17, y + 15, '#311836', '#914639'), 1.4, '#ee8f53')
    if ((j + k) % 3 !== 1) {
      letter(g, x, y + 2, .56, Math.sin(j - k) * .12, (j + k) % 2 ? '#ffb58d' : '#fff5d4')
      box(g, x - 25, y + 11, 50, 4, '#b16d45')
    } else {
      box(g, x - 24, y - 15, 48, 28, wood(g, y - 15, 27), 2, '#d68052')
      box(g, x - 13, y - 9, 26, 16, gold(g, x - 13, 26), 2)
      box(g, x - 10, y - 6, 20, 10, '#7b3330')
      oval(g, x, y - 1, 6, 3, '#f3ba73')
    }
  }
  for (let j = 0; j < 3; j++) {
    const u = 96 + j * 11
    box(g, u, -90 - (j % 2) * 14, 12, 90 + (j % 2) * 14, across(g, u, u + 12, '#774057', paper[j], '#944551'), 2)
    for (const v of [-72, -66, -14, -9]) line(g, u, v, u + 11, v, '#ffe08c', 2)
  }
  letter(g, 71, -15, .96, -.27)
  for (let i = 0; i < 3; i++) {
    box(g, -73 + i * 3, -201 - 8 * i, 84, 9, paper[i], 3, '#ffe4a1')
    line(g, -62 + i * 3, -196 - 8 * i, 9, -196 - 8 * i, '#fff0c3', 3)
  }
  place(g, 49, -193, () => {
    box(g, -20, -17, 40, 17, gold(g, -20, 40), 4)
    box(g, -10, -43, 20, 28, wood(g, -43, 26), 9)
    oval(g, 0, -42, 17, 12, wood(g, -54, 24), '#ffbb68')
  })
}

function mailbox(g: Pen) {
  shadow(g, 3, 0, 105, ink)
  const red = across(g, -68, 67, '#962645', '#ff8050', '#eb4d35', '#a82735', '#69193d')
  box(g, -64, -193, 128, 186, red, 12, '#67243a', 2.6)
  for (let j = 0; j < 12; j++) line(g, -55 + j * 10, -83, -55 + j * 10, -15, '#ffbb7a54', 1.2)
  for (const y of [-24, -19, -5, -174, -193]) box(g, -70, y, 140, 8, gold(g, -70, 140), 4, '#702935', 1)
  shape(g, 'M-73 -191C-77 -250 77 -250 73 -191Z', red, '#772038', 3)
  oval(g, 0, -190, 81, 9, red, '#ffc573', 2)
  box(g, -13, -244, 26, 13, gold(g, -13, 26), 4)
  dot(g, 0, -249, 10, gold(g, -11, 22), '#863939', 2)
  box(g, -54, -155, 108, 27, '#3c1934', 7, '#ffb65f', 4)
  box(g, -57, -160, 114, 9, gold(g, -57, 114), 5)
  box(g, -38, -111, 76, 76, '#b83436', 6, '#ef9750', 2)
  dot(g, -24, -71, 4, '#ffce79', '#953e31')
  crane(g, 4, -68, 1.15, .1)
  letter(g, 78, -25, 1.03, -.25)
  letter(g, 94, -17, .88, .13, '#ffac72')
  letter(g, -64, -14, .79, -.18)
}

function paperHills(g: Pen) {
  const r = randomSeed(495)
  for (let x = -112; x <= 2140; x += 112) {
    const y = path.y(x), peak = r(84, 146), lean = r(21, 76)
    if (sights.some(s => Math.abs(s.x - x - lean) < 129)) continue
    place(g, x, y, () => {
      poly(g, [-30, -25, lean, -peak, 159, -16], linear(g, 26, -peak, 73, -35, '#fff0ac', '#e67458', '#893a58'), '#ffd88e')
      poly(g, [lean, -peak, lean + 19, -22, 159, -16], '#7a395d')
      poly(g, [lean, -peak, lean + 45, -72, 159, -16], '#bc5060')
      poly(g, [lean, -peak, lean - 18, -72, -30, -25], '#f6a969')
      line(g, lean, -peak, lean + 16, -27, '#ffe78d')
      for (let k = 0; k < 6; k++) line(g, lean + 21 + k * 5, -89 + k * 6, lean + 23 + k * 6, -72 + k * 6, '#ffdca573', .7)
    })
  }
  for (let j = 0; j < 140; j++) {
    const x = 2100 * r(), y = path.y(x) - r(37, 100)
    oval(g, x, y, r(5, 22), r(.3, 1.05), '#ffcc8677')
  }
  for (const x of [26, 106, 437, 675, 992, 1164, 1428, 1710, 2040]) {
    const y = path.y(x) - 63
    place(g, x, y, () => {
      for (let i = 0; i < 4; i++) {
        const u = r(-46, 42), v = r(-22, 11)
        oval(g, u, v, 22, 5, '#58314f', '#ffb36c')
        line(g, u - 6, v, u - 23, v - 3, '#ffc987')
      }
      shape(g, 'M-25 -21L-9 -15L-8 -34L1 -22L8 -35L11 -17L27 -25L12 -7L-11 -7Z',
        down(g, -34, -8, '#ffe2aa', '#ed815f', '#ae3655'), '#ffd99c', 1)
      line(g, -16, 4, 14, 4, '#fff7b9')
    })
  }
}

function journalRoad(g: Pen) {
  const r = randomSeed(543)
  // Each sheet is a real folded facet. The upper seam is the continuous
  // curve the character follows and the outer pages open into a concertina.
  band(g, path, -45, 236, '#4a2441')
  for (let x = -3; x < 2100; x += 82) {
    const y = path.y(x), u = x + 82, v = path.y(u)
    const h = r(115, 219), k = x + r(16, 68)
    const fold = Math.max(y, v) + h
    const color = ['#a54668', '#c9505f', '#c97a52', '#b36093'][Math.floor(r(0, 4))]
    poly(g, [x - 2, y + 23, u + 2, v + 23, k, fold], linear(g, x, y + 32, k, fold, '#ffd580', color, '#412846'))
    poly(g, [x, y + 36, x + 23, y + 63, k, fold], '#78345498')
    poly(g, [u, v + 29, k, fold, u, fold + 42], '#ee705256')
    line(g, u, v + 37, k, fold, '#ffdc7b9e', 1.2)
    line(g, u - 4, v + 38, k - 4, fold, '#ffce6881')
  }
  band(g, path, -45, 56, '#7b3542')
  band(g, path, 43, 55, '#ffb063')
  seam(g, path, 51, '#963f46', 1.7)
  seam(g, path, 48, '#ffe7ac', 3)
  band(g, path, -48, 39, across(g, 0, 2100, '#f0ae7c', '#ffe9a5', '#ffc77e', '#ffdc98', '#f6a677'))
  seam(g, path, -46, '#fff7b7', 4.7)
  seam(g, path, -34, '#e581494b', 15)
  seam(g, path, 29, '#aa3b42ab', 2)
  for (let i = 0; i < 7; i++) seam(g, path, -39 + i * 11, '#b4504160', .74)
  for (let x = -5; x < 2120; x += 30) {
    const dx = (x - 1050) / 80
    line(g, x, path.y(x) - 44, x + dx, path.y(x + dx) + 36, '#bd53614d', .85)
  }
  for (let x = 44; x < 2110; x += 270) {
    const c = paper[Math.floor(r(0, 3))]
    along(g, path, x, 34, () => {
      poly(g, [-35, -21, 22, -21, 36, 62, 7, 45, -15, 65], '#7c2a4696')
      poly(g, [-36, -22, 20, -22, 30, 52, 3, 36, -24, 57], c, '#b56249')
      line(g, -30, -21, -20, 51, '#fff8c6bf', 2)
      line(g, 16, -21, 24, 45, '#fff8c6bf', 2)
      dot(g, -5, 6, 15, '#ab3546', '#ffc67e', 2)
      dot(g, -5, 6, 10, '#c04e40', '#ffba62')
      glint(g, -5, 6, 7, '#ffde81')
    })
  }
  for (let x = 103; x < 2180; x += 270) {
    for (let j = 0; j < 8; j++) along(g, path, x + j * 19, 36, () => {
      dot(g, 0, -6, 4.4, '#8e5238')
      shape(g, 'M0 -6C-17 -10 -16 21 1 20', undefined, '#643341', 5)
      shape(g, 'M0 -6C-16 -10 -15 18 1 19', undefined, gold(g, -10, 12), 3.4)
    })
  }
}

function pier(g: Pen) {
  const r = randomSeed(898)
  for (let j = 0; j < 6; j++) willow(g, 30 + 423 * j, -6, j % 2 ? .59 : .89)
  paperHills(g)
  journalRoad(g)
  for (const x of [54, 920, 1064, 2016]) {
    place(g, x, path.y(x) - 36, () => {
      shadow(g, 0, 0, 55, ink)
      box(g, -6, -167, 12, 167, across(g, -6, 6, '#ffb369', '#96524b', ink))
      box(g, -24, -18, 48, 22, wood(g, -18, 21), 4)
      box(g, -9, -160, 69, 8, gold(g, -9, 70), 4)
      box(g, 41, -158, 2, 24, ink)
      oval(g, 42, -104, 21, 30, radial(g, 35, -106, 32, '#fff6ba', '#ff9254', '#ae2741'), '#ab2a35')
      for (let i = 0; i < 8; i++) {
        const y = -124 + i * 6
        const dx = 21 * Math.sqrt(1 - ((y + 104) / 30) ** 2)
        line(g, 42 - dx, y, 42 + dx, y, '#8c352f61')
      }
      for (const y of [-135, -80]) box(g, 32, y, 20, 6, ink, 2)
      line(g, 42, -74, 42, -58, '#ea603d', 3)
      jar(g, -28, 4, .63)
      haze(g, 42, -104, 78, 75, '#ffc06680')
    }, r(.76, 1.13))
    haze(g, x + 45, path.y(x) - 13, 100, 32, '#ffbb5968')
  }
  const parcels = [diary, memory, files, mailbox]
  path.stops.forEach((x, i) => place(g, x, path.y(x) - 19, () => parcels[i](g)))
  for (let j = 0; j < 11; j++) {
    const x = j * 211 + 14
    place(g, x, 568, () => {
      for (let k = 0; k < 28; k++) {
        const a = r(-1.25, 1.25), h = r(17, 88), w = r(2, 8)
        oval(g, Math.sin(a) * h * .53, -Math.cos(a) * h * .48, w, h * .55, k % 3 ? '#251c36' : '#482543', '#c6664e', .4, a)
      }
      for (let j = 0; j < 9; j++) {
        const u = r(-58, 58), v = r(-53, -6)
        dot(g, u, v, r(1, 4), j % 2 ? '#fa885e' : '#ffcb7e')
      }
    }, r(.65, 1.44))
  }
  grain(g, .058)
}

function koi(g: Pen, t: number, color: string) {
  const sway = Math.sin(4.2 * t)
  place(g, -38, 1, () => {
    poly(g, [1, 0, -34, -30, -58, -38, -44, -4, -11, 6], '#ffd399', '#feecb8')
    poly(g, [1, 0, -58, -38, -44, -4], color)
    poly(g, [-2, -5, -27, 5, -49, 37, -15, 21], '#ffedb6', '#fcba7a')
    poly(g, [-2, 0, -47, 35, -15, 21], color)
  }, 1, .27 * sway)
  poly(g, [-34, -14, -21, -38, 13, -26, 28, -16], color, '#ffe29a')
  poly(g, [-34, -14, -21, -38, -9, -21], '#ffe1a8')
  shape(g, 'M-46 1Q-15 -32 34 -23Q64 -15 70 0Q51 34 -4 23Q-31 15 -46 1Z',
    down(g, -27, 24, '#ffbd62', color, '#feecd0'), '#ffe9ad', 1.8)
  shape(g, 'M-43 1Q-5 17 24 11L65 4Q52 26 12 25Q-15 24 -43 1Z', '#fff7d5')
  poly(g, [-41, 0, -10, -20, -16, 11], '#fff7d6b8')
  for (let j = 0; j < 5; j++) {
    const x = -14 + j * 9
    for (let k = 0; k < 3; k++) {
      const y = -12 + k * 9
      place(g, x + k % 2 * 3, y, () => shape(g, 'M2 -4Q-6 0 2 5', undefined, '#fff8b8b0', 1.6))
    }
  }
  poly(g, [27, -22, 42, -19, 32, 5, 26, 19, 16, 11], '#fff7d4')
  poly(g, [8, 5, 26, 3, -6, 34 + 4 * sway, -16, 14], color, '#ffedca')
  poly(g, [14, 5, 26, 3, -6, 34 + 4 * sway], '#ffbc5d')
  dot(g, 50, -6, 6, ink, '#fff3bf', 2)
  dot(g, 52, -8, 2, '#fffff6')
  shape(g, 'M56 6Q68 3 79 11', undefined, '#ffdfa2', 2)
}

function ripples(g: Pen, y: number, t: number, pulse: number) {
  haze(g, 0, y + 2, 113, 19, '#60204b96')
  for (let j = 0; j < 4; j++) {
    const u = (.12 * t + j * .25) % 1
    oval(g, 0, y + u * 16, 38 + 85 * u + pulse * 21, 6 + 8 * u, undefined, j % 2 ? '#ffecb496' : '#fff4c0c1', 1.45)
  }
}

function swim(g: Pen, f: WorldFrame, t: number) {
  const { x, y } = sights[0]
  if (!visible(f, x, 142)) return
  const { hits, pulse, focus, u } = gesture(f.sights[0], f.reduced, 2.8)
  const color = ['#e95633', '#e82948', '#259eb8', '#f39a17'][hits % 4]
  const hop = 87 * pulse
  const a = Math.sin(t * 1.61) * .095 - Math.sin(u * Math.PI * 2) * .63
  const dx = 8 * Math.cos(t * 1.85) - 37 * Math.sin(u * Math.PI * 2)
  place(g, x, y, () => {
    ripples(g, 55, t, pulse)
    g.save()
    g.globalAlpha = .35 * (1 - .56 * pulse)
    place(g, dx, 78 + 9 * pulse, () => koi(g, t, color), .82, -.12 * a, -.26)
    g.restore()
    haze(g, 0, 8 - hop, 103 + 24 * focus, 72, '#ffd87f8f')
    place(g, dx, 7 - hop + Math.sin(2 * t) * 4, () => koi(g, t, color), 1.04 + .09 * focus, a)
    if (hits) {
      for (let i = 0; i < Math.min(hits, 2); i++) {
        place(g, 56 - i * 114 + 14 * Math.sin(t + i), 38 - 20 * pulse, () => koi(g, t + i, '#ff9152'), .36, -.15 + i * .23)
      }
    }
    if (pulse) for (let k = 0; k < 14; k++) {
      const v = (k / 13 - .5) * 2
      const h = .43 + Math.abs(Math.cos(k)) * .71
      oval(g, v * 112 * pulse, 53 - hop * h, 2.6, 5 * pulse, '#fff5c6', undefined, 0, v)
    }
  })
}

function lily(g: Pen, f: WorldFrame, t: number) {
  const { x, y } = sights[1]
  if (!visible(f, x, 160)) return
  const { hits, focus, pulse, progress } = gesture(f.sights[1], f.reduced, 2.31)
  const opened = hits ? progress : 0
  const c = hits % 2 ? '#dc4569' : '#fd8962'
  place(g, x, y + Math.sin(1.63 * t) * 3, () => {
    ripples(g, 60, t, pulse)
    for (const s of [-1, 1]) {
      oval(g, s * 35, 58, 63, 12, '#30595f', '#ffc675', 1.7)
      line(g, s * 35, 58, s * 88, 60, '#759469', 2)
    }
    haze(g, 2, -7, 99 + focus * 48, 107, hits ? '#ffef9dd9' : '#ffbc6ace')
    for (const side of [-1, 1]) {
      place(g, 0, 49, () => {
        for (let k = 0; k < 3; k++) {
          const turn = .1 + .34 * k + .58 * opened + .12 * pulse
          place(g, 0, 0, () => {
            shape(g, 'M0 0Q-44 -48 -9 -94L0 -115L18 -77Q48 -37 0 0Z', down(g, -115, 0, '#fff7c2', c, '#b22b59'), '#ffce88', 1.7)
            shape(g, 'M0 0L0 -115L18 -77Z', '#fff6c476')
            shape(g, 'M0 0L12 -70L-1 -31Z', '#98265297')
          }, 1.12 - .08 * k, turn)
        }
      }, side, 0, 1)
    }
    if (hits) {
      halo(g, 0, 15 - 55 * opened - 51 * pulse, 28)
      letter(g, 0, 21 - 58 * opened - pulse * 42, 1.05 + .18 * pulse, -.18 + .12 * Math.sin(t))
      crane(g, 12, 5 - 85 * opened - pulse * 72, .92, .43 * Math.sin(t * 4.3), true)
    }
    for (let j = -2; j <= 2; j++) {
      place(g, j * 12, 54, () => shape(g, 'M0 0Q-40 -8 0 -60Q41 -10 0 0Z',
        down(g, -60, 0, '#fff5c5', c, '#db475a'), '#ffb692', 1.6), .91, j * (.59 + .16 * opened))
    }
    glint(g, -7, 28, 8 + 7 * focus)
  })
}

function halo(g: Pen, x: number, y: number, r: number) {
  haze(g, x, y, r * 1.9, r * 1.9, '#ffea97b4')
  dot(g, x, y, r, undefined, '#fff6b680', 1.8)
}

function craneMoon(g: Pen, f: WorldFrame, t: number) {
  const { active, first, u, pulse } = duet(f, 5.1)
  if (!active) return
  const x = sights[first ? 0 : 1].x
  const rise = 1 - (1 - u) ** 7
  // The sunlit mountain layers become a violet silhouette. The paper moon
  // and its flock unfold above the object that completed the pair.
  box(g, f.camera, 0, f.width, 465, down(g, 0, 458, '#26184998', '#c03f683e', '#ee834100'))
  place(g, x, 120 - 17 * pulse, () => {
    const r = 49 + 28 * rise
    halo(g, 0, 0, r + 7)
    dot(g, 0, 0, r, radial(g, -12, -18, r * 1.45, '#fffceb', '#ffedac', '#f9b576'), '#fff19d', 2)
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * .073 + u * Math.PI
      const radius = 32 + rise * 76
      crane(g, Math.cos(a) * radius, Math.sin(a) * radius, .92 + .14 * pulse, .25 * Math.sin(t * 2.9 + i), i % 3 === 0, a + 1.32)
    }
    crane(g, 0, 10, 1.38 + 1.18 * rise, Math.sin(t * 3) * .48, false, -.09)
    for (let i = 0; i < 19; i++) {
      const y = 150 + i * 4.5
      oval(g, 38 * Math.sin(t + i * 2.41), y, 26 + 12 * Math.sin(i + t), 1, '#fffba58c')
    }
  })
  for (let i = 0; i < 26; i++) {
    const u = (i * 478 + 5 * t) % 2210 - 60
    if (!visible(f, u, 40) || Math.abs(u - x) < 127) continue
    const y = 354 - (i * 117 + 23 * t) % 397
    place(g, u, y, () => {
      haze(g, 0, 0, 37, 40, '#ffc873ae')
      shape(g, 'M-12 -19Q0 -25 12 -19L7 15H-6Z', down(g, -21, 15, '#dc4d42', '#ff8c43', '#fff1a7'), '#ffc06b')
      line(g, 0, -17, 0, 12, '#ffd787')
      oval(g, 0, 15, 6, 2, '#953839')
      glint(g, 0, 10, 6)
    }, .47 + i % 4 * .23, .12 * Math.sin(i + t))
  }
}

export const post: World = {
  trail: path,
  sights,
  duet: '千羽映月',
  title: '纸鹤手帐',
  accent: '#ffbf8e',
  labels: [91, 137, 96, 131],
  sky: sunset,
  scenery: lakeside,
  deck: pier,
  air(g, f) {
    const t = f.reduced ? 0 : f.t
    craneMoon(g, f, t)
    const reflection = sunX + (f.camera + f.width / 2 - 1050) * .68
    for (let i = 0; i < 24; i++) {
      const x = reflection + Math.sin(i * 99) * 72
      const y = waterline + (i * 43) % 148 + Math.sin(t * .4 + i) * 3
      const lit = 1 + Math.sin(t * 3 + i * i)
      glint(g, x, y, lit * 3.5, '#fffbcd')
      oval(g, x, y, lit * 11, .5, '#fff6b4b7')
    }
    for (let i = 0; i < 13; i++) {
      const x = (i * 371 + t * (23 + i % 3)) % 2320 - 110
      const y = 68 + 92 * Math.sin(i * 31) + 55 + Math.sin(1.3 * t + i) * 11
      if (!visible(f, x, 50)) continue
      const gap = Math.min(Math.abs(x - sights[0].x), Math.abs(x - sights[1].x))
      g.globalAlpha = Math.max(0, Math.min(1, (gap - 88) / 75))
      if (i % 3 === 1) letter(g, x, y, .5 + .13 * Math.sin(i), -.16 + .13 * Math.cos(t + i))
      else crane(g, x, y, .56 + i % 4 * .14, Math.sin(i + t * 2.8), false, -.12)
    }
    g.globalAlpha = 1
    swim(g, f, t)
    lily(g, f, t)
  },
  animate(g, f) {
    const t = f.reduced ? 0 : f.t
    path.stops.forEach((x, i) => {
      if (!visible(f, x, 230)) return
      const { light, phase, visited, pulse, hovering } = response(f, i, path)
      place(g, x, path.y(x) - 19, () => {
        if (i === 0) {
          const u = 42 + 88 * pulse, v = -146 - 13 * light - 88 * pulse
          haze(g, u, v, 57 + light * 10, 48, '#ffbd5aab')
          crane(g, u, v, 1.53, .2 * Math.sin(2 * t) + pulse * Math.sin(17 * t), visited, -.15)
          glint(g, -75, -115, light * 9)
        } else if (i === 1) {
          const selected = hovering && f.pointer ? Math.round((f.pointer.x - x) / 40) + 2 : (visited ? 5 : 0)
          graph.forEach(([u, v], j) => {
            const chosen = pulse > 0 ? phase >= j * .15 : j === Math.max(0, Math.min(5, selected))
            if (chosen) {
              haze(g, u, v, 25 + light * 24, 25 + light * 24, '#ffdf77e7')
              glint(g, u, v, 6 + light * 10)
            }
          })
        } else if (i === 2) {
          const y = -71 + 7 * light + pulse * 12
          box(g, -83, -91, 53, 32, '#32142c')
          letter(g, -54, y - 8 - 75 * pulse, .53 + .4 * pulse, pulse * -.4, visited ? '#ffc084' : '#fff8dc')
          box(g, -85, y, 60, 17, wood(g, y, 18), 3, '#ffb46e')
          oval(g, -55, y + 8, 7, 3, '#ffd58a')
          glint(g, -60, y + 6, light * 7)
        } else {
          const v = -140 - light * 6
          letter(g, 0, v, .9, -.07)
          box(g, -50, -139, 100, 13, '#9d3534', 6, '#f6b058')
          glint(g, 46, -154, light * 12)
          if (visited) crane(g, 10 + pulse * 118, -202 - 97 * pulse, 1.15, .15 + pulse * Math.sin(t * 15), true, -.1)
        }
        if (light > 0) {
          haze(g, 6, 5, 124, 16, '#ff9d4742')
          for (let j = 0; j < 7; j++) {
            const a = t + j
            glint(g, 120 * Math.cos(a * .9), -40 - j % 4 * 41 - 15 * Math.sin(a), light * (3 + 2 * Math.sin(a)))
          }
        }
      })
    })
  },
  foreground(g, f) {
    const t = f.reduced ? 0 : f.t
    for (let j = 0; j < 37; j++) {
      const x = j * 67 + 9 * Math.sin(j * 81 + t)
      if (!visible(f, x, 42)) continue
      const y = path.y(x) + 57 + 59 * Math.sin(j * 9 + t * .6)
      haze(g, x, y, 13, 13, '#ffd27271')
      dot(g, x, y, 1.4, '#fff2bb')
    }
  },
}
