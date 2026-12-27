import { expect, it } from 'vitest'
import { createCursorSparks, feedbackBounds } from './sky-feedback'

it('stores a short curved path through a pointer turn and clears it once the effect fades', () => {
  const sparks = createCursorSparks()
  sparks.aim(90, 120)
  for (let frame = 0; frame < 12; frame++) sparks.advance(1 / 60)
  sparks.aim(240, 80)
  for (let frame = 0; frame < 6; frame++) sparks.advance(1 / 60)
  const halfTurn = sparks.state.trail.x.position
  expect(halfTurn).toBeGreaterThan(150)
  expect(halfTurn).toBeLessThan(240)
  sparks.aim(170, 240)
  for (let frame = 0; frame < 33; frame++) sparks.advance(1 / 60)
  const trail = sparks.state.trail
  expect(trail.points.length).toBeGreaterThan(8)
  expect(trail.points.length).toBeLessThanOrEqual(15)
  expect(trail.points[0].time).toBeGreaterThan(trail.time - .24)
  expect(trail.points.some(({ y }) => y !== trail.y.position)).toBe(true)
  sparks.leave()
  sparks.advance(.5)
  expect(sparks.state.opacity).toBeLessThan(.012)
  expect(trail.points).toHaveLength(0)
  sparks.reset()
  expect(sparks.state.opacity).toBe(0)
})

it('erases local marks including a fast turn and an independent touch without clearing the viewport', () => {
  const sparks = createCursorSparks()
  expect(feedbackBounds(sparks.state, [])).toEqual([0, 0, 0, 0])
  sparks.aim(800, 310)
  sparks.advance(1 / 50)
  const [, , width, height] = feedbackBounds(sparks.state, [])
  expect(width * height).toBeLessThan(26000)
  sparks.aim(160, 70)
  for (let i = 0; i < 8; i++) sparks.advance(1 / 60)
  const burst = { x: 120, y: 610, age: .4 }
  const [x, y, w, h] = feedbackBounds(sparks.state, [burst])
  expect(x).toBeLessThanOrEqual(burst.x - 120)
  expect(y + h).toBeGreaterThanOrEqual(burst.y + 120)
  for (const p of sparks.state.trail.points) {
    expect(p.x).toBeGreaterThan(x)
    expect(p.x).toBeLessThan(x + w)
    expect(p.y).toBeGreaterThan(y)
    expect(p.y).toBeLessThan(y + h)
  }
})
