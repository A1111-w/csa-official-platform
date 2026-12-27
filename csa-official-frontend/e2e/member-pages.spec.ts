import { expect, test, type Page } from '@playwright/test'
import type { PageContent } from '../src/services/member-pages'

async function members(page: Page, roleLevel = 1) {
  const member = { id:44, name:'协会成员 44', department:'算法部', roleLevel, positionType:0, headline:null, theme:null, mode:null }
  const state = { member, draft:null as PageContent | null, published:null as Partial<PageContent> | null, version:0 }
  const calls: string[] = []
  await page.route('**/api/**', async route => {
    const request=route.request()
    const url=new URL(request.url())
    const path=url.pathname.split('/api/')[1]
    const reply=(data:unknown,code=200,message='') => route.fulfill({status:code,json:{code,message,data}})
    calls.push(request.method()+' '+path)
    if(path==='sys/user/info')return roleLevel<0 ? reply(null,401) : reply({id:44,username:'member44',roleLevel})
    if(path==='public/member-pages')return reply({records:[],total:0})
    if(path==='public/member-pages/44')return reply({member,content:state.published})
    if(path==='public/member-pages/999')return reply(null,404)
    if(path==='public/contributors' || path==='public/contribution/rank')return reply([])
    if(path==='auth/csrf')return reply({csrfToken:'local-only'})
    if(path==='member-page' && request.method()==='GET')return reply(state)
    if(path==='member-page' && request.method()==='PUT'){
      const body=request.postDataJSON()
      expect(Object.keys(body)).not.toContain('userId')
      expect(request.headers()['x-csrf-token']).toBe('local-only')
      if(body.version!==state.version) return reply(null,409,'主页已在其他窗口修改')
      state.version++
      if(body.action!=='WITHDRAW')state.draft=body.content
      if(body.action==='PUBLISH')state.published=body.content
      if(body.action==='WITHDRAW')state.published=null
      return reply(state)
    }
    return reply(null,404)
  })
  return {state,calls}
}

