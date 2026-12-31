import { randomSeed, STOPS, type Pen, type World } from '../world'
import { across, box, cat, clip, dot, down, glint, grain, haze, line, linear, oval, place, poly, radial, response, shadow, shape, visible } from './paint'

const candy = ['#ff828b', '#ffcc65', '#69c8bf', '#b191df']
const violet = '#534377'

function blossom(g: Pen, x: number, y: number, s: number, angle: number) {
  place(g, x, y, () => {
    const petal = down(g, -12, 1, '#fff3db', '#ffb4bb', '#e96689')
    for (let j = 0; j < 5; j++) {
      shape(g, 'M0 0C-9 -4 -6 -15 0 -10C5 -15 8 -4 0 0Z', petal)
      line(g, 0, 0, 0, -4, '#ffe4a7', .7)
      dot(g, 0, -4, .8, '#fff4cc')
      g.rotate(Math.PI * 2 / 5)
    }
    dot(g, 0, 0, 1.7, '#f8bd5d')
  }, s, angle)
}

function crown(g: Pen, x: number, y: number, size: number) {
  const r = randomSeed(586 + x)
  place(g, x, y, () => {
    shape(g, 'M-130 4Q-61 27 -7 1L50 -55L8 1Q60 -18 133 -4Q59 -9 8 14Q-56 36 -130 15Z', '#764766')
    for (let j = 0; j < 55; j++) {
      const u = r(-135, 135), v = r(-58, 26) - 13 * Math.sin(u / 34)
      dot(g, u, v, r(13, 32), down(g, v - 20, v + 29, '#ffc9c0', '#f6a1b5', '#cc7096'))
    }
    for (let j = 0; j < 85; j++) {
      const u = r(-127, 127), v = r(-55, 36) - 12 * Math.sin(u / 34)
      if (j % 3 === 0) oval(g, u - 6, v, 15, 5, '#579d8d', undefined, 0, r(-1, 1))
      blossom(g, u, v, r(.45, 1.4), r(0, 3))
    }
  }, size)
}

function studioWindows(g: Pen) {
  const r = randomSeed(87)
  box(g, 0, 0, 2100, 560, down(g, 0, 395, '#6ac7da', '#c8f4ec', '#ffedd6', '#ffcbb9'))
  for (let j = 0; j < 48; j++) {
    const x = r(0, 2100), y = r(0, 220)
    haze(g, x, y, r(22, 155), r(8, 34), '#fffff8bd')
  }
  for (let x = 20; x < 2150; x += 152) {
    const y = r(125, 256)
    const tower = r() < .32
    place(g, x, y, () => {
      box(g, -67, 0, 152, 300, down(g, 0, 137, '#fff8e2', '#fabdc2'))
      box(g, 48, 0, 37, 300, '#c5a3bb')
      poly(g, [-78, 0, -9, -49, 58, 0], '#b8859d')
      poly(g, [-9, -49, 38, -49, 93, 0, 58, 0], '#a481a9')
      for (let a = -48; a <= 32; a += 24) {
        box(g, a, 16, 15, 35, '#efd5c6', 8)
        box(g, a + 1, 19, 12, 28, '#a898b4', 7)
        box(g, a + 6, 19, 2, 30, '#fbe4d2')
      }
      if (tower) {
        box(g, 0, -60, 39, 71, '#ffefd7')
        poly(g, [-6, -60, 19, -101, 44, -60], '#cc7e95')
        dot(g, 19, -43, 10, '#fff5e0', '#c59484', 3)
        line(g, 19, -42, 16, -50, '#b5848e', 1.2)
      }
    })
  }
  for (let j = 0; j < 120; j++) {
    const x = r(0, 2100), y = r(251, 359)
    dot(g, x, y, r(19, 60), down(g, y - 33, y + 42, '#ffcfbd', '#f798b4', '#bb77a0'))
  }
  box(g, 0, 0, 2100, 560, down(g, 80, 382, '#fffce425', '#fff4df9c', '#fff2dfdc'))
  grain(g, .03)
}

