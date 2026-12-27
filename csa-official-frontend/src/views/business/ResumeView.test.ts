// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import ResumeView from './ResumeView.vue'
import { resumeService, RESUME_STATUS, type ResumeData, type ResumeGitSyncData } from '@/services/resume'
import { notify } from '@/lib/notify'
import { ApiError } from '@/types/api'

vi.mock('@/services/resume', async importOriginal => ({
  ...await importOriginal<typeof import('@/services/resume')>(),
  resumeService: { getMyResume: vi.fn(), save: vi.fn(), submit: vi.fn(), syncGitRepository: vi.fn() },
}))
vi.mock('@/store/useAuthStore', () => ({ useAuthStore: () => ({ user: { roleLevel: 2 } }) }))
vi.mock('@/lib/notify', () => ({ notify: { error: vi.fn(), success: vi.fn() } }))

const sync: ResumeGitSyncData = { configured: true, status: 'NOT_SYNCED', startedAt: null, completedAt: null, branch: null, commit: null, errorCode: null, sizeBytes: null }
let stored: ResumeData
let wrapper: VueWrapper

async function open() {
  wrapper = mount(ResumeView)
  await flushPromises()
}
function button(text: string) { return wrapper.findAll('button').find(b => b.text() === text)! }
function status() { return wrapper.get('.draft-status').text() }

const alreadyRunning = new ApiError({ status: 409, errorCode: 'CONFLICT', message: 'Repository synchronization is already running' })

beforeEach(() => {
  vi.resetAllMocks()
  stored = { id: 1, version: 3, status: RESUME_STATUS.DRAFT, content: '原始正文', gitRepoUrl: '', gitSyncStatus: 'NOT_SYNCED' }
  vi.mocked(resumeService.getMyResume).mockImplementation(async () => ({ ...stored }))
  vi.mocked(resumeService.save).mockImplementation(async ({ expectedVersion, content, gitRepoUrl }) => {
    stored = { ...stored, version: expectedVersion + 1, content, gitRepoUrl, status: RESUME_STATUS.DRAFT }
    return { version: stored.version }
  })
})
afterEach(() => { wrapper?.unmount(); vi.useRealTimers() })

