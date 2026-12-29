import type { createPlasma } from './comet-plasma'

const route = [[445,358],[505,337],[589,313],[723,285],[971,258],[1340,230],[1640,208]]
const frontEdges = [496, 575, 699, 911, 1198]
const sampleInterval = 12
const wakeDuration = 820

export const flights = [
  { delay: 0,    duration: 1850, exitLevel: .37,  lane: 0,   size: .78 },
  { delay: 2560, duration: 1960, exitLevel: .49,  lane: 0,   size: .93 },
  // Three slightly staggered paths keep the heads legible through the same ring opening.
  { delay: 5140, duration: 2080, exitLevel: .285, lane: -16, size: .74 },
  { delay: 5320, duration: 2170, exitLevel: .425, lane: 0,   size: .96 },
  { delay: 5500, duration: 2240, exitLevel: .565, lane: 16,  size: .83 },
] as const
type Flight = typeof flights[number]
export const coolingDuration = 490
export const cycleDuration = 10100
export const artWidth = 1920, artHeight = 685
export const trailTop = 42, trailHeight = 442

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function elevation(x: number) {
  const [lastX, lastY] = route[route.length - 1], [prevX, prevY] = route[route.length - 2]
  if (x >= lastX) return lastY + (x - lastX) * (lastY - prevY) / (lastX - prevX)
  let i = 0
  while (i < route.length - 2 && x > route[i + 1][0]) i++
  const [ax, ay] = route[i], [bx, by] = route[i + 1]
  const previous = route[Math.max(0, i - 1)], next = route[Math.min(route.length - 1, i + 2)]
  const span = bx - ax, t = (x - ax) / span, remaining = 1 - t
  const slopeA = (by - previous[1]) / (bx - previous[0])
  const slopeB = (next[1] - ay) / (next[0] - ax)
  return remaining * remaining * ((1 + 2 * t) * ay + t * span * slopeA)
    + t * t * ((3 - 2 * t) * by - remaining * span * slopeB)
}

// All distances are in panorama pixels. The extra travel clears the silhouette and its halo.
export function flightPath(start: number, right: number, top: number, height: number, flight: Flight) {
  const bend = Math.min(1340, start + .67 * (right - start))
  const lift = top + height * flight.exitLevel - elevation(right)
  return { start, right, finish: right + 128, bend, lift, flight }
}
type Track = ReturnType<typeof flightPath>

export function cometPosition(time: number, track: Track) {
  const { start, right, finish, bend, lift, flight } = track
  const t = Math.max(0, Math.min(time / flight.duration, 1))
  const x = start + (finish - start) * t * (.77 + .23 * t)
  const rise = (at: number) => {
    const turn = smooth((at - bend) / (right - bend))
    const lane = flight.lane * smooth(4 * (at - start) / (right - start))
    return elevation(at) + lane * (1 - turn) + lift * turn
  }
  const angle = Math.atan((rise(x + 1) - rise(x - 1)) * .5)
  const scale = Math.min(1.34, .25 + .81 * (x - 445) / 1195) * flight.size
  // The first rim lies only 20 panorama pixels from the launch point.
  // Heat up over distance so even the slowest rock lights that rim.
  const heat = time < flight.duration ? smooth((x - start) / 32) : 0
  return { x, y: rise(x), angle, scale, heat }
}

function emit(time: number, track: Track) {
  const pose = cometPosition(time, track)
  const speed = (track.finish - track.start) / track.flight.duration * (.77 + .46 * time / track.flight.duration)
  return { ...pose, time, speed, flare: rimReflection(pose.x).intensity }
}

export function createTrail(track: Track) {
  return Array.from({ length: Math.floor(track.flight.duration / sampleInterval) + 1 },
    (_, i) => emit(i * sampleInterval, track))
}
type Emission = ReturnType<typeof emit>

function grain(seed: number) {
  const value = Math.sin(seed * 12.9898 + 4.53) * 43758.5453
  return value - Math.floor(value)
}

