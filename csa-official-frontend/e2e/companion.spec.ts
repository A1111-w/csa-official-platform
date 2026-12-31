import { test, expect, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

const stories=['wang-yuwei','lin-zhiyuan','chen-yingxue','zhou-baichuan','xu-peining','he-yishan',
  'luo-yuhang','gu-mingche','shen-jiahe','tang-yuqing','jiang-shuning','cheng-siyuan']
const sky=(p: Page)=>p.locator('.journey .j-atmosphere')
const area=(p: Page)=>p.locator('.journey .j-area')
const read=(p: Page)=>p.locator('.journey .j-body')
async function open(p:Page,slug:string) {
  const calls=await fixtures(p)
  await p.goto('members/'+slug+'?view=journey')
  await expect(area(p)).toHaveAttribute('data-sky','0')
  await expect(sky(p)).toHaveAttribute('aria-pressed','false')
  await p.evaluate(()=>document.fonts.ready)
  return calls
}
async function print(p:Page,selector:string) {
  return p.locator(selector).evaluate((el:HTMLCanvasElement)=>{
    const data=el.getContext('2d')!.getImageData(0,0,el.width,el.height).data
    let acc=0
    for(let i=0;i<data.length;i+=97) acc=Math.imul(31,acc)+data[i]
    return acc
  })
}
async function petCentre(p:Page) {
  // At standard scale the scene always starts at the left boundary.
  return area(p).evaluate(el=>{
    const canvas=el.querySelector('canvas')!.getBoundingClientRect()
    const d=(el as HTMLElement).dataset
    return [canvas.x+Number(d.guideX)*canvas.height/560,canvas.y+Number(d.guideY)*canvas.height/560] as const
  })
}

for(const [index,slug] of stories.entries()){
  test(slug+' has a reversible companion interaction, chapter stamp and skill details',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize(index%2?{width:1024,height:779}:{width:1390,height:904})
    const calls=await open(page,slug)
    const before=await print(page,'.j-area canvas')
    const text=await read(page).innerText()
    const stamp=await print(page,'canvas.guide-art')
    const [x,y]=await petCentre(page)
    await page.mouse.click(x,y)
    await expect(area(page)).toHaveAttribute('data-sky','100')
    await expect(sky(page)).toHaveAttribute('aria-pressed','true')
    await expect(sky(page)).toHaveAccessibleName(/^恢复原景/)
    const lit=await print(page,'.j-area canvas')
    expect(lit).not.toBe(before)
    await expect(page.locator('.journey')).toHaveAttribute('data-found','0')
    await expect(read(page)).toHaveText(text)
    await area(page).press('b')
    await expect(area(page)).toHaveAttribute('data-sky','0')
    expect(await print(page,'.j-area canvas')).toBe(before)
    await sky(page).click()
    await expect(area(page)).toHaveAttribute('data-sky','100')
    expect(await print(page,'.j-area canvas')).toBe(lit)
    await page.locator('.j-stop').nth(1).click()
    await expect(read(page).locator('.j-facts dt')).toHaveText(['主攻方向','常用语言','课余爱好','感兴趣的赛事'])
    await expect(read(page).locator('.j-facts dd')).toHaveCount(4)
    expect(await print(page,'canvas.guide-art')).not.toBe(stamp)
    await expect(page.locator('.j-score')).toContainText('2 / 4')
    await expect(sky(page)).toHaveAttribute('aria-pressed','true')
    expect(calls).toEqual([])
  })
}

test('the viewfinder has its own sky and cannot overwrite an answer or the active sky',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  const calls=await open(page,'jiang-shuning')
  await page.locator('.j-stop').last().click()
  await page.locator('.j-switch button').last().click()
  const selection=await read(page).innerText()
  await sky(page).click()
  await page.locator('.j-trigger').first().click()
  await page.locator('.j-trigger').last().click()
  await page.locator('.vf-open').click()
  const change=page.locator('.vf-weather')
  await expect(change).toHaveAttribute('aria-pressed','true')
  const light=await print(page,'.vf-dialog canvas')
  await change.click()
  expect(await print(page,'.vf-dialog canvas')).not.toBe(light)
  await page.keyboard.press('Escape')
  await expect(sky(page)).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.vf-dialog[open]')).toHaveCount(0)
  expect(await read(page).innerText()).toBe(selection)
  await expect(page.locator('.j-switch button').last()).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.j-score')).toContainText('2 / 4')
  expect(calls).toEqual([])
})

