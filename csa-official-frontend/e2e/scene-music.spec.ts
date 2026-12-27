import { test, expect } from '@playwright/test'
import { fixtures } from './route-fixtures'
import { readFileSync } from 'node:fs'
const scenes = JSON.parse(readFileSync(new URL('../src/views/desk/music/scenes.json',import.meta.url),'utf8')) as {
  front: Record<string,{title:string;file:string}>
}

const pathFor=(slug: string)=>slug==='home'?'/':'/'+slug

test('六个前台栏目默认尝试播放各自曲目，切页和手动暂停有独立含义', async ({ page })=>{
  await page.setViewportSize({width:1440,height:900})
  const calls=await fixtures(page)
  const files:string[]=[]
  page.on('request', r=>{if(r.url().includes('/front-music/'))files.push(new URL(r.url()).pathname)})
  await page.goto('/')
  const box=page.locator('.sky-audio')
  await expect(box).toHaveAttribute('data-state',/^(loading|playing|blocked)$/)
  if(await box.getAttribute('data-state')==='blocked')await page.mouse.click(480,236)
  for (const [key,song] of Object.entries(scenes.front)) {
    const sub=key.replace('front-','')
    if(sub!=='home') await page.locator('#site-nav a[href="'+pathFor(sub)+'"]').click()
    await expect(box).toHaveAttribute('data-track',key)
    await expect(box).toHaveAttribute('data-state','playing')
    expect(files.at(-1)).toBe('/'+song.file)
    await page.locator('.sky-menu').click()
    await expect(page.locator('.sky-title')).toHaveText(song.title)
    await page.keyboard.press('Escape')
    await expect(page.locator('.sky-menu')).toBeFocused()
  }
  expect(new Set(files).size).toBe(6)
  await page.locator('.sky-toggle').click()
  await page.locator('#site-nav a[href="/about"]').click()
  await expect(box).toHaveAttribute('data-state','off')
  await page.reload()
  await expect(box).toHaveAttribute('data-state','off')
  expect(files).toHaveLength(6)
  expect(calls).toEqual([])
})

test('激活前等待，普通访客点击后才加载，手动停止不被后续交互覆盖',async ({page})=>{
  await fixtures(page)
  await page.addInitScript(()=>{
    let allowed=false
    document.addEventListener('pointerdown',e=>{if(e.isTrusted)allowed=true},true)
    const Native=window.AudioContext
    window.AudioContext=class Suspended extends Native {
      get state():AudioContextState { return allowed?super.state:'suspended' }
      resume(){return allowed?super.resume():Promise.reject(new DOMException('Activation required','NotAllowedError'))}
    }
  })
  const requests:string[]=[]
  page.on('request',r=>{if(r.url().endsWith('.mp3'))requests.push(r.url())})
  await page.goto('/about')
  await expect(page.locator('.sky-audio')).toHaveAttribute('data-state','blocked')
  expect(requests).toHaveLength(0)
  await page.mouse.click(480,236)
  await expect(page.locator('.sky-audio')).toHaveAttribute('data-state','playing')
  expect(requests).toHaveLength(1)
  await page.locator('.sky-menu').click()
  await page.locator('.sky-action').click()
  await page.keyboard.press('Escape')
  await page.mouse.click(480,236)
  await expect(page.locator('.sky-audio')).toHaveAttribute('data-state','off')
  expect(requests).toHaveLength(1)
})

test('手机打开音量面板后进入工作台，音量延续且只有一个播放入口',async ({page})=>{
  await page.setViewportSize({width:390,height:844})
  await fixtures(page)
  await page.goto('/resources')
  await expect(page.locator('.sky-audio')).toHaveAttribute('data-state',/^(loading|playing|blocked)$/)
  await page.locator('.sky-menu').click()
  if(await page.locator('.sky-audio').getAttribute('data-state')==='blocked')await page.locator('.sky-action').click()
  await expect(page.locator('.sky-audio')).toHaveAttribute('data-state','playing')
  await page.locator('#sky-level').fill('33')
  await page.getByRole('button',{name:'关闭音乐设置'}).click()
  await page.locator('.header-actions a[href="/dashboard"]').click()
  await expect(page.locator('.sky-audio,#sky-music')).toHaveCount(0)
  await expect(page.locator('.score-box')).toHaveCount(1)
  await expect(page.locator('.score-box')).toHaveAttribute('data-state','playing')
  await page.locator('.score-menu').click()
  await expect(page.locator('#score-volume')).toHaveValue('33')
  await page.locator('.score-action').click()
  await page.keyboard.press('Escape')
  await page.locator('.desk-brand').click()
  await expect(page.locator('.sky-audio')).toHaveAttribute('data-state','off')
  await expect(page.locator('.score-box')).toHaveCount(0)
})