test('every signed public profile has a stable deep link, and no resume or editing request is sent', async ({page})=>{
  const {calls}=await members(page,-1)
  await page.goto('members')
  const cards=page.locator('.postcard')
  await expect(cards).toHaveCount(12)
  await expect(page.getByRole('link',{name:'查看王煜炜的个人主页'}).locator('img')).toHaveAttribute('src',/dragon-swordsman/)
  await expect(page.locator('.postcard .founder')).toHaveCount(1)
  const urls=await cards.evaluateAll(list=>list.map(el=>(el as HTMLAnchorElement).href))
  expect(new Set(urls).size).toBe(12)
  await page.getByRole('searchbox').fill('项目部')
  await expect(cards).toHaveCount(6)
  await page.getByRole('link',{name:'查看王煜炜的个人主页'}).click()
  await expect(page).toHaveURL(/\/members\/wang-yuwei$/)
  await expect(page.locator('.office')).toContainText('创始人')
  await expect(page.locator('.office')).toContainText('项目部')
  for(const url of urls) {
    await page.goto(url)
    await expect(page.locator('.folio h1')).toBeVisible()
    await expect(page.locator('.journal .prose')).not.toBeEmpty()
    await expect(page.locator('.work a').first()).toBeVisible()
    await expect(page.locator('.backdrop')).toHaveJSProperty('complete',true)
    expect(await page.locator('.backdrop').evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await page.goto('members/999')
  await expect(page.getByText('暂时找不到这个主页')).toBeVisible()
  expect(calls.some(p=>p.includes('resume') || p==='GET member-page')).toBe(false)
})

test('preview, draft and publication cover the template, isolated custom page, blog and withdrawal', async ({page})=>{
  const {state}=await members(page)
  const leaked: string[] = []
  await page.route('https://blocked.invalid/**',route=>{leaked.push(route.request().url());return route.abort()})
  await page.goto('members/studio')
  await page.getByLabel('公开名称').fill('夏青')
  await page.getByLabel('一句话介绍').fill('把想法画出来')
  await page.getByRole('button',{name:'极光'}).click()
  await page.getByLabel('关于我',{exact:true}).fill('我在学习数据可视化。')
  await page.getByLabel('兴趣与技术').fill('可视化，编程，编程')
  await page.getByRole('button',{name:'＋ 添加作品'}).click()
  await page.getByLabel('作品名称').fill('三维校园')
  await page.getByLabel('作品链接').fill('https://example.org/campus')
  await expect(page.locator('.preview h1')).toHaveText('夏青')
  await expect(page.locator('.preview .skills li')).toHaveCount(2)
  await page.getByRole('button',{name:'保存草稿'}).click()
  await expect(page.getByText('草稿已保存',{exact:false})).toBeVisible()
  expect(state.published).toBeNull()
  await page.reload()
  await expect(page.getByLabel('公开名称')).toHaveValue('夏青')
  await page.getByRole('button',{name:'发布主页'}).click()
  await expect(page.getByText('已发布，访客现在可以查看你的主页。')).toBeVisible()
  expect(state.published?.theme).toBe('grove')
  await page.goto('members/44')
  await expect(page.getByRole('link',{name:/三维校园/})).toHaveAttribute('href','https://example.org/campus')

  await page.goto('members/studio')
  await page.getByRole('button',{name:'自写页面'}).click()
  const html = page.getByRole('textbox',{name:'HTML',exact:true})
  await html.fill('<main><h1>天文手记</h1><script>window.parent.bad=true</script><form><input></form><details><summary>图例</summary>金星</details></main>')
  await page.getByRole('textbox',{name:'CSS',exact:true}).fill('h1 {color: teal} body {background:url(https://blocked.invalid/mark)}')
  const frame=page.frameLocator('.personal-frame')
  await expect(frame.getByText('天文手记')).toHaveCSS('color','rgb(0, 128, 128)')
  await expect(frame.locator('script, form, input')).toHaveCount(0)
  await expect(page.locator('iframe')).toHaveAttribute('sandbox','')
  await frame.getByText('图例').click()
  await expect(frame.locator('details')).toHaveAttribute('open','')
  await page.getByRole('button',{name:'更新发布'}).click()
  await expect(page.getByText('已发布，访客现在可以查看你的主页。')).toBeVisible()
  await page.goto('members/44')
  await expect(frame.getByText('天文手记')).toBeVisible()

  await page.goto('members/studio')
  await page.getByRole('button',{name:'个人博客'}).click()
  await page.getByLabel('博客或个人网站地址').fill('javascript:void(0)')
  await page.getByRole('button',{name:'更新发布'}).click()
  await expect(page.getByRole('alert')).toContainText('完整博客网址')
  await page.getByLabel('博客或个人网站地址').fill('https://blog.example.org/posts')
  await page.getByRole('button',{name:'更新发布'}).click()
  await expect(page.getByText('已发布，访客现在可以查看你的主页。')).toBeVisible()
  await page.goto('members/44')
  const blog=page.getByRole('link',{name:/访问我的博客/})
  await expect(blog).toHaveAttribute('href','https://blog.example.org/posts')
  await expect(blog).toHaveAttribute('target','_blank')
  await expect(blog).toHaveAttribute('rel',/noreferrer/)
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.goto('members/studio')
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'撤下已发布内容'}).click()
  await expect(page.getByText('已撤下发布内容，保留基本主页。')).toBeVisible()
  expect(state.published).toBeNull()
  expect(state.draft?.html).toContain('天文手记')
  expect(leaked).toEqual([])
  await page.goto('members/44')
  await expect(page.locator('.folio h1')).toHaveText('协会成员 44')
})

test('stale edits preserve the input and never silently overwrite',async({page})=>{
  const {state}=await members(page)
  await page.goto('members/studio')
  await page.getByLabel('公开名称').fill('本地改动')
  state.version++
  await page.getByRole('button',{name:'保存草稿'}).click()
  await expect(page.getByRole('alert')).toContainText('其他窗口')
  await expect(page.getByLabel('公开名称')).toHaveValue('本地改动')
  await expect(page.getByRole('button',{name:'发布主页'})).toBeDisabled()
  expect(state.published).toBeNull()
})