function glass(g: Pen) {
  const r = randomSeed(332)
  for (let x = -60; x < 2200; x += 366) {
    place(g, x, 0, () => {
      box(g, 0, 0, 366, 388, linear(g, 0, 200, 300, 310, '#a5f2ee50', '#fffde600', '#fff8fe7a'))
      shape(g, 'M86 0H178L-43 366H-120ZM194 0H218L-4 366H-26Z', '#ffffff41')
      const rim = 'M10 386V181C10 -28 355 -28 355 181V386'
      shape(g, rim, undefined, '#659da1', 22)
      shape(g, rim, undefined, '#b8ece0', 15)
      shape(g, rim, undefined, '#fff7df', 5)
      box(g, -12, 0, 24, 385, across(g, -12, 12, '#528994', '#c2f1dc', '#fff9de', '#83b9ba'))
      for (const y of [173, 309]) {
        box(g, 0, y, 366, 10, down(g, y, y + 10, '#fffadf', '#94d3c5', '#76b5b5'))
      }
      for (const u of [88, 273]) line(g, u, 70, u, 316, '#bfe2d7', 4)
    })
  }
  box(g, 0, 337, 2100, 79, down(g, 337, 386, '#fff9e4', '#85b3ae', '#518889'))
  for (let x = 26; x < 2150; x += 240) {
    place(g, x, 337, () => {
      for (let j = 0; j < 14; j++) {
        const y = r(-94, -33), u = r(-46, 46)
        line(g, 0, -12, u, y, '#628977', 2)
        oval(g, u, y, 9, 26, j % 2 ? '#69b79e' : '#9edcc0', undefined, 0, u / 42)
        if (j % 3 === 0) blossom(g, u, y, .9, u)
      }
      box(g, -25, -38, 50, 38, across(g, -25, 25, '#cca7b6', '#fff0d5', '#fad5bd'), 9)
      box(g, -29, -42, 58, 10, '#ffe6d9', 4)
    })
  }
  for (let x = 0; x <= 2100; x += 365) crown(g, x, -6, 1.12)
  for (let j = 0; j < 6; j++) {
    const x = j * 365
    place(g, x, 0, () => {
      shape(g, 'M0 18Q182 120 365 18', undefined, '#b3776f', 2)
      for (let k = 0; k < 11; k++) {
        const a = (k + .5) / 11
        place(g, a * 365, 18 + 204 * a * (1 - a), () => {
          poly(g, [-13, 0, 13, 0, 2, 32], candy[k % 4], '#fff6e3', 1.5)
          poly(g, [-13, 0, 0, 0, 2, 32], '#ffffff40')
        }, 1, Math.atan((1 - a * 2) * .55))
      }
    })
  }
  for (let x = 82; x < 2100; x += 450) {
    poly(g, [x, 0, x + 149, 0, x - 50, 384, x - 337, 384], down(g, 0, 384, '#fffde084', '#fffde014'))
    haze(g, x + 60, 48, 140, 210, '#fffedda8')
  }
  grain(g, .03)
}

function books(g: Pen, x: number, y: number, width: number, count: number) {
  place(g, x, y, () => {
    for (let i = 0; i < count; i++) {
      const u = -width / 2 - (i % 2) * 9, v = -18 - 18 * i
      const c = ['#4eaaa8', '#ed7890', '#8a78bc'][i % 3]
      box(g, u, v, width, 18, c, 4)
      box(g, u + 8, v + 3, width - 10, 11, down(g, v, v + 14, '#b47982', '#fff5dc', '#edbd99'), 1.5)
      line(g, u + 8, v + 9, u + width - 4, v + 9, '#d3a187', .7)
      box(g, u, v, 25, 17, c, 4)
      box(g, u + 5, v + 2, 15, 2, '#fff8d477')
      if (i === 1) poly(g, [u + 46, v + 9, u + 57, v + 9, u + 58, v + 31, u + 52, v + 26, u + 46, v + 31], '#ffbb5d')
    }
  })
}

function pearl(g: Pen, x: number, y: number, size: number, color: string) {
  dot(g, x, y, size, radial(g, x - size * .32, y - size * .46, size * 1.5, '#fffbe7', color, '#965790'), '#fff8decc', 1)
  oval(g, x - size * .3, y - size * .4, size * .25, size * .14, '#ffffffdf', undefined, 0, -.6)
}

