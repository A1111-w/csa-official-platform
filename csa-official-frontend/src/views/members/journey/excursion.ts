import { parkedDistance } from './carriage'
import { discover, headTo, jump, type Walk } from './motion'

export interface Waypoint {
  type: 'station' | 'sight'
  id: number
  centre: number
  park: number
}
export interface Excursion {
  route: Waypoint[]
  at: number
  resting: boolean
  elapsed: number
  until: number
  performing: boolean
  finale: boolean
}

// A guided pass is a view of the scenery. Visiting a chapter along this path
// must not advance the reading progress or change a selected question.
export function itinerary(f: Walk): Waypoint[] {
  const chapters: Waypoint[] = f.trail.stops.map((x,id) => ({
    id, type:'station', centre:x, park:x - (f.riding ? parkedDistance : 115),
  }))
  const sights: Waypoint[] = f.targets.map((site,id) => ({
    id, type:'sight', centre:site.x, park:site.x - (f.riding ? 155 : Math.min(141,Math.max(105,site.rx+42))),
  }))
  return [...chapters,...sights].sort((a,b) => a.centre-b.centre)
}

function depart(f: Walk, trip: Excursion) {
  const next = trip.route[trip.at]
  trip.resting = false
  trip.elapsed = 0
  trip.finale = false
  const distance = Math.abs(next.park - f.x)
  // Take the longest leg in the middle to demonstrate the travel action.
  const lengths = trip.route.slice(1).map((p,i)=>p.park-trip.route[i].park)
  const trickAt = 1 + lengths.indexOf(Math.max(...lengths))
  trip.performing = trip.at === trickAt
  f.hit = -1
  f.age = Infinity
  headTo(f, next.park)
  if (trip.at > 0) f.cruise = trip.performing
    ? Math.max(120,distance/Math.max(1.3,(f.riding ? f.ride?.seconds || 0 : .8)+.3))
    : Math.min(f.cruise, 235)
}

export function begin(f: Walk): Excursion | undefined {
  if (f.reduced || !f.targets.length) return
  const trip: Excursion = { route:itinerary(f), at:0, elapsed:0, until:0, resting:false, performing:false, finale:false }
  depart(f, trip)
  return trip
}

function arrive(f: Walk, trip: Excursion) {
  const where = trip.route[trip.at]
  trip.resting = true
  trip.elapsed = 0
  if (where.type === 'sight') {
    discover(f,where.id)
    trip.finale = trip.route.slice(0,trip.at).some(p=>p.type === 'sight')
    trip.until = trip.finale ? 5.9 : 2.5
  } else {
    f.facing = 1
    f.hit = f.anchor = where.id
    f.age = 0
    trip.until = 1.85
  }
}

export function advanceTour(f: Walk, trip: Excursion, dt: number): boolean {
  if (f.reduced) return false
  trip.elapsed += Math.max(0,Math.min(.055,dt))
  if (trip.resting) {
    if (trip.elapsed < trip.until) return true
    if (trip.at + 1 === trip.route.length) return false
    trip.at++
    depart(f,trip)
  } else {
    if (trip.performing && trip.elapsed > .14) {
      jump(f)
      trip.performing = false
    }
    if (f.aim === null && f.action >= 1 && f.y === f.ground) arrive(f,trip)
  }
  return true
}
