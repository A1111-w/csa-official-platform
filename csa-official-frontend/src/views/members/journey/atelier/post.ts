import { randomSeed, STOPS, type Pen, type World } from '../world'
import { across, box, crane, dot, down, glint, grain, haze, line, linear, oval, place, poly, radial, response, shadow, shape, visible } from './paint'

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

function pier(g: Pen) {
  const r = randomSeed(898)
  for (let j = 0; j < 6; j++) willow(g, 50 + 423 * j, -6, j % 2 ? .74 : 1.16)
  for (let x = 0; x < 2400; x += 250) {
    place(g, x, 393, () => {
      shape(g, 'M0 -70Q126 16 250 -70', undefined, ink, 5)
      shape(g, 'M0 -71Q126 12 250 -71', undefined, '#d9844f', 1.6)
      box(g, -9, -80, 18, 90, across(g, -9, 9, '#b56040', '#702e40', '#301e36'), 4)
      for (const y of [-77, -70, -29]) box(g, -11, y, 22, 5, gold(g, -10, 22), 2)
    })
  }
  box(g, 0, 390, 2100, 170, down(g, 390, 560, '#aa5040', '#4a263c', '#2d2135'))
  for (let i = -18; i < 18; i++) {
    const u = i * 61 + 1050, dx = i * 13
    poly(g, [u, 390, u + 60, 390, u + dx + 73, 494, u + dx, 494], down(g, 390, 494, '#ee8b57', '#b36149', i % 2 ? '#70404a' : '#63344a'), '#502239')
    box(g, u + dx, 494, 73, 20, wood(g, 491, 23), 2)
    line(g, u + dx + 2, 493, u + dx + 71, 493, '#ffb372')
    for (let j = 0; j < 16; j++) {
      const y = r(0, 90), len = r(4, Math.min(104 - y, 67))
      const x = u + dx * y / 104 + r(2, 57)
      line(g, x, y + 390, x + dx * len / 104, y + 390 + len, j % 2 ? '#feb86e47' : '#45224343', r(.55, 1.7))
    }
    for (const off of [8, 62]) dot(g, u + dx * .94 + off, 487, 2.4, '#47223c', '#d67b53')
  }
  box(g, 0, 516, 2100, 8, wood(g, 516, 8))
  for (let j = 0; j < 13; j++) {
    const x = j * 171 + 4
    oval(g, x, 548, 18, 4, '#ed926b')
    box(g, x - 17, 516, 34, 44, across(g, x - 17, x + 17, '#914140', '#472640', '#271c34'))
    for (let k = 0; k < 3; k++) box(g, x - 20, 525 + k * 7, 40, 5, gold(g, x - 20, 40), 3)
  }
  for (const x of [51, 544, 1046, 1542, 2037]) {
    place(g, x, 401, () => {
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
    haze(g, x + 45, 423, 100, 32, '#ffbb5968')
  }
  const parcels = [diary, memory, files, mailbox]
  STOPS.forEach((x, i) => place(g, x, 423, () => parcels[i](g)))
  for (let j = 0; j < 11; j++) {
    const x = j * 211 + 14
    place(g, x, 560, () => {
      for (let k = 0; k < 28; k++) {
        const a = r(-1.25, 1.25), h = r(17, 88), w = r(2, 8)
        oval(g, Math.sin(a) * h * .53, -Math.cos(a) * h * .48, w, h * .55, k % 3 ? '#251c36' : '#482543', '#c6664e', .4, a)
      }
      for (let j = 0; j < 9; j++) {
        const u = r(-58, 58), v = r(-53, -6)
        dot(g, u, v, r(1, 4), j % 2 ? '#fa885e' : '#ffcb7e')
      }
    }, r(.47, 1.26))
  }
  grain(g, .058)
}

export const post: World = {
  title: '纸鹤手帐',
  accent: '#ffbf8e',
  labels: [132, 121, 115, 103],
  sky: sunset,
  scenery: lakeside,
  deck: pier,
  air(g, f) {
    const t = f.reduced ? 0 : f.t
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
      if (i % 3 === 1) letter(g, x, y, .5 + .13 * Math.sin(i), -.16 + .13 * Math.cos(t + i))
      else crane(g, x, y, .56 + i % 4 * .14, Math.sin(i + t * 2.8), false, -.12)
    }
  },
  animate(g, f) {
    const t = f.reduced ? 0 : f.t
    STOPS.forEach((x, i) => {
      if (!visible(f, x, 230)) return
      const { light, phase, visited, pulse, hovering } = response(f, i)
      place(g, x, 423, () => {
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
      const y = 469 + 74 * Math.sin(j * 9 + t * .6)
      haze(g, x, y, 13, 13, '#ffd27271')
      dot(g, x, y, 1.4, '#fff2bb')
    }
  },
}
