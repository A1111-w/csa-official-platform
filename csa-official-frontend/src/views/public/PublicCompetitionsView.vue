<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { competitionService, type ActivityItem } from '@/services/competition'
import { ApiError } from '@/types/api'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'
import PublicSkyHeading from './PublicSkyHeading.vue'
import ActivityArtwork from './ActivityArtwork.vue'
import ActivityDialog from './ActivityDialog.vue'
import { activityDate, cardPhase, activityPhaseLabels, activityTime } from './activity'
import './activity-actions.css'

const route = useRoute()
const router = useRouter()
const items = ref<ActivityItem[]>([])
const scheduled = ref<ActivityItem[]>([])
const linked = ref<ActivityItem | null>(null)
const page = ref(1)
const pages = ref(1)
const loading = ref(true)
const error = ref('')
const partialError = ref('')
const linkError = ref('')
const requiresLogin = ref(false)
const now = ref(Date.now())
const mode = ref<'cards' | 'calendar'>('cards')
const filter = ref<'all' | 'upcoming' | 'past'>('all')
const header = ref<HTMLElement | null>(null)
const selected = computed(() => {
  const requested = route.query.event
  return items.value.find(item => String(item.id) === requested)
    ?? scheduled.value.find(item => String(item.id) === requested)
    ?? (String(linked.value?.id) === requested ? linked.value : null)
})
interface SeatReading {
  version: number
  count?: number
  confirming?: boolean
}
const seats = ref<Record<number, SeatReading>>({})
const openDialog = ref<InstanceType<typeof ActivityDialog> | null>(null)
const groups = computed(() => {
  const tagged: { item: ActivityItem; phase: ReturnType<typeof cardPhase> }[] = items.value.map(item => ({
    item,
    phase: cardPhase(item, now.value, seats.value[item.id]?.count),
  }))
  const upcoming = tagged.filter(row => row.phase !== 'past').sort((a, b) =>
    (activityTime(a.item.startTime) || Infinity) - (activityTime(b.item.startTime) || Infinity))
  const past = tagged.filter(row => row.phase === 'past').sort((a, b) =>
    (activityTime(b.item.startTime) || 0) - (activityTime(a.item.startTime) || 0))
  return [
    { key: 'upcoming', title: '活动日程', events: upcoming },
    { key: 'past', title: '往期回顾', events: past },
  ].filter(group => group.events.length && (filter.value === 'all' || group.key === filter.value))
})

let revision = 0
let refreshing = false
let refreshQueued = false
let active = true

function nextRevision() { return ++revision }

async function confirmConflictingCounts(id: number) {
  const version = nextRevision()
  // This read begins after both conflicting observations, so it can settle that pair.
  seats.value[id] = { version, confirming: true }
  let count: number | undefined
  try {
    const open = openDialog.value
    count = open?.eventId === id
      ? await open.confirmSeats(version)
      : (await competitionService.registration(id)).registeredCount
  } catch { /* Leave seats unconfirmed for retry. */ }
  if (active && seats.value[id]?.version === version) seats.value[id] = { version, count }
}

function updateOccupancy(id: number, count: number | undefined, version: number) {
  if (!active) return
  const previous = seats.value[id]
  if (previous && version < previous.version) return
  if (previous?.version === version) {
    if (previous.confirming || count == null) return
    if (previous.count != null && previous.count !== count) {
      return confirmConflictingCounts(id)
    }
  }
  seats.value[id] = { version, count }
}

async function refreshCounts(version = nextRevision()) {
  const events = items.value.filter(item => item.capacity != null)
  if (document.hidden || !events.length) return
  let latest: Record<number, number> = {}
  try { latest = await competitionService.availability() } catch { /* No aggregate observation. */ }
  await Promise.all(events.map(item => updateOccupancy(item.id, latest[item.id], version)))
}

async function refreshVisible() {
  if (!active || document.hidden) return
  now.value = Date.now()
  if (refreshing) {
    refreshQueued = true
    return
  }
  refreshing = true
  try {
    // Finish both reads and any verification before starting the next observation.
    do {
      refreshQueued = false
      const version = nextRevision()
      await Promise.all([refreshCounts(version), openDialog.value?.pollSeats(version)])
    } while (active && refreshQueued && !document.hidden)
  } finally {
    refreshing = false
  }
}

