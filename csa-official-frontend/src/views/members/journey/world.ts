import type { EditorialSlug } from '../collection'

export type Pen = CanvasRenderingContext2D
export type Realm = EditorialSlug
export const WIDTH = 2100
export const HEIGHT = 560
export const GROUND = 442
export const STOPS = [300, 800, 1300, 1800] as const
export interface WorldFrame {
  t: number // seconds of scene time, not wall time
  camera: number // left edge, in world coordinates
  width: number // visible width, in world coordinates
  x: number // traveller's feet
  y: number
  facing: -1 | 1
  focus: number // nearest active station index, -1 in transit
  visited: number // bitmask, 1 << index
  hit: number // last station activated, -1 before first action
  age: number // seconds since activation, Infinity before first action
  pointer: { x:number, y:number } | null
  reduced: boolean
}
export interface World {
  title: string
  accent: string // bright label color on dark
  labels: readonly [number,number,number,number] // centre y of each floating label
  sky(g:Pen): void // opaque, cached, very distant layer (parallax)
  scenery(g:Pen): void // transparent, cached, horizon and middle distance
  deck(g:Pen): void // transparent, cached, walking surface and four main objects
  air?(g:Pen,f:WorldFrame):void // world x, behind deck
  animate(g:Pen,f:WorldFrame): void // world x, after deck before character
  foreground?(g:Pen,f:WorldFrame):void // world x, sparse details in front of feet
}

export function randomSeed(seed:number){
  return (a=0,b=1)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return a+(b-a)*seed/4294967296
  }
}
