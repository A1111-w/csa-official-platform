import { test, expect } from '@playwright/test'
import { fixtures } from './route-fixtures'
import { dashboardMenu } from '../src/config/menu'

const empty = { records: [], total: 0, pages: 0, current: 1 }
const member = { id: 77, status: 1, username: 'member', realName: '成员甲', departmentName: '项目组', contentSummary: '测试项目' }

test('空审核队列展示独立示例，可以搜索排序，切回队列并在刷新后优先处理成员资料', async ({page}) => {
  const unexpected = await fixtures(page)
  let records = empty as {records: unknown[]; total:number; pages:number; current:number}
  let reads = 0
  await page.route('**/api/resume/reviews?*', route => {
    reads++
    return route.fulfill({json: {code:200,data:records}})
  })
  await page.goto('/dashboard/resume-reviews')
  const samples = page.getByRole('region',{name:'示例简历预览'})
  await expect(samples).toBeVisible()
  await expect(samples.locator('.portfolio-options button')).toHaveCount(5)
  await expect(page.locator('.review-source')).toContainText('待审核队列 0')
  await expect(page.locator('.review-hint')).toContainText('虚构示例')
  await samples.getByLabel('示例更新顺序').selectOption('asc')
  await expect(samples.locator('.portfolio-options button').first()).toContainText('沈嘉言')
  await samples.getByLabel('搜索示例简历').fill('spring')
  await expect(samples.locator('.portfolio-options button')).toHaveCount(1)
  await expect(samples.locator('#sample-name')).toHaveText('陈一舟')
  await samples.getByLabel('搜索示例简历').fill('没有这样的项目')
  await samples.getByRole('button',{name:'清除筛选'}).click()
  await expect(samples.locator('.portfolio-options button')).toHaveCount(8)
  await samples.getByRole('button',{name:/已通过/}).click()
  await expect(samples.locator('.portfolio-options button')).toHaveCount(2)
  await samples.getByRole('button',{name:/已驳回/}).click()
  await expect(samples.locator('.sample-note')).toContainText('驳回反馈')
  await expect(page.getByRole('button',{name:/通过审核|驳回并反馈/})).toHaveCount(0)
  expect(reads).toBe(1)
  await page.getByRole('button',{name:/待审核队列/}).click()
  await expect(samples).toHaveCount(0)
  await expect(page.locator('.review-queue')).toContainText('待审核队列为空')
  await page.getByRole('button',{name:/示例简历 8/}).click()
  records = {records:[member],total:1,pages:1,current:1}
  await page.getByRole('button',{name:'刷新队列'}).click()
  await expect(page.locator('.review-inbox')).toContainText('成员甲')
  await expect(samples).toHaveCount(0)
  expect(reads).toBe(2)
  expect(unexpected).toEqual([])
})

test('审核队列加载失败时不展示示例、不显示过期数量，重试后可恢复', async ({page}) => {
  await fixtures(page)
  let retry=false
  await page.route('**/api/resume/reviews?*',route=>retry
    ? route.fulfill({json:{code:200,data:empty}})
    : route.fulfill({status:503,json:{code:503,message:'暂时不可用'}}))
  await page.goto('/dashboard/resume-reviews')
  await expect(page.locator('.review-queue [role=alert]')).toBeVisible()
  await expect(page.locator('.sample-review,.review-source')).toHaveCount(0)
  retry=true
  await page.getByRole('button',{name:'刷新队列'}).click()
  await expect(page.locator('.sample-review')).toBeVisible()
})

test('小屏示例详情可往返并恢复焦点', async ({page})=>{
  await fixtures(page)
  await page.setViewportSize({width:360,height:740})
  await page.goto('/dashboard/resume-reviews')
  const pick = page.getByRole('button',{name:/预览示例 周予安/})
  await pick.click()
  await expect(page.locator('#sample-name')).toHaveText('周予安')
  await expect(page.locator('#sample-preview')).toBeFocused()
  await expect(page.locator('#sample-name')).toBeInViewport({ratio:1})
  await page.getByRole('button',{name:'返回简历列表'}).click()
  await expect(pick).toBeFocused()
  await expect(pick).toBeInViewport({ratio:1})
})

