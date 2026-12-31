import { GROUND, STOPS, WIDTH, type WorldFrame } from './world'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
const walkable = (x: number) => clamp(x, 49, WIDTH - 49)
const reach = 168
const stride = 92
const approach = (i: number) => STOPS[i] - 115
const direction = (n: number) => n < 0 ? -1 : 1

export interface Walk extends WorldFrame {
  step: number
  run: number
  lift: number
  landed: number
  finish: number
  station: number
  aim: number | null
  anchor: number | null
  speed: number
  cruise: number
  centre: number
}

export function startWalk(): Walk {
  return {
    x: approach(0), y: GROUND, t: 0, facing: 1, width: WIDTH, camera: 0,
    focus: 0, visited: 1, hit: -1, age: Infinity, pointer: null, reduced: false,
    step: 0, run: 0, lift: 0, landed: Infinity, finish: Infinity,
    station: 0, aim: null, anchor: 0, speed: 0, cruise: 0, centre: STOPS[0] - 55,
  }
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
  // Long chapter shortcuts should arrive quickly. The last few steps slow down.
  f.cruise = Math.max(395, Math.abs(to - f.x) * 1.32)
  if (f.reduced || Math.abs(to - f.x) < 1) settle(f)
}

function sense(f: Walk) {
  f.focus = STOPS.findIndex(stop => Math.abs(f.x - stop) <= reach)
  const lead = f.anchor === null ? (f.run ? f.facing * Math.min(90, f.width * 0.14) : 0) : 55
  f.centre = f.x + lead
}

function settle(f: Walk) {
  if (f.aim !== null) f.x = f.aim
  f.aim = null
  if (f.anchor !== null) f.facing = 1
  f.run = f.speed = 0
  sense(f)
}

export function still(f: Walk) {
  f.lift = 0
  f.y = GROUND
  settle(f)
  f.camera = frameLeft(f)
  f.pointer = null
  f.landed = f.finish = f.age = Infinity
}

export function selectStop(f: Walk, i: number) {
  if (!Number.isInteger(i) || i < 0 || i >= STOPS.length) return
  f.hit = f.anchor = f.station = i
  f.age = 0
  if (f.visited !== 15 && (f.visited | (1 << i)) === 15) f.finish = 0
  f.visited |= 1 << i
  position(f, approach(i))
  if (f.reduced) still(f)
}

export function headTo(f: Walk, x: number) {
  f.anchor = null
  position(f, x)
  if (f.reduced) still(f)
}

export function jump(f: Walk) {
  if (f.reduced || f.y < GROUND || f.lift !== 0) return
  f.lift = -512
  f.landed = Infinity
}

export function tick(f: Walk, elapsed: number, held: number) {
  if (f.reduced) return
  const dt = clamp(elapsed, 0, 0.05)
  f.t += dt
  f.age += dt
  f.finish += dt
  f.landed += dt
  if (held) {
    f.aim = f.anchor = null
    f.facing = direction(held)
  }
  const was = f.x
  if (f.aim !== null) {
    const left = f.aim - f.x
    f.speed = direction(left) * Math.min(f.cruise, 115 + 7.8 * Math.abs(left))
    if (Math.abs(left) <= Math.abs(f.speed) * dt + 0.2) {
      settle(f)
      // Repeat the object's reaction in sight after a long camera move.
      if (f.anchor !== null && f.age > 0.54) f.age = 0
    } else f.x += dt * f.speed
  } else {
    f.speed += (held * 330 - f.speed) * (1 - Math.exp(-dt * (held ? 18 : 30)))
    f.x = walkable(f.x + dt * f.speed)
  }
  const travel = Math.abs(f.x - was)
  f.step += 2 * Math.PI * Math.min(travel / stride, dt * 4.2)
  f.run += (Math.min(1, travel / (Math.max(dt, 0.001) * 190)) - f.run) * (1 - Math.exp(-dt * 21))
  if (f.run < 0.005) f.run = 0
  if (f.y < GROUND || f.lift) {
    f.y += dt * (f.lift + dt * 670)
    f.lift += dt * 1340
    if (f.y >= GROUND) {
      f.landed = 0
      f.lift = 0
      f.y = GROUND
    }
  }
  sense(f)
  const before = f.camera
  const wanted = frameLeft(f)
  f.camera += (wanted - f.camera) * (1 - Math.exp(-dt * 12))
  // At high speed keep the avatar comfortably inside even a narrow phone screen.
  const margin = Math.min(f.width / 3, 143)
  f.camera = clamp(f.camera, Math.max(0, f.x + margin - f.width), Math.min(WIDTH - f.width, f.x - margin))
  if (Math.abs(wanted - f.camera) < 0.1) f.camera = wanted
  if (f.pointer) f.pointer.x += f.camera - before
}

export function objectAt(x: number, y: number, labels: readonly number[]) {
  return STOPS.findIndex((stop, i) => Math.abs(x - stop) < 144 && y > labels[i] - 39 && y < GROUND)
}
