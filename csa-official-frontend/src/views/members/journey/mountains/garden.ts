import type { Pen } from '../world'
import { across, at, box, clip, down, glow, line, oval, polygon, shape, type Dice } from './brush'

export function crown(g: Pen, r: Dice, x: number, y: number, w: number, h: number, colors: string[]) {
  const base: number[] = []
  for (let i = 0; i < 44; i++) {
    const a = i * Math.PI / 22, f = r(.72, 1.15)
    base.push(x + w * f * Math.sin(a), y + h * f * Math.cos(a))
  }
  polygon(g, base, colors[0])
  for (let i = 0; i < 53; i++) {
    const u = r(-1, 1), v = Math.sqrt(1 - u * u)
    const size = r(.05, .23), l = r(-1, .81)
    const t = -l - .5 * u + r(-.44, .32)
    const c = colors[t > .89 ? 3 : t > .41 ? 2 : t > -.15 ? 1 : 0]
    oval(g, x + w * u, y + h * (l * v - size * .2), w * size * .49, h * size, c, undefined, 0, r(-.31, .42))
  }
}

const pinePalette = ['#061821', '#103634', '#17605a', '#518975']
export function pine(g: Pen, r: Dice, x: number, y: number, s: number, mirror = false, bronze = false) {
  at(g, x, y, () => {
    if (mirror) g.scale(-1, 1)
    const edge = bronze ? '#fcad4f' : '#669885'
    const root = 'M-69 1 Q-11-4 -10-41 Q-6-73 -31-92 Q-74-132 -38-165 Q-20-177 0-191 Q14-205 -8-215 L-73-254 Q-99-270-70-296 L-48-305 Q-84-270-35-252 Q18-232 19-210 Q33-184-16-161 Q-56-142-18-112 Q19-85 18-48 Q16-14 53-2 L34-2 15-7 29 1Z'
    shape(g, root, across(g, -62, 26, '#825336', '#142631', '#2d302b', '#0a1b25'), '#091420', 2.8)
    clip(g, root, () => {
      for (let k = 0; k < 16; k++) {
        at(g, r(-7, 18), r(-4, 4), () => {
          line(g, 'M-60 5 C-7-13 9-46 -27-91 Q-77-138-33-165 Q35-202-11-222 L-63-254 Q-92-286 -49-300',
            k % 4 ? '#b882434e' : '#181b23', r(.9, 3.6))
        })
      }
    })
    line(g, 'M-55-1 Q-6-9-9-47 Q-11-74-37-98 Q-75-143-26-171 M-5-192 Q22-219-48-241', edge, 2.2)
    const boughs = [
      'M-20-92 Q32-121 51-113 Q95-108 148-149',
      'M-37-157 Q-72-142-102-146 Q-154-150-168-172',
      'M-11-175 Q47-191 68-180 Q128-169 176-203',
      'M8-208 Q-32-188-97-206 Q-168-228-241-209',
      'M-55-240 C-13-253-22-265 15-263 L79-258 Q116-259 123-287',
      'M-62-256 Q-126-245-175-264 Q-204-276-220-258',
      'M-58-272 Q-103-293-147-279',
    ]
    for (const b of boughs) {
      line(g, b, '#091920', 9)
      line(g, b, '#784532', 3)
      line(g, b, edge, .78)
    }
    const needles = bronze ? ['#07191d', '#173232', '#33534a', '#b28140'] : pinePalette
    for (const [a, b, w] of [[-65, -304, 91], [14, -289, 71], [-141, -289, 75], [97, -280, 87],
    [-214, -267, 87], [-119, -249, 63], [-231, -217, 86], [-145, -220, 89], [-59, -219, 56],
    [206, -216, 62], [139, -206, 81], [68, -195, 52], [-157, -172, 71], [-117, -158, 41], [148, -153, 72], [59, -126, 50]]) {
      crown(g, r, a, b, w, w * .23, needles)
      for (let j = 0; j < 4; j++) crown(g, r, a + r(-.8, .8) * w, b - w * .14, w * .32, w * .13, needles)
    }
  }, s)
}

export function crag(g: Pen, r: Dice, x: number, y: number, w: number, h: number, colors: string[], edge: string) {
  const d = 'M-1 0 L-.91-.34 -.74-.54 -.64-.56 -.5-.86 -.22-1 .21-.94 .58-.73 .69-.41 .89-.28 1 .02Z'
  at(g, x, y, () => {
    g.scale(w, h)
    shape(g, d, down(g, -1, 0, colors[1], colors[0]))
    clip(g, d, () => {
      for (let k = 0; k < 33; k++) {
        const a = r(-1, .69), b = r(-1, -.08), size = r(.02, .24)
        const sign = a < 0 ? -1 : 1
        const u = a + sign * size * 1.8
        polygon(g, [a, b, a + size, b - .05, u + .05, b + .34, u, b + .5],
          colors[a > .05 ? Math.floor(r(0, 2)) : Math.floor(r(0, 3))])
        polygon(g, [a, b, a + .02, b, u, b + .45], '#060e1e96')
      }
    })
    shape(g, 'M-1 0 L-.91-.34 -.74-.54 -.64-.56 -.5-.86 -.22-1 .18-.95 -.27-.94 -.45-.8 -.44-.76 -.63-.51 -.72-.51Z', edge)
  })
}

