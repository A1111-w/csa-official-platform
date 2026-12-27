import { test, expect } from '@playwright/test'
import { fixtures } from './route-fixtures'

const first = {id:-10,title:'算法比赛',capacity:40,startTime:'2030-12-07T02:00:00Z',endTime:'2030-12-07T03:30:00Z'}
const second = {id:-20,title:'前端实验',capacity:32,startTime:'2030-12-14T02:00:00Z',endTime:'2030-12-14T03:30:00Z'}

test('图表点击、键盘和导览使用真实日程，退出后恢复焦点', async ({page}) => {
  const calls=await fixtures(page,{
    '/api/public/competitions/program':[second,first],
    '/api/public/competitions/availability':{'-10':0,'-20':18},
  })
  await page.goto('/dashboard')
  await expect(page.locator('.ops-point')).toContainText('已报名 18')
  const buttons=page.locator('.ops-columns button')
  await buttons.first().click()
  await expect(page.locator('.ops-point')).toContainText('已报名 0')
  await expect(page.locator('.ops-point')).toHaveAttribute('href','/competitions?event=-10')
  await buttons.first().press('ArrowRight')
  await expect(page.locator('.ops-point')).toHaveAttribute('href','/competitions?event=-20')
  await page.getByRole('button',{name:'开始导览'}).click()
  await expect(page.locator('.ops-highlight')).toHaveClass(/ops-counters/)
  for (const target of ['ops-chart','ops-reminders','directory-bar']) {
    await page.getByRole('button',{name:'下一步'}).click()
    await expect(page.locator('.ops-highlight')).toHaveClass(new RegExp(target))
  }
  await page.getByRole('button',{name:'完成'}).click()
  await expect(page.locator('.ops-tour')).toHaveCount(0)
  await expect(page.getByRole('button',{name:'开始导览'})).toBeFocused()
  expect(calls).toEqual([])
})

test('缺失人数显示未知，切换界面后仍保留日程和跳转',async ({page}) => {
  await fixtures(page,{'/api/public/competitions/program':[first]})
  await page.goto('/dashboard')
  await expect(page.locator('.ops-point')).toContainText('已报名 —')
  await page.getByRole('button',{name:'最新资源'}).click()
  await expect(page.locator('.ops-updates')).toContainText('暂无学习资源')
  await page.getByRole('button',{name:'活动日程'}).click()
  await expect(page.locator('.ops-line')).toContainText('算法比赛')
  await page.getByRole('button',{name:'开始导览'}).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.ops-tour')).toHaveCount(0)
  await expect(page.locator('.ops-highlight')).toHaveCount(0)
})

test('访客不请求成员信息，在窄屏保留公开日程和两个基本入口', async ({page}) => {
  await page.setViewportSize({width:320,height:740})
  const paths:string[]=[]
  page.on('request',r=>paths.push(new URL(r.url()).pathname))
  await fixtures(page,{'/api/sys/user/info':{id:1,username:'访客',roleLevel:0}})
  await page.goto('/dashboard')
  await expect(page.locator('.ops-counter')).toHaveCount(2)
  await expect(page.locator('.ops-list a')).toHaveCount(1)
  expect(paths.some(path=>/\/api\/(?:resume|ai|sys\/(?:vote|resource))\//.test(path))).toBeFalsy()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
})
