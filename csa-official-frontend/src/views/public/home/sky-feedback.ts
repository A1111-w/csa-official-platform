import { advanceSpring, type SpringAxis } from '@/lib/damped-spring'

type Point = { x: number; y: number }
type SparkColors = { rim: number[]; bright: number[]; ember: number[]; shadow: number[]; core: number[] }

export type SkyBurst = Point & { age: number }
type Trail = { x: SpringAxis; y: SpringAxis; time: number; points: Array<Point & { time: number }> }
export type CursorSparks = Point & { lagX: number; lagY: number; opacity: number; trail: Trail }
export const skyBurstDuration = .94
const trailDuration = .24
const white = [255, 251, 238]

export const pointerColors = {
  dark: { rim: [167, 221, 231], bright: [255, 225, 168], ember: [249, 156, 112], shadow: [8, 19, 37], core: white },
  light: { rim: [53, 123, 134], bright: [173, 110, 49], ember: [153, 87, 57], shadow: [50, 76, 87], core: [255, 249, 220] },
}

// Clear the last frame's marks without touching the rest of a high-DPI viewport.
// A fast pointer turn can leave the tail well outside the seven orbiting points.
export function feedbackBounds(cursor: CursorSparks, bursts: SkyBurst[]): [number, number, number, number] {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
  function include(point: Point, radius: number) {
    left = Math.min(left, point.x - radius)
    right = Math.max(right, point.x + radius)
    top = Math.min(top, point.y - radius)
    bottom = Math.max(bottom, point.y + radius)
  }
  if (cursor.opacity >= .012) {
    include(cursor, 76)
    include({ x: cursor.trail.x.position, y: cursor.trail.y.position }, 8)
    for (const point of cursor.trail.points) include(point, 4)
  }
  for (const burst of bursts) include(burst, 124)
  if (!Number.isFinite(left)) return [0, 0, 0, 0]
  return [Math.floor(left), Math.floor(top), Math.ceil(right - left) + 1, Math.ceil(bottom - top) + 1]
}

export function createCursorSparks() {
  const trail: Trail = { x: { position: 0, velocity: 0 }, y: { position: 0, velocity: 0 }, time: 0, points: [] }
  const state: CursorSparks = { x: 0, y: 0, lagX: 0, lagY: 0, opacity: 0, trail }
  let target: Point | null = null

  return {
    state,
    aim(x: number, y: number) {
      if (!target && state.opacity < .012) {
        Object.assign(state, { x, y, lagX: 0, lagY: 0 })
        Object.assign(trail.x, { position: x + 28, velocity: 0 })
        Object.assign(trail.y, { position: y, velocity: 0 })
        trail.time = 0
        trail.points = []
      }
      target = { x, y }
    },
    leave() { target = null },
    reset() {
      target = null
      state.opacity = 0
      trail.points = []
    },
    advance(seconds: number) {
      const ease = 1 - Math.exp(-seconds * 12)
      state.opacity += ((target ? 1 : 0) - state.opacity) * ease
      trail.time += seconds
      trail.points = trail.points.filter(point => trail.time - point.time < trailDuration)
      if (target) {
        state.x += (target.x - state.x) * ease
        state.y += (target.y - state.y) * ease
        // The seventh point follows a small figure eight and keeps the path it actually travelled.
        const phase = trail.time * 2.6
        advanceSpring(trail.x, target.x + 28 * Math.cos(phase), seconds, 20, .78)
        advanceSpring(trail.y, target.y + 13 * Math.sin(phase * 2), seconds, 20, .78)
        const last = trail.points.at(-1)
        if (!last || trail.time - last.time >= 1 / 60 - .001) {
          trail.points.push({ x: trail.x.position, y: trail.y.position, time: trail.time })
        }
      }
      state.lagX = target ? Math.max(-38, Math.min(38, target.x - state.x)) : state.lagX * (1 - ease)
      state.lagY = target ? Math.max(-38, Math.min(38, target.y - state.y)) : state.lagY * (1 - ease)
    },
  }
}

const tau = Math.PI * 2
const satelliteOrbits = [
  { radius: 10, speed: 2.5, phase: .8, size: 1.15 },
  { radius: 15, speed: -1.7, phase: 2.9, size: 1.00 },
  { radius: 20, speed: 1.4, phase: 4.4, size: 1.36 },
  { radius: 24, speed: -1.1, phase: 1.4, size: .88 },
  { radius: 28, speed: 1.05, phase: 3.6, size: 1.08 },
  { radius: 34, speed: -.93, phase: 5.0, size: .76 },
]

function rgba(tint: number[], alpha: number) {
  return `rgba(${tint.join(',')},${alpha})`
}

function dot(context: CanvasRenderingContext2D, x: number, y: number, radius: number, fill: string | CanvasGradient) {
  context.fillStyle = fill
  context.beginPath()
  context.arc(x, y, radius, 0, tau)
  context.fill()
}

