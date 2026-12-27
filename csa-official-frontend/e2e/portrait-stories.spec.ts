import { expect, test, type Page } from '@playwright/test'

async function setup(page: Page) {
  const writes: string[] = []
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/**', async route => {
    const request = route.request()
    const path = new URL(request.url()).pathname.split('/api/')[1]
    const reply = (data: unknown, code=200) => route.fulfill({ status:code, json:{ code, data } })
    if (request.method() !== 'GET' || path.startsWith('member-page')) writes.push(path)
    if (path === 'sys/user/info') return reply(null, 401)
    if (path === 'public/member-pages') return reply({ records:[], total:0 })
    if (path === 'public/member-pages/45') return reply({
      member: { id:45, name:'陈映雪', roleLevel:1, positionType:0, department:'项目部', theme:'glass', mode:'template' },
      content: { mode:'template', theme:'glass', name:'陈映雪', headline:'自己写的介绍', about:'独立账号' },
    })
    return reply(null, 404)
  })
  return () => { expect(errors).toEqual([]); expect(writes).toEqual([]) }
}

test('the illustrated directory finds interests and does not apply a biography to a namesake', async ({ page }) => {
  const check = await setup(page)
  await page.goto('members')
  const cards = page.locator('.postcard')
  await expect(cards).toHaveCount(12)
  const drawings=cards.locator('canvas.painted-scene')
  await expect(drawings).toHaveCount(12)
  expect(new Set(await drawings.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-scene')))).size).toBe(12)
  const painted=new Set<string>()
  for(const drawing of await drawings.all()){
    await drawing.scrollIntoViewIfNeeded()
    await expect(drawing).toHaveAttribute('data-drawn',(await drawing.getAttribute('data-scene'))!)
    await expect.poll(()=>drawing.evaluate((el:HTMLCanvasElement)=>{
      return el.getContext('2d')?.getImageData(el.width/2,el.height/2,1,1).data[3]
    })).toBeGreaterThan(0)
    painted.add(await drawing.evaluate((el:HTMLCanvasElement)=>{
      const sample=document.createElement('canvas')
      sample.width=12; sample.height=6
      const pen=sample.getContext('2d')!
      pen.drawImage(el,0,0,12,6)
      return Array.from(pen.getImageData(0,0,12,6).data).join(',')
    }))
  }
  expect(painted.size).toBe(12)
  expect(new Set(await cards.locator('.motto').allTextContents()).size).toBe(12)
  await page.getByRole('searchbox').fill('键盘导航')
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('沈嘉禾')
  await page.goto('members/45')
  await expect(page.locator('.prose')).toHaveText('独立账号')
  await expect(page.locator('.lead')).toHaveText('自己写的介绍')
  await expect(page.locator('.exercise,.profile')).toHaveCount(0)
  check()
})

async function checkIntroduction(page: Page) {
  const paragraphs = page.locator('.journal .prose p')
  await expect(paragraphs.nth(2)).toBeVisible()
  const clipped = await paragraphs.evaluateAll(lines => lines.filter(line =>
    !line.textContent?.trim() || !line.clientHeight || line.scrollHeight > line.clientHeight + 1 ||
    line.scrollWidth > line.clientWidth + 1
  ).map(line => line.textContent))
  expect(clipped).toEqual([])
}

for (const width of [360, 1280]) {
  test('all eleven exercises work by direct links and next-person navigation at ' + width, async ({ page }) => {
    test.setTimeout(90000)
    const check = await setup(page)
    await page.setViewportSize({ width, height:820 })
    await page.goto('members/lin-zhiyuan')
    const exercise = page.locator('#exercise')
    const press = (name: string) => exercise.getByRole('button',{ name, exact:true }).click()
    async function visit(name: string) {
      await expect(page.getByRole('heading',{ level:1 })).toHaveText(name)
      await expect(page).toHaveTitle(new RegExp(name))
      await checkIntroduction(page)
      await expect(page.locator('canvas.backdrop')).toHaveAttribute('data-drawn',/.+/)
      await page.locator('.try').click()
      await expect(exercise).toBeFocused()
      await expect(exercise).toBeInViewport()
      await expect(page.locator('.work a').first()).toHaveAttribute('href',/\/(competitions|resources)/)
    }
    async function next(name: string) {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.getByRole('link',{ name: '下一位 · ' + name, exact:false }).click()
      await visit(name)
    }
    await visit('林知远')
    await expect(exercise).toContainText('第 4 格')
    await press('第一个 5')
    await expect(exercise).toContainText('第 3 格')
    await expect(exercise).toContainText('4 → 2 → 3')
    await next('陈映雪')
    await press('宽屏')
    await press('模拟报名')
    await expect(exercise).toContainText('刚刚满员')
    await press('窄屏')
    await press('再试一次')
    await expect(exercise).toContainText('还剩 1 个名额')
    await next('周柏川')
    await press('[3, 3, 5]')
    await expect(exercise).toContainText('去掉最后')
    await press('[3, 3]')
    await expect(exercise).toContainText('拒绝条件')
    await next('许沛宁')
    await press('超时')
    await expect(exercise).toContainText('未能读取')
    await press('模拟重试成功')
    await expect(exercise).toContainText('2 条记录')
    await next('何祎珊')
    for (const cmd of ['翻到背面','取出 B','取出 C','取出 D']) await press(cmd)
    await expect(exercise).toContainText('A → B → C → D')
    await press('再排一次')
    await expect(exercise).toContainText('A 在队首')
    await next('罗昱航')
    await press('cd web')
    await expect(exercise).toContainText('找到项目清单')
    await next('顾明澈')
    await press('下雨了')
    await expect(exercise).toContainText('淋雨 40 米')
    await press('晴天')
    await expect(exercise).toContainText('全程 240 米')
    await next('沈嘉禾')
    for (const stop of ['看活动','看时间','看地点']) {
      await page.keyboard.press('Tab')
      await expect(exercise.getByRole('button',{ name:stop })).toBeFocused()
    }
    await page.keyboard.press('Enter')
    await expect(exercise).toContainText('图书馆一楼')
    await page.keyboard.press('Shift+Tab')
    await expect(exercise.getByRole('button',{ name:'看时间' })).toBeFocused()
    await next('唐予晴')
    await press('5 分钟')
    await press('对一下思路')
    await expect(exercise.locator('#practice-hint')).toContainText('只有 3×5')
    await press('30 分钟')
    await expect(exercise.locator('#practice-hint')).toBeHidden()
    await next('蒋书宁')
    await press('组队缺伙伴')
    await press('一次访谈')
    await expect(exercise).toContainText('各说一个顾虑')
    await next('程思源')
    for (let i=0; i<7; i++) await press('下一步')
    await expect(exercise).toContainText('共 7 步')
    await press('从头走一遍')
    await expect(exercise).toContainText('窗口还是空的')
    await page.getByRole('link',{ name:/下一位 · 王煜炜/ }).click()
    await expect(page.locator('.forge h1')).toHaveText('王煜炜')
    await checkIntroduction(page)
    check()
  })
}
