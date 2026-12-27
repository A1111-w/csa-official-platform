// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import SettingsView from './SettingsView.vue'
import { accountService } from '@/services/account'
import { publicService } from '@/services/public'

const mocks = vi.hoisted(() => ({
  user: { username: 'chair', roleLevel: 4 }, logout: vi.fn(), replace: vi.fn(),
  notify: { error: vi.fn(), success: vi.fn(), info: vi.fn() },
}))
vi.mock('@/store/useAuthStore', () => ({ useAuthStore: () => mocks }))
vi.mock('vue-router', () => ({ useRouter: () => ({ replace: mocks.replace }) }))
vi.mock('@/lib/notify', () => ({ notify: mocks.notify }))
vi.mock('@/services/account', () => ({ accountService: { changePassword: vi.fn(), revokeSessions: vi.fn(), deactivate: vi.fn(), requestDeletion: vi.fn(), exportData: vi.fn() } }))
vi.mock('@/services/public', () => ({ publicService: { getAbout: vi.fn(), updateAbout: vi.fn() } }))

let wrapper: VueWrapper | undefined
beforeEach(() => { vi.clearAllMocks(); vi.mocked(publicService.getAbout).mockResolvedValue('<p>协会介绍</p>') })
afterEach(() => { wrapper?.unmount(); wrapper = undefined; vi.restoreAllMocks() })

describe('账户与公开设置迁移边界', () => {
  it('shows the same default introduction in the editor and preview after a blank save', async () => {
    vi.mocked(publicService.getAbout).mockResolvedValue('<p>&nbsp;</p>')
    wrapper = mount(SettingsView)
    await flushPromises()
    const editor = wrapper.get('textarea')
    expect(editor.element.value).toContain('CSA（计算机协会）')
    await editor.setValue('')
    expect(wrapper.get('.rich-text').text()).toContain('CSA（计算机协会）')
    await editor.element.form!.requestSubmit()
    await flushPromises()
    expect(publicService.updateAbout).toHaveBeenCalledWith('')
    expect(editor.element.value).toContain('CSA（计算机协会）')
  })

  it('preserves an image-only source on an untouched save and sends an explicit edit', async () => {
    const source = '<p><img src="/csa/brand/club.webp" alt="协会合影" /></p>'
    vi.mocked(publicService.getAbout).mockResolvedValue(source)
    wrapper = mount(SettingsView)
    await flushPromises()
    const editor = wrapper.get('textarea')
    expect(editor.element.value).toBe(source)
    expect(wrapper.get('.rich-text img').attributes('src')).toBe('/csa/brand/club.webp')
    await editor.element.form!.requestSubmit()
    await flushPromises()
    expect(publicService.updateAbout).not.toHaveBeenCalled()
    const edited = source.replace('协会合影', '成立时的合影')
    await editor.setValue(edited)
    await editor.element.form!.requestSubmit()
    await flushPromises()
    expect(publicService.updateAbout).toHaveBeenCalledExactlyOnceWith(edited)
    expect(editor.element.value).toBe(edited)
  })

  it('resolves a legacy path from the public base even when editing under the dashboard', async () => {
    const original = '<img src="brand/club.webp?size=2" alt="合影">'
    window.history.replaceState(null, '', '/dashboard/settings')
    try {
      vi.mocked(publicService.getAbout).mockResolvedValue(original)
      wrapper = mount(SettingsView)
      await flushPromises()
      expect(wrapper.get('textarea').element.value).toBe(original)
      expect(wrapper.get('.rich-text img').attributes('src')).toBe('/brand/club.webp?size=2')
    } finally { window.history.replaceState(null, '', '/') }
  })

  it('公开介绍加载失败时禁用保存，避免空内容覆盖', async () => {
    vi.mocked(publicService.getAbout).mockRejectedValue(new Error('暂时无法加载'))
    wrapper = mount(SettingsView)
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('暂时无法加载')
    const save = wrapper.findAll('button').find(button => button.text() === '保存修改')!
    expect(save.attributes('disabled')).toBeDefined()
    await wrapper.findAll('form')[1]!.trigger('submit')
    expect(publicService.updateAbout).not.toHaveBeenCalled()
  })

  it('用户取消账号删除确认后不会发起删除或退出', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    wrapper = mount(SettingsView)
    await flushPromises()
    await wrapper.findAll('button').find(button => button.text() === '提交删除申请')!.trigger('click')
    expect(window.confirm).toHaveBeenCalled()
    expect(accountService.requestDeletion).not.toHaveBeenCalled()
    expect(mocks.logout).not.toHaveBeenCalled()
  })

  it('介绍预览清洗事件属性、脚本和危险链接', async () => {
    vi.mocked(publicService.getAbout).mockResolvedValue('<p onclick="alert(1)">正常内容</p><script>alert(1)</script><a href="javascript:alert(1)">链接</a>')
    wrapper = mount(SettingsView)
    await flushPromises()
    const html = wrapper.get('.rich-text').html()
    expect(html).toContain('正常内容')
    expect(html).not.toContain('onclick')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('javascript:')
  })
})
