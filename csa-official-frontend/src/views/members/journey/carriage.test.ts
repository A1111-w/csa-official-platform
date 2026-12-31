import { describe, expect, it } from 'vitest'
import { collection, storyFor } from '../collection'
import { advanceTour,begin } from './excursion'
import { centreTravel, undercarriage, rideFrame, localTarget, seatOrigin } from './carriage'
import { startWalk, still, jump, headTo, selectStop, tick, switchRide, resizeView } from './motion'
import { loadWorld } from './paint'
import { trail } from './trail'
import type { Ride } from './transport'

const road = trail([260,830,1368,1822],[[0,390],[340,390],[567,483],[752,459],[1130,360],[1492,446],[2100,442]],'wood')
const prototype:Ride={
  title:'单车', trick:'跃动', description:'测试', base:42, hover:0, speed:468, seconds:1.33, apex:79,
  seat(){ return {x:-9,y:-57,lean:.12,scale:.85,hands:[[24,-76],[26,-73]],feet:[[11,-18],[-10,-23]]} },
  rear(){ /* test chassis */ },
}
describe('ride, road and traveller',()=>{
  it('solves a rigid axle pair against the same curve in either direction',()=>{
    for(const direction of [-1,1] as const) {
      for(let x=64;x<=2036;x+=7){
        const { slope, y }=undercarriage(road,x,direction,42,false)
        const axle=42*Math.cos(slope)
        expect(y-42*Math.sin(slope)).toBeCloseTo(road.y(x-direction*axle),2)
        expect(y+42*Math.sin(slope)).toBeCloseTo(road.y(x+direction*axle),2)
      }
    }
  })
  it('keeps the unicycle centred on an apex and mirrors the incline',()=>{
    const a=undercarriage(road,392,1,25,true)
    const b=undercarriage(road,392,-1,25,true)
    expect(a.y).toBe(road.y(392))
    expect(a.slope).toBe(-b.slope)
  })
  it('preserves world-space hand targets through scale and lean',()=>{
    const f=startWalk(road,[],prototype)
    const seat=prototype.seat(rideFrame(f))
    const [x,y]=localTarget(seat,seat.hands[1])
    const c=Math.cos(seat.lean), s=Math.sin(seat.lean)
    expect(seat.x+seat.scale*(x*c-(y+22)*s)).toBeCloseTo(26)
    expect(seat.y+seat.scale*(x*s+(y+22)*c)).toBeCloseTo(-73)
  })
  it('keeps the chosen chapter, triggers a single trick, lands, and walks again',()=>{
    const f=startWalk(road,[],prototype)
    resizeView(f,520)
    expect(f.riding).toBe(true)
    selectStop(f,2)
    for(let i=0;i<105;i++)tick(f,1/60,0)
    expect(f.focus).toBe(2)
    const parked=f.x
    jump(f)
    for(let i=0;i<40;i++)tick(f,1/60,0)
    jump(f)
    const state=rideFrame(f)
    expect(state.used).toBe(1)
    expect(state.air).toBeCloseTo(prototype.apex,1)
    for(let i=0;i<60;i++)tick(f,1/60,0)
    expect(f.y).toBe(f.ground)
    expect(rideFrame(f).action).toBe(1)
    switchRide(f,false)
    for(let i=0;i<40;i++)tick(f,1/60,0)
    expect(f.riding).toBe(false)
    expect(f.station).toBe(2)
    expect(f.visited).toBe(5)
    expect(f.x).toBe(road.stops[2]-115)
    switchRide(f,true)
    for(let i=0;i<40;i++)tick(f,1/60,0)
    expect(f.x).toBe(parked)
    expect(f.y).toBe(road.y(f.x))
  })
  it('stops without replaying a cancelled action and respects a static mount switch',()=>{
    const f=startWalk(road,[],prototype)
    headTo(f,1800); jump(f)
    tick(f,.01,0)
    f.reduced=true; still(f)
    const time=f.t
    jump(f);tick(f,.25,1)
    expect(f.t).toBe(time)
    expect(f.x).toBe(1800)
    expect(f.y).toBe(f.ground)
    expect(rideFrame(f).action).toBe(1)
    switchRide(f,false)
    expect(f.equipped).toBe(0)
    switchRide(f,true)
    expect(f.equipped).toBe(1)
  })
  it('keeps local suspension bounded across all the live routes',async()=>{
    const titles=new Set<string>()
    const actions=new Set<string>()
    for(const row of collection){
      const world=await loadWorld(storyFor(row.member.id)!.slug)
      expect(world.ride).toBeDefined()
      const vehicle=world.ride!
      titles.add(vehicle.title);actions.add(vehicle.trick)
      const f=startWalk(world.trail,world.sights,vehicle)
      for(let i=0;i<120;i++){
        if (i===16) jump(f)
        tick(f,1/30,1)
        const frame=rideFrame(f)
        const pose=vehicle.seat(frame)
        const {x,y,angle}=seatOrigin(f,frame)
        expect([x,y,angle,pose.x,pose.y,...pose.feet.flat(),...pose.hands.flat()].every(Number.isFinite)).toBe(true)
        expect(f.y).toBeLessThanOrEqual(f.ground)
        expect(pose.scale).toBeGreaterThan(0)
      }
    }
    expect(titles.size).toBe(12)
    expect(actions.size).toBe(12)
  })
})

