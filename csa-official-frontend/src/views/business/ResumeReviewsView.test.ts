// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import ResumeReviewsView from './ResumeReviewsView.vue'

const reviews = vi.hoisted(() => ({ listReviews: vi.fn(), reviewDetail: vi.fn(), audit: vi.fn() }))
vi.mock('@/store/useAuthStore', () => ({ useAuthStore: () => ({ user: { roleLevel: 3 } }) }))
vi.mock('@/services/resume', () => ({
  resumeService: reviews,
  RESUME_STATUS: { PENDING: 1, APPROVED: 2, REJECTED: 3 },
  isPendingResumeReview: (status: number) => status === 1,
}))
vi.mock('@/lib/notify', () => ({ notify: { success: vi.fn(), error: vi.fn() } }))

const record = { id: 7, username: 'member', status: 1, content: '项目经历' }
const queue = { records: [record], pages: 3, total: 31 }
let wrapper: VueWrapper
async function click(text: string) {
  const button = wrapper.findAll('button').find(item => item.text() === text)
  if (!button) throw new Error('Missing button ' + text)
  await button.trigger('click')
  await flushPromises()
}
beforeEach(async () => {
  vi.resetAllMocks()
  reviews.listReviews.mockResolvedValue(queue)
  reviews.reviewDetail.mockResolvedValue(record)
  wrapper = mount(ResumeReviewsView, { attachTo: document.body })
  await flushPromises()
})
afterEach(() => wrapper.unmount())

describe('简历审核队列恢复', () => {
  it('翻页失败不保留旧记录和分页，刷新重试失败页', async () => {
    reviews.listReviews.mockRejectedValueOnce(new Error('暂时无法翻页'))
    await click('下一页')
    expect(wrapper.get('[role="alert"]').text()).toContain('暂时无法翻页')
    expect(wrapper.find('.review-row').exists()).toBe(false)
    expect(wrapper.find('[aria-label="简历分页"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('共 31 份')
    await click('刷新队列')
    expect(reviews.listReviews).toHaveBeenLastCalledWith({ page: 2, size: 12, status: 1 })
    expect(wrapper.get('[aria-label="简历分页"]').text()).toContain('第 2 / 3 页')
  })

  it('切换状态失败后从新状态第一页重试，成功后不再沿用失败页码', async () => {
    await click('下一页')
    reviews.listReviews.mockRejectedValueOnce(new Error('加载失败'))
    await wrapper.get('select').setValue('2')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('共 31 份')
    expect(wrapper.find('[aria-label="简历分页"]').exists()).toBe(false)
    await click('刷新队列')
    expect(reviews.listReviews).toHaveBeenLastCalledWith({ page: 1, size: 12, status: 2 })
    await click('下一页')
    await click('刷新队列')
    expect(reviews.listReviews).toHaveBeenLastCalledWith({ page: 2, size: 12, status: 2 })
  })

  it('驳回原因和验证信息关联，驳回发送去除首尾空格后的原因', async () => {
    await click('查看详情')
    const input = wrapper.get('textarea')
    expect(input.element.labels[0]?.textContent?.trim()).toBe('驳回原因（仅驳回时发送）')
    await click('驳回并反馈')
    expect(document.activeElement).toBe(input.element)
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(wrapper.get('[role="alert"]').attributes('id'))
    expect(reviews.audit).not.toHaveBeenCalled()
    await input.setValue('  请补充项目分工  ')
    expect(input.attributes('aria-invalid')).toBe('false')
    expect(input.attributes('aria-describedby')).toBeUndefined()
    await click('驳回并反馈')
    expect(reviews.audit).toHaveBeenCalledExactlyOnceWith({ resumeId: 7, pass: false, reason: '请补充项目分工' })
  })

  it('通过审核不会发送暂填的驳回原因，审核后列表缩短时回退到有效页', async () => {
    await click('下一页')
    await click('查看详情')
    await wrapper.get('textarea').setValue('待确认的内容')
    reviews.listReviews.mockResolvedValue({ records: [], total: 0, pages: 0 })
    await click('通过审核')
    expect(reviews.audit).toHaveBeenCalledExactlyOnceWith({ resumeId: 7, pass: true, reason: undefined })
    expect(reviews.listReviews).toHaveBeenLastCalledWith({ page: 1, size: 12, status: 1 })
    expect(wrapper.text()).toContain('待审核队列为空')
    expect(wrapper.find('[aria-label="简历分页"]').exists()).toBe(false)
  })
})
