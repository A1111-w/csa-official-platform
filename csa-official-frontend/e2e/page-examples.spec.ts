import { test, expect } from '@playwright/test'
import { fixtures } from './route-fixtures'
import { catalog, sections } from '../src/views/desk/showcase/catalog'

const views=[
  ['competitions','events','/api/biz/comp/list'],
  ['vote','proposals','/api/sys/vote/list'],
  ['departments','teams','/api/sys/dept/list'],
  ['contributions','credits','/api/sys/contribution/awards']
] as const

for (const [sub,kind,endpoint] of views) {
  test(sub+' 空列表展示独立示例，逐条查看、筛选、翻页均不发送业务请求',async({page})=>{
    const unhandled=await fixtures(page)
    const calls:string[]=[]
    page.on('request',req=>{if(req.url().includes('/api/'))calls.push(req.method()+' '+new URL(req.url()).pathname)})
    await page.goto('/dashboard/'+sub)
    const list=page.locator('.example-options button')
    const detail=page.locator('#example-detail')
    await expect(list).toHaveCount(catalog[kind].length)
    const before=[...calls]
    await expect(page.locator('.example-notice')).toContainText('虚构示例')
    for (const [i,item] of catalog[kind].entries()){
      await list.nth(i).click()
      await expect(detail.locator('h2')).toHaveText(item.title)
      await expect(detail.locator('.example-story')).toContainText(item.summary)
      await expect(detail.locator('.example-lines dt')).toHaveCount(item.lines.length)
      await expect(detail.locator('form,textarea,input')).toHaveCount(0)
      if(item.progress)await expect(detail.locator('progress')).toHaveAttribute('value',String(item.progress[0]))
      if(item.score)await expect(detail.locator('.example-points b')).toContainText('+'+item.score)
      if(item.votes)await expect(detail.locator('.example-meter strong')).toHaveText(String(item.votes.reduce((a,b)=>a+b,0)))
    }
    await detail.getByRole('button',{name:'下一条'}).click()
    await expect(detail.locator('h2')).toHaveText(catalog[kind][0]!.title)
    const first=catalog[kind][0]!
    await page.locator('.example-filters button').nth(1).click()
    await expect(list).toHaveCount(catalog[kind].filter(row=>row.category===first.category).length)
    await page.locator('.example-search input').fill('无匹配的示例关键词')
    await expect(detail).toHaveCount(0)
    await page.locator('.example-body').getByRole('button',{name:'清除筛选'}).click()
    await expect(list).toHaveCount(catalog[kind].length)
    await page.locator('.example-tabs button').first().click()
    await expect(detail).toHaveCount(0)
    await page.locator('.example-tabs button').last().click()
    await expect(detail).toBeVisible()
    expect(calls).toEqual(before)
    expect(unhandled).toEqual([])
  })
  test(sub+' 网络错误可恢复，真实记录优先，切换示例不会写入',async({page})=>{
    const unexpected=await fixtures(page)
    let mode:'error'|'sample'|'live'='error'
    const one={id:25,name:'测试部门',username:'演示成员',title:'测试记录',status:1,type:'ACTIVITY',score:4,typeLabel:'资源贡献',departmentName:'测试部门'}
    await page.route('**'+endpoint+'*',route=>{
      if(mode==='error')return route.fulfill({status:503,json:{code:503,message:'暂时无法读取'}})
      const rows=mode==='live'?[one]:[]
      return route.fulfill({json:{code:200,data:kind==='teams'||kind==='proposals'?rows:{records:rows,total:rows.length,pages:1,current:1}}})
    })
    await page.goto('/dashboard/'+sub)
    await expect(page.locator('main [role=alert]').first()).toBeVisible()
    await expect(page.locator('.example-body')).toHaveCount(0)
    mode='sample'
    await page.reload()
    await expect(page.locator('#example-detail')).toBeVisible()
    mode='live'
    await page.locator('.example-refresh').click()
    await expect(page.locator('.example-body')).toHaveCount(0)
    await expect(page.locator('.example-tabs button').first()).toHaveAttribute('aria-pressed','true')
    await page.locator('.example-tabs button').last().click()
    await expect(page.getByRole('region',{name:sections[kind].sample+'浏览'})).toBeVisible()
    await page.reload()
    await expect(page.locator('.example-tabs button').first()).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('#example-detail')).toHaveCount(0)
    expect(unexpected).toEqual([])
  })
}
test('窄屏详情焦点与返回位置，切换页面不泄露样例或操作权限',async({page})=>{
  await fixtures(page)
  await page.setViewportSize({width:320,height:680})
  for(const [sub] of views){
    await page.goto('/dashboard/'+sub)
    const pick=page.locator('.example-options button').nth(2)
    await pick.click()
    await expect(page.locator('#example-detail')).toBeFocused()
    await expect(page.locator('#example-detail-name')).toBeInViewport({ratio:1})
    await page.locator('.example-back').click()
    await expect(pick).toBeFocused()
    await expect(pick).toBeInViewport({ratio:1})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  }
  await page.goto('/dashboard/collaborations')
  await expect(page.locator('.example-browser')).toHaveCount(0)
})

