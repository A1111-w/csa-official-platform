// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { coverNames,preset } from '@/art/preset'
import { registrations } from '@/art/scenes'
import { coverScene,covers, emptyPage, office, publicationError, website } from '@/services/member-pages'
import { collection, directoryCards, memberPath, storyFor } from './collection'
import { personalDocument } from './custom-page'

describe('personal sites', () => {
  it('pairs each cover with its own studio-sized swatch', () => {
    const codes=Object.keys(covers).map(id=>coverScene(id as keyof typeof covers))
    expect(new Set(codes).size).toBe(12)
    for (const code of codes) {
      expect(coverNames).toContain(code)
      expect(preset('/brand/csa-'+code+'.webp')).toBe(code)
      expect(preset('/csa/brand/csa-'+code+'.webp')).toBe(code)
    }
    expect(preset('/files/challenge.webp')).toBeUndefined()
    expect(preset('https://example.org/brand/csa-signal-array.webp')).toBeUndefined()
  })
  it('keeps every public story distinct and only associates artwork with signed directory entries', () => {
    const signed = collection.map(p => storyFor(p.member.id)!)
    for (const field of ['slug', 'headline', 'chapter', 'about', 'invitation'] as const) {
      expect(new Set(signed.map(s => s[field])).size).toBe(collection.length)
    }
    for (const story of signed) {
      expect(registrations).toContain(story.slug)
      expect(story.about.split('\n').length).toBeGreaterThanOrEqual(3)
      expect(story.projects.length).toBeGreaterThan(0)
      for (const { url } of story.projects) expect(url).toMatch(/^\/(?:$|resources\?category=|competitions(?:$|\?event=-\d+$))/)
    }
    expect(storyFor(44)).toBeUndefined()
    expect(storyFor(0)).toBeUndefined()
    expect(storyFor(-100)).toBeUndefined()
    expect(directoryCards([], ' 键盘导航 ').map(m => m.name)).toEqual(['沈嘉禾'])
    expect(directoryCards([], 'readme').map(m => m.name)).toEqual(['罗昱航'])
    expect(directoryCards([], '图论').map(m => m.name)).toEqual(['周柏川','顾明澈'])
  })
  it('keeps public routes unique and distinguishes real members from namesakes', () => {
    const routes = collection.map(p => memberPath(p.member.id))
    expect(new Set(routes).size).toBe(12)
    expect(memberPath(-1)).toBe('/members/wang-yuwei')
    expect(memberPath(8)).toBe('/members/8')
    const person = { ...collection[0]!.member, id:8, office:undefined, roleLevel:1 }
    expect(directoryCards([person], '王煜炜')).toHaveLength(2)
    const vice = { ...collection[2]!.member, id:7, office:undefined, roleLevel:4, positionType:2 }
    expect(office(vice)).toBe('副会长')
    expect(directoryCards([vice], '陈映雪').map(m => m.id)).toEqual([7])
    expect(directoryCards([], '项目部')).toHaveLength(6)
    expect(directoryCards([], 'root')).toHaveLength(0)
  })
  it('only accepts explicit web links without credentials', () => {
    expect(website(' https://blog.example.org/文章 ')?.hostname).toBe('blog.example.org')
    expect(website('http://192.0.2.4:9000/')?.port).toBe('9000')
    for (const value of ['javascript:void(0)', '//site', 'https://name:pw@site.net', 'data:text/plain,x', 'http://host:70000', 'https://host\\entry']) {
      expect(website(value)).toBeNull()
    }
  })
  it('validates the public mode independently of unfinished pages', () => {
    const draft = emptyPage()
    draft.blogUrl='incomplete'
    expect(publicationError(draft)).toBe('')
    draft.mode='blog'
    expect(publicationError(draft)).toContain('博客')
    draft.mode='custom'
    expect(publicationError(draft)).toContain('HTML')
    draft.html='<p>hello</p>'
    expect(publicationError(draft)).toBe('')
  })
  it('limits the embedded document to inert HTML and contains the stylesheet', () => {
    const html=personalDocument('<main onclick="void(0)"><h1>星图</h1><script>void(0)</script><form><input></form><iframe></iframe><meta http-equiv="refresh"><a href="https://example.org">x</a><details open><summary>笔记</summary>正文</details></main>',
      'main{color:teal}</style><script>void(0)</script>')
    const doc=new DOMParser().parseFromString(html,'text/html')
    expect(doc.querySelector('main h1')?.textContent).toBe('星图')
    expect(doc.querySelector('details')?.open).toBe(true)
    expect(doc.querySelector('script,form,input,iframe,a,[onclick],meta[http-equiv=refresh]')).toBeNull()
    expect(doc.querySelectorAll('style')).toHaveLength(2)
    expect(doc.querySelectorAll('style')[1].textContent).toContain('main{color:teal}')
    expect(doc.querySelector('meta[http-equiv=Content-Security-Policy]')?.getAttribute('content')).toContain("default-src 'none'")
  })
  it('preserves full layouts and native popovers after the policy and before extra CSS', () => {
    const html=personalDocument(`
      <!doctype html><html class="folio-site" lang="en">
      <head><base href="https://example.org/"><style>.mark {color: red}</style><link href="x"></head>
      <body class="homepage"><header>Me</header><main>
        <button popovertarget="skills" onclick="void(0)">Open</button>
        <aside id="skills" popover>Vue</aside>
      </main><footer>End</footer></body></html>`,'.mark {color: teal}')
    const doc=new DOMParser().parseFromString(html,'text/html')
    expect(doc.documentElement.lang).toBe('en')
    expect(doc.documentElement.className).toBe('folio-site')
    expect(doc.body.className).toBe('homepage')
    expect(doc.querySelector('base,link,[onclick]')).toBeNull()
    expect(doc.querySelector('header')?.textContent).toBe('Me')
    expect(doc.querySelector('footer')?.textContent).toBe('End')
    expect(doc.querySelector('button')?.getAttribute('popovertarget')).toBe('skills')
    expect(doc.querySelector('#skills')?.hasAttribute('popover')).toBe(true)
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('color: red'))
    expect(html.indexOf('color: red')).toBeLessThan(html.indexOf('color: teal'))
  })
})
