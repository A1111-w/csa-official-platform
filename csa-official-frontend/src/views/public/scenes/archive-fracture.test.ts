import { describe,expect,it } from 'vitest'
import { crust, platePose, project, rimSegments } from './archive-fracture'
import { globe, story } from './archive-story'

describe('the archive planet breaks and returns without a camera cut',()=>{
  it('cuts one disk into contiguous, non-degenerate plates',()=>{
    // A clipped point on the original disk can lie inside the radius, on
    // a chord. Identify that chord by its outward normal, not its endpoints.
    const step=2*Math.PI/rimSegments
    const apothem=globe.r*Math.cos(step/2)
    let area=0
    const edges=new Map<string,number>()
    for(const p of crust){
      expect(p.outer.length).toBeGreaterThanOrEqual(3)
      expect(p.outer.length).toBe(p.inner.length)
      expect(p.depth).toBeGreaterThan(0)
      let signed=0
      for(let i=0;i<p.outer.length;i++){
        const a=p.outer[i],b=p.outer[(i+1)%p.outer.length]
        signed+=.5*(a.x*b.y-a.y*b.x)
        const points=[a,b].map(v=>[v.x+p.centre.x,v.y+p.centre.y])
        const azimuth=Math.atan2(points[0][1]+points[1][1],points[0][0]+points[1][0])
        const n=(Math.floor(azimuth/step)+.5)*step
        if(points.every(([x,y])=>Math.abs(x*Math.cos(n)+y*Math.sin(n)-apothem)<1e-6))continue
        const key=points.map(point=>point.map(n=>Math.round(n*1000)).join(',')).sort().join(':')
        edges.set(key,(edges.get(key)??0)+1)
      }
      expect(signed).toBeGreaterThan(1)
      area+=signed
    }
    expect([...edges.values()].every(n=>n===2)).toBe(true)
    expect(area).toBeCloseTo(rimSegments*globe.r**2*Math.sin(step)*.5,6)
    expect(Math.abs(area-Math.PI*globe.r**2)/(Math.PI*globe.r**2)).toBeLessThan(.001)
  })
  it('keeps every piece rigid as it spins, with both sides of the surface visible',()=>{
    let closest=0,farthest=0,inverted=0
    for(const piece of crust){
      const v=piece.outer[0],w=piece.inner[1]
      const actual=Math.hypot(v.x-w.x,v.y-w.y,v.z-w.z)
      for(const time of [1.7,2.04,2.62,3.82,4.76,5.51,6.32,7.22]){
        const m=platePose(piece,time),a=project(v,m),b=project(w,m)
        expect(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)/m.size).toBeCloseTo(actual,7)
        closest=Math.max(closest,m.z);farthest=Math.min(farthest,m.z)
        if(m.m22<0)inverted++
      }
    }
    expect(closest).toBeGreaterThan(50)
    expect(farthest).toBeLessThan(-50)
    expect(inverted).toBeGreaterThan(5)
  })
  it('propagates from the contact, keeps one continuous trajectory and seats every piece',()=>{
    const delays=crust.map(p=>p.delay)
    expect(Math.max(...delays)-Math.min(...delays)).toBeGreaterThan(.20)
    let maxStep=0
    for(const p of crust){
      const start=platePose(p,story.impact)
      let last=start
      for(let i=1;i<450;i++){
        const now=platePose(p,story.impact+i/60)
        maxStep=Math.max(maxStep,Math.hypot(now.x-last.x,now.y-last.y,now.z-last.z))
        last=now
      }
      const finish=platePose(p,story.whole)
      expect(finish.x).toBeCloseTo(start.x,7)
      expect(finish.y).toBeCloseTo(start.y,7)
      expect([finish.z+0,finish.size,finish.fracture]).toEqual([0,1,0])
    }
    expect(maxStep).toBeLessThan(8)
  })
})
