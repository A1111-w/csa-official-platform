import { test,expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname,resolve,sep } from 'node:path'

const site=fileURLToPath(new URL('../../orbit-home/',import.meta.url))
const mime:Record<string,string>={'.js':'text/javascript','.css':'text/css','.html':'text/html','.mp3':'audio/mpeg','.json':'application/json'}
for(const width of [390,1440]){
  test('pixel station has six operable devices and retains navigation at '+width,async({browser})=>{
    const context=await browser.newContext({viewport:{width,height:844},hasTouch:width===390,reducedMotion:'no-preference'})
    const page=await context.newPage()
    const unexpected:string[]=[]
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url())
      const target=resolve(site,url.pathname==='/'?'index.html':url.pathname.slice(1))
      if(url.hostname!=='orbit.invalid' || !target.startsWith(resolve(site)+sep) || !mime[extname(target)]){
        unexpected.push(url.pathname)
        return route.abort()
      }
      await route.fulfill({body:await readFile(target),contentType:mime[extname(target)]})
    })
    await page.goto('https://orbit.invalid/')
    await expect(page.locator('#island')).toHaveAttribute('data-surface','island')
    const hint=page.locator('#station-readout')
    await expect(page.locator('.station-pad')).toHaveCount(6)
    await expect(page.locator('img')).toHaveCount(0)
    const tip=await page.locator('.station-tip').boundingBox()
    const pause=await page.locator('#motion').boundingBox()
    expect(tip!.x>=pause!.x+pause!.width || tip!.x+tip!.width<=pause!.x ||
      tip!.y>=pause!.y+pause!.height || tip!.y+tip!.height<=pause!.y).toBe(true)
    for(const n of ['dish','tower','dome','console','door','power']){
      const part=page.locator('[data-part="'+n+'"]')
      if(width===390)await part.tap()
      else await part.click()
      await expect(hint).toBeVisible()
    }
    await expect(page.locator('.station-pads')).toHaveAttribute('data-power','false')
    await page.getByRole('button',{name:'切换能源'}).press('Enter')
    await expect(page.locator('.station-pads')).toHaveAttribute('data-power','true')
    const antenna=page.locator('[data-part=dish]')
    await antenna.press('ArrowRight')
    await expect(hint).toHaveText(/天线方向/)
    if(width===390){
      const cdp=await context.newCDPSession(page)
      const box=(await antenna.boundingBox())!
      const value=await hint.textContent()
      for(let i=0;i<=8;i++){
        const point={x:box.x+box.width/2+5*i,y:box.y+box.height/2-20*i}
        await cdp.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':'touchMove',touchPoints:[point]})
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      expect(await hint.textContent()).toBe(value)
      await cdp.detach()
    }
    await expect(page.locator('.project-card.csa')).toHaveAttribute('href','/csa/')
    await expect(page.locator('.project-card.wa')).toHaveAttribute('href','/support/')
    await expect(page.locator('#volume-panel .radio-row')).toHaveCount(9)
    await expect(page.locator('.project-card.market')).toHaveAttribute('href','/books/me')
    const tower=page.locator('[data-part=tower]')
    await page.emulateMedia({reducedMotion:'reduce'})
    await expect(page.locator('#motion')).toBeHidden()
    await antenna.press('Home')
    await tower.press('Enter')
    await expect(hint).toHaveText(/卫星已接收.*100%/)
    if(width===390){
      const cdp=await context.newCDPSession(page)
      try {
        const at=async (target: typeof antenna)=>{
          const rect=(await target.boundingBox())!
          return {x:rect.x+rect.width/2,y:rect.y+rect.height/2,id:1}
        }
        const start=await at(antenna)
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]})
        for(let i=1;i<=7;i++)await cdp.send('Input.dispatchTouchEvent',{
          type:'touchMove',touchPoints:[{...start,x:start.x+i*10}],
        })
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await expect(hint).toHaveText(/天线方向 3°/)
        const send=await at(tower)
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[send]})
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await expect(hint).toHaveText(/未锁定卫星/)
      } finally { await cdp.detach() }
    }
    const power=page.locator('[data-part=power]')
    if(width===390)await power.tap()
    else await power.click()
    await expect(power).toHaveAttribute('aria-pressed','false')
    await tower.press('Space')
    await expect(hint).toHaveText(/恢复供电/)
    await power.press('Enter')
    await expect(power).toHaveAttribute('aria-pressed','true')
    for (const project of ['csa','support','market']){
      const cover=page.locator('[data-project='+project+']')
      await cover.scrollIntoViewIfNeeded()
      await expect(cover).toHaveAttribute('data-surface',project)
    }
    expect(unexpected).toEqual([])
    expect(await page.pageErrors()).toEqual([])
    await context.close()
  })
}
