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
export const trailTop = 62, trailHeight = 388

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
  return { x, y: rise(x), angle, scale, heat: time < flight.duration ? smooth(t / .085) : 0 }
}

function emit(time: number, track: Track) {
  const { x, y, angle, scale, heat } = cometPosition(time, track)
  return { time, x: x - Math.cos(angle) * 30 * scale, y: y - Math.sin(angle) * 30 * scale, angle, scale, heat }
}

export function createTrail(track: Track) {
  return Array.from({ length: Math.floor(track.flight.duration / sampleInterval) + 1 },
    (_, i) => emit(i * sampleInterval, track))
}
type Emission = ReturnType<typeof emit>

function coolingPoint(p: Emission, now: number, exitFade: number) {
  const age = now - p.time
  const progress = Math.min(1, age / wakeDuration)
  const remaining = 1 - progress
  const heat = p.heat * remaining * exitFade
  const whiteHeat = p.heat * smooth(1 - age / 310) * exitFade
  const width = p.scale * (.34 + p.heat * 14.8 * remaining ** 1.48)
  const ripple = Math.sin(p.time * .032) * (.55 + age * .002) * p.scale
  const spread = p.scale * (1 + (10 + 46 * progress) * Math.sin(Math.PI * progress))
  return { ...p, age, heat, whiteHeat, width, center: p.y + ripple, spread }
}
type CoolingPoint = ReturnType<typeof coolingPoint>
type WakeLayer = { width: number; offset: number; tint: string; intensity: number; falloff: number; hot?: boolean }

const wakeLayers: readonly WakeLayer[] = [
  { width: .17, offset: -.96, tint: '255,108,39', intensity: .46, falloff: 1.02 },
  { width: .20, offset: .75, tint: '255,133,51', intensity: .52, falloff: 1.18 },
  { width: .13, offset: -.53, tint: '255,159,57', intensity: .50, falloff: .96 },
  { width: 1.02, offset: 0, tint: '255,119,32', intensity: .93, falloff: .94 },
  { width: .49, offset: 0, tint: '255,199,66', intensity: .99, falloff: 1.12 },
  { width: .47, offset: 0, tint: '255,253,236', intensity: .99, falloff: .84, hot: true },
]

function wakeGlow(ctx: CanvasRenderingContext2D, points: CoolingPoint[]) {
  for (const p of points) {
    if (p.time % (sampleInterval * 2) !== 0 || p.heat < .04) continue
    const radius = p.width * 2.95 + 6 * p.scale
    const opacity = p.heat ** 1.15
    const light = ctx.createRadialGradient(p.x, p.center, 0, p.x, p.center, radius)
    light.addColorStop(0, `rgba(255,121,43,${.38 * opacity})`)
    light.addColorStop(.46, `rgba(255,80,26,${.18 * opacity})`)
    light.addColorStop(1, 'rgba(255,53,17,0)')
    ctx.fillStyle = light
    ctx.fillRect(p.x - radius, p.center - radius, radius * 2, radius * 2)
  }
}

function ribbon(ctx: CanvasRenderingContext2D, points: CoolingPoint[], layer: WakeLayer) {
  const first = points[0], last = points[points.length - 1]
  if (!first || last.x <= first.x) return
  const { width, offset, tint, intensity, falloff, hot } = layer
  const span = last.x - first.x
  const shade = ctx.createLinearGradient(first.x, 0, last.x, 0)
  const capLength = Math.max(1, 54 * last.scale)
  const edge = (p: CoolingPoint, side: number) => {
    const cap = .21 + .79 * smooth((last.x - p.x) / capLength)
    return p.center + offset * p.spread + side * width * p.width * cap
  }
  for (const p of points) {
    const energy = hot ? p.whiteHeat : p.heat
    shade.addColorStop((p.x - first.x) / span, `rgba(${tint},${intensity * energy ** falloff})`)
  }
  ctx.fillStyle = shade
  ctx.beginPath()
  ctx.moveTo(first.x, edge(first, -1))
  for (const p of points) ctx.lineTo(p.x, edge(p, -1))
  for (let i = points.length - 1; i >= 0; i--) {
    const p = points[i]
    ctx.lineTo(p.x, edge(p, 1))
  }
  ctx.closePath()
  ctx.fill()
}

function grain(seed: number) {
  const value = Math.sin(seed * 12.9898 + 4.53) * 43758.5453
  return value - Math.floor(value)
}

function embers(ctx: CanvasRenderingContext2D, points: CoolingPoint[]) {
  ctx.lineCap = 'round'
  for (const p of points) {
    if (p.age < 28 || p.age > 620 || !p.heat) continue
    const seed = Math.round(p.time / sampleInterval)
    const forwardX = Math.cos(p.angle), forwardY = Math.sin(p.angle)
    for (let side = -1; side <= 1; side += 2) {
      // The emission time fixes each particle's speed, size and side of the wake.
      const factor = grain(seed * 5 + side)
      const heat = p.heat * (1 - p.age / 620) * (.49 + factor * .51)
      const drift = side * (3 + p.age * (.043 + factor * .18)) * p.scale
      const lag = p.age * (.016 + grain(seed * 5 - side * 2) * .138) * p.scale
      const x = p.x - forwardX * lag - forwardY * drift
      const y = p.y - forwardY * lag + forwardX * drift
      const stretch = .42 + 4.5 * factor ** 2 * p.scale
      ctx.strokeStyle = `rgba(255,${Math.round(105 + factor * 88)},58,${heat})`
      ctx.lineWidth = .44 + 1.33 * factor * p.scale
      ctx.beginPath()
      ctx.moveTo(x - forwardX * stretch, y - forwardY * stretch)
      ctx.lineTo(x, y)
      ctx.stroke()
    }
  }
}

export function paintTrail(ctx: CanvasRenderingContext2D, emissions: Emission[], now: number, track: Track) {
  const lastTime = Math.min(track.flight.duration, now)
  const first = Math.max(0, Math.ceil((now - wakeDuration) / sampleInterval))
  const last = Math.floor(lastTime / sampleInterval)
  const visible = emissions.slice(first, last + 1)
  const tip = emit(lastTime, track)
  if (tip.time > emissions[last].time) visible.push(tip)
  const exitFade = 1 - smooth((now - lastTime) / coolingDuration)
  const points = visible.map(p => coolingPoint(p, now, exitFade))
  wakeGlow(ctx, points)
  for (const layer of wakeLayers) ribbon(ctx, points, layer)
  embers(ctx, points)
  if (tip.heat <= 0) return
  const radius = (42 + 26 * tip.heat) * tip.scale
  ctx.save()
  ctx.translate(tip.x, tip.y)
  ctx.rotate(tip.angle)
  ctx.scale(1, .57)
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
  light.addColorStop(0, `rgba(255,255,239,${tip.heat})`)
  light.addColorStop(.20, `rgba(255,243,194,${.94 * tip.heat})`)
  light.addColorStop(.43, `rgba(255,150,43,${.58 * tip.heat})`)
  light.addColorStop(.72, `rgba(255,81,26,${.24 * tip.heat})`)
  light.addColorStop(1, 'rgba(255,75,24,0)')
  ctx.fillStyle = light
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2)
  ctx.restore()
}

export function rimReflection(x: number) {
  let edge = frontEdges[0]
  for (const candidate of frontEdges) if (Math.abs(x - candidate) < Math.abs(x - edge)) edge = candidate
  const distance = x - edge
  const intensity = Math.max(0, 1 - Math.abs(distance) / (distance < 0 ? 45 : 96))
  return { x: edge, y: elevation(edge), intensity: intensity * intensity * .68 }
}
