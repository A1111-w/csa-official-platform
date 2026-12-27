<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'
import { sanitizeHtml } from '@/lib/sanitize-html'
import { ApiError } from '@/types/api'
import { competitionService, type ActivityItem, type RegistrationRoster, type RegistrationState } from '@/services/competition'
import { activityDate, activityPhase } from './activity'

const props = defineProps<{
  item: ActivityItem
  count?: number
  confirmingCount?: boolean
  now: number
  observeCount: (id: number, count: number, version: number) => void | Promise<void>
  nextRevision: () => number
}>()
const emit = defineEmits<{ close: [] }>()
const route = useRoute()
const auth = useAuthStore()
const modal = ref<HTMLDialogElement | null>(null)
const reserveGutter = ref(false)
const detail = ref(props.item.content || '')
const detailError = ref('')
const personal = ref<RegistrationState | null>(null)
const status = computed<RegistrationState | null>(() => {
  const state = personal.value
  if (!state || (state.phase !== 'OPEN' && state.phase !== 'FULL')) return state
  const scheduled = activityPhase({ ...props.item, closesAt: state.closesAt ?? props.item.closesAt }, props.now)
  const pastWindow = { past: 'ENDED', live: 'IN_PROGRESS', closed: 'CLOSED', pending: 'UNSCHEDULED' } as const
  if (scheduled !== 'upcoming') return { ...state, phase: pastWindow[scheduled], canCancel: false }
  if (state.capacity !== null && props.count == null) return null
  const count = props.count ?? state.registeredCount
  const full = state.capacity !== null && count >= state.capacity
  return { ...state, registeredCount: count, phase: full ? 'FULL' : 'OPEN' }
})
const loading = ref(true)
const saving = ref(false)
const confirmCancel = ref(false)
const statusError = ref('')
const bookingError = computed(() => statusError.value || (personal.value && !status.value && !props.confirmingCount ? '暂时无法核实名额，请重试。' : ''))
const notice = ref('')
const loginAgain = ref(false)
const roster = ref<RegistrationRoster | null>(null)
const rosterLoading = ref(false)
const rosterError = ref('')
const loginTarget = computed(() => ({ path: '/login', query: { redirect: route.fullPath } }))
const canReadRoster = computed(() => (auth.user?.roleLevel ?? -1) >= 4)
const statusText = computed(() => {
  if (status.value?.registered) return '已报名'
  if (!status.value) return ''
  return { OPEN: '报名中', FULL: '名额已满', CLOSED: '报名截止', IN_PROGRESS: '进行中', ENDED: '已结束', UNSCHEDULED: '时间待定' }[status.value.phase]
})
let statusRequest = 0
let newestStatusVersion = 0
let session = 0
const pull = ref(0)
let contact: { id: number; y: number } | undefined

function startPull(event: PointerEvent) {
  if (!event.isPrimary || event.pointerType !== 'touch' || saving.value || window.innerWidth > 620 ||
    !(event.currentTarget instanceof HTMLElement) || !(event.target instanceof Element) || event.target.closest('button')) return
  contact = { id: event.pointerId, y: event.clientY }
  event.currentTarget.setPointerCapture(event.pointerId)
}
function movePull(event: PointerEvent) {
  if (contact?.id === event.pointerId) pull.value = Math.max(0, event.clientY - contact.y)
}
function releasePull(event: PointerEvent) {
  if (contact?.id !== event.pointerId) return
  if (pull.value > Math.min(104, window.innerHeight * .12) && !saving.value) modal.value?.close()
  resetPull()
}
function resetPull() {
  contact = undefined
  pull.value = 0
}
function outside(event: MouseEvent) {
  const bounds = modal.value?.getBoundingClientRect()
  if (bounds && !saving.value && (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom)) modal.value?.close()
}

function message(reason: unknown, fallback: string) {
  return reason instanceof Error ? reason.message : fallback
}

async function fetchDetail() {
  if (props.item.content) return
  detailError.value = ''
  try {
    detail.value = (await competitionService.detailPublic(props.item.id)).content
  } catch (reason) {
    detailError.value = message(reason, '活动详情暂时无法加载')
  }
}

async function fetchStatus(background = false, version = props.nextRevision()) {
  if (version < newestStatusVersion) return
  newestStatusVersion = version
  const request = ++statusRequest
  if (!background) {
    loading.value = true
    statusError.value = ''
  }
  try {
    const result = await competitionService.registration(props.item.id)
    if (request === statusRequest) {
      statusError.value = ''
      personal.value = result
      await props.observeCount(props.item.id, result.registeredCount, version)
    }
    return result.registeredCount
  } catch (reason) {
    if (request === statusRequest) {
      personal.value = null
      statusError.value = reason instanceof ApiError && reason.status != null && reason.status < 500 ? reason.message : '暂时无法核对报名状态，请重试。'
    }
  } finally {
    if (request === statusRequest) loading.value = false
  }
}