function milkTea(g: Pen, x: number, y: number) {
  place(g, x, y, () => {
    shadow(g, 0, 0, 25)
    line(g, 4, -49, 17, -104, '#864679', 8)
    line(g, 2, -49, 15, -104, '#ff9cc0', 2)
    shape(g, 'M-25 -68L-19 -4Q-16 2 17 0L25 -68Z', across(g, -25, 25, '#9470ab', '#ffcbd1', '#e699ad', '#ab79aa'), '#fff7df', 2)
    for (let j = 0; j < 9; j++) dot(g, (j % 4) * 9 - 14, -6 - Math.floor(j / 4) * 9, 4, '#5e436c')
    cat(g, 0, -39, .54)
    line(g, -19, -62, -14, -10, '#fff9f48c', 3)
    box(g, -28, -77, 56, 12, down(g, -77, -65, '#fffef2', '#ffc7be'), 5, '#ca8b89')
  })
}

function instant(g: Pen) {
  shadow(g, 0, 0, 126)
  books(g, 4, 0, 214, 3)
  milkTea(g, 122, 3)
  shape(g, 'M-90 -118Q-144 -76 -118 -22Q-112 -15 -92 -46', undefined, '#b76685', 10)
  shape(g, 'M-91 -118Q-142 -75 -118 -26', undefined, '#ffb09f', 4)
  box(g, -81, -196, 35, 19, down(g, -196, -177, '#fff3cf', '#ea6977', '#94536b'), 8)
  box(g, -95, -184, 195, 130, linear(g, -80, -180, 66, -56, '#fffad3', '#ffb4a8', '#bf5882'), 24, '#ac627a', 2)
  box(g, -96, -181, 184, 120, down(g, -183, -56, '#fffbe5', '#ffe3cd', '#cf7089'), 24, '#fff6ed', 2)
  box(g, -95, -135, 182, 74, down(g, -135, -62, '#a1ece0', '#5cc4bd', '#499097'), 20)
  box(g, -94, -124, 43, 52, across(g, -94, -51, '#ef8d8e', '#fff2bd', '#f299a3'), 12, '#cc6e86')
  for (let j = 0; j < 4; j++) line(g, -89, -117 + j * 9, -61, -117 + j * 9, '#cb6774', 2)
  box(g, -77, -169, 44, 23, '#715274', 6)
  box(g, -73, -166, 36, 16, down(g, -166, -150, '#f9dfb6', '#fffffb'), 4)
  for (let k = 0; k < 6; k++) line(g, -69 + k * 5, -165, -69 + k * 5, -151, '#efb990')
  box(g, 45, -169, 27, 25, '#815678', 6, '#fffbdb', 2)
  dot(g, 58, -156, 9, '#33234e', '#dd91a4', 1.7)
  dot(g, 55, -160, 2, '#fff5e0')
  for (let i = 0; i < 4; i++) box(g, -1 + i * 5, -179, 5, 114, candy[i])
  dot(g, 11, -108, 48, '#55335980')
  for (const [r, a, b] of [[47, '#fff6da', '#c07783'], [40, '#985a86', '#ffb8a0'], [36, '#615686', '#201d42'], [32, '#201939', '#736195'], [27, '#adf4e6', '#332150']] as const) {
    dot(g, 6, -115, r, linear(g, -18, -153, 32, -84, a, b), '#fff2ce9c')
  }
  dot(g, 6, -115, 24, radial(g, -2, -124, 31, '#8276bc', '#18244b', '#445994'))
  dot(g, 6, -115, 14, '#131b40', '#ab95ce', 1)
  oval(g, -5, -126, 10, 5, '#fffefbce', undefined, 0, -.55)
  dot(g, 15, -105, 4, '#77dfed')
  blossom(g, 64, -93, 1.36, .6)
  blossom(g, 70, -114, .76, -.3)
  box(g, -39, -186, 91, 6, '#854e72', 3)
  pearl(g, -96, -6, 16, '#ec84ab')
}