test('样例只生成本页草稿，比赛初始为未发布，已有草稿不会被第二个模板覆盖', async ({page})=>{
  const unexpected=await fixtures(page)
  await page.goto('/dashboard/competitions')
  await page.getByRole('button',{name:/使用模板，Git/}).click()
  await expect(page.getByLabel('比赛标题')).toHaveValue('Git 协作与代码评审')
  await expect(page.getByLabel('比赛标题')).toBeFocused()
  await expect(page.locator('.workspace-composer select').first()).toHaveValue('0')
  await expect(page.getByRole('button',{name:/使用模板，二分/})).toBeDisabled()
  await page.goto('/dashboard/vote')
  await page.getByRole('button',{name:/用作草稿，统一项目/}).click()
  await expect(page.getByLabel('提案类型')).toHaveValue('RULE_UPDATE')
  await expect(page.getByLabel('提案标题')).toHaveValue('统一项目归档要求')
  await expect(page.getByLabel('背景与理由')).toHaveValue(/结项/)
  await expect(page.getByRole('button',{name:/用作草稿，开设/})).toBeDisabled()
  expect(unexpected).toEqual([])
})

test('导出预览匹配已选字段、审计快捷查询使用服务端筛选', async ({page})=>{
  const unexpected=await fixtures(page)
  await page.goto('/dashboard/member-export')
  await expect(page.locator('.column-preview tbody td')).toHaveCount(6)
  await page.getByRole('button',{name:'联络名单'}).click()
  await expect(page.locator('.column-preview tbody td')).toHaveText(['示例成员','demo_member','1•• •••• ••••','示例联系方式'])
  await page.getByRole('button',{name:'清空选择'}).click()
  await expect(page.locator('.column-preview tbody')).toHaveCount(0)
  await expect(page.getByRole('button',{name:'导出 Excel'})).toBeDisabled()
  await page.goto('/dashboard/audit')
  const fetch=page.waitForRequest(r=>new URL(r.url()).searchParams.get('action')==='CAROUSEL_SAVE' && r.method()==='GET')
  await page.getByRole('button',{name:/查看此类，轮播图保存/}).click()
  await fetch
  await expect(page.getByRole('button',{name:'清除筛选'})).toBeVisible()
  await expect(page.locator('.starter-shelf')).toHaveCount(0)
  expect(unexpected).toEqual([])
})

for (const width of [320,1366]) {
  test('工作台标题字体和入口按钮不越界 '+width, async ({page})=>{
    test.setTimeout(90000)
    await fixtures(page)
    await page.setViewportSize({width,height:width===320?700:768})
    for(const route of [...dashboardMenu.map(e=>e.href),'/dashboard/apps']){
      await page.goto(route)
      const heading=page.locator('#main h1').first()
      const mark=page.locator('#main .desk-mark').first()
      await expect(heading,route).toBeVisible()
      await expect(mark,route).toBeVisible()
      await expect(mark.locator('em'),route).toHaveCSS('font-style','italic')
      await page.evaluate(()=>document.fonts.ready)
      expect(await page.evaluate(()=>Array.from(document.fonts).filter(x=>x.family.includes('Desk Instrument') && x.status==='loaded').length),route).toBe(2)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth),route).toBeLessThanOrEqual(width)
      expect(await page.evaluate(()=>{
        const nodes=[...document.querySelectorAll('.folio-heading :is(a,button),.studio-heading :is(a,button),.workspace-composer:not([open]) > summary')]
        return nodes.filter(el=>{
          const r=el.getBoundingClientRect()
          return r.width>0 && r.height>0 && r.bottom<innerHeight-70 && !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(el=>el.textContent)
      }),route).toEqual([])
    }
  })
}