test('visitor and operations accounts can preview on narrow screens without publishing', async({page})=>{
  for (const role of [-1,99]) {
    await page.unrouteAll()
    const {calls}=await members(page,role)
    await page.setViewportSize({width:320,height:740})
    await page.goto('members/studio')
    await page.getByRole('button',{name:'自写页面'}).click()
    await page.getByRole('button',{name:'载入起始代码'}).click()
    await expect(page.frameLocator('.personal-frame').frameLocator('iframe').getByText('你好，欢迎来访。')).toBeVisible()
    await expect(page.getByRole('button',{name:'发布主页'})).toHaveCount(0)
    expect(calls.includes('GET member-page')).toBe(false)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  }
})
test('search discards older responses and loads subsequent active members without mixing results',async({page})=>{
  await members(page,-1)
  const row=(id:number) => ({ id, name:'星图成员 '+id, department:'项目部', roleLevel:1, positionType:0, headline:'星图计划', mode:'template', theme:'port' })
  let release = () => {}
  const gate = new Promise<void>(done => { release = done })
  await page.route('**/api/public/member-pages?**',async route=>{
    const query = new URL(route.request().url()).searchParams
    const q=query.get('q')
    if(q==='最早') await gate
    const records=q==='最早'?[row(88)]:q==='星图成员'?(query.get('page')==='2'?[row(13)]:Array.from({length:12},(_,i)=>row(i+1))):[]
    await route.fulfill({json:{code:200,data:{records,total:q==='星图成员'?13:records.length}}})
  })
  await page.goto('members')
  const search = page.getByRole('searchbox')
  const request = page.waitForRequest(req => new URL(req.url()).searchParams.get('q')==='最早')
  await search.fill('最早')
  await request
  await search.fill('星图成员')
  await expect(page.locator('.postcard')).toHaveCount(12)
  const stale = page.waitForResponse(res => new URL(res.url()).searchParams.get('q')==='最早')
  release()
  await stale
  await page.getByRole('button',{name:/查看更多成员/}).click()
  await expect(page.locator('.postcard')).toHaveCount(13)
  await expect(page.getByText('星图成员 88')).toHaveCount(0)
  await page.getByRole('link',{name:'查看星图成员 13的个人主页'}).click()
  await expect(page).toHaveURL(/\/members\/13$/)
})

test('member names link to the public introduction without opening a private workflow', async({page})=>{
  const {calls}=await members(page,-1)
  await page.goto('contributors')
  await page.locator('.member-grid').getByRole('link',{name:'查看陈映雪的个人主页'}).click()
  await expect(page.locator('.folio h1')).toHaveText('陈映雪')
  await expect(page.locator('.folio .office')).toContainText('副会长')
  expect(calls.some(path=>path.includes('resume'))).toBe(false)
})

test('the founder opens the chest and the three technical scrolls, controls motion, and keeps normal navigation',async({page})=>{
  await members(page,-1)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('members/wang-yuwei')
  await expect(page.locator('.forge h1')).toHaveText('王煜炜')
  await expect(page.getByRole('button',{name:'开启动效'})).toBeVisible()
  await expect(page.locator('.site-header')).toBeHidden()
  await page.getByRole('button',{name:'关闭宝箱'}).click()
  await page.reload()
  await expect(page.locator('.chest')).toHaveCount(0)
  await page.getByRole('button',{name:'打开宝箱'}).click()
  await page.getByRole('button',{name:/点击开箱/}).click()
  const modal=page.getByRole('dialog',{name:'技术秘籍'})
  await expect(modal.locator('code')).toContainText('combo.value')
  await modal.getByRole('button',{name:'Spring Boot'}).click()
  await expect(modal.locator('code')).toContainText('pages.save')
  await modal.getByRole('button',{name:'MySQL'}).click()
  await expect(modal.locator('code')).toContainText('FOR UPDATE')
  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
  await expect(page.locator('.chest')).toBeVisible()
  await page.getByRole('button',{name:'查看 Vue 3 技能'}).click()
  await modal.getByRole('button',{name:'试一刀'}).click()
  await page.getByRole('button',{name:'一刀斩 BUG'}).click()
  await expect(page.locator('.damage')).toContainText('2 连斩')
  await page.getByRole('button',{name:'我的作品'}).click()
  await expect(page.locator('.work')).toBeInViewport()
  await page.getByRole('link',{name:/下一位 · 林知远/}).click()
  await expect(page.locator('.portrait h1')).toHaveText('林知远')
  await expect(page.locator('.site-header')).toBeHidden()
  await expect(page.locator('.portrait .rail a')).toHaveText('成员主页')
  await expect(page.locator('.forge')).toHaveCount(0)
})

