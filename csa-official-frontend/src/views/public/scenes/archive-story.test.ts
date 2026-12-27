import { describe, expect, it } from 'vitest'
import { contact, debrisMix, globe, guideAt, meteorAt, phaseAt, poseTimes, samplesPerPose, story, textureTime } from './archive-story'

describe('the archive window story', () => {
  it('hits the lit limb in a straight line before the reference starts splitting the crust', () => {
    const start = meteorAt(story.entry), hit = meteorAt(story.impact)
    const mid = meteorAt((story.entry + story.impact) / 2)
    expect(hit).toEqual(contact)
    expect(Math.hypot(hit.x - globe.x, hit.y - globe.y)).toBeCloseTo(globe.r)
    expect(mid.x).toBeCloseTo((start.x + hit.x) / 2)
    expect(mid.y).toBeCloseTo((start.y + hit.y) / 2)
    expect(debrisMix(story.entry)).toBe(0)
    expect(textureTime(story.impact)).toBe(0)
  })
  it('passes every registered rock and vortex pose in order with continuous speed', () => {
    poseTimes.forEach((t, i) => expect(textureTime(t)).toBeCloseTo(i * samplesPerPose, 7))
    for (const t of poseTimes.slice(1, -1)) {
      const leftVelocity = (textureTime(t) - textureTime(t - .001)) / .001
      const rightVelocity = (textureTime(t + .001) - textureTime(t)) / .001
      expect(Math.abs(leftVelocity - rightVelocity)).toBeLessThan(.13)
    }
    const ticks = Array.from({ length: Math.ceil((poseTimes[poseTimes.length - 1] - story.impact) * 100) }, (_, i) => textureTime(story.impact + i * .01))
    expect(ticks.every((sample, i) => i === 0 || sample > ticks[i - 1])).toBe(true)
  })
  it('stops before the zoom and carries one guide through recovery without teleporting', () => {
    expect(textureTime(6.02)).toBe(48)
    expect(textureTime(8.6)).toBe(48)
    expect(guideAt(4.22).opacity).toBe(1)
    expect(guideAt(story.still).opacity).toBe(1)
    expect(guideAt(story.period).opacity).toBe(0)
    for (let t=4.22; t<10; t+=1/60) {
      const a=guideAt(t), b=guideAt(t+1/60)
      expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeLessThan(1.6)
      expect(Math.abs(a.size-b.size)).toBeLessThan(.008)
    }
  })
  it('exposes warm rubble before the blue spiral, then settles for the still and the loop', () => {
    expect([.1, 1, 2.22, 3.59, 4.22, 6.02, story.still].map(phaseAt))
      .toEqual(['quiet','approach','impact','fragments','arrival','repair','restored'])
    expect(textureTime(story.still)).toBe((poseTimes.length - 1) * samplesPerPose)
  })
  it('keeps the original contact and peak until the transition to fully separated rocks', () => {
    expect([story.impact, 1.82, 2.04, 2.22, 2.27].map(debrisMix)).toEqual([0,0,0,0,0])
    expect(debrisMix((2.27 + 2.70) / 2)).toBeCloseTo(.5)
    expect([2.70, 3.59, 6.02, story.still].map(debrisMix)).toEqual([1,1,1,1])
    expect(debrisMix(2.271)).toBeLessThan(.0001)
    expect(debrisMix(2.699)).toBeGreaterThan(.9999)
  })
})
