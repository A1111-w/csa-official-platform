import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

const csrf = { '/api/auth/csrf': { csrfToken: 'fixture' } }
const mockSlide = { id: 5, title: '项目展示日', sortOrder: 2, status: 1, imgUrl: '/brand/csa-compute-bridge.webp', targetUrl: '/competitions' }
const longId = 'c221da7fc2afcd0bc3cba01aa41a4664f06257da'

test('在光标所在行设置格式，插入提纲并切回预览，不隐式送审', async ({ page }) => {
  const unexpected = await fixtures(page, csrf)
  const saves: unknown[] = []
  let draft: unknown = null
  await page.route('**/api/resume/my', route => route.fulfill({ json: { code: 200, data: draft } }))
  await page.route('**/api/resume/save*', route => {
    const payload = route.request().postDataJSON()
    saves.push(payload)
    draft = { ...payload, version: 0, status: 0 }
    return route.fulfill({ json: { code: 200, data: { version: 0 } } })
  })
  await page.goto('/dashboard/resume')
  const editor = page.getByLabel('详细介绍（Markdown）')
  await page.getByRole('button', { name: '保存草稿' }).click()
  await expect(editor).toBeFocused()
  await expect(page.locator('#resume-empty')).toBeVisible()
  await editor.fill('简介\n界面开发\n技术分享')
  await editor.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(1,1))
  await page.getByRole('button', { name: '小标题' }).click()
  await expect(editor).toHaveValue('## 简介\n界面开发\n技术分享')
  await editor.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(6,el.value.length))
  await page.getByRole('button', { name: '有序列表' }).click()
  await page.getByRole('button', { name: '排版预览' }).click()
  await expect(page.locator('.resume-paper h3')).toHaveText('简介')
  await expect(page.locator('.resume-paper ol li')).toHaveText(['界面开发','技术分享'])
  await page.getByRole('button', { name: '追加项目提纲' }).click()
  await expect(editor).toBeFocused()
  await page.keyboard.type('CSA')
  const content = await editor.inputValue()
  expect(content).toContain('## 项目经历\n- 项目名称：CSA')
  expect(saves).toHaveLength(0)
  await editor.press('Control+s')
  await expect.poll(() => saves).toEqual([{ expectedVersion: -1, content, gitRepoUrl: '' }])
  await expect(page.locator('.draft-status')).toHaveText('草稿已保存')
  await expect(editor).toHaveValue(content)
  await expect(editor).toBeFocused()
  const longBody = '项目记录\n'.repeat(150) + '项目结尾'
  await editor.fill('  ' + longBody)
  await editor.press('Control+End')
  await editor.press('ArrowLeft')
  const before = await editor.evaluate(el => el.scrollTop)
  expect(before).toBeGreaterThan(0)
  await editor.press('Control+s')
  await expect(editor).toHaveValue(longBody)
  await expect(editor).toBeFocused()
  expect(await editor.evaluate((el: HTMLTextAreaElement) => el.selectionStart)).toBe(longBody.length-1)
  expect(await editor.evaluate(el => el.scrollTop)).toBe(before)
  expect(saves).toHaveLength(2)
  expect(unexpected).toEqual([])
})

test('审核中的简历可以查看完整提交编号和排版，不能修改或重复送审', async ({page}) => {
  const unexpected = await fixtures(page, {
    '/api/resume/my': { version: 4, status: 1, content: '## 作品', gitRepoUrl: 'https://github.com/example/demo',
      gitSyncStatus: 'SUCCEEDED', gitSyncBranch:'main', gitSyncCommit:longId },
  })
  await page.goto('/dashboard/resume')
  await expect(page.getByLabel('详细介绍（Markdown）')).toBeDisabled()
  await expect(page.getByLabel('项目仓库链接')).toBeDisabled()
  await expect(page.getByRole('button', { name:'提交审核' })).toBeDisabled()
  await expect(page.getByRole('button', { name:'保存草稿' })).toBeDisabled()
  await expect(page.getByRole('button', { name:'追加项目提纲' })).toHaveCount(0)
  await page.locator('.cv-revision summary').click()
  await expect(page.locator('.cv-revision .commit')).toBeVisible()
  await expect(page.locator('.cv-revision .commit')).toHaveText(longId)
  await page.getByRole('button', { name:'排版预览' }).click()
  await expect(page.locator('.resume-reading h3')).toHaveText('作品')
  expect(unexpected).toEqual([])
})

