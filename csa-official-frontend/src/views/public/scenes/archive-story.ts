// Coordinates in the original 1920 × 685 archive panorama; times are seconds.
export const story = { entry: .65, impact: 1.48, fragments: 3.04, arrival: 4.12, pull: 5.28, whole: 8.6, still: 9.95, period: 12.4 }
export const globe = { x: 1748, y: 258, r: 56 }
export const contact = { x: globe.x + globe.r * .8, y: globe.y - globe.r * .6 }
const entry = { x: 2017, y: 85 }

export function smooth(start: number, end: number, t: number) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return u * u * (3 - 2 * u)
}

export function meteorAt(t: number) {
  const u = Math.max(0, Math.min(1, (t - story.entry) / (story.impact - story.entry)))
  return { x: entry.x + (contact.x - entry.x) * u, y: entry.y + (contact.y - entry.y) * u }
}

export function phaseAt(t: number) {
  if (t < story.entry) return 'quiet'
  if (t < story.impact) return 'approach'
  if (t < story.fragments) return 'impact'
  if (t < story.arrival) return 'fragments'
  if (t < story.pull) return 'arrival'
  if (t < story.whole) return 'repair'
  return 'restored'
}

// Stop the plate at the blue vortex. Subsequent frames contain a baked-in
// zoom and a second camera angle that cannot be registered to the window.
// Each interval contains six bidirectionally motion-compensated samples in the texture.
export const poseTimes = [story.impact, 1.82, 2.22, 2.70, 3.08, 3.59, 4.22, 5.20, 6.02]
export const samplesPerPose = 6
const lastPose = poseTimes.length - 1
const speeds = poseTimes.map((time, i) => {
  if (i === 0) return 1 / (poseTimes[1] - time)
  if (i === lastPose) return 0
  return 2 / (poseTimes[i + 1] - poseTimes[i - 1])
})

export function textureTime(t: number) {
  if (t <= poseTimes[0]) return 0
  if (t >= poseTimes[lastPose]) return lastPose * samplesPerPose
  const i = poseTimes.findIndex(time => time > t) - 1
  const duration = poseTimes[i + 1] - poseTimes[i]
  const u = (t - poseTimes[i]) / duration
  // Shared derivatives carry velocity through each drawn pose, including the turn into recovery.
  const progress = u * u * (3 - 2 * u)
    + duration * u * (1 - u) * ((1 - u) * speeds[i] - u * speeds[i + 1])
  return (i + progress) * samplesPerPose
}

// Keep the photographed flash at full exposure through its peak. At the far end
// of this interval the reference already shows individual rocks clear of the core.
export function debrisMix(t: number) {
  return smooth(2.27, 2.70, t)
}

// W moves along one path. Both the image and its light source follow this pose.
export function guideAt(t: number) {
  const enter = smooth(3.46, 4.5, t)
  const turn = smooth(6.55, 9.63, t)
  const size = 1.48 - .83 * turn
  return {
    x: globe.x + 37 + 90 * turn,
    y: globe.y + 72 + 34 * (1 - enter) - 20 * turn + 17 * Math.sin(Math.PI * turn) + 2 * Math.sin(t * 2),
    size,
    opacity: smooth(3.83, 4.22, t) * (1 - smooth(10.22, 11.88, t)),
  }
}