test('音乐默认尝试播放，浏览器拦截时在第一次交互后启动，锁定和暂停均继续生效',async({page})=>{
  await fixtures(page)
  const music:string[]=[]
  page.on('request',req=>{if(req.url().includes('/desk-music/'))music.push(new URL(req.url()).pathname)})
  await page.goto('/dashboard/competitions')
  const box=page.locator('.score-box')
  await expect(box).toHaveAttribute('data-state',/^(playing|loading|blocked)$/)
  if(await box.getAttribute('data-state')==='blocked') await page.locator('#main h1').first().click()
  await expect(box).toHaveAttribute('data-state','playing')
  expect(music[0]).toContain('competitions-')
  await page.locator('.score-menu').click()
  await page.locator('#score-volume').fill('30')
  await page.locator('.score-follow').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.score-menu')).toBeFocused()
  await page.locator('.sidebar a[href$="/vote"]').click()
  await expect(page.locator('h1')).toHaveText('提案中心')
  await expect(box).toHaveAttribute('data-track','competitions')
  expect(music).toHaveLength(1)
  await page.locator('.score-menu').click()
  await expect(page.locator('#score-volume')).toHaveValue('30')
  await page.locator('.score-follow').click()
  await expect(box).toHaveAttribute('data-track','vote')
  await expect(box).toHaveAttribute('data-state','playing')
  await page.locator('.score-action').click()
  await expect(box).toHaveAttribute('data-state','off')
  await page.locator('.sidebar a[href$="/audit"]').click()
  await expect(box).toHaveAttribute('data-track','audit')
  expect(music).toHaveLength(2)
})

test('音乐加载失败显示重试入口，重新加载成功后可关闭并记住偏好', async({page})=>{
  await fixtures(page)
  await page.setViewportSize({width:390,height:844})
  await page.route('**/desk-music/*.mp3',route=>route.abort(),{times:1})
  await page.goto('/dashboard/departments')
  await expect(page.locator('.score-box')).toHaveAttribute('data-state',/^(failed|loading|blocked)$/)
  if(await page.locator('.score-box').getAttribute('data-state')==='blocked') await page.locator('#main h1').first().click()
  await expect(page.locator('.score-box')).toHaveAttribute('data-state','failed')
  await page.locator('.score-menu').click()
  await expect(page.locator('#score-panel')).toContainText('加载失败')
  await page.locator('.score-action').click()
  await expect(page.locator('#score-panel')).toContainText('正在循环')
  await page.locator('#score-volume').fill('42')
  await page.locator('.score-action').click()
  await page.reload()
  await page.locator('.score-menu').click()
  await expect(page.locator('#score-volume')).toHaveValue('42')
  await expect(page.locator('#score-panel')).toContainText('已暂停')
})
