import type { Pen } from './world'

// Coordinates in draw(): face to the right, local centre (0,0).
// Silhouette within x=[-42,38], y=[-34,32]. Small glints can extend
// 6 units beyond. The caller handles facing, placement, bob and hit tests.
export interface CompanionFrame {
  t: number // seconds from the one scene clock, 0 when reduced
  stride: number // continuously increasing phase in radians
  rearToe?: number // extra reach over a curved contact surface
  frontToe?: number
  run: number // 0..1 sustained horizontal speed
  lookX: number // -1..1 gaze in local (already flipped) axes
  lookY: number // -1..1, positive down
  joy: number // 0..1..0, reaction to pointer, ride trick or a change of scene
  season: number // 0..1 animated blend to the second atmosphere
  chapter: number // selected article index 0,1,2,3
  reduced: boolean
}
export interface SkyFrame {
  t: number // seconds, 0 when reduced
  season: number // apply ONCE to opacity; 0..1
  reduced: boolean
  left: number // camera left in 2100 x 560 world
  width: number
  x: number // companion centre in world
  y: number
  joy: number // 0..1..0 burst on a change
  floor: (x:number)=>number // ground height in world
}
export type Perch='snow'|'leaf'|'blossom'|'paper'|'sand'
export interface Companion {
  perch?: Perch
  title: string // distinctive short species, 2–4 Chinese characters
  sky: string // distinctive new atmosphere, 3–5 Chinese characters
  motion: 'fly' | 'float' | 'hop'
  draw: (g: Pen, f: CompanionFrame)=>void
  // Sky appears AFTER distant landscape and BEFORE deck. See paint.ts.
  skyLight: (g: Pen, f: SkyFrame)=>void
  // Sparkles / details AFTER deck, BEFORE character, localized, sparse.
  radiance: (g: Pen, f: SkyFrame)=>void
}
