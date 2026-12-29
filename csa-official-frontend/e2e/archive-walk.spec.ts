import { expect, test, type Locator, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

test.beforeEach(async({page})=>{
  await fixtures(page)
  await page.route('**/api/sys/user/info',route=>route.fulfill({status:401,json:{code:401,message:'请登录'}}))
  await page.emulateMedia({reducedMotion:'no-preference'})
})
test.afterEach(async({page})=>{
  expect((await page.pageErrors()).map(e=>e.message)).toEqual([])
})

async function enter(page:Page){
  await page.goto('resources')
  const actor=page.locator('.archive-walker')
  await expect(actor).toHaveAttribute('data-walk','running')
  await expect(actor).toHaveCSS('pointer-events','none')
  await expect(actor).toHaveAttribute('aria-hidden','true')
  return actor
}

async function pose(actor:Locator,seconds:number){
  return actor.evaluate(async(node,t)=>{
    const canvas=node as HTMLCanvasElement
    const animation=canvas.getAnimations()[0]
    animation.pause()
    animation.currentTime=t*1000
    await new Promise(resolve=>setTimeout(resolve,110))
    const ctx=canvas.getContext('2d')!,{width:w,height:h}=canvas
    const data=ctx.getImageData(0,0,w,h).data
    let x0=w,x1=0,y0=h,y1=0,solid=0
    for(let i=3;i<data.length;i+=4){
      if(data[i]<190)continue
      const x=(i-3)/4%w,y=Math.floor(i/(4*w))
      x0=Math.min(x0,x);x1=Math.max(x1,x)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
      solid++
    }
    const rect=canvas.getBoundingClientRect()
    const plate=canvas.closest('.archive-scene')!.getBoundingClientRect()
    return {solid,phase:canvas.dataset.pose,
      left:rect.left+rect.width*x0/w,right:rect.left+rect.width*x1/w,
      top:rect.top+rect.height*y0/h-plate.top,foot:rect.top+rect.height*y1/h-plate.top,
      view:plate.height,time:animation.currentTime,period:animation.effect!.getTiming().duration as number}
  },seconds)
}

test('the worker traverses the gallery behind the rail, checks a wrist screen and keeps walking on replay',async({page})=>{
  await page.setViewportSize({width:1440,height:850})
  const walker=await enter(page)
  const first=await pose(walker,.05),later=await pose(walker,2)
  expect(first.left-later.left).toBeGreaterThan(85)
  expect(first.foot-first.top).toBeGreaterThan(125)
  expect(later.solid).toBeGreaterThan(800)
  const inspection=await pose(walker,first.period/1000-3.3)
  expect(inspection.phase).toBe('checking')
  const snapshot=await walker.evaluate(c=>(c as HTMLCanvasElement).toDataURL())
  await page.locator('.sky-cue').press('Enter')
  await expect(page.locator('.archive-scene')).toHaveAttribute('data-phase',/approach|impact|fragments/)
  expect(await walker.evaluate(c=>c.getAnimations()[0].currentTime)).toBe(inspection.time)
  expect(await walker.evaluate(c=>(c as HTMLCanvasElement).toDataURL())).toBe(snapshot)
  await pose(walker,.88)
  const clear=await walker.evaluate(c=>{
    const layer=c as HTMLCanvasElement
    const ctx=layer.getContext('2d')!
    const pixel=(x:number,y:number)=>ctx.getImageData((x-836)*layer.width/814,(y-300)*layer.height/385,1,1).data[3]
    let cutoff=0,above=0,below=0
    for(let x=1210;x<1380;x++){
      cutoff+=pixel(x,516+.114*(x-1250))
      above+=pixel(x,476)
      below+=pixel(x,546)
    }
    return [cutoff,above,below]
  })
  expect(clear[0]).toBe(0)
  expect(clear[1]).toBeGreaterThan(1200)
  expect(clear[2]).toBeGreaterThan(500)
})

test('motion reduction cancels the clock, while an offscreen trip pauses and resumes it',async({page})=>{
  const walker=await enter(page)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(walker).toHaveAttribute('data-walk','still')
  await expect.poll(()=>page.locator('.archive-scene').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
  const a=await walker.evaluate(c=>(c as HTMLCanvasElement).toDataURL())
  await page.waitForTimeout(140)
  expect(await walker.evaluate(c=>(c as HTMLCanvasElement).toDataURL())).toBe(a)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await expect(walker).toHaveAttribute('data-walk','running')
  await page.addStyleTag({content:'.atlas-body {min-height:180vh}'})
  await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}))
  await expect(walker).toHaveAttribute('data-walk','paused')
  const time=()=>walker.evaluate(el=>Number(el.getAnimations()[0].currentTime))
  await expect.poll(()=>walker.evaluate(el=>el.getAnimations()[0].playState)).toBe('paused')
  const paused=await time()
  await page.waitForTimeout(180)
  expect(await time()).toBe(paused)
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  await expect.poll(time).toBeGreaterThan(paused)
})

test.describe('touch gallery',()=>{
  test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
  test('the person stays inside both phone crops and does not intercept replay or resource selection',async({page})=>{
    const walker=await enter(page)
    for(const width of [320,390,621,768,414]){
      await page.setViewportSize({width,height:844})
      await page.waitForTimeout(140)
      const start=await pose(walker,0)
      const duration=start.period/1000
      const end=await pose(walker,(duration-5.12)*.5-.55)
      for(const moment of [start,end]){
        expect(moment.left).toBeGreaterThan(0)
        expect(moment.right).toBeLessThan(width)
        expect(moment.top).toBeGreaterThan(0)
        expect(moment.foot).toBeLessThan(moment.view)
        expect(moment.foot-moment.top).toBeGreaterThan(60)
      }
      expect(start.left-end.left).toBeGreaterThan(42)
      // At tablet width the text moves alongside the corridor. Verify the
      // left turn against glyph extents, not the full-width text container.
      const clear=await walker.evaluate((el,body)=>{
        const root=el.closest('.public-sky-heading')!
        const top=root.getBoundingClientRect().top
        return [...root.querySelectorAll('.heading-copy h1,.heading-copy p')].every(node=>{
          const range=document.createRange()
          range.selectNodeContents(node)
          return [...range.getClientRects()].every(rect=>
            rect.right<body.left || rect.left>body.right || rect.top-top>body.foot || rect.bottom-top<body.top)
        })
      },end)
      expect(clear).toBe(true)
    }
    await page.locator('.sky-cue').tap()
    await expect(page.locator('.archive-scene')).toHaveAttribute('data-phase',/approach|impact|fragments/)
    const topic=page.getByRole('group',{name:'资料方向'}).getByRole('button',{name:'比赛题解'})
    await topic.tap()
    await expect(topic).toHaveAttribute('aria-pressed','true')
  })
})
