// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { competitionService, type ActivityItem, type RegistrationState } from '@/services/competition'
import { useAuthStore } from '@/store/useAuthStore'
import PublicCompetitionsView from './PublicCompetitionsView.vue'

vi.mock('@/services/competition', () => ({
  competitionService: { listPublic: vi.fn(), program: vi.fn(), availability: vi.fn(), registration: vi.fn(), setRegistration: vi.fn() },
}))

const id = -101
let wrapper: VueWrapper
let count: number
let personalSeat: boolean
let item: ActivityItem
function state(): RegistrationState {
  return { phase: count >= 24 ? 'FULL' : 'OPEN', capacity: 24, registeredCount: count,
    registered: personalSeat, canCancel: personalSeat, closesAt: item.closesAt! }
}
function pending<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}
function refresh() { document.dispatchEvent(new Event('visibilitychange')); return flushPromises() }
async function open(signedIn = false) {
  const pinia = createPinia()
  if (signedIn) useAuthStore(pinia).setUser({ username: 'member', roleLevel: 1 })
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/competitions', component: PublicCompetitionsView }] })
  await router.push('/competitions?event=' + id)
  wrapper = mount(PublicCompetitionsView, { global: { plugins: [pinia, router], stubs: { PublicSkyHeading: true, ActivityArtwork: true } } })
  await flushPromises()
}
const label = () => wrapper.get('.activity-card .activity-status').text()
const dialog = () => wrapper.get('.dialog-footer')
const confirm = () => dialog().findAll('button').find(button => button.text() === '确认报名')

beforeEach(() => {
  vi.resetAllMocks()
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  const future = new Date(Date.now() + 86400000).toISOString()
  item = { id, title: '算法周练', content: '<p>周练</p>', summary: null, coverImg: null,
    startTime: future, closesAt: future, endTime: null, capacity: 24, venue: '10-505' }
  count = 23
  personalSeat = false
  vi.mocked(competitionService.listPublic).mockResolvedValue({ records: [], total: 0, pages: 1, current: 1, size: 9 })
  vi.mocked(competitionService.program).mockResolvedValue([item])
  vi.mocked(competitionService.availability).mockImplementation(async () => ({ [id]: count }))
  vi.mocked(competitionService.registration).mockImplementation(async () => state())
})
afterEach(() => { wrapper?.unmount(); vi.restoreAllMocks() })