function phone(g: Pen) {
  shadow(g, 9, 0, 100)
  books(g, 92, 0, 70, 3)
  box(g, -61, -231, 141, 220, across(g, -61, 80, '#9f96df', '#723987', '#433067'), 23, violet, 2)
  box(g, -66, -232, 136, 215, linear(g, -62, -215, 53, -25, '#e0c1ff', '#654299', '#34235d'), 22, '#fff3dd', 2)
  box(g, 77, -171, 5, 27, '#ffba62', 2)
  box(g, 77, -135, 5, 20, '#ffba62', 2)
  box(g, -57, -218, 118, 185, down(g, -217, -30, '#8b79ce', '#ffd4d0', '#fff0ba'), 15)
  box(g, -18, -226, 37, 4, violet, 2)
  dot(g, 26, -224, 2, violet)
  for (let k = 0; k < 6; k++) {
    const x = -52 + 18 * k, y = -203 + Math.sin(k * .64) * 11
    poly(g, [x, y, x + 16, y + 1, x + 6, y + 14], candy[k % 4], '#fff2d6')
  }
  shape(g, 'M-57 -96V-145H-32V-165H-5V-142H19V-159H47V-127H61V-51Z', down(g, -160, -78, '#fffae8', '#ffc1ac'))
  for (const x of [-31, 19]) {
    poly(g, [x - 3, -158, x + 12, -179, x + 30, -158], '#da638b', '#fff3dc')
    for (const u of [3, 13]) box(g, x + u, -154, 7, 13, '#9c7797', 4)
  }
  for (let j = 0; j < 3; j++) {
    const x = -51 + j * 33, y = -131 + (j % 2) * 8
    box(g, x + 2, y + 3, 29, 27, '#8b638c57', 2)
    box(g, x, y, 29, 27, candy[(j + 1) % 4], 2, '#fff3da')
    box(g, x + 8, y - 3, 12, 6, '#fffbe1b8')
  }
  shape(g, 'M-26 -33V-70C-26 -110 36 -113 36 -70V-33', '#c76986', '#fffcdf', 5)
  shape(g, 'M-18 -33V-65C-18 -102 30 -97 30 -65V-33', down(g, -89, -37, '#ffac67', '#ffffdb'))
  shape(g, 'M-55 -169L-20 -217H6L-56 -124Z', '#fff8f241')
  for (let j = 0; j < 6; j++) {
    const y = -51 + j * 9
    box(g, -18 - j * 5, y, 48 + j * 7, 10, down(g, y, y + 10, '#fffde2', '#fff6da', '#e6a291', '#cb7a87'))
  }
  for (const [x, y, size] of [[-64, -24, 21], [-83, -13, 12], [90, -77, 22], [108, -64, 12]]) pearl(g, x, y, size, x < 0 ? '#eb99ab' : '#6fcece')
  blossom(g, -46, -199, 1.53, -.4)
}

function planner(g: Pen) {
  shadow(g, 11, 0, 137)
  for (const x of [-58, 55]) line(g, x, -98, x * 1.55, -1, '#b06c69', 14)
  box(g, -102, -186, 216, 154, '#b86c78', 13)
  box(g, -108, -193, 215, 154, down(g, -190, -36, '#ffccc1', '#f37f90'), 12, '#fff5de', 2)
  box(g, -100, -183, 197, 134, '#edbeae', 6)
  box(g, -100, -188, 197, 131, '#fff8e7', 6)
  for (let i = 0; i < 10; i++) {
    const x = i * 19 - 86
    dot(g, x + 2, -177, 4, '#ba6e79')
    place(g, x, -188, () => {
      shape(g, 'M-4 -6C-4 -23 6 -24 3 11', undefined, '#9a5375', 5)
      shape(g, 'M-4 -6C-4 -23 6 -24 3 9', undefined, '#ffcb63', 3)
      box(g, 1, -8, 2, 8, '#fffae8')
    })
  }
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
    const x = -92 + 26 * i, y = -155 + 22 * j
    box(g, x, y, 23, 19, i < 5 ? '#c1ece0' : '#ffd5cd', 3)
    if ((i + j) % 4 === 1) blossom(g, x + 12, y + 10, .65, i)
  }
  box(g, 42, -135, 24, 19, '#ea7191', 3)
  oval(g, 54, -124, 18, 15, undefined, '#df435f', 2.5, -.26)
  box(g, -117, -43, 237, 10, down(g, -43, -33, '#fff8ce', '#bf7f67'), 5)
  for (let j = 0; j < 5; j++) {
    const x = 109 + 4 * j, a = j * .22 - .43
    place(g, x, -5, () => {
      box(g, -5, -80 - j * 4, 10, 77 + j * 4, candy[j % 4])
      poly(g, [-5, -80 - j * 4, 0, -94 - j * 4, 5, -80 - j * 4], '#f2c47e')
      poly(g, [-2, -89 - j * 4, 0, -95 - j * 4, 2, -89 - j * 4], violet)
    }, 1, a)
  }
  box(g, 89, -58, 53, 58, across(g, 89, 142, '#479797', '#cdf6dd', '#60b7a5'), 8)
  cat(g, 115, -26, .67)
  blossom(g, -75, -43, 1.8, 1)
}

