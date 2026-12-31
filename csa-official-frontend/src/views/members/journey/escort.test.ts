import { it, expect, describe } from 'vitest'
import { startWalk, still, selectStop, tick, jump, switchRide, resizeView } from './motion'
import { loadWorld } from './paint'
import { landscapes } from './model'
import { collection, storyFor } from '../collection'
import type { Realm } from './world'
import { atCompanion, changeSky, follow, skyFrame } from './escort'
import type { Companion } from './companion'
import { pose } from './moments'
import { publicBook } from './public-book'
import { bodyAt } from './carriage'

const skimmer:Companion = {
  title:'旅伴', sky:'夜', motion:'fly',
  draw() { /* layout only */ },
  skyLight() { /* layout only */ },
  radiance() { /* layout only */ },
}
const realms=Object.keys(landscapes) as Realm[]

describe('travelling companions',()=>{
  it('has a smooth reversible transition with no background timers',()=>{
    const f=startWalk()
    follow(f,skimmer,0)
    expect(skyFrame(f).season).toBe(0)
    changeSky(f,true)
    for(let i=0;i<21;i++) follow(f,skimmer,1/50)
    expect(skyFrame(f).season).toBeGreaterThan(.4)
    expect(skyFrame(f).season).toBeLessThan(.5)
    const a=skyFrame(f).season
    changeSky(f,false)
    expect(skyFrame(f).season).toBe(a)
    for(let i=0;i<22;i++) follow(f,skimmer,1/50)
    expect(skyFrame(f).season).toBe(0)
    expect(f.visited).toBe(1)
    expect(f.sights.map(s=>s.hits)).toEqual([0,0])
  })
  it('updates instantly and deterministically with motion paused',()=>{
    const f=startWalk()
    f.reduced=true
    still(f)
    follow(f,skimmer,0)
    changeSky(f,true)
    expect(skyFrame(f).season).toBe(1)
    selectStop(f,2)
    resizeView(f,860,true)
    follow(f,skimmer,0)
    expect(atCompanion(f,f.guide.x,f.guide.y)).toBe(true)
    expect(atCompanion(f,f.x,f.y)).toBe(false)
    const snapshot={...f.guide}
    for(let i=0;i<90;i++){
      tick(f,1/60,1)
      follow(f,skimmer,1/60)
    }
    expect(f.guide).toEqual(snapshot)
    expect(f.guide.hover).toBe(false)
    expect(skyFrame(f).t).toBe(0)
    expect(skyFrame(f).joy).toBe(0)
  })
  it('keeps individual conditions and does not share the viewfinder with the journey',async()=>{
    const pets=new Set<string>(), skies=new Set<string>(), styles=new Set<unknown>()
    for(const slug of realms) {
      const world=await loadWorld(slug)
      const buddy=world.companion!
      expect(buddy,slug).toBeDefined()
      pets.add(buddy.title)
      skies.add(buddy.sky)
      styles.add(buddy.draw)
      const live=startWalk(world.trail,world.sights,world.ride)
      const stillLife=pose(slug,world,1.2)
      changeSky(stillLife,true)
      follow(stillLife,buddy,0)
      expect(stillLife.guide.blend).toBe(1)
      expect(live.guide.active).toBe(false)
      expect(live.guide.ready).toBe(false)
      expect(live.visited).toBe(1)
      expect(live.station).toBe(0)
    }
    expect(pets.size).toBe(12)
    expect(skies.size).toBe(12)
    expect(styles.size).toBe(12)
  })
  it('keeps companions framed through a change of direction, a climb and a moving close-up',async()=>{
    for(const slug of realms){
      const world=await loadWorld(slug), buddy=world.companion!
      const f=startWalk(world.trail,world.sights,world.ride)
      resizeView(f,1296)
      let smallestMargin=1e5
      const hidden:number[]=[]
      for(let i=0;i<630;i++){
        if(i===20 || i===271 || i===491) jump(f)
        if(i===16 || i===144 || i===360) resizeView(f,i===144?590:1192,true,false)
        if(i===298 || i===456) switchRide(f,!f.riding)
        tick(f,i%20===0 ? .055 : 1/60,i%380<190?1:-1)
        follow(f,buddy,1/60)
        const p=f.guide
        if (bodyAt(f,p.x,p.y)) hidden.push(i)
        smallestMargin=Math.min(smallestMargin,p.x-f.camera,f.camera+f.width-p.x,p.y-f.cameraY,f.cameraY+f.height-p.y)
      }
      expect(hidden, slug+' in front of rider').toEqual([])
      expect(smallestMargin,slug).toBeGreaterThanOrEqual(32)
    }
  })
  it('retains a clear point to call each animal at every stationary reading stop',async()=>{
    const covered:string[]=[]
    for(const slug of realms) {
      const world=await loadWorld(slug)
      const f=startWalk(world.trail,world.sights,world.ride)
      f.reduced=true
      for(const ride of [true,false])for(const w of [365,560,1160,2100])for(const close of [true,false]){
        switchRide(f,ride)
        for(let i=0;i<4;i++) {
          selectStop(f,i)
          resizeView(f,w,close)
          follow(f,world.companion!,0)
          if(bodyAt(f,f.guide.x,f.guide.y)) covered.push([slug,i,ride,w,close].join('/'))
          if(f.targets.some(s=>Math.hypot(f.guide.x-s.x,f.guide.y-s.y)<26))covered.push(['sight',slug,i,ride,w,close,f.guide.x,f.guide.y].join('/'))
        }
      }
    }
    expect(covered).toEqual([])
  })
  it('shows only the published skill facts associated with each editorial résumé',()=>{
    for (const item of collection) {
      const chapter=publicBook(item,storyFor(item.member.id)).chapters[1]
      expect(chapter.facts?.map(f=>f[0])).toEqual(['主攻方向','常用语言','课余爱好','感兴趣的赛事'])
      expect(chapter.facts?.every(f=>f[1].trim())).toBe(true)
      expect(publicBook(item).chapters[1].facts).toBeUndefined()
    }
  })
})
