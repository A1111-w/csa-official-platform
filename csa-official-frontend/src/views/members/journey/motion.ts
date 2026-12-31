import { STOPS, WIDTH, type Sight, type SightState, type WorldFrame } from './world'
import { flat, type Trail } from './trail'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
const walkable = (x: number) => clamp(x, 49, WIDTH - 49)
const stride = 74
const approach = (f: Walk, i: number) => f.trail.stops[i] - 115
const direction = (n: number) => n < 0 ? -1 : 1
const resting = (): SightState => ({ hits: 0, age: Infinity, near: false, hover: false })

export interface Walk extends WorldFrame {
  trail: Trail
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

export function startWalk(trail = flat, targets: readonly Sight[] = []): Walk {
  const x = trail.stops[0] - 115
  const ground = trail.y(x)
  return {
    trail, targets, sights: [resting(), resting()], discovery: -1, duetAge: Infinity,
    x, y: ground, ground, t: 0, facing: 1, width: WIDTH, camera: 0,
    focus: 0, visited: 1, hit: -1, age: Infinity, pointer: null, reduced: false,
    step: 0, run: 0, lift: 0, landed: Infinity, finish: Infinity,
    station: 0, aim: null, anchor: 0, speed: 0, cruise: 0, centre: x + 55,
    incline: trail.slope(x), footfalls: [], lastStep: 0,
  }
}

// The reader remains interactive while the landscape code is loading. Match
// the latest chapter to the real anchor instead of replaying intermediate clicks.
export function configure(f: Walk, trail: Trail, targets: readonly Sight[]) {
  f.trail = trail
  f.targets = targets
  f.discovery = -1
  f.sights = [resting(), resting()]
  f.anchor = f.station
  f.aim = approach(f, f.station)
  still(f)
}

export function resizeView(f: Walk, width: number) {
  f.width = clamp(width, 1, WIDTH)
  f.camera = frameLeft(f)
}

function frameLeft(f: Walk) {
  return clamp(f.centre - f.width / 2, 0, WIDTH - f.width)
}

function position(f: Walk, target: number) {
  const to = walkable(target)
  f.aim = to
  if (f.x !== to) f.facing = direction(to - f.x)
  f.cruise = Math.max(340, Math.abs(to - f.x) * 1.31)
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
    : target ? clamp((target.x - f.x) * .6, -60, 60) : 55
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
  f.lift = 0
  f.ground = f.y = f.trail.y(f.x)
  f.incline = f.trail.slope(f.x)
  f.camera = frameLeft(f)
  f.pointer = null
  f.footfalls.length = 0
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
  position(f, target.x - side * clamp(target.rx + 42, 105, 141))
  if (f.reduced) still(f)
}

export function headTo(f: Walk, x: number) {
  f.anchor = null
  f.discovery = -1
  position(f, x)
  if (f.reduced) still(f)
}

export function jump(f: Walk) {
  if (f.reduced || f.y < f.ground || f.lift !== 0) return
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
    f.speed += (held * 330 - f.speed) * (1 - Math.exp(-dt * (held ? 18 : 30)))
    f.x = walkable(f.x + dt * f.speed)
  }
  f.ground = f.trail.y(f.x)
  f.incline = f.trail.slope(f.x)
  // Integrate a real flight arc in world coordinates, independent of the
  // height directly below the airborne visitor. Only contact follows slopes.
  if (airborne) {
    f.y += dt * (f.lift + dt * 670)
    f.lift += dt * 1340
    if (f.y >= f.ground) {
      f.landed = 0
      f.lift = 0
      f.y = f.ground
    }
  } else f.y = f.ground
  const travel = Math.hypot(f.x - was, f.ground - support)
  f.step += 2 * Math.PI * Math.min(travel / stride, dt * 5.1)
  f.run += (Math.min(1, travel / (Math.max(dt, .001) * 190)) - f.run) * (1 - Math.exp(-dt * 21))
  if (f.run < .005) f.run = 0
  const foot = Math.floor(f.step / Math.PI)
  if (foot !== f.lastStep && !airborne) {
    f.footfalls.push({ x:f.x, y:f.ground, time:f.t, facing:f.facing, front:!!(foot % 2) })
    if (f.footfalls.length > 16) f.footfalls.shift()
  }
  f.lastStep = foot
}

export function tick(f: Walk, elapsed: number, held: number) {
  if (f.reduced) return
  const dt = clamp(elapsed, 0, .055)
  f.t += dt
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
  const before = f.camera
  const wanted = frameLeft(f)
  f.camera += (wanted - f.camera) * (1 - Math.exp(-dt * 12))
  const margin = Math.min(f.width / 3, 143)
  f.camera = clamp(f.camera, Math.max(0, f.x + margin - f.width), Math.min(WIDTH - f.width, f.x - margin))
  if (Math.abs(wanted - f.camera) < .1) f.camera = wanted
  if (f.pointer) f.pointer.x += f.camera - before
}

export function objectAt(x: number, y: number, labels: readonly number[], route: Trail = flat) {
  return route.stops.findIndex((stop, i) =>
    Math.abs(x - stop) < 144 && y > labels[i] - 39 && y < route.y(stop))
}