test('a change of sky can reverse before completion, then pause and resume',async({page})=>{
  const calls=await open(page,'lin-zhiyuan')
  const a=area(page)
  await a.press('b')
  await expect.poll(async()=>Number(await a.getAttribute('data-sky')),{intervals:[40]}).toBeGreaterThan(12)
  await a.press('b')
  await expect(a).toHaveAttribute('data-sky','0')
  await a.press('b')
  await page.locator('.j-pause').click()
  await expect(a).toHaveAttribute('data-sky','100')
  const stopped=await print(page,'.j-area canvas')
  await page.waitForTimeout(180)
  expect(await print(page,'.j-area canvas')).toBe(stopped)
  await page.locator('.j-pause').click()
  await page.locator('.j-tour').click()
  await expect(page.locator('.journey')).toHaveAttribute('data-tour','0')
  await a.press('b')
  await expect(a).toHaveAttribute('data-sky','0')
  await expect(page.locator('.journey')).not.toHaveAttribute('data-tour','-1')
  await a.press('Escape')
  await expect(page.locator('.journey')).toHaveAttribute('data-tour','-1')
  expect(calls).toEqual([])
})

test.describe('small touch controls',()=>{
  test.use({viewport:{width:320,height:801},hasTouch:true,isMobile:true,deviceScaleFactor:2})
  test('the controls keep their targets through an immersive round trip',async({page})=>{
    const calls=await open(page,'shen-jiahe')
    const [x,y]=await petCentre(page)
    await page.touchscreen.tap(x,y)
    await expect(area(page)).toHaveAttribute('data-sky','100')
    await page.locator('.j-wide-btn').tap()
    await page.locator('.j-camera').tap()
    await page.locator('.j-leap').tap()
    await expect(page.locator('.journey')).toHaveAttribute('data-casts','1')
    await page.locator('.j-wide-btn').tap()
    await expect(sky(page)).toHaveAttribute('aria-pressed','true')
    await sky(page).tap()
    await expect(area(page)).toHaveAttribute('data-sky','0')
    expect(await page.evaluate(()=>innerWidth>=document.documentElement.scrollWidth)).toBeTruthy()
    expect(calls).toEqual([])
  })
  test('a private draft has no public profile facts and retains its original text',async({page})=>{
    const calls=await fixtures(page)
    const data='## 个人简介\n本人草稿\n## 项目经历\n刚写的项目内容'
    await page.goto('dashboard/resume')
    await page.locator('#resume-content').fill(data)
    await page.getByRole('button',{name:'2D 简历',exact:true}).tap()
    await page.getByLabel('选择简历场景').selectOption('gu-mingche')
    await area(page).scrollIntoViewIfNeeded()
    await sky(page).tap()
    await expect(area(page)).toHaveAttribute('data-sky','100')
    await page.locator('.j-stop').nth(1).tap()
    await expect(read(page)).toContainText('刚写的项目内容')
    await expect(read(page).locator('.j-facts')).toHaveCount(0)
    await page.getByLabel('选择简历场景').selectOption('zhou-baichuan')
    await expect(sky(page)).toHaveAttribute('aria-pressed','false')
    await page.getByRole('button',{name:'编辑',exact:true}).tap()
    await expect(page.locator('#resume-content')).toHaveValue(data)
    expect(calls).toEqual([])
  })
})

test('the full directory previews the other skies and returns to the chosen member',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:390,height:844})
  const calls=await fixtures(page)
  await page.goto('members?view=journey')
  const change=page.locator('.atlas-sky')
  await expect(change).toHaveAccessibleName('旅伴天色')
  const first=page.locator('.j-poster').first()
  await expect(first).toHaveAttribute('data-palette','original')
  const initial=await print(page,'.postcard:first-child .j-poster')
  await change.click()
  await expect(change).toHaveAccessibleName('恢复原景')
  await expect(first).toHaveAttribute('data-palette','glow')
  expect(await print(page,'.postcard:first-child .j-poster')).not.toBe(initial)
  const item=page.locator('.postcard').nth(7)
  await item.scrollIntoViewIfNeeded()
  const image=item.locator('.j-poster')
  await expect(image).toHaveAttribute('data-palette','glow')
  const size=(await image.boundingBox())!
  expect(Math.abs(size.width/3.75-size.height)).toBeLessThan(1)
  await item.click()
  await expect(area(page)).toHaveAttribute('data-sky','100')
  await expect(page.locator('.j-nav a').last()).toHaveAttribute('href',/view=journey&sky=glow$/)
  await page.locator('.j-nav a').first().click()
  await expect(change).toHaveAttribute('aria-pressed','true')
  await expect(item).toBeInViewport()
  await expect(image).toHaveAttribute('data-palette','glow')
  await change.click()
  await expect(first).toHaveAttribute('data-palette','original')
  expect(await print(page,'.postcard:first-child .j-poster')).toBe(initial)
  expect(calls).toEqual([])
})