function dispenser(g: Pen) {
  shadow(g, 4, 0, 95)
  books(g, 92, 0, 61, 2)
  box(g, -73, -84, 145, 80, across(g, -73, 72, '#c94d73', '#ffa68e', '#e76788', '#a84170'), 17, '#993f69', 2)
  box(g, -83, -14, 165, 15, down(g, -14, 1, '#fff5ce', '#f08688', '#b95571'), 6)
  box(g, 4, -62, 49, 36, '#89436b', 7, '#ffd993', 4)
  box(g, 9, -57, 39, 25, down(g, -57, -31, '#40244d', '#a45080'), 5)
  const dome = 'M-49 -76C-106 -84 -113 -216 0 -216C113 -216 106 -84 49 -76Z'
  shape(g, dome, radial(g, -22, -186, 119, '#fffff6d2', '#8fe6de89', '#8a88ccaf'), '#fffee9', 4)
  const r = randomSeed(55)
  clip(g, dome, () => {
    for (let j = 0; j < 25; j++) {
      const x = r(-70, 70), y = r(-159, -84)
      pearl(g, x, y, r(14, 22), candy[j % 4])
      if (j % 3 === 0) blossom(g, x, y, .95, j)
    }
    cat(g, -16, -146, 1.14)
    shape(g, 'M-68 -180Q-40 -218 -12 -204Q-46 -186 -61 -140Q-75 -126 -68 -180Z', '#fffdf2a8')
    shape(g, 'M64 -181Q103 -124 43 -84Q77 -138 64 -181Z', '#ffffff88')
  })
  for (const y of [-85, -222]) {
    const w = y === -85 ? 74 : 49
    box(g, -w, y, w * 2, 16, across(g, -w, w, '#418e92', '#c7fbea', '#63bfb6', '#3d8293'), 8, '#ffffd4', 1.6)
  }
  pearl(g, 0, -234, 13, '#ffb648')
  for (const x of [-40, 40]) blossom(g, x, -218, 1.33, x)
  dot(g, -33, -44, 24, '#fff8d1', '#d1936a', 2)
  dot(g, -33, -44, 19, '#cd8396')
  pearl(g, 98, -49, 16, '#ffc475')
  pearl(g, -76, -8, 10, '#82d7c6')
}

function proof(g: Pen, x: number, y: number, tilt: number, kitty: boolean) {
  place(g, x, y, () => {
    box(g, -39, -41, 86, 100, '#5f355137', 3)
    box(g, -43, -51, 86, 102, '#fffdf2', 3, '#edbbac')
    box(g, -37, -44, 74, 72, down(g, -44, 28, '#87cdea', '#f6dddf', '#e69bb9'))
    dot(g, 14, -24, 12, '#ffe38e')
    shape(g, 'M-37 11L-18 -12L4 5L18 -8L37 6V28H-37Z', '#5eb9af')
    shape(g, 'M-37 18L8 7L37 14V28H-37Z', '#388f94')
    if (kitty) cat(g, -3, 9, .96)
    else {
      box(g, -10, -11, 22, 34, '#fff7dd')
      poly(g, [-17, -10, 0, -29, 18, -10], '#de678a')
      box(g, -5, 9, 9, 14, '#af7d9f', 4)
      dot(g, 0, -4, 4, '#ddb7a4')
    }
    box(g, -12, -59, 24, 17, '#ffce76cf')
    blossom(g, 29, 30, .95, tilt)
  }, .68, tilt)
}