test('拖放、检查宽屏和手机画幅、修改启用状态，最后点击保存才写入轮播列表', async ({page}) => {
  const unexpected = await fixtures(page, csrf)
  const writes: unknown[] = []
  let uploads = 0
  await page.route('**/api/common/file/upload', route => {
    uploads++
    return route.fulfill({ json: { code: 200, data: '/files/test.png' } })
  })
  await page.route('**/files/test.png', route => route.fulfill({ contentType:'image/svg+xml',
    body:'<svg xmlns="http://www.w3.org/2000/svg" width="1350" height="900"><rect width="1350" height="900" fill="navy"/></svg>' }))
  await page.route('**/api/sys/carousel/save', route => {
    writes.push(route.request().postDataJSON())
    return route.fulfill({ json: {code:200,data:'ok'} })
  })
  await page.goto('/dashboard/carousels')
  const file = await page.evaluateHandle(() => {
    const source = new DataTransfer()
    source.items.add(new File(['test'], '展示日.png', {type:'image/png'}))
    return source
  })
  await page.locator('.banner-drop').dispatchEvent('drop', {dataTransfer:file})
  await file.dispose()
  await expect(page.locator('.proof-note')).toContainText('1350 × 900 px')
  await expect(page.getByLabel('图片地址', {exact:true})).toHaveValue('/files/test.png')
  const ratio = () => page.locator('.crop-frame img').evaluate(el=>el.clientWidth/el.clientHeight)
  expect(await ratio()).toBeCloseTo(2.2,1)
  await page.getByRole('button',{name:'手机裁切'}).click()
  expect(await ratio()).toBeCloseTo(1.7,1)
  await page.getByLabel('标题',{exact:true}).fill('展示日')
  await page.getByLabel('排序值').fill('7')
  await page.getByLabel('跳转地址（选填）').fill('/members')
  const toggle = page.getByRole('switch',{name:'启用轮播图'})
  await toggle.press('Space')
  await expect(toggle).toHaveAttribute('aria-checked','false')
  expect(writes).toHaveLength(0)
  await page.getByRole('button',{name:'保存轮播图'}).click()
  await expect.poll(()=>writes).toEqual([{title:'展示日',sortOrder:7,imgUrl:'/files/test.png',targetUrl:'/members',status:0}])
  await expect(toggle).toHaveAttribute('aria-checked','true')
  await expect(page.locator('.proof-art')).toBeVisible()
  await expect(page.locator('.proof-note')).not.toContainText('1350')
  expect(uploads).toBe(1)
  expect(unexpected).toEqual([])
})

test('预览请求失败可重试，上传多张文件不会替换草稿', async ({page}) => {
  const unexpected = await fixtures(page)
  let count = 0
  await page.route('**/files/ref.png', route => ++count === 1
    ? route.fulfill({status:404})
    : route.fulfill({ contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg" width="90" height="70"/>' }))
  await page.goto('/dashboard/carousels')
  await page.getByLabel('图片地址',{exact:true}).fill('/files/ref.png')
  await page.getByRole('button',{name:'重新加载'}).click()
  await expect(page.locator('.proof-note')).toContainText('90 × 70 px')
  const dataTransfer = await page.evaluateHandle(() => {
    const source = new DataTransfer()
    for(const name of ['一.png','二.png']) source.items.add(new File(['test'],name,{type:'image/png'}))
    return source
  })
  await page.locator('.banner-drop').dispatchEvent('drop', {dataTransfer})
  await dataTransfer.dispose()
  await expect(page.getByText('一次请选择一张图片')).toBeVisible()
  await expect(page.getByLabel('图片地址',{exact:true})).toHaveValue('/files/ref.png')
  expect(unexpected).toEqual([])
})

for (const [width,height] of [[320,640],[390,844],[1024,768],[1366,768],[1912,954]] as const) {
  test('编辑页首屏操作可用，滚动后轮播编辑返回标题框 ' + width, async ({page}) => {
    await page.setViewportSize({width,height})
    const items=Array.from({ length:8 },(_,i)=>({...mockSlide,id:i+1,title:mockSlide.title+(i+1)}))
    const unexpected = await fixtures(page, { '/api/sys/carousel/list':items })
    for (const sub of ['resume','carousels']) {
      await page.goto('/dashboard/'+sub)
      const save = page.locator('.studio-page button[type=submit]')
      await expect(save).toBeInViewport({ ratio:1 })
      expect(await save.evaluate(el=>{
        const box=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
      })).toBe(true)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await page.getByRole('button',{name:'编辑 项目展示日8'}).click()
    await expect(page.getByLabel('标题',{exact:true})).toBeFocused()
    await expect(page.locator('.studio-heading h1')).toBeInViewport({ratio:1})
    await expect(page.locator('.banner-form input#banner-title')).toBeInViewport({ratio:1})
    expect(unexpected).toEqual([])
  })
}

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test('简历页顶显示绘图，吸顶后遮住正文 · ' + reducedMotion, async ({page}) => {
    await page.setViewportSize({width:1440,height:640})
    await page.emulateMedia({ reducedMotion })
    await fixtures(page, csrf)
    await page.goto('/dashboard/resume')
    const bar=page.locator('.studio-page > .studio-heading')
    await expect(page.locator('.scene-plane canvas')).toHaveAttribute('data-drawn','resume')
    await expect(bar).toHaveCSS('background-color','rgba(0, 0, 0, 0)')
    await page.evaluate(()=>window.scrollTo({top:160,behavior:'instant'}))
    await expect(bar).toHaveAttribute('data-at-top','false')
    await expect(bar).not.toHaveCSS('background-color','rgba(0, 0, 0, 0)')
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
    await expect(bar).toHaveCSS('background-color','rgba(0, 0, 0, 0)')
  })
}