test('the complete authored document owns the viewport and its popovers stay inside the sandbox',async({page})=>{
  const {state}=await members(page)
  const issues:string[]=[]
  await page.route('https://blocked.invalid/**',r=>{issues.push(r.request().url());return r.abort()})
  await page.goto('members/studio')
  await page.getByRole('button',{name:'自写页面'}).click()
  await page.getByLabel('公开名称').fill('王煜炜')
  await page.getByLabel('一句话介绍').fill('仅在名录展示的介绍')
  const source=`<!doctype html><html><head>
    <style>body{background:rgb(17,31,49)} .ink{color:gold;background-image:url("https://blocked.invalid/track")}</style>
    </head><body class="journal">
      <header>手写页眉</header><main><h1 class="ink">手绘星图</h1>
      <button popovertarget="blurb">展开手记</button><div id="blurb" popover>第一夜</div>
      <script>void(0)</script><form><input></form><iframe></iframe></main>
      <footer>手写页脚</footer></body></html>`
  await page.getByRole('textbox',{name:'HTML',exact:true}).fill(source)
  await page.getByRole('textbox',{name:'CSS',exact:true}).fill('.ink{color:limegreen} body{margin:0}')
  await expect(page.locator('.preview .portrait')).toHaveCount(0)
  await page.getByRole('button',{name:/整页预览/}).click()
  const modal=page.getByRole('dialog',{name:'整页预览'})
  await expect(modal).toBeVisible()
  await expect(modal.frameLocator('iframe').locator('h1')).toHaveCSS('color','rgb(50, 205, 50)')
  await modal.getByRole('button',{name:/退出预览/}).click()
  await page.getByRole('button',{name:'发布主页'}).click()
  await expect(page.getByText('已发布，访客现在可以查看你的主页。')).toBeVisible()
  expect(state.published?.html).toBe(source)
  await page.goto('members/44')
  await expect(page.locator('.personal-frame')).toHaveAttribute('sandbox','')
  const frame=page.frameLocator('.personal-frame')
  await expect(frame.locator('header')).toHaveText('手写页眉')
  await expect(frame.locator('footer')).toHaveText('手写页脚')
  await expect(frame.locator('body')).toHaveCSS('background-color','rgb(17, 31, 49)')
  await expect(frame.locator('h1')).toHaveCSS('color','rgb(50, 205, 50)')
  await expect(frame.locator('script,iframe,form,input')).toHaveCount(0)
  await expect(page.locator('.site-header,.site-footer,.portrait,.forge,.rail').filter({visible:true})).toHaveCount(0)
  await expect(page.getByText('仅在名录展示的介绍')).toHaveCount(0)
  for(const [width,height] of [[1290,860],[390,844],[320,640]]) {
    await page.setViewportSize({width,height})
    await expect.poll(()=>page.locator('.personal-frame').boundingBox()).toEqual({x:0,y:0,width,height})
  }
  await frame.getByRole('button',{name:'展开手记'}).click()
  await expect(frame.getByText('第一夜')).toBeVisible()
  const actionSize=await page.locator('.page-dock').boundingBox()
  expect(actionSize?.width).toBeLessThanOrEqual(48)
  expect(actionSize?.height).toBeLessThanOrEqual(48)
  await page.getByLabel('主页操作').click()
  await page.locator('.action-list a').first().click()
  await expect(page).toHaveURL(/\/members$/)
  await expect(page.locator('.site-header')).toBeVisible()
  expect(issues).toEqual([])
})