export function paintCursorSparks(context: CanvasRenderingContext2D, cursor: CursorSparks, time: number, colors: SparkColors) {
  if (cursor.opacity < .012) return
  const hues = [colors.rim, colors.bright, colors.ember]
  for (const [index, orbit] of satelliteOrbits.entries()) {
    const phase = orbit.phase + time * orbit.speed
    const bias = .16 + .17 * (index % 3)
    const x = cursor.x + Math.cos(phase) * orbit.radius - cursor.lagX * bias
    const y = cursor.y + Math.sin(phase) * orbit.radius * .76 - cursor.lagY * bias
    const strength = cursor.opacity * (.79 + .21 * Math.sin(phase + index))
    const tint = hues[index % hues.length]
    context.strokeStyle = rgba(tint, strength * .32)
    context.lineWidth = .85
    context.beginPath()
    context.moveTo(x - cursor.lagX * .34 + Math.sin(phase) * 3, y - cursor.lagY * .34 - Math.cos(phase) * 2)
    context.lineTo(x, y)
    context.stroke()
    dot(context, x, y, orbit.size + .85, rgba(colors.shadow, strength * .28))
    dot(context, x, y, orbit.size + .65, rgba(tint, strength * .40))
    dot(context, x, y, orbit.size, rgba(colors.core, strength))
  }

  const { trail } = cursor
  context.save()
  context.lineCap = 'round'
  for (let index = 1; index < trail.points.length; index++) {
    const from = trail.points[index - 1]
    const to = trail.points[index]
    const strength = (1 - (trail.time - from.time) / trailDuration) ** 2 * cursor.opacity
    context.strokeStyle = rgba(colors.bright, strength * .75)
    context.lineWidth = .45 + strength * 1.5
    context.beginPath()
    context.moveTo(from.x, from.y)
    context.lineTo(to.x, to.y)
    context.stroke()
  }
  const { position: x } = trail.x
  const { position: y } = trail.y
  const opacity = cursor.opacity
  context.strokeStyle = rgba(colors.bright, opacity * .83)
  context.lineWidth = 1.15
  context.beginPath()
  context.moveTo(x - 4, y)
  context.lineTo(x + 4, y)
  context.moveTo(x, y - 2.9)
  context.lineTo(x, y + 2.9)
  context.stroke()
  dot(context, x, y, 2.6, rgba(colors.bright, opacity * .55))
  dot(context, x, y, 1.28, rgba(colors.core, opacity))
  context.restore()
}

export function paintSkyBursts(context: CanvasRenderingContext2D, bursts: SkyBurst[], colors: SparkColors, mobile: boolean) {
  const scale = mobile ? .78 : 1
  const hues = [colors.rim, colors.bright, colors.ember]
  for (const { x, y, age } of bursts) {
    const progress = age / skyBurstDuration
    const wave = (1 - progress) ** 2
    const distance = scale * (7 + 68 * (1 - (1 - progress) ** 2.6))
    const ring = context.createLinearGradient(x - distance, y - distance, x + distance, y + distance)
    ring.addColorStop(0, rgba(colors.rim, wave * .81))
    ring.addColorStop(.56, rgba(colors.bright, wave * .53))
    ring.addColorStop(1, rgba(colors.ember, wave * .74))
    context.beginPath()
    context.arc(x, y, distance, 0, tau)
    context.strokeStyle = rgba(colors.shadow, wave * .18)
    context.lineWidth = 2.15 + 1.30 * wave
    context.stroke()
    context.strokeStyle = ring
    context.lineWidth = .65 + 1.35 * wave
    context.stroke()

    const flash = Math.max(0, 1 - age / .29) ** 2
    if (flash > 0) {
      const radius = (15 + 11 * (1 - flash)) * scale
      const halo = context.createRadialGradient(x, y, 0, x, y, radius)
      halo.addColorStop(0, rgba(white, flash))
      halo.addColorStop(.26, rgba(colors.bright, .65 * flash))
      halo.addColorStop(1, rgba(colors.rim, 0))
      dot(context, x, y, radius, halo)
      context.strokeStyle = rgba(white, flash * .92)
      context.lineWidth = 1.2
      context.beginPath()
      context.moveTo(x - radius, y)
      context.lineTo(x + radius, y)
      context.moveTo(x, y - radius * .6)
      context.lineTo(x, y + radius * .6)
      context.stroke()
    }

    for (let index = 0; index < 12; index++) {
      const angle = index * 2.39996 + .21 * (x % 5)
      const speed = .53 + (index * 7 % 13) * .064
      // A short wake follows each grain along its actual curved path. Fast
      // grains shed a longer streak, then settle into a point as drag takes over.
      const bend = (index % 2 ? 1 : -1) * (.24 + speed * .24)
      const travel = (4 + 80 * (1 - Math.exp(-4.3 * age))) * speed * scale
      const fx = x + Math.cos(angle + bend * age) * travel
      const fy = y + Math.sin(angle + bend * age) * travel * .84 + 14 * age ** 2 * scale
      const tailAge = Math.max(0, age - .072)
      const wake = (4 + 80 * (1 - Math.exp(-4.3 * tailAge))) * speed * scale
      const tx = x + Math.cos(angle + bend * tailAge) * wake
      const ty = y + Math.sin(angle + bend * tailAge) * wake * .84 + 14 * tailAge ** 2 * scale
      const strength = (1 - progress) ** (1.05 + index % 3 * .40)
      const tint = hues[index % hues.length]
      const streak = context.createLinearGradient(tx, ty, fx, fy)
      streak.addColorStop(0, rgba(tint, 0))
      streak.addColorStop(1, rgba(tint, strength * .85))
      context.strokeStyle = streak
      context.lineWidth = .78 + strength * 1.05
      context.beginPath()
      context.moveTo(tx, ty)
      context.lineTo(fx, fy)
      context.stroke()
      const radius = .64 + strength * (index % 3 === 0 ? 1.25 : .75)
      dot(context, fx, fy, radius + .6, rgba(colors.shadow, strength * .23))
      dot(context, fx, fy, radius, rgba(tint, strength))
      if (index % 3 === 0) dot(context, fx, fy, radius * .57, rgba(colors.core, strength))
    }
  }
}