describe('live availability in the competition list and open detail', () => {
  it.each([false, true])('shows a filled or freed seat without closing the dialog (member %s)', async signedIn => {
    await open(signedIn)
    expect(dialog().text()).toContain('剩余 1 / 24 席')
    count = 24
    await refresh()
    expect(label()).toBe('名额已满')
    expect(dialog().text()).toContain('名额已满')
    expect(confirm()).toBeUndefined()
    expect(dialog().find('a').exists()).toBe(false)
    count = 23
    await refresh()
    expect(label()).toBe('报名中')
    expect(dialog().text()).toContain('剩余 1 / 24 席')
    expect(signedIn ? confirm()?.text() : dialog().get('a').text()).toContain(signedIn ? '确认报名' : '登录后报名')
  })

  it('discards an older detail count delivered after a newer batch while keeping the personal seat', async () => {
    personalSeat = true
    const response = pending<RegistrationState>()
    const previous = state()
    vi.mocked(competitionService.registration).mockReturnValueOnce(response.promise)
    await open(true)
    count = 24
    await refresh()
    expect(label()).toBe('名额已满')
    response.resolve(previous)
    await flushPromises()
    expect(label()).toBe('名额已满')
    expect(dialog().text()).toContain('此场活动的名额已用完')
    expect(dialog().text()).toContain('已报名')
    expect(dialog().text()).toContain('取消报名')
    expect(confirm()).toBeUndefined()
  })

  it('shows a neutral card after a failed refresh, then recovers from the single-event response', async () => {
    await open()
    await wrapper.vm.$router.replace('/competitions')
    await flushPromises()
    vi.mocked(competitionService.availability).mockRejectedValueOnce(new Error('offline'))
    await refresh()
    expect(label()).toBe('查看名额')
    await wrapper.vm.$router.replace('/competitions?event=' + id)
    await flushPromises()
    expect(label()).toBe('报名中')
    expect(dialog().text()).toContain('剩余 1 / 24 席')
  })

  it.each([false, true])('keeps a newer count when a committed write reply arrives late (cancel %s)', async cancel => {
    count = cancel ? 24 : 22
    personalSeat = cancel
    await open(true)
    const ack = pending<RegistrationState>()
    vi.mocked(competitionService.setRegistration).mockReturnValueOnce(ack.promise)
    if (cancel) {
      await dialog().findAll('button').find(button => button.text() === '取消报名')!.trigger('click')
      await dialog().findAll('button').find(button => button.text() === '确认取消')!.trigger('click')
    } else { await confirm()!.trigger('click') }
    count = 23
    personalSeat = !cancel
    const committed = state()
    count = 24
    await refresh()
    expect(label()).toBe('名额已满')
    ack.resolve(committed)
    await flushPromises()
    expect(label()).toBe('名额已满')
    expect(dialog().text()).toContain(cancel ? '报名已取消' : '已报名')
    expect(confirm()).toBeUndefined()
  })

  it('keeps the retry available through repeated failures and recovers in place', async () => {
    await open(true)
    vi.mocked(competitionService.availability).mockRejectedValue(new Error('temporarily unavailable'))
    vi.mocked(competitionService.registration).mockRejectedValue(new Error('temporarily unavailable'))
    for (let attempt = 0; attempt < 2; attempt++) {
      await refresh()
      expect(label()).toBe('查看名额')
      expect(dialog().get('[role=alert]').text()).toContain('重试')
      expect(confirm()).toBeUndefined()
    }
    vi.mocked(competitionService.registration).mockResolvedValue(state())
    await dialog().get('[role=alert] button').trigger('click')
    await flushPromises()
    expect(label()).toBe('报名中')
    expect(confirm()?.text()).toBe('确认报名')
  })

  it('keeps valid single-event availability when a batch at the same refresh fails', async () => {
    await open()
    vi.mocked(competitionService.availability).mockRejectedValueOnce(new Error('temporarily unavailable'))
    count = 24
    await refresh()
    expect(label()).toBe('名额已满')
    expect(dialog().text()).toContain('名额已满')
  })

  it.each([[23, 24], [24, 23]])('confirms competing observations in one refresh (%i to %i)', async (oldCount, newCount) => {
    count = oldCount
    await open(true)
    const batch = pending<Record<number, number>>()
    vi.mocked(competitionService.availability).mockReturnValueOnce(batch.promise)
    count = newCount
    await refresh()
    const expected = newCount === 24 ? '名额已满' : '报名中'
    expect(label()).toBe(expected)
    const confirmation = pending<RegistrationState>()
    vi.mocked(competitionService.registration).mockReturnValueOnce(confirmation.promise)
    const reads = vi.mocked(competitionService.registration).mock.calls.length
    batch.resolve({ [id]: oldCount })
    await flushPromises()
    expect(competitionService.registration).toHaveBeenCalledTimes(reads + 1)
    expect(dialog().text()).toContain('正在核对')
    expect(confirm()).toBeUndefined()
    confirmation.resolve(state())
    await flushPromises()
    expect(label()).toBe(expected)
    expect(dialog().get('.activity-status').text()).toBe(expected)
    expect(Boolean(confirm())).toBe(newCount < 24)
  })

  it('also reconciles the open account if its reservation changes during the disputed reads', async () => {
    await open(true)
    const batch = pending<Record<number, number>>()
    vi.mocked(competitionService.availability).mockReturnValueOnce(batch.promise)
    count = 24
    await refresh()
    personalSeat = true
    batch.resolve({ [id]: 23 })
    await flushPromises()
    expect(label()).toBe('名额已满')
    expect(dialog().text()).toContain('已报名')
    expect(dialog().text()).toContain('取消报名')
  })

  it.each([[23, 24], [24, 23]])('coalesces repeated refreshes through conflict confirmation (%i to %i)', async (oldCount, newCount) => {
    count = oldCount
    await open(true)
    const batch = pending<Record<number, number>>()
    vi.mocked(competitionService.availability).mockReturnValueOnce(batch.promise)
    const before = vi.mocked(competitionService.availability).mock.calls.length
    await refresh()
    await refresh()
    await refresh()
    expect(competitionService.availability).toHaveBeenCalledTimes(before + 1)
    count = newCount
    const confirmation = pending<RegistrationState>()
    vi.mocked(competitionService.registration).mockReturnValueOnce(confirmation.promise)
    batch.resolve({ [id]: newCount })
    await flushPromises()
    expect(dialog().text()).toContain('正在核对')
    await refresh()
    expect(competitionService.availability).toHaveBeenCalledTimes(before + 1)
    confirmation.resolve(state())
    await flushPromises()
    expect(competitionService.availability).toHaveBeenCalledTimes(before + 2)
    const phase = newCount === 24 ? '名额已满' : '报名中'
    expect(label()).toBe(phase)
    expect(dialog().get('.activity-status').text()).toBe(phase)
    expect(Boolean(confirm())).toBe(newCount < 24)
  })

  it('a newer refresh supersedes an outstanding conflict check', async () => {
    await open(true)
    const batch = pending<Record<number, number>>()
    vi.mocked(competitionService.availability).mockReturnValueOnce(batch.promise)
    count = 24
    await refresh()
    const obsolete = pending<RegistrationState>()
    const full = state()
    vi.mocked(competitionService.registration).mockReturnValueOnce(obsolete.promise)
    batch.resolve({ [id]: 23 })
    await flushPromises()
    count = 23
    await refresh()
    obsolete.resolve(full)
    await flushPromises()
    expect(label()).toBe('报名中')
    expect(confirm()?.text()).toBe('确认报名')
  })

  it('recovers in place if resolving a disputed count fails', async () => {
    await open(true)
    const batch = pending<Record<number, number>>()
    vi.mocked(competitionService.availability).mockReturnValueOnce(batch.promise)
    count = 24
    await refresh()
    vi.mocked(competitionService.registration).mockRejectedValueOnce(new Error('temporarily unavailable'))
    batch.resolve({ [id]: 23 })
    await flushPromises()
    expect(label()).toBe('查看名额')
    expect(confirm()).toBeUndefined()
    await dialog().get('[role=alert] button').trigger('click')
    await flushPromises()
    expect(label()).toBe('名额已满')
    expect(dialog().get('.activity-status').text()).toBe('名额已满')
  })

  it('keeps a successful reservation when a pending batch returns an older count', async () => {
    await open(true)
    const batch = pending<Record<number, number>>()
    vi.mocked(competitionService.availability).mockReturnValueOnce(batch.promise)
    await refresh()
    vi.mocked(competitionService.setRegistration).mockImplementation(async () => {
      personalSeat = true
      count = 24
      return state()
    })
    await confirm()!.trigger('click')
    await flushPromises()
    batch.resolve({ [id]: 23 })
    await flushPromises()
    expect(label()).toBe('名额已满')
    expect(dialog().text()).toContain('已报名')
    expect(dialog().text()).toContain('取消报名')
    expect(competitionService.setRegistration).toHaveBeenCalledExactlyOnceWith(id, false)
  })
})
