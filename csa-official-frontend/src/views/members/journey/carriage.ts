import type { Walk } from './motion'
import type { GearPoint, RideFrame, Seat } from './transport'
import type { Trail } from './trail'

export const parkedDistance = 153
export const rideMargin = 92

// Find the lowest possible tyre centre without pushing the curved rim
// below the ground. The contact point shifts inward on a convex surface.
export function wheelCentre(road: Trail, centre:number, r:number) {
  if (!r) return road.y(centre)
  let d = 0
  for(let i=0;i<9;i++) {
    const slope = road.slope(centre+d)
    const next = -r*slope/Math.sqrt(1+slope*slope)
    if (Math.abs(next-d)<.0001) { d=next; break }
    d=next
  }
  return road.y(centre+d) - Math.sqrt(Math.max(0,r*r-d*d))
}

export function undercarriage(road: Trail, x: number, facing: number, base: number, single: boolean, wheel=0) {
  // The wheelbase is a rigid chord. Iterate its angle and sample both tyres
  // until the pair shares one rigid frame, even at a crest or a hollow.
  if (single) return { y:road.y(x), slope:Math.atan(road.slope(x) * facing) }
  let slope = Math.atan(road.slope(x) * facing)
  let y = 0
  for (let i = 0; i < 9; i++) {
    const c=Math.cos(slope), w=base*c
    const hub=x+facing*wheel*Math.sin(slope)
    const back=wheelCentre(road,hub-w*facing,wheel)
    const front=wheelCentre(road,hub+w*facing,wheel)
    y=(front+back)*.5+wheel*c
    const angle=Math.atan2(front-back,2*w)
    if (Math.abs(angle-slope)<.000001) { slope=angle; break }
    slope=angle
  }
  return {y,slope}
}

// The middle wheel of a rover follows a normal to the chassis. Intersect
// that normal with the original curve, including the horizontal projection.
export function centreTravel(road: Trail, x:number, facing:number, support:{ slope:number,y:number }, wheel=0) {
  const c=Math.cos(support.slope), s=Math.sin(support.slope)*facing
  let y=(road.y(x)-support.y)*c
  for(let i=0;i<4;i++) {
    const tx=x-s*(y-wheel)
    const error=wheelCentre(road,tx,wheel)-support.y-c*(y-wheel)
    if (Math.abs(error)<.0001) break
    y+=error/Math.max(.15,c+s*road.slope(tx))
  }
  return y
}

export function rideFrame(f: Walk): RideFrame {
  const action = f.reduced ? 1 : f.action
  const running = action < 1
  const support = undercarriage(f.trail, f.x, f.facing, f.ride?.base || 40, !!f.ride?.single, f.ride?.wheel)
  return {
    t: f.reduced ? 0 : f.t,
    travel: f.travel,
    movement: f.reduced ? 0 : f.throttle,
    equipped: f.equipped,
    action,
    rise: running ? 1 - 2 * action : 0,
    air: f.ground - f.y,
    slope: support.slope, supportY:support.y,
    middle: frameContact(f, support),
    power: running ? Math.sin(Math.PI * action) : 0,
    landing: f.landed < .3 ? Math.sin(Math.PI * f.landed / .3) : 0,
    used: f.casts, reduced: f.reduced,
  }
}

function frameContact(f:Walk, support:{slope:number,y:number}) {
  if (!f.ride || f.ride.single || f.ride.hover) return 0
  return centreTravel(f.trail, f.x, f.facing, support,f.ride.wheel)*Math.max(0,1-(f.ground-f.y)/14)
}

export function seatOrigin(f: Walk, frame: RideFrame) {
  const ride = f.ride!
  const baseY = frame.supportY ?? undercarriage(f.trail, f.x, f.facing, ride.base, !!ride.single, ride.wheel).y
  const hovering = Math.min(1,ride.hover / 20)
  const lift = ride.hover + hovering * (Math.sin(frame.t * 2.8) * 2.4 + frame.movement * 3)
  const angle = frame.slope * (1 - hovering * .77) * (1 - .83 * frame.power) + (ride.bank?.(frame) ?? 0)
  return { x:f.x, y:baseY - frame.air - lift, angle }
}

// Inverse of the rider's hip transform. Preserve the artist's two grip and
// pedal positions even as the rider leans, bends or changes apparent size.
export function localTarget(seat: Seat, destination: GearPoint): GearPoint {
  const x = (destination[0] - seat.x) / seat.scale
  const y = (destination[1] - seat.y) / seat.scale
  const c = Math.cos(seat.lean), s = Math.sin(seat.lean)
  return [x * c + y * s, -x * s + y * c - 22]
}

export function bodyAt(f: Walk, x: number, y: number) {
  if (!f.riding || !f.ride) return Math.abs(x - f.x) <= 37 && y >= f.y - 105 && y <= f.y + 9
  const origin = seatOrigin(f,rideFrame(f))
  const dx = (x - origin.x) * f.facing
  const dy = y - origin.y
  const c = Math.cos(origin.angle), s = Math.sin(origin.angle)
  const sx = c * dx + s * dy
  const sy = -s * dx + c * dy
  return (Math.abs(sx) < 72 && sy <= 7 && sy >= -46) ||
    (Math.abs(sx) < 40 && sy >= -121 && sy <= -25)
}