let request = 0
let trigger: HTMLElement | null = null
let ticker: ReturnType<typeof setInterval> | undefined

async function load(next = 1) {
  const generation = ++request
  loading.value = true
  error.value = ''
  partialError.value = ''
  requiresLogin.value = false
  try {
    let data = await competitionService.listPublic({ page: next, size: 9 })
    if (next > Math.max(1, data.pages)) {
      next = Math.max(1, data.pages)
      data = await competitionService.listPublic({ page: next, size: 9 })
    }
    let program = scheduled.value
    if (next === 1) {
      try {
        program = await competitionService.program()
      } catch (reason) {
        if (!data.records.length && !program.length) throw reason
        if (generation === request) partialError.value = '部分日程未能加载，可重新读取。'
      }
    }
    if (generation !== request) return
    scheduled.value = program
    items.value = next === 1 ? [...data.records, ...program] : data.records
    void refreshCounts()
    page.value = next
    pages.value = Math.max(1, data.pages)
  } catch (reason) {
    if (generation !== request) return
    items.value = []
    requiresLogin.value = reason instanceof ApiError && (reason.status === 401 || reason.code === 401)
    if (!requiresLogin.value) error.value = reason instanceof Error ? reason.message : '活动暂时无法加载'
  } finally {
    if (generation === request) loading.value = false
  }
}

function show(item: ActivityItem, event: MouseEvent) {
  trigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  void router.replace({ query: { ...route.query, event: String(item.id) } })
}

async function close() {
  await router.replace({ query: { ...route.query, event: undefined } })
  await nextTick()
  const destination = trigger?.isConnected ? trigger : header.value
  destination?.focus({ preventScroll: true })
  trigger = null
}

function actionFor(item: ActivityItem, phase: ReturnType<typeof cardPhase>) {
  if (phase === 'upcoming') return '报名参加'
  return phase === 'past' && item.recap ? '查看回顾' : '查看详情'
}

watch([() => route.query.event, loading], async ([requested, busy], _previous, onCleanup) => {
  linked.value = null
  linkError.value = ''
  if (busy || selected.value || !requested || error.value || requiresLogin.value) return
  if (typeof requested !== 'string' || !/^[1-9][0-9]*$/.test(requested)) {
    linkError.value = '找不到对应的活动。'
    return
  }
  const id = Number(requested)
  if (!Number.isSafeInteger(id)) {
    linkError.value = '找不到对应的活动。'
    return
  }
  let current = true
  onCleanup(() => { current = false })
  try {
    const detail = await competitionService.detailPublic(id)
    if (current) linked.value = { ...detail, summary: null }
  } catch (reason) {
    if (current) linkError.value = reason instanceof Error ? reason.message : '找不到对应的活动。'
  }
})
watch(filter, () => { now.value = Date.now() })
onMounted(() => {
  void load()
  document.addEventListener('visibilitychange', refreshVisible)
  ticker = setInterval(refreshVisible, 30_000)
})
onUnmounted(() => { active = false; request++; clearInterval(ticker); document.removeEventListener('visibilitychange', refreshVisible) })
</script>

