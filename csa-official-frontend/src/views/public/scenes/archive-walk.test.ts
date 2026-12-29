import { describe, expect, it } from 'vitest'
import { archivePose, patrolRoute, shin, stepSeconds, thigh, type Joint } from './archive-walk'

const length=(a:Joint,b:Joint)=>Math.hypot(a.h-b.h,a.s-b.s,a.z-b.z)
const routes=[0,1015,1140].map(patrolRoute)

describe('archive patrol',()=>{
  it('keeps limb lengths and ground contact through both turns and the wrist check',()=>{
    for(const route of routes){
      let lowest=0,slip=0,stretch=0,footHeight=0
      const phases=new Set<string>()
      for(let i=0;i<1000;i++){
        const pose=archivePose(route,i*route.period/1000)
        phases.add(pose.phase)
        let support=Infinity
        for(const joint of pose.skeleton){
          const {hip,knee,ankle,heel,toe,shoulder,elbow,wrist,fist}=joint
          stretch=Math.max(stretch,
            Math.abs(length(hip,knee)-thigh),Math.abs(length(knee,ankle)-shin),
            Math.abs(length(shoulder,elbow)-33),Math.abs(length(elbow,wrist)-28),
            Math.abs(length(wrist,fist)-9),Math.abs(length(heel,toe)-27))
          lowest=Math.min(lowest,heel.h,toe.h)
          support=Math.min(support,heel.h,toe.h)
          footHeight=Math.max(footHeight,Math.min(heel.h,toe.h))
        }
        slip=Math.max(slip,support)
      }
      expect([...phases].sort()).toEqual(['checking','looking','turning','walking'])
      expect(lowest).toBeGreaterThan(-1e-8)
      expect(slip).toBeLessThan(1e-8)
      expect(stretch).toBeLessThan(1e-8)
      expect(footHeight).toBeGreaterThan(10)
    }
  })
  it('plants one heel, rolls off the toes, and swings the opposite arm',()=>{
    const route=routes[0]
    const at=(n:number)=>archivePose(route,(n-1.92)*stepSeconds)
    for(let i=2;i<route.steps;i++){
      const planted=i%2?1:0
      const heel=at(i+.01).skeleton[planted]
      const mid=at(i+.5).skeleton[planted]
      const toes=at(i+.98).skeleton[planted]
      expect(heel.toe.h).toBeGreaterThan(2)
      expect(length(heel.heel,mid.heel)).toBeLessThan(1e-8)
      expect(length(mid.toe,toes.toe)).toBeLessThan(1e-8)
      expect(toes.heel.h).toBeGreaterThan(2)
      const [a,b]=at(i).skeleton
      expect((a.wrist.s-b.wrist.s)*(a.ankle.s-b.ankle.s)).toBeLessThan(0)
    }
  })
  it('preserves the pose at the loop seam without drifting outside a narrow crop',()=>{
    for(const visible of [0,1000,1140]){
      const route=patrolRoute(visible)
      const a=archivePose(route,0),b=archivePose(route,route.period)
      expect(length(a.head,b.head)).toBeLessThan(1e-7)
      expect(length(a.skeleton[0].wrist,b.skeleton[0].wrist)).toBeLessThan(1e-7)
      for(let i=0;i<80;i++){
        const p=archivePose(route,i*route.period/80)
        expect(p.x).toBeGreaterThan(visible+70)
        expect(p.x).toBeLessThan(1510)
      }
    }
  })
})
