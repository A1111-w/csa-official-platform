import { test,expect,type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

async function openWindow(page:Page){
  await fixtures(page)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('./resources')
  await expect(page.locator('.archive-scene')).toHaveAttribute('data-playback','running',{timeout:15_000})
}
async function time(page:Page,t:number){
  return page.locator('.archive-window').evaluate(async(el,value)=>{
    const c=el as HTMLCanvasElement,clock=c.getAnimations()[0]
    clock.pause()
    clock.currentTime=value*1000
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const g=c.getContext('2d')!
    const x=Math.floor((1748-1190)*c.width/730),y=Math.floor((258-68)*c.height/550)
    const radius=Math.round(c.width/730*102)
    const image=g.getImageData(x-radius,y-radius,radius*2,radius*2).data
    let white=0,warm=0,cold=0,coverage=0
    for(let i=0;i<image.length;i+=4){
      const k=image[i+3]/255
      if(Math.min(image[i],image[i+1],image[i+2])*k>246)white++
      warm+=k*Math.max(0,image[i]-image[i+2])
      cold+=k*Math.max(0,image[i+2]-image[i])
      coverage+=k
    }
    const area=image.length/4
    return {white:white/area,warm:warm/area,cold:cold/area,coverage:coverage/area,
      phase:c.closest('.archive-scene')?.getAttribute('data-phase'),path:c.dataset.debris}
  },t)
}

test('the archive strike blooms locally, cools into the repair field and survives device loss',async({page})=>{
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(...args:unknown[]){
      const ctx=Reflect.apply(get,this,args)
      if(ctx&&args[0]==='webgl2'&&this.width===326&&this.height===334){
        Object.defineProperty(window,'loseTestDevice',{value:()=>ctx.getExtension('WEBGL_lose_context')?.loseContext(),configurable:true})
      }
      return ctx
    }})
  })
  await openWindow(page)
  const start=await time(page,.24)
  const hit=await time(page,2.04)
  const debris=await time(page,2.70)
  expect(hit.path).toBe('webgl2')
  expect(hit.phase).toBe('impact')
  expect(hit.white).toBeLessThan(.025)
  expect(hit.warm).toBeGreaterThan(start.warm+15)
  expect(debris.coverage).toBeGreaterThan(start.coverage)
  await page.evaluate(()=>Reflect.get(window,'loseTestDevice')())
  const after=await time(page,3.06)
  expect(after.path).toBe('canvas')
  expect(after.warm).toBeGreaterThan(12)
  const repair=await time(page,6.02)
  expect(repair.cold).toBeGreaterThan(after.cold+18)
  const next=await time(page,12.3)
  expect(next.coverage).toBeCloseTo(start.coverage,3)
  expect(next.cold).toBeCloseTo(start.cold,3)
  expect(await page.pageErrors()).toEqual([])
})

test('the same impact is playable without a WebGL context and replays without restarting the walker',async({page})=>{
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(...args:unknown[]){
      return args[0]==='webgl2'?null:Reflect.apply(get,this,args)
    }})
  })
  await openWindow(page)
  const impact=await time(page,2.70)
  expect(impact.path).toBe('canvas')
  const walk=page.locator('.archive-walker')
  await expect(walk).toHaveAttribute('data-walk','running')
  const phase=()=>walk.evaluate(el=>Number(el.getAnimations()[0]?.currentTime))
  await walk.evaluate(el=>{const a=el.getAnimations()[0];a.pause();a.currentTime=3550})
  await page.getByRole('button',{name:'重放星球重组'}).press('Enter')
  await expect(page.locator('.archive-scene')).toHaveAttribute('data-phase','approach')
  expect(await phase()).toBeCloseTo(3550,0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.locator('.archive-scene')).toHaveAttribute('data-playback','still')
  await expect(walk).toHaveAttribute('data-walk','still')
  await expect(page.locator('.sky-cue')).toBeHidden()
  expect(await page.pageErrors()).toEqual([])
})

test('the globe and the guide can recover when the original surface fails before launch',async({page})=>{
  let attempts=0
  await page.route('**/assets/plates/archive-surface-*.webp',route=>{
    if(++attempts===1)return route.abort()
    return route.fallback()
  })
  await fixtures(page)
  await page.goto('./resources')
  const stage=page.locator('.archive-scene')
  await expect(stage).toHaveAttribute('data-playback','poster')
  await page.evaluate(()=>window.dispatchEvent(new Event('online')))
  await expect(stage).toHaveAttribute('data-playback','running',{timeout:15_000})
  expect(attempts).toBe(2)
  await expect(page.locator('.archive-photo')).toHaveAttribute('data-drawn','optical-archive')
  expect((await time(page,2.04)).warm).toBeGreaterThan(12)
})

for(const quiet of [true,false]){
  test('an offline window recovers on return, including reduced motion '+quiet,async({page})=>{
    await fixtures(page)
    await page.setViewportSize({width:390,height:740})
    await page.emulateMedia({reducedMotion:quiet?'reduce':'no-preference'})
    let requests=0
    const sequence:string[]=[]
    page.on('request',req=>{
      if(/\/assets\/plates\/archive-(?:impact|reassembly)-/.test(req.url()))sequence.push(req.url())
    })
    await page.route('**/assets/plates/archive-surface-*.webp',route=>{
      if(++requests===1)return route.abort()
      return route.fallback()
    })
    await page.goto('./resources')
    const scene=page.locator('.archive-scene')
    const header=page.locator('.public-sky-heading')
    await expect(scene).toHaveAttribute('data-playback','poster')
    await page.addStyleTag({content:'.atlas-body{min-height:200vh}'})
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
    await expect(header).toHaveAttribute('data-visible','false')
    await page.evaluate(()=>window.dispatchEvent(new Event('online')))
    expect(requests).toBe(1)
    await page.evaluate(()=>window.scrollTo(0,0))
    await expect(scene).toHaveAttribute('data-playback',quiet?'still':'running',{timeout:15_000})
    expect(requests).toBe(2)
    expect(sequence.length).toBe(quiet?0:2)
    if(quiet)expect(await scene.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
    expect(await page.pageErrors()).toEqual([])
  })
}

test('the gallery floor and the replay focus stay clear of the patrol on ultrawide screens',async({page})=>{
  await openWindow(page)
  await page.locator('.sky-cue').press('Enter')
  const action=page.locator('.sky-cue span')
  await expect(action).toHaveCSS('outline-style','solid')
  for(const w of [1920,2120,2560,3440]){
    await page.setViewportSize({width:w,height:1080})
    await expect.poll(()=>page.locator('.archive-photo').evaluate(el=>{
      const photo=el.getBoundingClientRect()
      const hero=el.closest('header')!.getBoundingClientRect()
      // The furthest footfall on the near turn is 600 in plate space.
      return hero.bottom-(photo.top+photo.height*600/685)
    })).toBeGreaterThan(20)
    await expect(action).toBeInViewport()
  }
})