describe('简历草稿与后续请求', () => {
  it('首次保存成功、提交失败后按已保存值比较，再次提交只重试审核', async () => {
    vi.mocked(resumeService.getMyResume).mockResolvedValueOnce(null)
    vi.mocked(resumeService.submit).mockRejectedValueOnce(new Error('暂不可用')).mockResolvedValueOnce('已提交')
    await open()
    await wrapper.get('textarea').setValue(' 新稿 ')
    await button('提交审核').trigger('click')
    await flushPromises()
    expect(notify.error).toHaveBeenCalledWith('草稿已保存，提交审核失败：暂不可用')
    expect(status()).toContain('草稿已保存')
    expect(wrapper.get('textarea').element.value).toBe('新稿')
    await wrapper.get('textarea').setValue('')
    expect(status()).toContain('有未保存的修改')
    await wrapper.get('textarea').setValue('新稿')
    await button('提交审核').trigger('click')
    await flushPromises()
    expect(resumeService.save).toHaveBeenCalledTimes(1)
    expect(resumeService.save).toHaveBeenCalledWith({ expectedVersion: -1, content: '新稿', gitRepoUrl: '' })
    expect(resumeService.submit).toHaveBeenCalledTimes(2)
    expect(vi.mocked(resumeService.submit).mock.calls).toEqual([[0], [0]])
  })

  it.each(['使用服务器版本', '保留本页编辑稿'])('另一页只保存了 C，版本冲突后需明确选择「%s」再提交', async choice => {
    const conflict = new ApiError({ message: '草稿已更新', status: 409, errorCode: 'RESUME_VERSION_CONFLICT' })
    vi.mocked(resumeService.submit).mockRejectedValueOnce(new Error('暂不可用')).mockImplementation(async version => {
      if (version !== stored.version) throw conflict
      return '已提交'
    })
    await open()
    await wrapper.get('textarea').setValue('我的 B')
    await button('提交审核').trigger('click')
    await flushPromises()
    stored = { ...stored, version: 5, content: '另一页的 C' }
    await button('提交审核').trigger('click')
    await flushPromises()
    expect(vi.mocked(resumeService.submit).mock.calls).toEqual([[4], [4]])
    expect(resumeService.save).toHaveBeenCalledTimes(1)
    expect(button('提交审核').element.disabled).toBe(true)
    await button('查看服务器版本').trigger('click')
    await flushPromises()
    expect(wrapper.get('.server-draft').text()).toContain('另一页的 C')
    expect(wrapper.get('textarea').element.value).toBe('我的 B')
    await button(choice).trigger('click')
    const useServer = choice === '使用服务器版本'
    expect(wrapper.get('textarea').element.value).toBe(useServer ? '另一页的 C' : '我的 B')
    expect(resumeService.submit).toHaveBeenCalledTimes(2)
    await button('提交审核').trigger('click')
    await flushPromises()
    expect(resumeService.submit).toHaveBeenLastCalledWith(useServer ? 5 : 6)
    expect(resumeService.save).toHaveBeenCalledTimes(useServer ? 1 : 2)
    if (!useServer) expect(resumeService.save).toHaveBeenLastCalledWith({ expectedVersion: 5, content: '我的 B', gitRepoUrl: '' })
  })

  it('仓库同步终态刷新后，重试审核只提交之前成功保存的版本', async () => {
    stored.gitRepoUrl = 'https://example.test/project'
    stored.gitSyncStatus = 'SYNCING'
    vi.mocked(resumeService.submit).mockRejectedValueOnce(new Error('暂不可用')).mockResolvedValueOnce('已提交')
    await open()
    await wrapper.get('textarea').setValue('同步中的定稿')
    await button('提交审核').trigger('click')
    await flushPromises()
    stored.gitSyncStatus = 'SUCCEEDED'
    await button('刷新同步状态').trigger('click')
    await flushPromises()
    expect(wrapper.get('.repo-sync .badge').text()).toBe('同步成功')
    expect(resumeService.getMyResume).toHaveBeenCalledTimes(2)
    await button('提交审核').trigger('click')
    await flushPromises()
    expect(resumeService.save).toHaveBeenCalledTimes(1)
    expect(vi.mocked(resumeService.submit).mock.calls).toEqual([[4], [4]])
  })

  it('草稿保存本身失败时保留修改，且不提交审核', async () => {
    vi.mocked(resumeService.save).mockRejectedValueOnce(new Error('保存冲突'))
    await open()
    await wrapper.get('textarea').setValue('新稿')
    await button('提交审核').trigger('click')
    await flushPromises()
    expect(status()).toContain('有未保存的修改')
    expect(wrapper.get('textarea').element.value).toBe('新稿')
    expect(notify.error).toHaveBeenCalledWith('草稿保存失败：保存冲突')
    expect(resumeService.submit).not.toHaveBeenCalled()
  })

  it('仓库地址已保存但同步启动失败，再次启动不会重复保存', async () => {
    stored.gitRepoUrl = 'https://example.test/previous'
    vi.mocked(resumeService.syncGitRepository).mockRejectedValueOnce(new Error('暂不可用')).mockResolvedValueOnce({ ...sync, status: 'SYNCING' })
    await open()
    await wrapper.get('textarea').setValue('新项目')
    await wrapper.get('input').setValue('https://example.test/new')
    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(status()).toContain('草稿已保存')
    expect(notify.error).toHaveBeenCalledWith('草稿已保存，仓库同步启动失败：暂不可用')
    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(resumeService.save).toHaveBeenCalledTimes(1)
    expect(resumeService.syncGitRepository).toHaveBeenCalledTimes(2)
    expect(vi.mocked(resumeService.syncGitRepository).mock.calls).toEqual([['https://example.test/new'], ['https://example.test/new']])
  })

  it('同仓库已有任务时清除旧结果，读取失败后继续轮询，保留正文直到同步结束', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    stored = { ...stored, gitRepoUrl: 'https://example.test/project', gitSyncStatus: 'SUCCEEDED', gitSyncCommit: 'old-commit' }
    await open()
    expect(wrapper.get('.repo-sync .commit').text()).toBe('old-commit')
    await wrapper.get('textarea').setValue('本页尚未保存的正文')
    vi.mocked(resumeService.syncGitRepository).mockRejectedValueOnce(alreadyRunning)
    vi.mocked(resumeService.getMyResume).mockRejectedValueOnce(new Error('读取超时'))

    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(wrapper.get('.repo-sync .badge').text()).toBe('同步中')
    expect(wrapper.find('.repo-sync .commit').exists()).toBe(false)
    expect(button('同步仓库').element.disabled).toBe(true)
    expect(resumeService.getMyResume).toHaveBeenCalledTimes(2)
    expect(notify.error).not.toHaveBeenCalled()
    expect(notify.success).not.toHaveBeenCalled()

    stored = { ...stored, gitSyncStatus: 'SUCCEEDED', gitSyncCommit: 'new-commit' }
    await vi.advanceTimersByTimeAsync(2000)
    await flushPromises()
    expect(wrapper.get('.repo-sync .badge').text()).toBe('同步成功')
    expect(wrapper.get('.repo-sync .commit').text()).toBe('new-commit')
    expect(wrapper.get('textarea').element.value).toBe('本页尚未保存的正文')
    expect(button('同步仓库').element.disabled).toBe(false)
    expect(resumeService.save).not.toHaveBeenCalled()
    expect(resumeService.syncGitRepository).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(4000)
    expect(resumeService.getMyResume).toHaveBeenCalledTimes(3)
  })

  it('重复启动后立即读取已结束的任务及失败原因', async () => {
    stored.gitRepoUrl = 'https://example.test/project'
    await open()
    stored = { ...stored, gitSyncStatus: 'FAILED', gitSyncErrorCode: 'UPSTREAM_ERROR' }
    vi.mocked(resumeService.syncGitRepository).mockRejectedValueOnce(alreadyRunning)

    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(wrapper.get('.repo-sync .badge').text()).toBe('同步失败')
    expect(wrapper.get('.repo-sync').text()).toContain('远程仓库暂时无法访问')
    expect(button('同步仓库').element.disabled).toBe(false)
    expect(notify.error).not.toHaveBeenCalled()
  })

  it('读取已有任务时发现仓库换址，保留原地址和正文供核对', async () => {
    const previous = 'https://example.test/previous'
    const updated = 'https://example.test/updated'
    stored.gitRepoUrl = previous
    await open()
    await wrapper.get('textarea').setValue('本页编辑稿')
    stored = { ...stored, version: 4, gitRepoUrl: updated, content: '服务器编辑稿' }
    vi.mocked(resumeService.syncGitRepository).mockRejectedValueOnce(alreadyRunning)

    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(wrapper.get('.server-draft').text()).toContain(updated)
    expect(wrapper.get('input').element.value).toBe(previous)
    expect(wrapper.get('textarea').element.value).toBe('本页编辑稿')
    expect(button('同步仓库').element.disabled).toBe(true)
    expect(resumeService.syncGitRepository).toHaveBeenCalledExactlyOnceWith(previous)
    expect(resumeService.save).not.toHaveBeenCalled()
  })

  it('保存新仓库的通用冲突仍提示保存失败', async () => {
    stored.gitRepoUrl = 'https://example.test/previous'
    vi.mocked(resumeService.save).mockRejectedValueOnce(
      new ApiError({ status: 409, errorCode: 'CONFLICT', message: 'Resume is being updated; please retry' }),
    )
    await open()
    await wrapper.get('input').setValue('https://example.test/updated')

    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(wrapper.get('.repo-sync .badge').text()).toBe('尚未同步')
    expect(notify.error).toHaveBeenCalledWith('草稿保存失败：Resume is being updated; please retry')
    expect(resumeService.getMyResume).toHaveBeenCalledTimes(1)
    expect(resumeService.syncGitRepository).not.toHaveBeenCalled()
  })

  it.each(['手动刷新', '自动轮询'])('%s读到同步终态时更新保存基准，保留新输入', async mode => {
    stored.gitRepoUrl = 'https://example.test/previous'
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    vi.mocked(resumeService.syncGitRepository).mockResolvedValue({ ...sync, status: 'SYNCING' })
    await open()
    await wrapper.get('input').setValue('https://example.test/new')
    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(status()).toContain('草稿已保存')
    await wrapper.get('textarea').setValue('同步期间的新输入')
    stored.gitSyncStatus = 'SUCCEEDED'
    if (mode === '手动刷新') await button('刷新同步状态').trigger('click')
    else await vi.advanceTimersByTimeAsync(2000)
    await flushPromises()
    expect(wrapper.get('.repo-sync .badge').text()).toBe('同步成功')
    expect(resumeService.getMyResume).toHaveBeenCalledTimes(2)
    expect(wrapper.get('textarea').element.value).toBe('同步期间的新输入')
    expect(status()).toContain('有未保存的修改')
    await wrapper.get('textarea').setValue(stored.content)
    expect(status()).not.toContain('有未保存的修改')
  })
})

