// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { resolveCarouselTarget } from '@/lib/carousel-target'
import { carouselService } from '@/services/carousel'
import { fileService } from '@/services/file'
import { notify } from '@/lib/notify'
import CarouselsView from './CarouselsView.vue'

vi.mock('@/store/useAuthStore', () => ({ useAuthStore: () => ({ user: { roleLevel: 4 } }) }))
vi.mock('@/services/carousel', () => ({ carouselService: { list: vi.fn(), save: vi.fn(), remove: vi.fn() } }))
vi.mock('@/services/file', () => ({ fileService: { upload: vi.fn() } }))
vi.mock('@/lib/notify', () => ({ notify: { success: vi.fn(), error: vi.fn() } }))

describe('首页和管理端共用轮播跳转规则', () => {
  it.each([
    ['/', '/'], ['/csa/', '/'], ['/csa', '/'],
    ['/competitions', '/competitions'], ['/csa/competitions', '/competitions'],
    ['?event=17', '/?event=17'], ['#members', '/#members'],
    [window.location.origin + '/csa/about?from=home#members', '/about?from=home#members'],
  ])('将 %s 交给站内路由', (value, href) => {
    expect(resolveCarouselTarget(value, '/csa/')).toEqual({ href, external: false })
  })
  it.each(['https://example.org/page?a=1#intro', 'http://example.org/page', window.location.origin + '/support/'])('完整保留外部或站外路径 %s', href => {
    expect(resolveCarouselTarget(href, '/csa/')).toEqual({ href, external: true })
  })
  it.each(['', ' ', '//example.org', '/csa//external', 'competitions', 'javascript:void(0)', 'https://', 'https:///abc', '/\\example.org', 'https://reader@example.org'])('拒绝不受支持的地址 %s', raw => {
    expect(resolveCarouselTarget(raw, '/csa/')).toBeNull()
  })
  it('兼容根目录部署', () => {
    expect(resolveCarouselTarget('/competitions', '/')).toEqual({ href: '/competitions', external: false })
  })
})

let wrapper: VueWrapper
const sample = { id: 5, title: '训练营', imgUrl: '/files/7/poster.png', targetUrl: '/competitions', sortOrder: 4, status: 1, createTime: null, updateTime: null }
const img = 'input[placeholder^="上传后的"]'
const target = 'input[placeholder^="/competitions"]'
async function submit() {
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}
describe('工作台轮播管理', () => {
  beforeEach(async () => {
    vi.resetAllMocks()
    vi.mocked(carouselService.list).mockResolvedValue([sample])
    const router = createRouter({
      history: createMemoryHistory('/csa/'),
      routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
    })
    await router.push('/dashboard/carousels')
    wrapper = mount(CarouselsView, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.get('.media-pick').trigger('click')
  })
  afterEach(() => { wrapper.unmount() })

  it('列表和手动填写的站内地址预览始终只保留一个部署前缀', async () => {
    expect(wrapper.get('.media-caption a').attributes('href')).toBe('/csa/competitions')
    const link = () => wrapper.get('.carousel-proof a').attributes('href')
    expect(link()).toBe('/csa/competitions')
    await wrapper.get(target).setValue('/csa/competitions?event=7#top')
    expect(link()).toBe('/csa/competitions?event=7#top')
    await wrapper.get(target).setValue('/csa/')
    expect(link()).toBe('/csa/')
    await wrapper.get(target).setValue('https://example.org/events?view=all')
    expect(link()).toBe('https://example.org/events?view=all')
    await submit()
    expect(carouselService.save).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 5, targetUrl: 'https://example.org/events?view=all' }))
  })

  it('拒绝异常图片地址和不支持的链接，保留草稿并允许清空选填地址', async () => {
    await wrapper.get(img).setValue('broken')
    await submit()
    expect(wrapper.get(img).attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.preview-image').exists()).toBe(false)
    await wrapper.get(img).setValue('/files/8/new.png')
    await wrapper.get(target).setValue('//example.org/page')
    await submit()
    expect(wrapper.find('.carousel-proof a').exists()).toBe(false)
    expect(wrapper.get(target).attributes('aria-invalid')).toBe('true')
    expect(carouselService.save).not.toHaveBeenCalled()
    await wrapper.get(target).setValue('   ')
    await submit()
    expect(carouselService.save).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 5, imgUrl: '/files/8/new.png', targetUrl: null }))
  })

  it('表单和保存入口同时检查标题与地址长度，包括程序赋值', async () => {
    for (const [selector, value] of [['input[maxlength="128"]', '标'.repeat(128)], [img, '/' + 'a'.repeat(499)], [target, '/' + 'b'.repeat(499)]]) {
      const input = wrapper.get(selector)
      expect(input.attributes('maxlength')).toBe(String(value.length))
      await input.setValue(value + 'x')
      await submit()
      expect(carouselService.save).not.toHaveBeenCalled()
      await input.setValue(value)
    }
    await submit()
    expect(carouselService.save).toHaveBeenCalledOnce()
  })

  it('上传无效时保留原图，有效上传不自动发布，预览加载失败可重试', async () => {
    const field = wrapper.get('input[type="file"]')
    Object.defineProperty(field.element, 'files', { value: [new File(['poster'], 'poster.png', { type: 'image/png' })] })
    vi.mocked(fileService.upload).mockResolvedValueOnce('/' + 'x'.repeat(500)).mockResolvedValueOnce('/files/7/new.png')
    await field.trigger('change')
    await flushPromises()
    expect(notify.error).toHaveBeenCalled()
    expect(wrapper.get<HTMLInputElement>(img).element.value).toBe(sample.imgUrl)
    await field.trigger('change')
    await flushPromises()
    expect(wrapper.get<HTMLInputElement>(img).element.value).toBe('/files/7/new.png')
    expect(carouselService.save).not.toHaveBeenCalled()
    await wrapper.get('.preview-image').trigger('error')
    expect(wrapper.get('.crop-frame').text()).toContain('无法加载')
    await wrapper.get('.crop-frame button').trigger('click')
    expect(wrapper.get('.preview-image').attributes('src')).toContain('/files/7/new.png')
    vi.mocked(carouselService.save).mockRejectedValueOnce(new Error('保存失败'))
    await submit()
    expect(notify.error).toHaveBeenLastCalledWith('保存失败')
    expect(wrapper.get<HTMLInputElement>(img).element.value).toBe('/files/7/new.png')
  })
})