test('narrow screens keep the character, name, chest and controls on screen',async({page})=>{
  await members(page,-1)
  await page.goto('members/wang-yuwei')
  await expect(page.locator('.forge')).toBeVisible()
  for(const width of [320,390,768,810,1024,1440]){
    await page.setViewportSize({width,height:824})
    await page.evaluate(()=>document.fonts.ready)
    await expect(page.locator('.chest')).toHaveCSS('opacity','1')
    expect(await page.evaluate(()=>{
      const box=(s:string)=>document.querySelector(s)!.getBoundingClientRect()
      const chest=box('.chest')
      const buttons=box('.commands')
      const title=box('.forge h1')
      return document.documentElement.scrollWidth <= innerWidth &&
        chest.left>=0 && chest.right<=innerWidth && title.left>=0 && title.right<=innerWidth &&
        (chest.left>=buttons.right || chest.top>=buttons.bottom)
    })).toBe(true)
  }
})

test('the chest drifts and glints inside its lane and holds still for interaction', async({page})=>{
  await members(page, -1)
  await page.goto('members/wang-yuwei')
  const chest=page.locator('.chest')
  await expect(chest).toBeVisible()
  await page.mouse.move(2,2)
  await page.waitForFunction(()=>document.querySelectorAll('.chest .sparkle').length>0)
  for(const [width,height] of [[320,740],[390,844],[768,1024],[801,720],[810,720],[1024,700],[1101,720],[1196,955],[1436,861],[1650,940],[1920,1080]]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>document.fonts.ready)
    const paths = await chest.evaluate(el=>{
      const animations=el.getAnimations({subtree:true})
      const flight=animations.find(a=>a instanceof CSSAnimation && a.animationName.includes('drift'))!
      const duration=Number(flight.effect!.getTiming().duration)
      const keyframes=animations.filter(a=>a instanceof CSSAnimation && a.animationName.includes('glint'))
      const get=(s:string)=>document.querySelector(s)!.getBoundingClientRect()
      const buttons=get('.commands'), skills=get('.skills'), stage=get('.stage'), title=get('.signature')
      for(const animation of animations)animation.pause()
      const positions=[]
      for(let i=0;i<=36;i++){
        flight.currentTime=duration * i/36 + Number(flight.effect!.getTiming().delay)
        const box=el.getBoundingClientRect(), x=get('.chest .dismiss')
        positions.push({
          x:box.x, y:box.y,
          inside:box.left>=0&&x.right<=innerWidth&&x.top>=stage.top&&box.bottom<=stage.bottom,
          clear: [buttons,skills,title].every(r=>box.left>=r.right+10 || box.top>=r.bottom+8),
        })
      }
      for(const animation of animations)animation.play()
      return {positions,glow:keyframes.length}
    })
    expect(paths.glow).toBeGreaterThan(0)
    expect(paths.positions.filter(p=>!p.inside || !p.clear),String(width)).toEqual([])
    const dx=paths.positions.map(p=>p.x),dy=paths.positions.map(p=>p.y)
    expect(Math.max(...dx)-Math.min(...dx)).toBeGreaterThan(width>800?32:9)
    expect(Math.max(...dy)-Math.min(...dy)).toBeGreaterThan(width>800?48:13)
  }
  // A programmatic Animation.play() overrides CSS play state. Check real
  // hover and keyboard behavior against fresh, untouched animations.
  await page.setViewportSize({width:1280,height:900})
  await page.reload()
  await expect(chest).toHaveCSS('opacity','1')
  const checkHeld=async()=>{
    await chest.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(null)))))
    const start=await chest.boundingBox()
    await page.waitForTimeout(320)
    expect(await chest.boundingBox()).toEqual(start)
  }
  await page.mouse.move(2,2)
  const bounds=(await chest.boundingBox())!
  await page.mouse.move(bounds.x+55,bounds.y+55)
  await expect(chest).toHaveCSS('animation-play-state',/paused/)
  await checkHeld()
  await page.mouse.move(2,2)
  await page.keyboard.press('Tab')
  await page.getByRole('button',{name:'关闭宝箱'}).focus()
  await checkHeld()
  await page.getByRole('button',{name:'暂停动效'}).click()
  await checkHeld()
  await page.getByRole('button',{name:'关闭宝箱'}).click()
  await page.getByRole('button',{name:'打开宝箱'}).click()
  await expect(chest).toBeVisible()
  await expect(chest).toHaveCSS('opacity','1')
  await page.emulateMedia({reducedMotion:'reduce'})
  await checkHeld()
})

