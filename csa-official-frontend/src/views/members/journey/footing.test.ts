import { describe, expect, it } from 'vitest'
import { loadWorld } from './paint'
import { groundPose } from './footing'
import { changeSky, follow } from './escort'
import { jump, resizeView, selectStop, startWalk, still, switchRide, tick } from './motion'
import { bodyAt } from './carriage'
import type { Perch } from './companion'
import type { Realm } from './world'

// The two visible sole edges are independent samples on the drawn figures,
// not a repeat of the solver's internal set of supporting points.
const subjects=[
  ['zhou-baichuan','snow',[[-12,28.875],[16,28.375]]],
  ['gu-mingche','leaf',[[-23,26.75],[24,26.875]]],
  ['chen-yingxue','blossom',[[-9,29.875],[15,29.75]]],
  ['he-yishan','paper',[[-13,27.75],[19,26.625]]],
  ['tang-yuqing','sand',[[-8,27.375],[13,26.125]]],
] as const satisfies readonly [Realm,Perch,readonly (readonly [number,number])[]][]

describe('terrain-aware companions',()=>{
  for(const [slug,material,paws] of subjects) {
    it(slug+' supports both feet on the actual road in either direction',async()=>{
      const w=await loadWorld(slug)
      expect(w.companion?.perch).toBe(material)
      let worst=0, sink=0
      for(const facing of [-1,1])for(let x=52;x<2049;x+=5){
        const stance=groundPose(w.trail,x,facing,material)
        const c=Math.cos(stance.tilt),s=Math.sin(stance.tilt)
        for (const [i,[u,height]] of paws.entries()){
          const v=height+(i===0?stance.rear:stance.front)
          const px=x+facing*(c*u-s*v)
          const py=stance.y+s*u+c*v
          const gap=w.trail.y(px)-py
          worst=Math.max(gap,worst)
          sink=Math.max(sink,-gap)
        }
        expect(stance.shadowY).toBeCloseTo(w.trail.y(stance.shadowX),5)
      }
      expect(worst).toBeLessThan(2.1)
      expect(sink).toBeLessThan(.6)
    })
    it(slug+' keeps elevated props within the lens in both outfit modes',async()=>{
      const w=await loadWorld(slug)
      const f=startWalk(w.trail,w.sights,w.ride)
      let raised=0,grounded=0
      f.reduced=true
      for (const width of [590,1100,2100])for(const high of [true,false])for(const mounted of [true,false]){
        switchRide(f,mounted)
        for(let i=0;i<4;i++) {
          selectStop(f,i)
          resizeView(f,width,high)
          follow(f,w.companion!,0)
          const p=f.guide
          expect(bodyAt(f,p.x,p.y)).toBe(false)
          if (p.raised) {
            raised++
            expect(p.support).toBeGreaterThan(0)
            expect(p.support).toBeLessThanOrEqual(1)
            expect(p.y+49).toBeLessThanOrEqual(f.cameraY+f.height)
          } else {
            grounded++
            const s=groundPose(w.trail,p.x,p.facing,material)
            expect(Math.abs(p.y-s.y)).toBeLessThan(.6)
            expect(Math.abs(p.lean-s.tilt)).toBeLessThan(.001)
          }
          const coords=[p.x,p.y,p.lean,p.support]
          changeSky(f,true)
          follow(f,w.companion!,0)
          expect([p.x,p.y,p.lean,p.support]).toEqual(coords)
        }
      }
      expect(raised).toBeGreaterThan(0)
      expect(grounded).toBeGreaterThan(0)
    })
  }
  it('can resume a close-up on a slope after switching travel mode mid-air',async()=>{
    for(const [id] of subjects){
      const w=await loadWorld(id)
      const f=startWalk(w.trail,w.sights,w.ride)
      resizeView(f,1200,true)
      let min=Infinity, max=-Infinity, touched=0
      for(let frame=0;frame<580;frame++){
        if (frame%175===37) jump(f)
        if (frame%175===66) switchRide(f,!f.riding)
        tick(f,1/60,frame%360<180?1:-1)
        follow(f,w.companion!,1/60)
        const pet=f.guide
        min=Math.min(min,pet.support)
        max=Math.max(max,pet.support)
        if(bodyAt(f,pet.x,pet.y))touched++
      }
      expect(touched,id).toBe(0)
      expect(min,id).toBe(0)
      expect(max,id).toBe(1)
      f.reduced=true
      still(f)
      follow(f,w.companion!,0)
      const last={...f.guide}
      follow(f,w.companion!,1/60)
      expect(f.guide).toEqual(last)
    }
  })
})
