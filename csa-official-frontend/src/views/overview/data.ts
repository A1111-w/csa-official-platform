import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useAuthStore } from '@/store/useAuthStore'
import { competitionService, type ActivityItem } from '@/services/competition'
import { resumeService, RESUME_STATUS } from '@/services/resume'
import { resourceService, type ResourceItem } from '@/services/resource'
import { voteService, type ProposalItem } from '@/services/vote'
import { activityPhase, activityTime } from '../public/activity'

interface Snapshot {
  events: ActivityItem[]
  program: ActivityItem[]
  votes: ProposalItem[]
  files: ResourceItem[]
  attendance: Record<number, number>
  fileTotal?: number
  competitionTotal?: number
  reviews?: number
  resume?: string
  failed: string[]
  updated?: number
}
const fresh = (): Snapshot => ({ events: [], program: [], votes: [], files: [], attendance: {}, failed: [] })

export function activeProposals(items: ProposalItem[], now: number) {
  return items.filter(v => v.status === 0 && (!v.expireTime || activityTime(v.expireTime) > now))
    .sort((a, b) => (a.expireTime ? activityTime(a.expireTime) : Infinity) -
      (b.expireTime ? activityTime(b.expireTime) : Infinity))
}

export function timeline(items: ActivityItem[], attendance: Record<number, number>) {
  return items.filter(item => Number.isFinite(item.capacity) && Number.isFinite(activityTime(item.startTime)))
    .sort((a, b) => activityTime(a.startTime) - activityTime(b.startTime))
    .map(item => ({ ...item, count: Number.isFinite(attendance[item.id]) ? attendance[item.id] : null }))
}

export function useOverview() {
  const auth = useAuthStore()
  const level = computed(() => auth.user?.roleLevel ?? -1)
  const now = ref(Date.now())
  const timer = setInterval(() => { now.value = Date.now() }, 30000)
  const data = shallowRef(fresh())
  const loading = ref(false)
  const initial = computed(() => !data.value.updated && loading.value)
  let generation = 0
  async function refresh() {
    const version = ++generation
    if (level.value < 0) { loading.value = false; return }
    loading.value = true
    const next = fresh()
    const jobs: Promise<void>[] = []
    // Keep the current view stable until all the independent queues have settled.
    function read<T>(label: string, request: Promise<T>, assign: (value: T) => void) {
      jobs.push(request.then(assign).catch(() => { next.failed.push(label) }))
    }
    read('活动日程', competitionService.program(), values => { next.program = values })
    read('报名人数', competitionService.availability(), values => { next.attendance = values })
    read('近期竞赛', competitionService.listPublic({ page: 1, size: 100 }), page => {
      next.events = page.records
      next.competitionTotal = page.total
    })
    if (level.value >= 1) {
      read('资源库', resourceService.list({ page: 1, size: 5 }), page => {
        next.fileTotal = page.total
        next.files = page.records.slice(0, 5)
      })
    }
    if (level.value >= 3) {
      read('提案', voteService.list(), values => { next.votes = values })
      read('简历审核', resumeService.listReviews({ page: 1, size: 1, status: RESUME_STATUS.PENDING }), page => {
        next.reviews = page.total
      })
    } else if (level.value === 2) {
      read('我的简历', resumeService.getMyResume(), value => {
        next.resume = value ? ['草稿', '待审核', '已通过', '已驳回'][value.status] || '查看' : '未创建'
      })
    }
    await Promise.all(jobs)
    if (version !== generation) return
    now.value = next.updated = Date.now()
    data.value = next
    loading.value = false
  }
  watch([level, () => auth.user?.username, () => auth.profile?.id], () => {
    data.value = fresh()
    void refresh()
  }, { immediate: true })
  onUnmounted(() => { generation++; clearInterval(timer) })

  const all = computed(() => {
    const items = new Map([...data.value.events, ...data.value.program].map(item => [item.id, item]))
    return [...items.values()].sort((a, b) => activityTime(a.startTime) - activityTime(b.startTime))
  })
  const schedule = computed(() => all.value.filter(item => ['live', 'upcoming', 'closed'].includes(activityPhase(item, now.value))))
  const recent = computed(() => [...schedule.value, ...all.value.filter(item => !schedule.value.includes(item)).reverse()].slice(0, 5))
  const votes = computed(() => activeProposals(data.value.votes, now.value))
  const points = computed(() => timeline(data.value.program, data.value.attendance))
  return { auth, level, now, data, initial, loading, refresh, votes, recent, points, schedule }
}
