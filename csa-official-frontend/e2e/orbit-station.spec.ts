import { test,expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname,resolve,sep } from 'node:path'

const site=fileURLToPath(new URL('../../orbit-home/',import.meta.url))
const mime:Record<string,string>={'.js':'text/javascript','.css':'text/css','.html':'text/html','.mp3':'audio/mpeg'}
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
    expect(unexpected).toEqual([])
    expect(await page.pageErrors()).toEqual([])
    await context.close()
  })
}