describe('camera and tour',()=>{
  it('keeps the visitor in view on rides, hills and in close-up',()=>{
    const f=startWalk(road,[],prototype)
    for(const width of [601,916,1560,2100]) {
      resizeView(f,width,true,false)
      for(let i=0;i<400;i++){
        if (i%91===30)jump(f)
        tick(f,1/60,i<200 ? 1 : -1)
        expect(f.camera).toBeGreaterThanOrEqual(0)
        expect(f.camera+f.width).toBeLessThanOrEqual(2100.001)
        expect(f.cameraY).toBeGreaterThanOrEqual(0)
        expect(f.cameraY+f.height).toBeLessThanOrEqual(560.001)
        expect(f.x-f.camera).toBeGreaterThan(80)
        expect(f.camera+f.width-f.x).toBeGreaterThan(80)
        expect(f.y-f.cameraY).toBeGreaterThan(115)
        expect(f.y-f.cameraY).toBeLessThan(f.height)
      }
      expect(f.zoom).toBeGreaterThan(1.3)
      resizeView(f,width,false,true)
      expect(f.zoom).toBe(1)
      expect(f.cameraY).toBe(0)
    }
  })
  it('corrects the centre axle along its local normal on every incline',()=>{
    for (const sign of [1,-1]) {
      for (let x=104;x<1850;x+=4) {
        const base=undercarriage(road,x,sign,49,false)
        const mid=centreTravel(road,x,sign,base)
        const tx=x-sign*Math.sin(base.slope)*mid
        expect(base.y+Math.cos(base.slope)*mid).toBeCloseTo(road.y(tx),3)
      }
    }
  })
  it('visits both attractions, demonstrates one trick and preserves reading progress',()=>{
    const targets=[{x:516,y:220,rx:56,ry:45,name:'轮',result:'启'}, {x:1590,y:277,rx:76,ry:54,name:'钟',result:'鸣'}]
    for(const mode of [true,false]){
      const f=startWalk(road,targets,prototype)
      resizeView(f,650)
      selectStop(f,2)
      switchRide(f,mode)
      const tour=begin(f)!
      const reached=new Set<number>()
      for(let i=0;i<2200;i++){
        tick(f,1/60,0)
        const running=advanceTour(f,tour,1/60)
        if(tour.resting) reached.add(tour.at)
        if(!running)break
      }
      expect([...reached]).toEqual([0,1,2,3,4,5])
      expect(f.sights.map(s=>s.hits)).toEqual([1,1])
      expect(f.focus).toBe(3)
      expect(f.station).toBe(2)
      expect(f.visited).toBe(5)
      expect(f.casts).toBe(mode?1:0)
      f.reduced=true
      still(f)
      expect(begin(f)).toBeUndefined()
      expect(advanceTour(f,tour,0)).toBe(false)
    }
  })
})

it('keeps the rounded tyre touching the curve without penetrating it',async()=>{
  for(const id of ['chen-yingxue','gu-mingche','luo-yuhang'] as const){
    const world=await loadWorld(id)
    const {base,wheel:r}=world.ride!
    expect(r).toBeGreaterThan(0)
    let maxGap=0, maxSink=0
    for(const dir of [1,-1]){
      for(let x=96;x<2004;x+=3){
        const support=undercarriage(world.trail,x,dir,base,false,r)
        const c=Math.cos(support.slope),s=Math.sin(support.slope)
        for(const at of (id==='luo-yuhang'?[-base,0,base]:[-base,base])){
          const shift=at===0?centreTravel(world.trail,x,dir,support,r):0
          const cx=x+dir*(at*c-(shift-r!)*s),cy=support.y+at*s+(shift-r!)*c
          let tight=Infinity
          for(let px=-r!;px<=r!;px+=.25){
            const gap=world.trail.y(cx+px)-cy-Math.sqrt(Math.max(0,r!*r!-px*px))
            maxSink=Math.max(maxSink,-gap)
            tight=Math.min(tight,gap)
          }
          maxGap=Math.max(maxGap,tight)
        }
      }
    }
    expect(maxGap).toBeLessThan(.005)
    expect(maxSink).toBeLessThan(.005)
  }
})
