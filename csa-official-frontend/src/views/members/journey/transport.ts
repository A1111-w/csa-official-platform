import type { Pen } from './world'

export type GearPoint = readonly [number, number]
export type Pair = readonly [GearPoint, GearPoint]

export interface Seat {
  // x/y is the hip relative to the vehicle's local origin. Y grows down.
  x: number
  y: number
  scale: number // 0.66–1.0. The character's head centre is 46*scale above the hip.
  lean: number // radians, positive leans towards the front
  hands: Pair // far hand, near hand. Screen grip centres in vehicle coordinates.
  feet: Pair // far shoe, near shoe. Sole centres, also vehicle coordinates.
  boot?: readonly [number, number] // far, near rotation in radians
}

export interface RideFrame {
  t: number // scene seconds, frozen in reduced mode
  travel: number // rolled distance from wheels in world units
  supportY?: number // road contact origin before elevation and flight
  middle?: number // middle axle vertical deflection in vehicle coordinates
  movement: number // smoothed 0..1 normalized speed
  equipped: number // 0..1, a short mount/dismount transition
  air: number // height above support, in world units
  rise: number // -1..+1; positive going up
  slope: number // angle to the road, in vehicle coordinates
  action: number // 0..1 through the whole action, 1 while idle
  power: number // 0..1..0 gesture envelope
  landing: number // 0..1..0 spring on landing
  reduced: boolean
  used: number // cumulative action presses
}

// The plate is centred on the line between axles. Local x points forward,
// local y is positive down. The caller handles facing, ground incline, bank,
// and vertical movement. The ground is at y=0 when hover=0. Wheels should
// touch y=0 at x=-base,+base. Keep the vehicle inside x=-88..85, and keep
// the normal head centre about y=-86 or lower to stay clear of signs.
export interface Ride {
  title: string // button noun, 2 to 4 characters
  trick: string // custom move, 2 to 5 characters
  description: string // what the rider does
  wheel?: number // visible tyre radius used for tangent contact
  single?: boolean // balance directly on the centre contact
  base: number // half wheelbase, range 25 to 53
  hover: number // natural lift of local origin above ground, 0 to 34
  speed: number // max keyboard speed, 320 to 620
  seconds: number // action duration (1 to 2.7)
  apex: number // desired max vertical jump height of entire ride, range 0..92
  // Extra pose beyond base road slope. A turn or a bank must include the rider.
  bank?(f: RideFrame): number // radians
  // A small material response can move the body of the ride. The caller
  // applies the bank before drawing both vehicle layers and the traveller.
  seat(f: RideFrame): Seat
  rear(g:Pen,f:RideFrame): void // behind the traveller
  front?(g:Pen,f:RideFrame): void // foreground trim
}
