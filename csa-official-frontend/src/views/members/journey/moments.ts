import type { Realm, World } from './world'
import { startWalk, type Walk } from './motion'

// Length, featured frame, last device, and time phase of the ambient scenery.
// All values are local, independent of wall time and network activity.
export const moments = {
  'wang-yuwei':[6.5,1.8,1,3],
  'lin-zhiyuan':[6.5,1.9,1,3],
  'chen-yingxue':[5.52,.8,1,0],
  'zhou-baichuan':[6.5,1.42,1,3],
  'xu-peining':[4.1,1.35,1,3.6],
  'he-yishan':[5.1,1.18,1,0],
  'luo-yuhang':[5.8,1.27,1,3.6],
  'gu-mingche':[6.5,1.92,1,3],
  'shen-jiahe':[4.5,.7,1,0],
  'tang-yuqing':[3.8,2,0,3.6],
  'jiang-shuning':[4.35,1.43,1,0],
  'cheng-siyuan':[4.6,1.35,0,3.6],
} as const satisfies Record<Realm, readonly [number,number,0|1,number]>

export function pose(realm:Realm, world:World, at:number, x?:number, riding=true): Walk {
  const [duration,,last,offset] = moments[realm]
  const f = startWalk(world.trail, world.sights,riding ? world.ride : undefined)
  const time = Math.max(0,Math.min(duration,at))
  const stop = world.sights[last]
  f.t = time + offset
  f.duetAge = time
  f.discovery = last
  f.anchor = null
  f.visited = 15
  f.focus = -1
  const edge = f.riding ? 94 : 49
  f.x = Math.max(edge, Math.min(2100-edge, x ?? stop.x - (f.riding ? 156 : Math.min(stop.rx + 42,141))))
  f.facing = f.x <= stop.x ? 1 : -1
  f.y = f.ground = world.trail.y(f.x)
  f.incline = world.trail.slope(f.x)
  f.sights.forEach((s, i) => {
    s.hits = 1
    s.age = time + (last === i ? 0 : 5)
    s.near = Math.abs(f.x - world.sights[i].x) < 164
  })
  return f
}
