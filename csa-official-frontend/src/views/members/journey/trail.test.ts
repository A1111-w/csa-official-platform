import { describe, expect, it } from 'vitest'
import { trail } from './trail'
import { WIDTH, type Pen, type Sight } from './world'
import { startWalk, headTo, selectStop, sightAt, configure, discover, tick, jump, resizeView, still, objectAt } from './motion'

const route = trail([248, 735, 1428, 1822], [[0,442], [352,442], [642,354], [938,354], [1290,474], [1690,419], [WIDTH,419]], 'wood')
const sights: [Sight, Sight] = [
  { x: 519, y: 123, rx: 64, ry: 46, name: '放纸舟', result: '纸舟启程' },
  { x: 1132, y: 242, rx: 95, ry: 60, name: '亮灯', result: '岸边亮灯' },
]

describe('terrain and local encounters', () => {
  it('turns one height profile into exact Bézier draw commands', () => {
    const lines: number[][] = []
    const g = { moveTo: (...args: number[]) => lines.push(args), bezierCurveTo: (...args: number[]) => lines.push(args) }
    route.trace(g as unknown as Pen, 7)
    expect(lines[0]).toEqual([0, 449])
    expect(lines).toHaveLength(route.knots.length)
    route.knots.forEach(([x, y], i) => {
      expect(route.y(x)).toBe(y)
      expect(route.slope(x)).toBeCloseTo(0)
      expect(lines[i].slice(-2)).toEqual([x, y + 7])
    })
    for (let i = 0; i < WIDTH; i += 3) {
      expect(Math.abs(route.slope(i))).toBeLessThan(.78)
      expect((route.y(i + .001) - route.y(i - .001)) * 500).toBeCloseTo(route.slope(i), 4)
    }
    expect(route.y(-1)).toBe(442)
    expect(route.y(9999)).toBe(419)
    expect(() => trail([1, 2, 3, 4], [[0, 1], [0, 2]], 'wood')).toThrow()
  })

  it('keeps a chapter selected before the landscape is ready', () => {
    const f = startWalk()
    selectStop(f, 2)
    configure(f, route, sights)
    expect(f.station).toBe(2)
    expect(f.visited).toBe(5)
    expect(f.x).toBe(1428 - 115)
    expect(f.ground).toBe(route.y(f.x))
    expect(f.y).toBe(f.ground)
  })

  it.each([1 / 15, 1 / 30, 1 / 60, 1 / 144])('keeps feet above moving ground at %d', dt => {
    const f = startWalk(route, sights)
    resizeView(f, 402)
    headTo(f, 1932)
    for (let i = 0; i <= 2 / dt; i++) {
      if (i === Math.floor(.12 / dt)) jump(f)
      tick(f, dt, 0)
      expect(f.y).toBeLessThanOrEqual(route.y(f.x) + 1e-6)
      expect(f.x).toBeGreaterThanOrEqual(f.camera)
      expect(f.x - f.camera).toBeLessThanOrEqual(f.width)
      expect(Number.isFinite(f.y)).toBe(true)
    }
    expect(f.x).toBe(1932)
    expect(f.y).toBe(419)
    for (let i = 0; i < 3.5 / dt; i++) {
      tick(f, dt, -1)
      expect(f.y).toBeCloseTo(route.y(f.x), 5)
    }
  })

  it('distinguishes free scenery, chapter anchors and elliptical hit targets', () => {
    const f = startWalk(route, sights)
    expect(sightAt(f, 519, 125)).toBe(0)
    expect(sightAt(f, 577, 162)).toBe(-1)
    expect(sightAt(f, 1134, 241)).toBe(1)
    expect(objectAt(1428, 425, [130, 120, 100, 160], route)).toBe(2)
    expect(objectAt(735, 386, [130, 120, 100, 160], route)).toBe(-1)
    expect(objectAt(485, 121, [130, 120, 100, 160], route)).toBe(-1)
  })

  it('times the joint effect from the second arrival and never changes the open page', () => {
    const f = startWalk(route, sights)
    resizeView(f, 610)
    discover(f, 1)
    for (let i = 0; i < 120; i++) tick(f, 1 / 60, 0)
    expect(f.sights[1].near).toBe(true)
    expect(f.sights[1].hits).toBe(1)
    expect(f.duetAge).toBe(Infinity)
    discover(f, 0)
    for (let i = 0; i < 105; i++) tick(f, 1 / 60, 0)
    expect(f.duetAge).toBeLessThan(1.7)
    expect(f.sights[0].hits).toBe(1)
    expect(f.station).toBe(0)
    expect(f.visited).toBe(1)
    f.reduced = true
    still(f)
    discover(f, 1)
    expect(f.duetAge).toBe(Infinity)
    expect(f.sights[1].hits).toBe(2)
    expect(f.y).toBe(f.ground)
    expect(f.sights[1].age).toBe(Infinity)
    expect(f.sights[1].near).toBe(true)
    expect(startWalk(route, sights).sights[1].hits).toBe(0)
  })
})