function paperRoll(g: Pen, x: number, y: number, color: string) {
  place(g, x, y, () => {
    shadow(g, 4, 3, 59)
    shape(g, 'M-34 -26C-47 -14 -62 -7 -72 -14L-78 -6C-65 14 -43 6 -29 -5Z', color)
    box(g, -38, -31, 76, 26, color, 6)
    box(g, -38, -31, 76, 26, across(g, -38, 38, '#782c565f', '#ffffff68', '#dc9aac0d', '#6c2a5888'), 6)
    oval(g, 0, -29, 38, 11, color, '#fff9d9', 1.4)
    oval(g, 0, -29, 24, 6, down(g, -36, -23, '#7f506c', '#fadbb9'), '#fffcee', 2)
    for (let i = 0; i < 5; i++) blossom(g, i * 13 - 25, -13, .4, i)
  }, .8)
}

function floor(g: Pen) {
  const r = randomSeed(732)
  box(g, 0, 377, 2100, 183, down(g, 375, 495, '#80c4c1', '#fff1c8', '#f5cca8', '#e9a89c'))
  for (let i = -16; i <= 16; i++) {
    const x = 1050 + i * 83
    line(g, x, 377, x + i * 14, 510, '#f9f7ce83', 1.5)
  }
  for (let i = 0; i < 7; i++) line(g, 0, 381 + i * i * 3.7, 2100, 381 + i * i * 3.7, '#fffde687', 1.2)
  for (let i = 0; i < 32; i++) {
    const x = r(0, 2100)
    poly(g, [x, 377, x + r(14, 106), 377, x - 42, 501, x - 141, 501], '#fffede30')
  }
  for (let i = 0; i < 135; i++) oval(g, r(0, 2100), r(382, 504), r(1, 9), r(1, 3), '#ad548640', undefined, 0, r(-.8, .8))
  box(g, 0, 495, 2100, 65, down(g, 495, 560, '#ffedbd', '#c7827e', '#a75570', '#83486c'))
  box(g, 0, 507, 2100, 55, down(g, 507, 560, '#639795', '#5ba8a8', '#397a8d'))
  for (let i = 0; i < 46; i++) {
    const x = i * 47
    box(g, x - 24, 505, 48, 36, down(g, 504, 541, '#fff3cb', '#ffbdb7', '#df8893'), 18)
    blossom(g, x, 525, .83, 0)
  }
  for (const x of [11, 493, 993, 1516, 2006]) {
    place(g, x, 394, () => {
      shadow(g, 23, 12, 78)
      shape(g, 'M-53 9Q6 -47 46 -22L91 -6L65 9L36 -7Q19 -14 -11 14Z', down(g, -22, 13, '#cda2ee', '#895399', '#834180'))
      shape(g, 'M-53 9C7 9 -8 -85 44 -53Q62 -40 70 -18Q48 -40 33 -16L13 10Z', linear(g, -11, -59, 18, 22, '#ff9587', '#ffdbb9', '#e46d85'), '#fff0c4')
      poly(g, [-64, 13, -15, 6, 13, 19, -15, 17], '#ffca71', '#fff2c8')
    }, .81)
  }
  for (const x of [41, 1069, 2035]) {
    paperRoll(g, x, 417, '#79cfbc')
    paperRoll(g, x + 8, 397, '#ff9aab')
    pearl(g, x + 43, 404, 12, '#b4abe8')
  }
  for (const x of [554, 1552]) {
    proof(g, x - 22, 364, -.24, x === 554)
    proof(g, x + 17, 366, .14, x !== 554)
    pearl(g, x + 38, 393, 16, '#9adeca')
    pearl(g, x + 7, 400, 10, '#ed84ab')
  }
  const objects = [instant, phone, planner, dispenser]
  STOPS.forEach((x, i) => place(g, x, 421, () => objects[i](g)))
  grain(g, .045)
}

