import { describe, expect, it } from 'vitest'
import { collection, storyFor } from '../collection'
import { portfolios } from '../../desk/portfolios'
import { HEIGHT, WIDTH, STOPS, GROUND } from './world'
import { headTo, jump, objectAt, resizeView, selectStop, startWalk, still, tick } from './motion'
import { loadWorld } from './paint'
import { publicBook } from './public-book'
import { chaptersOf, deskBook, sampleBook } from './desk-book'
import { landscapes } from './model'

describe('landscapes and character', () => {
  it.each(collection)('maps $member.name to four unique world-space objects', async entry => {
    const book = publicBook(entry, storyFor(entry.member.id))
    const art = await loadWorld(book.realm)
    expect(book.chapters).toHaveLength(4)
    expect(art.title).toBe(landscapes[book.realm])
    expect(art.labels).toHaveLength(4)
    expect(art.accent).toMatch(/^#[0-9a-f]{6}$/i)
    const heights = art.trail.knots.map(k => k[1])
    expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(34)
    expect(art.sights).toHaveLength(2)
    expect(art.duet.length).toBeGreaterThanOrEqual(2)
    for (const sight of art.sights) {
      expect(sight.x).toBeGreaterThan(30)
      expect(sight.y).toBeGreaterThan(30)
      expect(sight.rx).toBeGreaterThanOrEqual(35)
      expect(sight.ry).toBeGreaterThanOrEqual(35)
      expect(objectAt(sight.x,sight.y,art.labels,art.trail)).toBe(-1)
    }
    art.trail.stops.forEach((x, i) => {
      expect(art.labels[i]).toBeGreaterThan(35)
      expect(art.labels[i]).toBeLessThan(art.trail.y(x) - 100)
      expect(objectAt(x, art.labels[i], art.labels, art.trail)).toBe(i)
      expect(objectAt(x + 140, art.trail.y(x) - 50, art.labels, art.trail)).toBe(i)
      expect(objectAt(x, HEIGHT - 36, art.labels, art.trail)).toBe(-1)
      expect(objectAt(x + 160, art.trail.y(x) - 100, art.labels, art.trail)).toBe(-1)
    })
  })
  it('keeps twelve different routes and discovery pairs', async () => {
    const art = await Promise.all(collection.map(row => loadWorld(storyFor(row.member.id)!.slug)))
    expect(new Set(art.map(a => a.trail.stops.join(','))).size).toBe(12)
    expect(new Set(art.map(a => a.duet)).size).toBe(12)
    expect(new Set(art.flatMap(a => a.sights.map(s=>s.name))).size).toBe(24)
  })
  it('tracks fast shortcuts in view, honours turns and reaches the fourth stop', () => {
    const f = startWalk()
    resizeView(f, 410)
    for (const index of [3, 1, 2, 0, 3]) {
      selectStop(f, index)
      for (let t = 0; t < 100; t++) {
        tick(f, 1 / 60, 0)
        expect(f.x - f.camera).toBeGreaterThan(0)
        expect(f.x - f.camera).toBeLessThan(f.width)
        expect(f.camera).toBeGreaterThanOrEqual(0)
        expect(f.camera + f.width).toBeLessThanOrEqual(WIDTH)
      }
      expect(f.focus).toBe(index)
      expect(f.x).toBe(STOPS[index] - 115)
      expect(f.facing).toBe(1)
    }
    expect(f.visited).toBe(15)
    const completed = f.finish
    selectStop(f, 2)
    expect(f.finish).toBe(completed)
    resizeView(f, WIDTH)
    expect(f.camera).toBe(0)
  })
  it('allows one jump at a time, lands on deck and never crosses the walls', () => {
    const f = startWalk()
    resizeView(f, 880)
    jump(f)
    tick(f, 0.05, 1)
    const lift = f.lift
    jump(f)
    expect(f.lift).toBe(lift)
    expect(f.y).toBeLessThan(GROUND)
    for (let i = 0; i < 25; i++) tick(f, .05, 1)
    expect(f.y).toBe(GROUND)
    headTo(f, -2000)
    for (let i = 0; i < 50; i++) tick(f, .05, 0)
    expect(f.x).toBeGreaterThan(0)
    headTo(f, WIDTH * 2)
    f.reduced = true
    still(f)
    expect(f.x).toBeLessThan(WIDTH)
    selectStop(f, 1)
    expect(f.focus).toBe(1)
    const before = { ...f }
    jump(f)
    tick(f, 500, -1)
    expect(f).toEqual(before)
  })
})

describe('reader boundaries', () => {
  it('uses distinct themes without assigning a member by name', () => {
    const stories = collection.map(p => publicBook(p, storyFor(p.member.id)))
    expect(new Set(stories.map(item => item.realm)).size).toBe(12)
    const member = { ...collection[0].member, id: 741 }
    const content = { ...collection[0].content, theme: 'dawn' as const, about: '公开文字', skills: ['交互设计'],
      projects: ['javascript:alert(1)', '//example.invalid', '/members', 'https://example.invalid/demo'].map(url => ({
        title: '作品', url, description: '简介',
      })) }
    const book = publicBook({ member, content })
    expect(book.realm).toBe('shen-jiahe')
    expect(book.chapters[0].body).toBe('公开文字')
    expect(book.chapters[2].choices?.map(x => x.local)).toEqual([undefined, undefined, undefined, undefined])
    expect(book.chapters[2].choices?.map(x => x.url)).toEqual([undefined, undefined, undefined, 'https://example.invalid/demo'])
    expect(book.chapters[3].choices).toBeUndefined()
  })
  it.each(['custom', 'blog'] as const)('never imports unrendered %s fields or scripts', mode => {
    const hidden = '不可见测试字段'
    const book = publicBook({ member: { ...collection[2].member, id: 12 },
      content: { mode, headline: mode === 'custom' ? hidden : '', html:hidden, js:hidden, css:hidden, about:hidden, skills:[hidden], blogUrl:'https://user@example.invalid' } })
    expect(JSON.stringify(book)).not.toContain(hidden)
    expect(book.chapters[2].choices).toBeUndefined()
  })
  it('keeps fenced headings, unfamiliar subheadings and every source line', () => {
    const lines = ['姓名', '# 项目经历', '## 其他细节', '- 成果', '~~~', '## 协作', '~~~', '# 比赛', '奖项', '## 个人简介', '介绍']
    const source = lines.join('\r\n').replaceAll('~~~', String.fromCharCode(96).repeat(3))
    const grouped = chaptersOf(source)
    expect(grouped[0]).toBe('姓名\n## 个人简介\n介绍')
    expect(grouped[1]).toContain('## 协作')
    expect(grouped[2]).toBe('# 比赛\n奖项')
    expect(grouped.join('\n').split('\n').sort()).toEqual(source.split('\r\n').sort())
    expect(chaptersOf('a'.repeat(50000))[0]).toHaveLength(50000)
    const book = deskBook({ name:'测试', status:'草稿', content:source, repository:'https://example.invalid/test?private=yes' }, 'lin-zhiyuan')
    expect(JSON.stringify(book)).not.toContain('private')
  })
  it('maps each of the eight sample résumés without referencing an account', () => {
    const books = portfolios.map(sampleBook)
    expect(books.length).toBe(8)
    expect(new Set(books.map(b => b.realm)).size).toBe(8)
    books.forEach((b, i) => {
      expect(b.type).toBe('sample')
      expect(b.chapters[2].choices?.map(c => c.text)).toEqual(portfolios[i].work)
      expect(b.chapters[3].body).toBe(portfolios[i].contribution)
    })
  })
})