test('script editor, preview and published page support DOM, motion and Canvas in an isolated frame',async({page})=>{
  const {state}=await members(page)
  const requests:string[]=[]
  await page.route('https://blocked.invalid/**', r=>{ requests.push(r.request().url());return r.abort() })
  await page.goto('members/studio')
  await page.getByRole('button',{name:'自写页面'}).click()
  const js=page.getByRole('textbox',{name:'JavaScript',exact:true})
  const html=page.getByRole('textbox',{name:'HTML',exact:true})
  await page.getByRole('button',{name:'载入起始代码'}).click()
  const mini=page.frameLocator('.preview iframe.personal-frame').frameLocator('iframe')
  const signal=mini.getByRole('button',{name:'点亮星球'})
  await signal.click()
  await expect(mini.getByRole('status')).toContainText('1')
  await page.getByRole('button',{name:'整页预览',exact:false}).click()
  const full=page.getByRole('dialog',{name:'整页预览'})
  const planet=full.frameLocator('.personal-frame').frameLocator('iframe')
  await planet.getByRole('button',{name:'点亮星球'}).click()
  await expect(planet.getByRole('status')).toContainText('1')
  await planet.getByRole('button',{name:'点亮星球'}).click()
  await planet.getByRole('button',{name:'点亮星球'}).click()
  await expect(planet.getByRole('dialog')).toBeVisible()
  await planet.getByRole('button',{name:'继续探索'}).click()
  await planet.getByRole('button',{name:/我的技能/}).click()
  await expect(planet.getByText('最近在学')).toBeVisible()
  await full.getByRole('button',{name:/退出预览/}).click()
  await html.fill('<button id="tap">开箱</button><output></output><canvas width="20" height="20"></canvas><script>document.body.remove()</script>')
  const code=[
    'const b=document.querySelector("#tap");let hits=0;',
    'const log=document.querySelector("output");',
    'const ctx=document.querySelector("canvas").getContext("2d");',
    'ctx.fillRect(0,0,8,8);',
    'b.addEventListener("click",()=>{',
    ' b.animate([{opacity:.8},{opacity:1}],50);',
    ' log.textContent="命中 " + (++hits) + " </script> " + ctx.getImageData(2,2,1,1).data[3];',
    '});',
  ].join('\n')
  await js.fill(code)
  await page.getByRole('button',{name:'重新运行'}).click()
  await mini.getByRole('button',{name:'开箱'}).click()
  await expect(mini.getByRole('status')).toHaveText('命中 1 </script> 255')
  await page.getByRole('button',{name:'保存草稿'}).click()
  await expect(page.getByText('草稿已保存',{exact:false})).toBeVisible()
  expect(state.draft?.js).toBe(code)
  expect(state.published).toBeNull()
  await page.reload()
  await expect(js).toHaveValue(code)
  await page.getByRole('button',{name:'发布主页'}).click()
  await expect(page.getByText('已发布，访客现在可以查看你的主页。')).toBeVisible()
  expect(state.published?.js).toBe(code)
  await page.goto('members/44')
  const outer=page.locator('iframe.personal-frame')
  await expect(outer).toHaveAttribute('sandbox','allow-scripts')
  const host=page.frameLocator('.personal-frame')
  await expect(host.locator('iframe')).toHaveAttribute('sandbox','allow-scripts')
  const publicFrame=host.frameLocator('iframe')
  const tap=publicFrame.getByRole('button',{name:'开箱'})
  await tap.click()
  await tap.click()
  await expect(publicFrame.getByRole('status')).toHaveText('命中 2 </script> 255')
  const checks=await tap.evaluate(async()=>{
    const access=(fn:()=>unknown)=>{try{fn();return 'readable'}catch{return 'blocked'}}
    return [
      self.origin,access(()=>window.top!.document),access(()=>window.parent.document),access(()=>document.cookie),access(()=>localStorage.length),
      await fetch('https://blocked.invalid/data').then(()=>'readable',()=>'blocked'),
      window.open('about:blank')===null ? 'blocked':'allowed',
    ]
  })
  expect(checks).toEqual(['null','blocked','blocked','blocked','blocked','blocked','blocked'])
  await page.getByLabel('主页操作').click()
  await page.getByRole('button',{name:'停用脚本'}).click()
  await expect(outer).toHaveAttribute('sandbox','')
  await expect(host.locator('output')).toBeEmpty()
  await page.getByRole('button',{name:'运行脚本'}).click()
  await expect(outer).toHaveAttribute('aria-busy','false')
  await tap.click()
  await expect(publicFrame.getByRole('status')).toHaveText('命中 1 </script> 255')
  const blocked=page.waitForEvent('console',msg=>msg.text().includes('blocked.invalid') && msg.text().includes('frame-src'))
  await tap.evaluate(()=>{window.location.href='https://blocked.invalid/other'})
  await blocked
  expect(page.url()).toMatch(/members\/44$/)
  expect(requests).toEqual([])
})

