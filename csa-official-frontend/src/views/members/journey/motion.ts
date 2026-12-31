import { createEscort, type Escort } from './escort'
import { mark, type TrailMark } from './wake'
import { parkedDistance, rideMargin } from './carriage'
import type { Ride } from './transport'
import { HEIGHT, STOPS, WIDTH, type Sight, type SightState, type WorldFrame } from './world'
import { flat, type Trail } from './trail'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
function walkable(f: Walk, x: number) {
  const edge = f.riding ? rideMargin : 49
  return clamp(x, edge, WIDTH - edge)
}
const stride = 74
const approach = (f: Walk, i: number) => f.trail.stops[i] - (f.riding ? parkedDistance : 115)
const direction = (n: number) => n < 0 ? -1 : 1
const resting = (): SightState => ({ hits: 0, age: Infinity, near: false, hover: false })

export interface Walk extends WorldFrame {
  guide: Escort
  trail: Trail
  traces: TrailMark[]
  baseWidth: number
  cameraY: number
  height: number
  zoom: number
  zoomTarget: number
  ride?: Ride
  riding: boolean
  equipped: number
  action: number
  takeoff: number
  touchdown: number
  casts: number
  travel: number
  throttle: number
  targets: readonly Sight[]
  step: number
  run: number
  lift: number
  landed: number
  finish: number
  station: number
  aim: number | null
  anchor: number | null
  discovery: number
  speed: number
  cruise: number
  centre: number
  incline: number
  footfalls: Array<{ x:number, y:number, time:number, facing:number, front:boolean }>
  lastStep: number
}

export function startWalk(trail = flat, targets: readonly Sight[] = [], ride?: Ride): Walk {
  const x = trail.stops[0] - (ride ? parkedDistance : 115)
  const ground = trail.y(x)
  return {
    guide:createEscort(),
    takeoff:ground, touchdown:ground, ride, riding:!!ride, equipped:ride ? 1 : 0, action:1, casts:0, travel:0, throttle:0,
    baseWidth:WIDTH, height:HEIGHT, cameraY:0, zoom:1, zoomTarget:1,
    trail, traces:[], targets, sights: [resting(), resting()], discovery: -1, duetAge: Infinity,
    x, y: ground, ground, t: 0, facing: 1, width: WIDTH, camera: 0,
    focus: 0, visited: 1, hit: -1, age: Infinity, pointer: null, reduced: false,
    step: 0, run: 0, lift: 0, landed: Infinity, finish: Infinity,
    station: 0, aim: null, anchor: 0, speed: 0, cruise: 0, centre: x + (ride ? 76 : 55),
    incline: trail.slope(x), footfalls: [], lastStep: 0,
  }
}

// The reader remains interactive while the landscape code is loading. Match
// the latest chapter to the real anchor instead of replaying intermediate clicks.
export function configure(f: Walk, trail: Trail, targets: readonly Sight[], ride?: Ride) {
  f.guide.ready = false
  f.ride = ride
  f.riding = !!ride
  f.travel = f.casts = 0
  f.trail = trail
  f.targets = targets
  f.discovery = -1
  f.sights = [resting(), resting()]
  f.anchor = f.station
  f.aim = approach(f, f.station)
  still(f)
}

// Zoom uses the same scale on both axes. The moving edges stay in world
// coordinates so that both pointer hits and carrier silhouettes remain aligned.
export function resizeView(f: Walk, width: number, close = false, snap = true) {
  f.baseWidth = clamp(width, 1, WIDTH)
  f.zoomTarget = close ? clamp(f.baseWidth / 376, 1, 2.35) : 1
  if (snap || f.reduced) f.zoom = f.zoomTarget
  else f.zoom = Math.min(f.zoom, Math.max(1,f.baseWidth / 376))
  f.width = f.baseWidth / f.zoom
  f.height = HEIGHT / f.zoom
  f.camera = frameLeft(f)
  f.cameraY = frameTop(f)
  f.pointer = null
}

