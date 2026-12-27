type Meteor = { x: number; y: number; tailX: number; tailY: number; size: number; opacity: number }

const cycle = 15
const passes = [
  { at: .43, x: .19, y: .092, slope: .29, size: 1.10, mobile: true },
  { at: 3.05, x: .65, y: .055, slope: .37, size: .89, mobile: false },
  { at: 5.50, x: .12, y: .135, slope: .26, size: 1.03, mobile: true },
  { at: 5.93, x: .61, y: .060, slope: .34, size: .78, mobile: false },
  { at: 8.60, x: .65, y: .110, slope: .35, size: 1.02, mobile: true },
  { at: 10.85, x: .23, y: .056, slope: .28, size: .82, mobile: false },
  { at: 12.75, x: .49, y: .082, slope: .38, size: 1.06, mobile: true },
]

const midnightPasses = [
  ...passes,
  { at: 1.84, x: .64, y: .16, slope: .38, size: .80, mobile: true },
  { at: 4.28, x: .28, y: .055, slope: .34, size: .87, mobile: false },
  { at: 7.20, x: .17, y: .135, slope: .30, size: .94, mobile: true },
  { at: 9.62, x: .72, y: .071, slope: .30, size: .80, mobile: false },
  { at: 11.90, x: .16, y: .112, slope: .36, size: .86, mobile: true },
  { at: 13.65, x: .62, y: .082, slope: .28, size: .76, mobile: false },
]

export function meteorsAt(time: number, width: number, height: number, minute = 720) {
  const lap = Math.floor(time / cycle)
  const phase = time - lap * cycle
  // Additional trails fade in over 22:00–23:00 and fade out over 03:00–04:00.
  const midnightIntensity = Math.min(1, Math.max(0, minute / 60 - 22, 4 - minute / 60))
  const schedule = midnightIntensity > 0 ? midnightPasses : passes
  const visible: Meteor[] = []
  for (const [i, pass] of schedule.entries()) {
    const age = phase - pass.at
    const duration = .94 + pass.size * .53
    if (age <= 0 || age >= duration || (width < 600 && !pass.mobile)) continue
    const shift = .045 * Math.sin(lap * 2.17 + i) * Math.sin(lap * 1.11)
    const startX = width * (pass.x + shift)
    const startY = height * pass.y
    const speed = Math.min(384, width * .38) * pass.size / duration
    const distance = speed * age
    // The narrow tail follows an earlier point on the same track.
    const tailDistance = speed * Math.max(0, age - (.39 + .13 * pass.size))
    const opacity = Math.min(1, age / .135, (duration - age) / .39)
    visible.push({
      x: startX + distance, y: startY + distance * pass.slope,
      tailX: startX + tailDistance, tailY: startY + tailDistance * pass.slope,
      size: pass.size, opacity: i < passes.length ? opacity : opacity * midnightIntensity,
    })
  }
  return visible
}