// A narrow line of reflected light wraps the actual, irregular silhouette.
// Only the display copy is changed. The shared decoded rock is never tinted.
export function lightRock(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.save()
  ctx.globalCompositeOperation = 'source-atop'
  ctx.translate(44, 26)
  ctx.scale(1, .55)
  const rim = ctx.createRadialGradient(0, 0, 18, 0, 0, 44)
  rim.addColorStop(0, '#ff9e3e00')
  rim.addColorStop(.56, '#ff8a221e')
  rim.addColorStop(.86, '#ffae419d')
  rim.addColorStop(1, '#fff2c9ed')
  ctx.fillStyle = rim
  ctx.fillRect(-44, -48, 88, 96)
  ctx.restore()
}

function headLight(ctx: CanvasRenderingContext2D, tip: Emission) {
  if (tip.heat <= 0) return
  ctx.save()
  ctx.globalAlpha *= tip.heat
  ctx.translate(tip.x, tip.y)
  ctx.rotate(tip.angle)
  ctx.scale(tip.scale, tip.scale * .50)
  ctx.translate(-36, 0)
  const radius = 153 + tip.speed * 30 + tip.flare * 35
  const light = ctx.createRadialGradient(0, 0, 24, 0, 0, radius)
  light.addColorStop(0, '#fff6c799')
  light.addColorStop(.17, '#ffa44381')
  light.addColorStop(.33, '#ff762348')
  light.addColorStop(.7, '#ff5a1714')
  light.addColorStop(1, '#ff481500')
  ctx.fillStyle = light
  ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius)
  ctx.restore()
}

function embers(ctx: CanvasRenderingContext2D, points: Emission[], now: number, seed: number) {
  ctx.lineCap = 'round'
  const opacity = ctx.globalAlpha
  for (const p of points) {
    const age = now - p.time
    if (age < 5 || age >= wakeDuration || !p.heat) continue
    const id = Math.round(p.time / sampleInterval) + seed
    const vx = Math.cos(p.angle), vy = Math.sin(p.angle)
    // Crossing metal sheds a few more sparks. They follow their original
    // tangent rather than bending with the rock when it leaves the gate.
    for (let i = 0; i < 2 + Math.floor(6 * p.flare); i++) {
      const key = id * 13 + i
      const size = grain(key)
      const f = age / (290 + 530 * grain(key + 8))
      if (f >= 1) continue
      const side = grain(key + 4) < .5 ? -1 : 1
      const drift = side * (14 + grain(key + 6) * 12 + age * (.031 + grain(key + 7) * .15)) * p.scale
      const shift = (age * (.34 * grain(key + 2) - .095) - 26 + 32 * grain(key + 3)) * p.scale
      const x = p.x + vx * shift - vy * drift
      const y = p.y + vy * shift + vx * drift
      const streak = (.6 + 13 * size ** 3 * p.speed) * p.scale * (1 - f * .66)
      ctx.globalAlpha = opacity * p.heat * (1 - f) * (.38 + .62 * size)
      ctx.strokeStyle = size > .83 ? '#ffe6a6' : size > .4 ? '#ff9d3f' : '#ff6725'
      ctx.lineWidth = .6 + 1.7 * size ** 2 * p.scale * (1 - f)
      ctx.beginPath()
      ctx.moveTo(x - vx * streak, y - vy * streak + streak * side * .15)
      ctx.lineTo(x, y)
      ctx.stroke()
    }
  }
}

export function paintTrail(ctx: CanvasRenderingContext2D, emissions: Emission[], now: number,
  track: Track, plasma: ReturnType<typeof createPlasma>) {
  const lastTime = Math.min(track.flight.duration, now)
  const first = Math.max(0, Math.ceil((now - wakeDuration) / sampleInterval))
  const last = Math.floor(lastTime / sampleInterval)
  const points = emissions.slice(first, last + 1)
  const tip = emit(lastTime, track)
  if (tip.time > emissions[last].time) points.push(tip)
  const seed = track.flight.delay
  ctx.save()
  ctx.globalAlpha = 1 - smooth((now - lastTime) / coolingDuration)
  headLight(ctx, tip)
  plasma?.(ctx, points, now, wakeDuration, seed)
  embers(ctx, points, now, seed)
  ctx.restore()
}

export function rimReflection(x: number) {
  let edge = frontEdges[0]
  for (const candidate of frontEdges) if (Math.abs(x - candidate) < Math.abs(x - edge)) edge = candidate
  const distance = x - edge
  const intensity = Math.max(0, 1 - Math.abs(distance) / (distance < 0 ? 45 : 96))
  return { x: edge, y: elevation(edge), intensity: intensity * intensity * .68 }
}