function frameLeft(f: Walk) {
  // Leave space for the companion behind the shoulder as well as the
  // subject ahead. At the very edge of the trail the landscape wins.
  const sideRoom=Math.min(f.width*.46,f.riding?173:143)
  const centre=clamp(f.centre-f.width/2,f.x-f.width+sideRoom,f.x-sideRoom)
  return clamp(centre,0,WIDTH-f.width)
}
// Keep a deployed canopy and the tips of extended wings inside the close-up.
function headroom(f: Walk) {
  const trick=f.riding ? 37*Math.min(1,1.85*Math.sin(Math.PI*f.action)) : 0
  // A high-mounted rider needs a little extra headroom on a reversal.
  // Reserve it before the animal crosses, so the camera never jumps.
  const room=f.riding ? 186 + (f.ride?.hover || 0) : 171
  return Math.max(142+trick,room)
}
function frameTop(f: Walk) {
  // Tilt the framing up in a climb and lead a jump without losing the landing.
  const lead = clamp(-f.incline * f.facing * 26,-10,10) * f.throttle
  return clamp(f.y - Math.max(headroom(f), f.height * .69 + lead), 0, HEIGHT - f.height)
}

function position(f: Walk, target: number) {
  const to = walkable(f, target)
  f.aim = to
  if (f.x !== to) f.facing = direction(to - f.x)
  f.cruise = Math.max(f.riding ? f.ride!.speed : 340, Math.abs(to - f.x) * 1.31)
  if (f.reduced || Math.abs(to - f.x) < 1) settle(f)
}

export function sightAt(f: Walk, x: number, y: number) {
  return f.targets.findIndex(s => ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2 <= 1)
}

function sense(f: Walk) {
  f.focus = f.trail.stops.findIndex(stop => Math.abs(f.x - stop) <= 168)
  const point = f.pointer && !f.reduced ? sightAt(f, f.pointer.x, f.pointer.y) : -1
  f.targets.forEach((target, i) => {
    f.sights[i].near = Math.abs(f.x - target.x) <= 164
    f.sights[i].hover = i === point
  })
  const target = f.targets[f.discovery]
  const free = f.anchor === null && !target
  const lead = free ? f.run * f.facing * Math.min(90, f.width * .14)
    : target ? clamp((target.x - f.x) * .6, -60, 60) : f.riding ? 76 : 55
  f.centre = f.x + lead
}

function settle(f: Walk) {
  if (f.aim !== null) f.x = f.aim
  f.aim = null
  if (f.anchor !== null) f.facing = 1
  if (f.discovery >= 0) f.facing = direction(f.targets[f.discovery].x - f.x)
  f.speed = 0
  f.run = 0
  sense(f)
}

export function still(f: Walk) {
  settle(f)
  f.lift = f.throttle = 0
  f.equipped = f.riding ? 1 : 0
  f.action = 1
  f.ground = f.y = f.trail.y(f.x)
  f.incline = f.trail.slope(f.x)
  resizeView(f,f.baseWidth,f.zoomTarget > 1)
  f.footfalls.length = f.traces.length = 0
  f.landed = f.finish = f.age = f.duetAge = Infinity
  for (const spot of f.sights) {
    spot.age = Infinity
    spot.hover = false
  }
}

export function selectStop(f: Walk, i: number) {
  if (!Number.isInteger(i) || i < 0 || i >= STOPS.length) return
  f.hit = f.anchor = f.station = i
  f.discovery = -1
  f.age = 0
  if (f.visited !== 15 && (f.visited | (1 << i)) === 15) f.finish = 0
  f.visited |= 1 << i
  position(f, approach(f, i))
  if (f.reduced) still(f)
}

function awaken(f: Walk, i: number) {
  f.sights[i].age = 0
  if (f.sights.every(spot => spot.hits > 0)) f.duetAge = 0
}