describe('版本冲突后的仓库同步面板', () => {
  const alpha = 'https://example.test/alpha'
  const beta = 'https://example.test/beta'
  const versionConflict = new ApiError({ message: '草稿已更新', status: 409, errorCode: 'RESUME_VERSION_CONFLICT' })
  const panel = () => wrapper.get('.repo-sync')
  beforeEach(() => {
    stored = { ...stored, gitRepoUrl: alpha, gitSyncStatus: 'SUCCEEDED', gitSyncBranch: 'alpha-main',
      gitSyncCommit: 'alpha-sha', gitSyncSizeBytes: 2048, gitSyncCompletedAt: '2026-11-30T12:00:00' }
    vi.mocked(resumeService.submit).mockRejectedValue(versionConflict)
  })

  it('同步目标变化时保留编辑与重试入口，显示清空的服务器仓库', async () => {
    await open()
    await wrapper.get('textarea').setValue('尚未保存的修改')
    stored = { ...stored, version: 4, gitRepoUrl: '', gitSyncStatus: 'NOT_SYNCED' }
    vi.mocked(resumeService.syncGitRepository).mockRejectedValueOnce(versionConflict)
    vi.mocked(resumeService.getMyResume).mockRejectedValueOnce(new Error('读取超时'))
    await button('同步仓库').trigger('click')
    await flushPromises()
    expect(notify.error).toHaveBeenCalledWith('读取超时')
    expect(wrapper.get('.version-conflict').text()).toContain('仓库同步尚未启动')
    expect(button('同步仓库').element.disabled).toBe(true)
    await button('查看服务器版本').trigger('click')
    await flushPromises()
    expect(wrapper.get('.server-draft').text()).toContain('项目仓库：未设置')
    await button('保留本页编辑稿').trigger('click')
    expect(wrapper.get('textarea').element.value).toBe('尚未保存的修改')
    expect(wrapper.get('input').element.value).toBe(alpha)
    expect(button('同步仓库').element.disabled).toBe(true)
    expect(vi.mocked(resumeService.syncGitRepository).mock.calls).toEqual([[alpha]])
    expect(resumeService.save).not.toHaveBeenCalled()
  })

  for (const choice of ['使用服务器版本', '保留本页编辑稿']) {
    it.each([
      { change: '首次添加', before: '', after: beta, local: alpha },
      { change: '清空', before: alpha, after: '', local: alpha },
    ])(`另一页$change仓库后选「${choice}」，同步立即反映保存结果`, async ({ before, after, local }) => {
      stored = { id: 1, version: 3, status: RESUME_STATUS.DRAFT, content: '原始正文', gitRepoUrl: before, gitSyncStatus: 'NOT_SYNCED' }
      await open()
      await wrapper.get('input').setValue(local)
      stored = { ...stored, version: 4, gitRepoUrl: after }
      await button('刷新同步状态').trigger('click')
      await flushPromises()
      expect(button('同步仓库').element.disabled).toBe(true)
      await button(choice).trigger('click')
      expect(wrapper.get('input').element.value).toBe(choice === '使用服务器版本' ? after : local)
      expect(button('同步仓库').element.disabled).toBe(!after)
      expect(panel().text()).not.toContain('请联系管理员')
      if (!after) expect(panel().text()).toContain('先填写并保存项目仓库链接')
      if (choice === '保留本页编辑稿') expect(panel().get('.saved-repo').text()).toContain(after || '暂无')
      expect(resumeService.getMyResume).toHaveBeenCalledTimes(2)
      expect(resumeService.save).not.toHaveBeenCalled()
      expect(resumeService.syncGitRepository).not.toHaveBeenCalled()
    })
  }

  it.each([{ before: '', after: beta }, { before: alpha, after: '' }])('保存仓库链接 $before → $after 后即使送审失败也更新同步面板', async ({ before, after }) => {
    stored.gitRepoUrl = before
    vi.mocked(resumeService.submit).mockRejectedValueOnce(new Error('稍后再试'))
    await open()
    await wrapper.get('input').setValue(after)
    await button('提交审核').trigger('click')
    await flushPromises()
    expect(notify.error).toHaveBeenCalledWith('草稿已保存，提交审核失败：稍后再试')
    expect(button('同步仓库').element.disabled).toBe(!after)
    if (!after) expect(panel().text()).toContain('先填写并保存项目仓库链接')
    expect(panel().get('.badge').text()).toBe('尚未同步')
    expect(panel().find('dl').exists()).toBe(false)
    expect(resumeService.getMyResume).toHaveBeenCalledTimes(1)
  })

  it.each(['使用服务器版本', '保留本页编辑稿'])('选择「%s」即使旧请求晚返回，也只显示已保存仓库的状态', async choice => {
    await open()
    expect(panel().text()).toContain('alpha-sha')
    const oldDraft = { ...stored }
    let finishOld!: (value: ResumeData) => void
    vi.mocked(resumeService.getMyResume).mockReturnValueOnce(new Promise(resolve => { finishOld = resolve }))
    await button('刷新同步状态').trigger('click')
    stored = { id: 1, status: RESUME_STATUS.DRAFT, version: 4, content: '服务器正文', gitRepoUrl: beta, gitSyncStatus: 'NOT_SYNCED' }
    await button('提交审核').trigger('click')
    await flushPromises()
    await button('查看服务器版本').trigger('click')
    await flushPromises()
    await button(choice).trigger('click')
    expect(panel().get('.badge').text()).toBe('尚未同步')
    expect(panel().find('dl').exists()).toBe(false)
    expect(panel().text()).not.toMatch(/alpha-main|alpha-sha|最近完成/)
    expect(wrapper.get('input').element.value).toBe(choice === '使用服务器版本' ? beta : alpha)
    if (choice === '保留本页编辑稿') expect(panel().text()).toContain('已保存仓库：' + beta)
    expect(resumeService.save).not.toHaveBeenCalled()
    expect(resumeService.submit).toHaveBeenCalledTimes(1)
    expect(resumeService.syncGitRepository).not.toHaveBeenCalled()

    stored = { ...stored, gitSyncStatus: 'SUCCEEDED', gitSyncBranch: 'beta-main', gitSyncCommit: 'beta-sha' }
    await button('刷新同步状态').trigger('click')
    await flushPromises()
    finishOld(oldDraft)
    await flushPromises()
    expect(panel().get('.badge').text()).toBe('同步成功')
    expect(panel().text()).toContain('beta-sha')
    expect(panel().text()).not.toContain('alpha-sha')
    expect(wrapper.find('.version-conflict').exists()).toBe(false)
  })

  it('读取服务器版本和刷新失败后均可重试，并保留已经确认的仓库状态', async () => {
    await open()
    stored = { ...stored, version: 4, gitRepoUrl: beta, gitSyncStatus: 'FAILED', gitSyncErrorCode: 'UPSTREAM_ERROR',
      gitSyncBranch: null, gitSyncCommit: null, gitSyncSizeBytes: null }
    await button('提交审核').trigger('click')
    await flushPromises()
    vi.mocked(resumeService.getMyResume).mockRejectedValueOnce(new Error('读取超时'))
    await button('查看服务器版本').trigger('click')
    await flushPromises()
    expect(notify.error).toHaveBeenCalledWith('读取超时')
    expect(wrapper.get('input').element.value).toBe(alpha)
    await button('查看服务器版本').trigger('click')
    await flushPromises()
    await button('保留本页编辑稿').trigger('click')
    expect(panel().text()).toContain('远程仓库暂时无法访问')
    expect(panel().text()).toContain(beta)
    vi.mocked(resumeService.getMyResume).mockRejectedValueOnce(new Error('刷新超时'))
    await button('刷新同步状态').trigger('click')
    await flushPromises()
    expect(notify.error).toHaveBeenCalledWith('刷新超时')
    expect(panel().get('.badge').text()).toBe('同步失败')
    expect(panel().text()).not.toContain('alpha-sha')
    stored = { ...stored, gitSyncStatus: 'SUCCEEDED', gitSyncErrorCode: null, gitSyncBranch: 'beta-main', gitSyncCommit: 'beta-sha' }
    await button('刷新同步状态').trigger('click')
    await flushPromises()
    expect(panel().text()).toContain('beta-sha')
    expect(panel().text()).toContain(beta)
    expect(panel().text()).not.toContain('远程仓库暂时无法访问')
    expect(wrapper.get('input').element.value).toBe(alpha)
    expect(resumeService.save).not.toHaveBeenCalled()
  })
})