// Reconcile the open account and its actions from the same follow-up read as the public count.
defineExpose({
  eventId: props.item.id,
  confirmSeats: (version: number) => fetchStatus(true, version),
  pollSeats: (version: number) => saving.value ? undefined : fetchStatus(true, version),
})

async function submit(cancel = false) {
  if (saving.value || !auth.user || !status.value) return
  if (cancel ? !status.value.canCancel : status.value.phase !== 'OPEN' || status.value.registered) return
  const actor = session
  const version = props.nextRevision()
  newestStatusVersion = version
  statusRequest++
  saving.value = true
  statusError.value = ''
  notice.value = ''
  try {
    const result = await competitionService.setRegistration(props.item.id, cancel)
    if (actor !== session) return
    personal.value = result
    void props.observeCount(props.item.id, result.registeredCount, version)
    confirmCancel.value = false
    notice.value = cancel ? '报名已取消' : '报名成功，名额已为你保留'
    roster.value = null
    // Another member may have changed the total between commit and receipt of this response.
    void fetchStatus(true)
  } catch (reason) {
    if (actor !== session) return
    loginAgain.value = reason instanceof ApiError && (reason.status === 401 || reason.code === 401)
    await fetchStatus()
    if (actor !== session) return
    statusError.value = loginAgain.value ? '登录已过期，请重新登录' : message(reason, '提交失败，请重试')
  } finally {
    if (actor === session) saving.value = false
  }
}

async function loadRoster(page = 1) {
  if (!canReadRoster.value || rosterLoading.value) return
  const actor = session
  rosterLoading.value = true
  rosterError.value = ''
  try {
    const result = await competitionService.roster(props.item.id, page)
    if (actor === session && canReadRoster.value) roster.value = result
  } catch (reason) {
    if (actor === session) rosterError.value = message(reason, '名单暂时无法加载')
  } finally {
    if (actor === session) rosterLoading.value = false
  }
}

watch(() => auth.user?.username, () => {
  session++
  personal.value = null
  notice.value = ''
  saving.value = false
  rosterError.value = ''
  rosterLoading.value = false
  confirmCancel.value = false
  roster.value = null
  loginAgain.value = false
  void fetchStatus()
})
onUnmounted(() => { session++; statusRequest++ })
onMounted(() => {
  reserveGutter.value = window.innerWidth > document.documentElement.clientWidth
  modal.value?.showModal()
  void fetchDetail()
  void fetchStatus()
})
</script>