export const studio: World = {
  title: '樱花工作室',
  accent: '#ffaccf',
  labels: [115, 131, 147, 116],
  sky: studioWindows,
  scenery: glass,
  deck: floor,
  air(g, f) {
    const t = f.reduced ? 0 : f.t
    for (let i = 0; i < 58; i++) {
      const x = (i * 521 + t * 13) % 2170 - 40 + 18 * Math.sin(i + t)
      if (!visible(f, x, 20)) continue
      const y = (i * 197 + t * (17 + i % 13)) % 417
      oval(g, x, y, 4 + i % 4, 1.5 + Math.sin(i + t * 2), i % 3 ? '#f886a6c8' : '#fff8cddb', undefined, 0, i + t)
    }
  },
  animate(g, f) {
    const t = f.reduced ? 0 : f.t
    STOPS.forEach((x, i) => {
      if (!visible(f, x)) return
      const { light, pulse, visited, age, phase, hovering } = response(f, i)
      place(g, x, 421, () => {
        if (i === 0) {
          const rise = age < .76 ? 1 - Math.pow(1 - age / .76, 3) : 1
          place(g, 5, -185, () => {
            const h = 23 + 12 * light + (visited ? 30 * rise : 0)
            box(g, -39, -h, 78, h, '#fffdf0', 2, '#ba8b91')
            box(g, -34, -h + 4, 68, h - 7, down(g, -h, 0, '#b1eee3', '#ffbdcf'))
            cat(g, 0, -h * .44, h / 59, hovering || pulse > .3)
          })
          haze(g, -55, -157, 31 + 62 * light, 17 + 49 * light, '#fffae390')
          if (age < .36) {
            g.globalAlpha = Math.pow(1 - age / .36, 2)
            haze(g, -55, -157, 154, 140, '#fffde9ff')
          }
          glint(g, -6, -128, 6 + 7 * light)
        } else if (i === 1) {
          haze(g, 6, -57, 37 + light * 42, 43 + light * 31, '#fffaafd9')
          if (visited) blossom(g, 29, -96, 1.17, -.2)
          if (pulse > 0) {
            g.globalAlpha = 1 - phase
            dot(g, 7, -60, phase * 100, undefined, '#ffffd4', 4)
          }
        } else if (i === 2) {
          haze(g, 53, -125, 14 + 28 * light, 12 + 28 * light, '#fffda679')
          if (visited) {
            place(g, 53, -124, () => {
              shape(g, 'M-8 -2L-2 6L10 -8', undefined, '#fffced', 4)
            }, 1 + .8 * pulse)
          }
          glint(g, 67, -136, light * 12 + 2)
        } else {
          place(g, -33, -44, () => {
            box(g, -17, -7, 34, 14, down(g, -7, 6, '#ffffef', '#ffdb73', '#c58336'), 6)
            dot(g, 0, 0, 3, '#fff9cf')
          }, 1, light * .37 + phase * Math.PI * 2)
          if (visited) place(g, 28 + 24 * pulse, -38 + 20 * pulse, () => {
            dot(g, 0, 0, 14, '#fff7cf', '#ffc464')
            cat(g, 0, 0, .45)
          }, 1 + pulse * .65, pulse * Math.PI * 2)
          glint(g, 52, -171, 7 + 9 * light)
        }
        if (light || pulse) {
          for (let j = 0; j < 5; j++) {
            const a = j * 1.25 + .075 * t
            const size = light * (6 + 3 * Math.sin(3 * t + 2 * j)) + pulse * 6
            glint(g, (104 + phase * 17) * Math.cos(a), -119 + Math.sin(a) * 67 - 22 * pulse, size)
          }
        }
      })
    })
  },
  foreground(g, f) {
    const t = f.reduced ? 0 : f.t
    for (let i = 0; i < 13; i++) {
      const x = (i * 827 + 24 * t) % 2190 - 45
      if (visible(f, x, 15)) blossom(g, x, 467 + Math.sin(i + t) * 12 + i % 3 * 9, .4 + .28 * (i % 3), i + t * .22)
    }
  },
}