test('the gallery choice follows the sky on the next profile without opening its private data',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  const calls=await fixtures(page)
  await page.goto('members/lin-zhiyuan?view=journey&sky=glow')
  await expect(area(page)).toHaveAttribute('data-sky','100')
  const next=page.locator('.j-nav a').last()
  await expect(next).toHaveAttribute('href',/sky=glow$/)
  await sky(page).click()
  await expect(next).toHaveAttribute('href',/view=journey$/)
  await next.click()
  await expect(area(page)).toHaveAttribute('data-sky','0')
  await expect(page.locator('.journey')).toHaveAttribute('data-selected','0')
  expect(calls).toEqual([])
})

test('a horizontal drag starting on a marker moves along the route without opening it',async({page})=>{
  await page.setViewportSize({width:375,height:852})
  const calls=await open(page,'wang-yuwei')
  const pin=page.locator('.j-pin').first()
  const box=(await pin.boundingBox())!
  const start=Number(await area(page).getAttribute('data-x'))
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width/2-95,box.y+box.height/2,{steps:12})
  await page.mouse.up()
  await expect.poll(async()=>Number(await area(page).getAttribute('data-x'))).toBeGreaterThan(start+100)
  await expect(page.locator('.journey')).toHaveAttribute('data-selected','0')
  await expect(page.locator('.j-score')).toContainText('1 / 4')
  await page.locator('.j-tool[aria-label="全景"]').click()
  await page.locator('.j-pin').nth(1).click()
  await expect(page.locator('.journey')).toHaveAttribute('data-selected','1')
  expect(calls).toEqual([])
})

test('return from a sequence of profiles restores the original gallery, while browser Back still steps through people',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  const calls=await fixtures(page)
  await page.goto('members?view=journey')
  const input=page.getByRole('searchbox',{name:'搜索成员主页'})
  await input.fill('顾明澈')
  await expect(page.locator('.postcard')).toHaveCount(1)
  await page.locator('.atlas-sky').click()
  await page.locator('.postcard').focus()
  await page.keyboard.press('Enter')
  await expect(area(page)).toHaveAttribute('data-sky','100')
  const first=page.url()
  const next=page.locator('.j-nav a').last()
  await next.click()
  await expect(page).not.toHaveURL(first)
  const second=page.url()
  await expect(area(page)).toHaveAttribute('data-sky','100')
  await next.click()
  await expect(page).not.toHaveURL(second)
  await page.goBack()
  await expect(page).toHaveURL(second)
  await expect(area(page)).toHaveAttribute('data-sky','100')
  await next.click()
  await expect(page).not.toHaveURL(second)
  await page.locator('.j-nav a').first().click()
  await expect(input).toHaveValue('顾明澈')
  await expect(page.locator('.postcard')).toHaveCount(1)
  await expect(page.locator('.atlas-sky')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.j-poster')).toHaveAttribute('data-palette','glow')
  expect(calls).toEqual([])
})

test('a direct scenic link returns to the same gallery mode without an existing list entry',async({page})=>{
  const calls=await fixtures(page)
  await page.goto('members/zhou-baichuan?view=journey&sky=glow')
  await page.locator('.j-nav a').first().click()
  await expect(page).toHaveURL(/\/members\?view=journey&sky=glow$/)
  await expect(page.locator('.j-poster')).toHaveCount(12)
  await expect(page.locator('.atlas-sky')).toHaveAttribute('aria-pressed','true')
  expect(calls).toEqual([])
})

test('the panorama accepts a click in its first layout even when the frame clock is paused',async({page})=>{
  await page.setViewportSize({width:900,height:845})
  const calls=await open(page,'shen-jiahe')
  await page.locator('.j-pause').click()
  await page.locator('.j-stop').last().click()
  await expect(area(page)).toHaveAttribute('data-x','1692')
  const view=await page.evaluate(async()=>{
    const stage=document.querySelector<HTMLElement>('.j-area')!
    const canvas=stage.querySelector('canvas')!
    document.querySelector<HTMLButtonElement>('.j-tool[aria-label="全景"]')!.click()
    // Let Vue apply the new aspect ratio; do not wait for a browser paint.
    await Promise.resolve()
    const rect=canvas.getBoundingClientRect()
    return {
      x:rect.left+Number(stage.dataset.stops!.split(',')[0])/2100*rect.width,
      y:rect.top+310/560*rect.height,
      height:canvas.height*rect.width/canvas.width,
      css:rect.height,
      marks:stage.querySelector<HTMLElement>('.j-pins')!.style.width,
    }
  })
  expect(view.marks).toBe('100%')
  expect(Math.abs(view.height-view.css)).toBeLessThan(1)
  await page.mouse.click(view.x,view.y)
  await expect(page.locator('.journey')).toHaveAttribute('data-selected','0')
  expect(calls).toEqual([])
})