<template>
  <dialog ref="modal" class="activity-dialog" :class="{ pulling: pull > 0, 'reserve-gutter': reserveGutter }" :style="{ '--pull': pull + 'px' }"
    aria-labelledby="activity-dialog-title" @close="emit('close')" @click.self="outside">
    <div class="dialog-shell">
      <header class="dialog-header" @pointerdown="startPull" @pointermove="movePull"
        @pointerup="releasePull" @pointercancel="resetPull" @lostpointercapture.self="resetPull">
        <div>
          <p v-if="item.department || item.level" class="dialog-meta">{{ [item.department, item.level].filter(Boolean).join(' · ') }}</p>
          <h2 id="activity-dialog-title">{{ item.title }}</h2>
        </div>
        <button class="activity-action activity-action--icon" type="button" aria-label="关闭活动详情" autofocus @click="modal?.close()">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M4 16 16 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        </button>
      </header>
      <div class="dialog-main">
        <dl class="dialog-facts">
          <div><dt>开始时间</dt><dd>{{ activityDate(item.startTime) }}</dd></div>
          <div v-if="item.endTime"><dt>结束时间</dt><dd>{{ activityDate(item.endTime) }}</dd></div>
          <div v-if="item.venue"><dt>活动地点</dt><dd>{{ item.venue }}</dd></div>
          <div v-if="status?.closesAt && status?.phase !== 'ENDED'"><dt>报名截止</dt><dd>{{ activityDate(status.closesAt) }}</dd></div>
        </dl>
        <p v-if="status?.registered && item.venue && status.phase !== 'ENDED'" class="attendance-note">
          你已报名。请于 {{ activityDate(item.startTime) }} 到 <strong>{{ item.venue }}</strong> 参加活动。
        </p>
        <section v-if="item.recap && status?.phase === 'ENDED'" class="dialog-recap" aria-labelledby="activity-recap-title">
          <h3 id="activity-recap-title">活动回顾</h3>
          <p>{{ item.recap }}</p>
        </section>
        <div v-if="detail" class="dialog-detail" v-html="sanitizeHtml(detail)" />
        <p v-if="detailError" class="error" role="alert">{{ detailError }} <button class="activity-action" type="button" @click="fetchDetail">重试</button></p>
        <section v-if="item.problems?.length" class="dialog-problems" aria-labelledby="dialog-problem-title">
          <h3 id="dialog-problem-title">练习题单</h3>
          <ul>
            <li v-for="problem in item.problems" :key="problem.number">
              <a :href="problem.url" target="_blank" rel="noopener noreferrer"><span>{{ problem.number }}</span> {{ problem.title }} <span aria-hidden="true">↗</span></a>
              <small>{{ problem.difficulty }}</small>
            </li>
          </ul>
        </section>
        <section v-if="canReadRoster" class="dialog-roster" aria-labelledby="activity-roster-title">
          <h3 id="activity-roster-title">报名名单</h3>
          <button v-if="!roster" class="activity-action" type="button" :disabled="rosterLoading" @click="loadRoster()">{{ rosterLoading ? '读取中…' : '查看名单' }}</button>
          <p v-if="rosterError" role="alert" class="error">{{ rosterError }}</p>
          <template v-if="roster">
            <p v-if="!roster.entries.length">暂无报名记录。</p>
            <ul v-else>
              <li v-for="(entry, index) in roster.entries" :key="index">
                <span>{{ entry.displayName }}</span>
                <small>{{ activityDate(entry.registeredAt) }}</small>
              </li>
            </ul>
            <div v-if="roster.total > roster.size" class="dialog-roster-nav">
              <button class="activity-action" :disabled="rosterLoading || roster.page < 2" type="button" @click="loadRoster(roster.page - 1)">上一页</button>
              <button class="activity-action" :disabled="rosterLoading || roster.page * roster.size >= roster.total" type="button" @click="loadRoster(roster.page + 1)">下一页</button>
            </div>
          </template>
        </section>
      </div>
      <footer class="dialog-footer">
        <p v-if="notice" class="dialog-notice" role="status">{{ notice }}</p>
        <p v-if="bookingError" class="error" role="alert">{{ bookingError }} <button v-if="!status && !loading" class="activity-action" type="button" @click="fetchStatus()">重试</button></p>
        <p v-if="loading || confirmingCount" role="status">正在核对报名状态…</p>
        <div v-else-if="status" class="dialog-booking">
          <div>
            <span class="activity-status" :data-phase="status.registered ? 'registered' : status.phase.toLowerCase()">{{ statusText }}</span>
            <p v-if="status.phase === 'OPEN' && status.capacity !== null" class="seat-count">剩余 {{ status.capacity - status.registeredCount }} / {{ status.capacity }} 席</p>
            <p v-else-if="status.phase === 'FULL'" class="seat-count">此场活动的名额已用完</p>
          </div>
          <div class="dialog-actions">
            <RouterLink v-if="loginAgain || (!auth.user && status.phase === 'OPEN')" class="activity-action activity-action--primary" :to="loginTarget">登录后报名 <span aria-hidden="true">↗</span></RouterLink>
            <template v-else-if="confirmCancel && status.canCancel">
              <button type="button" class="activity-action" :disabled="saving" @click="confirmCancel = false">保留名额</button>
              <button type="button" class="activity-action activity-action--primary" :disabled="saving" @click="submit(true)">{{ saving ? '取消中…' : '确认取消' }}</button>
            </template>
            <button v-else-if="auth.user && status.canCancel" type="button" class="activity-action" :disabled="saving" @click="confirmCancel = true">取消报名</button>
            <button v-else-if="auth.user && !status.registered && status.phase === 'OPEN'" type="button" class="activity-action activity-action--primary" :disabled="saving" @click="submit()">{{ saving ? '提交中…' : '确认报名' }}</button>
          </div>
        </div>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.activity-dialog { width: min(calc(100% - 2rem), 44rem); max-width: none; max-height: min(86dvh, 49rem); margin: auto; padding: 0; border: 1px solid var(--border); border-radius: 1.05rem; background: var(--surface); color: var(--text); overflow: auto; overscroll-behavior: contain; box-shadow: 0 1.2rem 5rem #03101c55; }
.activity-dialog::backdrop { background: #081325b5; }
:global(html:has(dialog.activity-dialog[open])) { overflow: hidden; }
:global(html:has(dialog.activity-dialog.reserve-gutter[open])) { scrollbar-gutter: stable; }
.dialog-shell { display: flex; max-height: inherit; flex-direction: column; }
.dialog-header, .dialog-main, .dialog-footer { padding: clamp(1rem, 4vw, 1.6rem); }
.dialog-header { display: flex; align-items: start; justify-content: space-between; gap: 1rem; border-bottom: 1px solid var(--border); }
.dialog-header h2 { font-size: clamp(1.25rem, 4vw, 2rem); line-height: 1.34; overflow-wrap: anywhere; text-wrap: balance; }
.dialog-header button { flex: none; border-radius: 50%; }
.dialog-meta { margin: 0 0 .3rem; color: var(--accent); font-size: .8rem; font-weight: 700; }
.dialog-main { overflow: auto; overscroll-behavior: contain; min-height: 0; }
.dialog-header h2, .dialog-main :deep(p:last-child) { margin-bottom: 0; }
.dialog-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .55rem 1.2rem; margin: 0 0 1.1rem; padding: .9rem; border-radius: .65rem; background: var(--soft); }
.dialog-facts dt, .seat-count { color: var(--muted); font-size: .79rem; }
.dialog-facts dd { margin: .1rem 0 0; font-size: .94rem; }
.dialog-recap, .dialog-problems, .dialog-roster { margin: 1rem 0; padding: .85rem 0 0; border-top: 1px solid var(--border); }
.attendance-note { padding: .65rem .85rem; margin: 0 0 .9rem; border-inline-start: 3px solid var(--accent); background: var(--soft); }
.dialog-main h3 { margin-bottom: .5rem; font-size: 1rem; }
.dialog-recap p, .dialog-detail :deep(p), .dialog-detail :deep(li) { margin-bottom: .5rem; }
.dialog-detail :deep(ul) { padding-inline-start: 1.15rem; }
.dialog-problems ul, .dialog-roster ul { margin: 0; padding: 0; list-style: none; display: grid; gap: .4rem; }
.dialog-problems li, .dialog-roster li { display: flex; justify-content: space-between; align-items: center; gap: .65rem; min-width: 0; padding: .45rem .65rem; background: var(--soft); border-radius: .45rem; }
.dialog-problems a { min-width: 0; overflow-wrap: anywhere; font-size: .88rem; }
.dialog-problems a span { color: var(--muted); }
.dialog-problems small, .dialog-roster small { flex-shrink: 0; }
.dialog-footer { border-top: 1px solid var(--border); background: var(--surface); }
.dialog-booking, .dialog-actions, .dialog-roster-nav { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .5rem .85rem; }
.dialog-notice { color: var(--accent); margin: 0 0 .4rem; font-weight: 670; }
.dialog-footer .error { margin: 0 0 .45rem; }
@media(max-width: 620px) {
  .activity-dialog { width: 100%; margin: auto 0 0; max-height: 91dvh; border-radius: 1.1rem 1.1rem 0 0; }
  .dialog-header { position: relative; padding-top: 1.65rem; touch-action: pan-x pinch-zoom; }
  .dialog-header h2 { font-size: clamp(1.16rem, 5.2vw, 1.4rem); }
  .dialog-facts { gap: .5rem .75rem; }
  .dialog-facts dd { font-size: .87rem; }
  .dialog-main { font-size: .93rem; }
  .dialog-header::before {
    content: ''; position: absolute; top: .58rem; left: calc(50% - 1.25rem); width: 2.5rem; height: 4px;
    background: color-mix(in srgb, var(--muted) 42%, transparent); border-radius: 1rem;
  }
  .dialog-footer { padding-bottom: max(1rem, env(safe-area-inset-bottom)); }
  .dialog-actions { flex: 1 1 11rem; justify-content: flex-end; }
}
@media (prefers-reduced-motion: no-preference) {
  .activity-dialog[open] { animation: dialog-in .22s cubic-bezier(.23,.8,.32,1); }
  .activity-dialog[open]::backdrop { animation: backdrop-in .2s ease-out; }
  @keyframes dialog-in { from { opacity: .4; transform: translateY(9px) scale(.985); } }
  @keyframes backdrop-in { from { opacity: 0; } }
}
@media (max-width: 620px) and (prefers-reduced-motion: no-preference) {
  .activity-dialog[open] { animation-name: sheet-in; translate: 0 var(--pull); transition: translate .22s ease-out; }
  .activity-dialog.pulling { transition: none; }
  @keyframes sheet-in { from { opacity: .5; transform: translateY(14%); } }
}
</style>
