import { describe, expect, it } from 'vitest'
import { projectPlanet, projectSun } from './sky-projection'
import { solarTheme } from './solar-theme'

describe('the illuminated sky follows the existing artwork', () => {
  it.each([
    [1440, 675, 1199.71, 351.09, 36.17],
    [390, 650, 327.23, 182.10, 14.22],
    [320, 608, 269.35, 170.33, 13.30],
  ])('uses the original 13:00 sun at %i × %i', (width, height, x, y, radius) => {
    const sun = projectSun(projectPlanet(width, height), solarTheme(780).framing)
    expect(sun.x).toBeCloseTo(x, 2)
    expect(sun.y).toBeCloseTo(y, 2)
    expect(sun.radius).toBeCloseTo(radius, 2)
  })
  it('keeps a cropped sun beyond the right edge on a tall tablet', () => {
    const view = projectPlanet(768, 768)
    expect(projectSun(view, solarTheme(780).framing).x).toBeGreaterThan(view.width)
  })
  it('uses the same globe position for light and keyboard input across the phone breakpoint', () => {
    const phone = projectPlanet(720, 650), desktop = projectPlanet(721, 650)
    expect(phone.mobile).toBe(true)
    expect(phone.y).toBeCloseTo(126.1)
    expect(desktop.mobile).toBe(false)
    expect(desktop.y).toBeCloseTo(234)
    expect(projectPlanet(2400, 1100).radius).toBe(111)
  })
})