export function discover(f: Walk, i: number) {
  const target = f.targets[i]
  if (!target) return
  f.hit = -1
  f.age = Infinity
  f.discovery = i
  f.anchor = null
  f.sights[i].hits++
  awaken(f, i)
  // The visitor can stand on either side of an attraction. Keep the subject
  // clear of the character even when visiting it from the right.
  const side = target.x < 200 ? -1 : target.x > WIDTH - 200 ? 1 : direction(target.x - f.x)
  position(f, target.x - side * (f.riding ? 155 : clamp(target.rx + 42, 105, 141)))
  if (f.reduced) still(f)
}

export function headTo(f: Walk, x: number) {
  f.anchor = null
  f.discovery = -1
  position(f, x)
  if (f.reduced) still(f)
}

export function switchRide(f: Walk, on: boolean) {
  if (!f.ride || f.riding === on) return
  f.riding = on
  f.action = 1
  f.lift = 0
  f.y = f.ground
  f.landed = Infinity
  f.footfalls.length = f.traces.length = 0
  const next = f.anchor === null ? f.aim ?? f.x : approach(f,f.anchor)
  const face=f.facing
  const near=f.aim===null && f.anchor!==null && Math.abs(f.x-next)<48
  position(f,next)
  if (near) f.facing=face
  if (f.reduced) still(f)
}

export function jump(f: Walk) {
  if (f.reduced || f.y < f.ground || f.lift !== 0) return
  if (f.riding) {
    if (f.action < 1) return
    // Aim the arc at the estimated landing surface, rather than dragging a
    // free-flying body up and down with every bump directly underneath it.
    const x = f.aim ?? walkable(f,f.x + f.speed * f.ride!.seconds)
    f.takeoff = f.ground
    f.touchdown = f.trail.y(x)
    f.casts++
    f.action = 0
    f.landed = Infinity
    return
  }
  f.lift = -512 + clamp(f.speed * f.incline, -83, 50)
  f.landed = Infinity
}

function advance(f: Walk, dt: number, held: number) {
  const was = f.x
  const support = f.ground
  const airborne = f.y < support || f.lift !== 0
  if (f.aim !== null) {
    const left = f.aim - f.x
    f.speed = direction(left) * Math.min(f.cruise, 112 + 8.2 * Math.abs(left))
    if (Math.abs(left) <= Math.abs(f.speed) * dt + .15) {
      settle(f)
      // The visitor has arrived after the camera moved. Let off-screen events
      // play once in sight as well, without counting another discovery.
      if (f.anchor !== null && f.age > .54) f.age = 0
      if (f.discovery >= 0 && f.sights[f.discovery].age > .54) awaken(f, f.discovery)
    } else f.x += dt * f.speed
  } else {
    const pace = f.riding ? f.ride!.speed : 330
    const response = f.riding ? (held ? 11 : 16) : (held ? 18 : 30)
    f.speed += (held * pace - f.speed) * (1 - Math.exp(-dt * response))
    f.x = walkable(f, f.x + dt * f.speed)
  }
  f.ground = f.trail.y(f.x)
  f.incline = f.trail.slope(f.x)
  // Integrate a real flight arc in world coordinates, independent of the
  // height directly below the airborne visitor. Only contact follows slopes.
  if (f.riding && f.ride) {
    if (f.action < 1) {
      f.action = Math.min(1, f.action + dt / f.ride.seconds)
      if (f.action === 1) f.landed = 0
    }
    const p = f.action
    const height = 4 * f.ride.apex * p * (1 - p)
    const chord = f.takeoff + (f.touchdown - f.takeoff) * p
    // If the rider turns in the air, blend into the new landing slope.
    // Retain clearance at a high crest and avoid a sudden snap at touchdown.
    const correction = clamp((p - .38) / .62,0,1)
    const influence = 1 - correction * correction * (3 - 2 * correction)
    f.y = f.ground + clamp((chord - f.ground) * influence, -height * .38, height * .67) - height
  } else if (airborne) {
    f.y += dt * (f.lift + dt * 670)
    f.lift += dt * 1340
    if (f.y >= f.ground) {
      f.landed = 0
      f.lift = 0
      f.y = f.ground
    }
  } else f.y = f.ground
  const travel = Math.hypot(f.x - was, f.ground - support)
  f.travel += travel
  const target = Math.min(1, travel / (Math.max(dt, .001) * (f.ride?.speed || 330)))
  f.throttle += (target - f.throttle) * (1 - Math.exp(-dt * 20))
  if (f.throttle < .002) f.throttle = 0
  f.step += 2 * Math.PI * Math.min(travel / stride, dt * 5.1)
  f.run += (Math.min(1, travel / (Math.max(dt, .001) * 190)) - f.run) * (1 - Math.exp(-dt * 21))
  if (f.run < .005) f.run = 0
  const foot = Math.floor(f.step / Math.PI)
  if (!f.riding && foot !== f.lastStep && !airborne) {
    f.footfalls.push({ x:f.x, y:f.ground, time:f.t, facing:f.facing, front:!!(foot % 2) })
    if (f.footfalls.length > 16) f.footfalls.shift()
  }
  f.lastStep = foot
}