<template>
  <div class="atlas-route public-activities">
    <PublicSkyHeading motif="meteors" title="比赛与活动" description="报名参加近期活动，查看过往训练的题单和复盘。" />
    <div class="page atlas-body activity-layout">
      <div class="activity-toolbar">
        <h2 ref="header" tabindex="-1">协会活动</h2>
        <div class="activity-toolbar-controls">
          <div class="activity-switch" role="group" aria-label="按时间筛选活动">
            <button type="button" class="activity-action" :aria-pressed="filter === 'all'" @click="filter = 'all'">全部</button>
            <button type="button" class="activity-action" :aria-pressed="filter === 'upcoming'" @click="filter = 'upcoming'">近期</button>
            <button type="button" class="activity-action" :aria-pressed="filter === 'past'" @click="filter = 'past'">往期</button>
          </div>
          <div class="activity-switch" role="group" aria-label="活动展示方式">
            <button type="button" class="activity-action" :aria-pressed="mode === 'cards'" @click="mode = 'cards'">海报</button>
            <button type="button" class="activity-action" :aria-pressed="mode === 'calendar'" @click="mode = 'calendar'">时间表</button>
          </div>
        </div>
      </div>
      <p v-if="partialError" class="activity-message" role="status">{{ partialError }} <button type="button" class="activity-action" @click="load(1)">重试</button></p>
      <p v-if="linkError" class="activity-message error" role="alert">{{ linkError }} <button type="button" class="activity-action" @click="close">返回活动列表</button></p>
      <p v-if="loading" class="activity-message" role="status">正在加载活动…</p>
      <p v-else-if="error" class="activity-message error" role="alert">{{ error }} <button type="button" class="activity-action" @click="load(page)">重试</button></p>
      <p v-else-if="requiresLogin" class="activity-message">请登录后查看活动。 <RouterLink class="activity-action activity-action--primary" :to="{ path: '/login', query: { redirect: route.fullPath } }">前往登录</RouterLink></p>
      <p v-else-if="!groups.length" class="activity-message">当前没有符合条件的活动。</p>
      <section v-for="group in groups" :key="group.key" class="activity-collection" :aria-label="group.title">
        <header class="activity-section-header"><h2>{{ group.title }}</h2><span>{{ group.events.length }} 场</span></header>
        <div :class="mode === 'cards' ? 'activity-grid' : 'activity-list'">
          <article v-for="({ item, phase }, index) in group.events" :key="item.id" class="activity-card"
            :style="{ '--delay': Math.min(index, 4) * 32 + 'ms' }"
            :class="{ 'featured-activity': mode === 'cards' && group.key === 'upcoming' && index === 0 }">
            <ActivityArtwork v-if="mode === 'cards'" :item="item" :eager="index === 0 && group.key === 'upcoming'" />
            <div class="activity-card-content">
              <div class="activity-card-meta">
                <span class="activity-status" :data-phase="phase">{{ activityPhaseLabels[phase] }}</span>
                <span v-if="item.department">{{ item.department }}</span><span v-if="item.level">{{ item.level }}</span>
              </div>
              <h3>{{ item.title }}</h3>
              <p v-if="item.summary" class="activity-description">{{ mode === 'cards' && item.recap ? item.recap : item.summary }}</p>
              <div class="activity-card-footer">
                <div class="activity-when">
                  <time :datetime="item.startTime || undefined">{{ activityDate(item.startTime, 'short') }}<template v-if="item.startTime"> · {{ activityDate(item.startTime, 'time') }}</template></time>
                  <span v-if="item.venue">{{ item.venue }}</span>
                </div>
                <button type="button" class="activity-action" :class="{ 'activity-action--primary': phase === 'upcoming' }"
                  :aria-label="actionFor(item, phase) + '：' + item.title" @click="show(item, $event)">
                  {{ actionFor(item, phase) }} <WorkspaceIcon name="next" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
      <nav v-if="pages > 1" class="activity-pagination" aria-label="活动分页">
        <button type="button" class="activity-action" :disabled="page < 2 || loading" @click="load(page - 1)">上一页</button>
        <span>{{ page }} / {{ pages }}</span>
        <button type="button" class="activity-action" :disabled="page >= pages || loading" @click="load(page + 1)">下一页</button>
      </nav>
    </div>
    <ActivityDialog v-if="selected" ref="openDialog" :key="selected.id" :item="selected"
      :count="seats[selected.id]?.count" :confirming-count="seats[selected.id]?.confirming" :now="now" :next-revision="nextRevision"
      :observe-count="updateOccupancy" @close="close" />
  </div>
</template>