// Ridge, tile courses, upturned flying rafters and two sets of bracket arms.
// The roof's base is at (0,0); the shorter right slope shows the second face.
export function eaves(g: Pen, x: number, y: number, s: number, red = false) {
  at(g, x, y, () => {
    const dark = '#0c1422'
    const gold = red ? '#ffb644' : '#f3ce74'
    const top = red ? '#d64c21' : '#437378'
    const shadow = red ? '#46192a' : '#12263a'
    box(g, -85, -3, 167, 12, down(g, -4, 9, '#1b1721', '#662721', '#b85125'))
    for (const u of [-75, -57, -37, -17, 3, 23, 43, 63, 76]) {
      box(g, u - 4, 4, 9, 12, '#682728')
      box(g, u - 7, 7, 15, 4, gold)
      box(g, u - 6, 11, 13, 3, '#391c21')
      box(g, u - 2, 2, 3, 12, '#ffc76191')
    }
    const front = 'M-114-20 Q-74-9 -41-51 L24-48 Q37-29 61-17 Q86-10 111-20 Q104-7 91-2 Q19 10-91 0 Q-112-4-114-20Z'
    shape(g, front, down(g, -50, 1, top, shadow, dark), dark, 3)
    shape(g, 'M-115-20 Q-76-8-43-52 L28-49 Q25-19 55-7 Q-52 9-114-15Z', down(g, -50, -7, top, shadow))
    clip(g, front, () => {
      for (let i = 0; i < 28; i++) {
        const t = i / 27
        const u = -43 + t * 70
        const v = -112 + t * 166
        const end = -7 - 10 * (1 - t) ** 4
        g.beginPath()
        g.moveTo(u, -49)
        g.quadraticCurveTo(u + (v - u) * .33, -17, v, end)
        g.lineWidth = 3.3
        g.strokeStyle = dark
        g.stroke()
        g.lineWidth = 1.2
        g.strokeStyle = top
        g.stroke()
        oval(g, v, end + 1, 2.2, 2.1, gold, dark, .8)
      }
      for (let j = 0; j < 7; j++) {
        const u = 61 + j * 7
        polygon(g, [25, -45, u, -7], null, top, 1.8)
      }
    })
    line(g, 'M-115-20 Q-111-6-94-5 Q-45 3 56-5 Q101-2 111-20 M-42-52 L24-50 Q31-21 57-8', gold, 2)
    line(g, 'M-93 0 Q-21 6 54-1 L91-3 M-39-47 L22-45', '#ad5e28', 1.7)
    for (const [u, v] of [[-114, -19], [111, -19], [-41, -52], [24, -50]]) {
      at(g, u, v, () => {
        shape(g, 'M-3 0 L-2-5 0-11 2-5 4 0Z', gold, '#704423', .7)
        oval(g, 0, -8, 2, 2, '#ffeeb7')
      })
    }
  }, s)
}

export function pagoda(g: Pen, x: number, y: number, s: number, floors: number, red = false) {
  at(g, x, y, () => {
    const r = '#fda342'
    for (let k = 0; k < floors; k++) {
      at(g, 0, -k * 54, () => {
        box(g, -70, -64, 140, 64, down(g, -64, 0, '#1a1124', '#a24828', '#392229'))
        box(g, 33, -60, 37, 60, '#362033')
        for (let i = 0; i < 7; i++) {
          const u = -64 + i * 18
          box(g, u, -39, 11, 30, down(g, -39, -9, '#cf551f', '#fff2af', '#ff9d26'))
          box(g, u + 5, -39, 1, 30, '#944222')
          box(g, u, -29, 11, 1.4, '#773521')
          box(g, u, -20, 11, 1, '#773521')
          box(g, u - 4, -46, 2, 44, r)
          glow(g, u + 5, -24, 30, 34, '#ffa229', .43)
        }
        box(g, -85, -4, 170, 10, down(g, -4, 6, '#df7633', '#331b2b'))
        for (let u = -78; u < 79; u += 13) box(g, u, -15, 3, 16, '#351b26')
        box(g, -80, -14, 160, 2, '#6c3220')
        eaves(g, 0, -53, 1, red)
      }, 1 - k * .11)
    }
  }, s)
}