test('script mistakes are recoverable, switching away destroys the runtime',async({page})=>{
  await members(page,-1)
  await page.goto('members/studio')
  await page.getByRole('button',{name:'自写页面'}).click()
  const js=page.getByRole('textbox',{name:'JavaScript',exact:true})
  await page.getByRole('textbox',{name:'HTML',exact:true}).fill('<p>起点</p>')
  await js.fill('let n = 5;\nconst =')
  await expect(page.getByText(/第 2 行/).first()).toBeVisible()
  await js.fill('throw new Error("请检查星图")')
  await expect(page.getByText(/请检查星图/).first()).toBeVisible()
  await js.fill('let n = 0; while(n < 1e10) n++;')
  await expect(page.getByText(/循环执行时间过长/).first()).toBeVisible()
  await js.fill('document.querySelector("p").textContent="再次点亮"')
  const preview=page.frameLocator('.personal-frame').frameLocator('iframe')
  await expect(preview.getByText('再次点亮')).toBeVisible()
  await page.getByRole('button',{name:'停用脚本'}).click()
  await expect(page.frameLocator('.personal-frame').getByText('起点')).toBeVisible()
  await page.getByRole('button',{name:'运行脚本'}).click()
  await expect(preview.getByText('再次点亮')).toBeVisible()
  await page.getByRole('button',{name:'默认模板'}).click()
  await expect(page.locator('iframe')).toHaveCount(0)
})

test('an old single-file page can opt in to its own scripts and keeps the HTML intact',async({page})=>{
  await members(page,-1)
  const external:string[]=[]
  await page.route('https://blocked.invalid/**', r=>{ external.push(r.request().url());return r.abort() })
  await page.goto('members/studio')
  await page.getByRole('button',{name:'自写页面'}).click()
  const html=page.getByRole('textbox',{name:'HTML',exact:true})
  const js=page.getByRole('textbox',{name:'JavaScript',exact:true})
  const src='<h1>旧页面</h1><script src="https://blocked.invalid/bundle.js"></script><script>document.querySelector("h1").textContent="欢迎回来"</script>'
  await html.fill(src)
  const preview=page.frameLocator('.personal-frame')
  await expect(preview.locator('h1')).toHaveText('旧页面')
  await expect(js).toHaveValue('')
  await page.getByRole('button',{name:'提取内联脚本'}).click()
  await expect(preview.frameLocator('iframe').locator('h1')).toHaveText('欢迎回来')
  await expect(html).toHaveValue(src)
  await expect(js).toHaveValue('document.querySelector("h1").textContent="欢迎回来"')
  await js.fill('document.querySelector("h1").textContent="手动调整"')
  page.once('dialog',dialog=>dialog.dismiss())
  await page.getByRole('button',{name:'提取内联脚本'}).click()
  await expect(js).toHaveValue('document.querySelector("h1").textContent="手动调整"')
  // Editing replaces the opaque iframe. Reacquire the document after the old
  // browser target is detached instead of waiting on a stale frame session.
  await expect.poll(()=>preview.frameLocator('iframe').locator('h1').textContent({timeout:900}).catch(()=>null)).toBe('手动调整')
  expect(external).toEqual([])
})