<style scoped>
.activity-layout { display: grid; gap: clamp(1.3rem, 3.4vw, 3rem); }
.activity-toolbar, .activity-toolbar-controls, .activity-section-header, .activity-card-meta, .activity-card-footer, .activity-pagination { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: .7rem; }
.activity-toolbar { padding: .55rem 0 1rem; border-bottom: 1px solid var(--border); }
.activity-toolbar h2, .activity-section-header h2 { font-size: clamp(1.35rem, 2.6vw, 2rem); }
.activity-section-header { margin-bottom: .85rem; }
.activity-section-header span, .activity-when span { color: var(--muted); font-size: .83rem; }
.activity-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(.85rem, 1.8vw, 1.45rem); }
.activity-list { display: grid; gap: .6rem; }
.activity-card { position: relative; display: flex; flex-direction: column; min-width: 0; overflow: hidden; border: 1px solid var(--border); border-radius: 1rem; background: var(--surface); }
.activity-card-footer button::after { content: ''; position: absolute; inset: 0; }
.activity-card:focus-within { border-color: var(--accent); }
@media (hover: hover) {
  .activity-card:hover { border-color: color-mix(in srgb, var(--accent) 62%, var(--border)); }
}
@media (prefers-reduced-motion: no-preference) {
  .activity-card { transition: border-color .2s; }
  .activity-grid .activity-card { animation: poster-in .31s var(--delay) cubic-bezier(.22,.76,.3,1) backwards; }
  .activity-list .activity-card { animation: row-in .26s var(--delay) ease-out backwards; }
  @keyframes poster-in { from { opacity: .48; transform: translateY(8px); } }
  @keyframes row-in { from { opacity: .48; transform: translateX(-6px); } }
}
.activity-card > :deep(.activity-artwork) { width: 100%; height: auto; min-height: 0; aspect-ratio: 1.75; }
.activity-card > :deep(.problem-artwork) { min-height: 13rem; padding-block: .9rem; gap: .55rem; }
.activity-card > :deep(.activity-artwork img) { height: 100%; }
.activity-grid .featured-activity { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); min-height: clamp(16.5rem, 24vw, 23rem); }
.featured-activity > :deep(.activity-artwork) { height: 100%; min-height: 0; aspect-ratio: auto; }
.activity-card-content { display: flex; flex: 1; flex-direction: column; align-items: stretch; gap: .7rem; min-width: 0; padding: clamp(1rem, 2.4vw, 1.55rem); }
.featured-activity .activity-card-content { justify-content: center; gap: 1rem; padding: clamp(1rem, 3vw, 2.2rem); }
.activity-card-meta { justify-content: flex-start; gap: .45rem .6rem; color: var(--muted); font-size: .82rem; }
.activity-card h3 { font-size: clamp(1.11rem, 1.55vw, 1.44rem); line-height: 1.32; text-wrap: pretty; }
.featured-activity h3 { font-size: clamp(1.42rem, 2.75vw, 2.45rem); }
.activity-description { color: var(--muted); margin: 0; }
.activity-card-footer { margin-top: auto; padding-top: .65rem; border-top: 1px solid var(--border); }
.featured-activity .activity-card-footer { margin-top: .4rem; }
.activity-when { display: grid; gap: .17rem; font-weight: 650; font-size: .89rem; }
.activity-when span { font-weight: 450; }
.activity-list .activity-card-content { display: grid; align-items: center; grid-template-columns: 9rem minmax(0, 1fr) minmax(12rem, auto); gap: .4rem 1rem; padding: .85rem 1rem; }
.activity-list .activity-description { grid-column: 2; grid-row: 2; font-size: .86rem; }
.activity-list .activity-card-footer { grid-column: 3; grid-row: 1 / span 2; margin: 0; padding: 0; border: 0; }
.activity-message { padding: 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: .65rem; }
.activity-pagination { justify-content: center; }
@media(max-width: 1000px) { .activity-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media(max-width: 720px) {
  .activity-toolbar, .activity-toolbar-controls { align-items: flex-start; }
  .activity-toolbar-controls { width: 100%; display: grid; grid-template-columns: 3fr 2fr; gap: .45rem; }
  .activity-switch { width: 100%; gap: .06rem; }
  .activity-switch button { flex: 1; padding-inline: .22rem; white-space: nowrap; }
  .activity-grid { grid-template-columns: minmax(0, 1fr); }
  .activity-grid .featured-activity { display: flex; min-height: auto; }
  .activity-grid .activity-card > :deep(.problem-artwork) { min-height: 13rem; }
  .featured-activity > :deep(.activity-artwork) { height: auto; aspect-ratio: 1.75; }
  .activity-list .activity-card-content { display: flex; align-items: stretch; gap: .65rem; }
  .activity-list .activity-description { display: none; }
}
</style>