export function tick(f: Walk, elapsed: number, held: number) {
  if (f.reduced) return
  const dt = clamp(elapsed, 0, .055)
  f.t += dt
  f.equipped = clamp(f.equipped + dt * (f.riding ? 4.6 : -5.8),0,1)
  f.age += dt
  f.finish += dt
  f.landed += dt
  f.duetAge += dt
  for (const spot of f.sights) spot.age += dt
  if (held) {
    f.aim = f.anchor = null
    f.discovery = -1
    f.facing = direction(held)
  }
  // Limit each integration step so that quick travel cannot skip a ridge.
  const count = Math.max(1, Math.ceil(dt * 120))
  for (let i = 0; i < count; i++) advance(f, dt / count, held)
  sense(f)
  mark(f)
  const before = f.camera, beforeY = f.cameraY
  const oldWidth = f.width, oldHeight = f.height
  const smoothing = 1 - Math.exp(-dt * 12)
  if (f.zoom !== f.zoomTarget) {
    f.zoom += (f.zoomTarget - f.zoom) * smoothing
    if (Math.abs(f.zoomTarget - f.zoom) < .003) f.zoom = f.zoomTarget
    f.width = f.baseWidth / f.zoom
    f.height = HEIGHT / f.zoom
    f.camera += (oldWidth - f.width) * .5
    f.cameraY += (oldHeight - f.height) * .69
  }
  const wanted = frameLeft(f)
  f.camera += (wanted - f.camera) * smoothing
  const margin = Math.min(f.width * .46, f.riding ? 173 : 143)
  f.camera = clamp(f.camera, Math.max(0, f.x + margin - f.width), Math.min(WIDTH - f.width, f.x - margin))
  if (Math.abs(wanted - f.camera) < .1) f.camera = wanted
  if (f.height < HEIGHT) {
    const top = frameTop(f)
    f.cameraY += (top - f.cameraY) * smoothing
    f.cameraY = clamp(f.cameraY, Math.max(0, f.y + 15 - f.height), Math.min(HEIGHT - f.height, f.y - headroom(f)))
    if (Math.abs(top - f.cameraY) < .1) f.cameraY = top
  } else f.cameraY = 0
  if (f.pointer) {
    f.pointer.x = (f.pointer.x - before) * f.width / oldWidth + f.camera
    f.pointer.y = (f.pointer.y - beforeY) * f.height / oldHeight + f.cameraY
  }
}

export function objectAt(x: number, y: number, labels: readonly number[], route: Trail = flat) {
  return route.stops.findIndex((stop, i) =>
    Math.abs(x - stop) < 144 && y > labels[i] - 39 && y < route.y(stop))
}
