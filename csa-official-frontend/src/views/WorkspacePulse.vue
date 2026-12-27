<script setup lang="ts">
import DeskMark from './desk/DeskMark.vue'
import { useDeskChat } from './desk/useDeskChat'
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { activityDate, activityPhase, activityPhaseLabels } from './public/activity'
import { useOverview } from './overview/data'
import ActivityTrend from './overview/ActivityTrend.vue'
import WorkspaceArt from './overview/WorkspaceArt.vue'
import WorkspaceIcon from './WorkspaceIcon.vue'
import type { WorkspaceIconName } from '@/config/menu'
import './overview/overview.css'

const { auth, level, now, data, initial, loading, refresh, votes, recent, points, schedule } = useOverview()
const router = useRouter()
const date = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: 'long', day: 'numeric', weekday: 'long' })
const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', hour: 'numeric', hourCycle: 'h23' })
const clock = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const greeting = computed(() => {
  const h = Number(hour.format(now.value))
  return h < 6 ? '夜深了' : h < 12 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好'
})
const displayName = computed(() => auth.profile?.realName || auth.user?.username || '同学')
const nextEvent = computed(() => schedule.value[0])
const incomplete = computed(() => data.value.failed.some(s => ['活动日程','近期竞赛'].includes(s)))
const tab = ref<'events' | 'resources'>('events')
const eventLink = (id: number) => ({ path: '/competitions', query: { event: id } })
const fileLink = (id: number) => ({ path: '/dashboard/resources', query: { resource: id } })
const voteLink = (id: number) => ({ path: '/dashboard/vote', query: { proposal: id } })

interface Metric {
  icon: WorkspaceIconName
  label: string
  value?: number | string
  unit: string
  path: string
}
const metrics = computed(() => {
  const state = data.value
  const rows: Metric[] = [{
    icon: 'competitions', label: '公开活动', unit: '场', path: '/competitions',
    value: incomplete.value ? undefined : state.program.length + (state.competitionTotal ?? 0) -
      state.events.filter(item => state.program.some(p => p.id === item.id)).length,
  }]
  if (level.value >= 1) rows.push({ icon: 'resources', label: '学习资源', unit: '份',
    value: state.fileTotal, path: '/dashboard/resources' })
  if (level.value >= 3) {
    rows.push({ icon: 'reviews', label: '待审核简历', value: state.reviews, unit: '份', path: '/dashboard/resume-reviews' },
      { icon: 'vote', label: '投票中提案', value: state.failed.includes('提案') ? undefined : votes.value.length, unit: '项', path: '/dashboard/vote' })
  } else {
    rows.push({ icon: 'overview', label: '近期日程', value: incomplete.value ? undefined : schedule.value.length, unit: '场', path: '/competitions' })
    if (level.value === 2) rows.push({ icon: 'resume', label: '我的简历', value: state.resume, unit: '', path: '/dashboard/resume' })
    if (level.value === 1) rows.push({ icon: 'profile', label: '已报名人次', unit: '人次', path: '/competitions',
      value: state.failed.includes('活动日程') || state.failed.includes('报名人数') || points.value.some(e => e.count == null)
        ? undefined : points.value.reduce((sum, item) => sum + (item.count || 0), 0) })
  }
  return rows
})
const filesTab = computed(() => tab.value === 'resources' && level.value >= 1)
const tour = ref(-1)
const opener = ref<HTMLButtonElement>()
const card = ref<HTMLElement>()
const steps = [
  { name: '工作概览', tip: '点击指标卡片，打开相应栏目。右侧刷新按钮可以重新读取数据。', selector: '.ops-counters' },
  { name: '活动报名', tip: '选择日期对比名额和报名人数，点击图下的活动标题查看详情。', selector: '.ops-chart' },
  { name: '待办与提醒', tip: '这里按你的权限列出近期活动和待办。选择一项即可前往处理。', selector: '.ops-reminders' },
  { name: '功能目录', tip: '按名称或关键词搜索工作台功能，也可以用 Ctrl 或 ⌘ 加 K 快速查找。', selector: '.directory-bar' },
]
const currentStep = computed(() => steps[tour.value])
watch(tour, async (index, _, cleanup) => {
  const step = steps[index]
  if (!step) { opener.value?.focus(); return }
  const target = document.querySelector<HTMLElement>('.overview-page ' + step.selector)
  target?.classList.add('ops-highlight')
  cleanup(() => target?.classList.remove('ops-highlight'))
  await nextTick()
  card.value?.focus({preventScroll:true})
  target?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
})
function escape(event: KeyboardEvent) { if (event.key === 'Escape') closeTour() }
function begin() { window.addEventListener('keydown', escape); tour.value = 0 }
function closeTour() { tour.value = -1; window.removeEventListener('keydown', escape) }
onUnmounted(() => window.removeEventListener('keydown', escape))
const { ask: openChat, connected, expanded } = useDeskChat(() => {
  void router.push(level.value >= 1 ? '/dashboard/ai' : '/competitions')
})
function ask(event: Event) {
  if (tour.value >= 0) closeTour()
  openChat(event)
}
</script>

<template>
  <div class="ops" :aria-busy="loading">
    <header class="ops-hero">
      <div class="ops-intro">
        <DeskMark lead="Computer Science" accent="Association" />
        <h1 aria-label="工作台概览" :title="displayName">{{ greeting }}，{{ displayName }}</h1>
        <RouterLink v-if="nextEvent" class="ops-next" :title="nextEvent.title" :to="eventLink(nextEvent.id)">
          {{ activityPhase(nextEvent, now) === 'live' ? '正在进行' : '下一场' }} · {{ activityDate(nextEvent.startTime,'short') }} {{ activityDate(nextEvent.startTime,'time') }}&ensp;{{ nextEvent.title }}
        </RouterLink>
        <p v-else>{{ initial ? '正在同步协会日程…' : incomplete ? '活动日程暂时无法确认' : '近期没有新的日程，看看往期活动和学习资料吧。' }}</p>
        <div class="ops-actions">
          <button type="button" class="ops-ask" aria-label="打开小栈对话" :aria-controls="connected ? 'stack-chat' : undefined" :aria-expanded="connected ? expanded : undefined" @click="ask">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3Q11 11 19 12 11 13 10 21 9 13 1 12 9 11 10 3ZM19 1v6m-3-3h6M19 16v6m-3-3h6"/></svg>
            问问小栈
          </button>
          <button ref="opener" type="button" class="ops-start" @click="begin">开始导览 <span aria-hidden="true">→</span></button>
        </div>
      </div>
      <WorkspaceArt />
    </header>
    <div class="ops-summary">
      <div class="ops-heading">
        <h2>工作概览</h2><span class="ops-date"><i></i>{{ date.format(now) }}</span>
        <small v-if="data.updated">{{ clock.format(data.updated) }} 更新</small>
        <button type="button" class="ops-refresh" :aria-label="loading ? '正在刷新概览' : '刷新概览'" title="刷新概览" :disabled="loading" @click="refresh">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a8 8 0 0 1 14-4l2 2m0-5v5h-5m5 6a8 8 0 0 1-14 4l-2-2m0 5v-5h5"/></svg>
        </button>
      </div>
      <p v-if="data.failed.length" class="ops-warning pulse-warning" role="status">{{ data.failed.join('、') }}暂时无法加载。<button type="button" class="button-link" :disabled="loading" @click="refresh">重新加载</button></p>
      <div class="ops-counters">
        <RouterLink v-for="item in metrics" :key="item.label" :to="item.path" class="ops-panel ops-counter">
          <span class="ops-symbol"><WorkspaceIcon :name="item.icon"/></span>
          <span class="ops-metric">
            <span>{{ item.label }}</span>
            <strong :class="{word:typeof item.value === 'string'}">{{ initial ? '…' : item.value ?? '—' }}<small v-if="!initial && item.value != null">{{ item.unit }}</small></strong>
          </span>
          <WorkspaceIcon name="next" />
        </RouterLink>
      </div>
    </div>
    <div class="ops-middle">
      <ActivityTrend :points="points" :pending="initial" :unavailable="data.failed.includes('活动日程')" />
      <section class="ops-panel ops-reminders">
        <div class="ops-heading"><h2>待办与提醒</h2><RouterLink to="/dashboard/apps">全部功能 <WorkspaceIcon name="next"/></RouterLink></div>
        <div v-if="initial" class="ops-blank">正在同步提醒…</div>
        <div v-else class="ops-list">
          <RouterLink v-if="level >= 3 && data.reviews" to="/dashboard/resume-reviews">
            <span class="ops-bullet coral"><WorkspaceIcon name="reviews" /></span>
            <span><strong>{{ data.reviews }} 份简历待审核</strong><small>查看审核队列</small></span><WorkspaceIcon name="next"/>
          </RouterLink>
          <RouterLink v-for="v in votes.slice(0, data.reviews ? 1 : 2)" :key="v.id" :to="voteLink(v.id)">
            <span class="ops-bullet lilac"><WorkspaceIcon name="vote" /></span>
            <span><strong>{{ v.title }}</strong><small>{{ v.expireTime ? activityDate(v.expireTime, 'short') + ' 截止投票' : '投票中' }}</small></span><WorkspaceIcon name="next"/>
          </RouterLink>
          <RouterLink v-if="nextEvent" :to="eventLink(nextEvent.id)">
            <span class="ops-bullet"><WorkspaceIcon name="competitions" /></span>
            <span><strong>{{ nextEvent.title }}</strong><small>{{ activityDate(nextEvent.startTime,'short') }} · {{ activityDate(nextEvent.startTime,'time') }} 开始</small></span><WorkspaceIcon name="next"/>
          </RouterLink>
          <RouterLink v-if="level === 2 && data.resume" to="/dashboard/resume">
            <span class="ops-bullet lilac"><WorkspaceIcon name="resume" /></span>
            <span><strong>我的简历</strong><small>{{ data.resume }}</small></span><WorkspaceIcon name="next"/>
          </RouterLink>
          <RouterLink v-if="data.files[0] && !votes.length" :to="fileLink(data.files[0].id)">
            <span class="ops-bullet mint"><WorkspaceIcon name="resources"/></span>
            <span><strong>{{ data.files[0].title }}</strong><small>最新资源 · {{ data.files[0].category || '未分类' }}</small></span><WorkspaceIcon name="next"/>
          </RouterLink>
          <RouterLink v-if="!votes.length && !data.reviews && !data.files.length && !data.resume" to="/members">
            <span class="ops-bullet mint"><WorkspaceIcon name="profile" /></span>
            <span><strong>寻找项目伙伴</strong><small>浏览成员主页和作品</small></span><WorkspaceIcon name="next"/>
          </RouterLink>
        </div>
        <RouterLink v-if="level >= 1" to="/dashboard/ai" class="ops-help"><WorkspaceIcon name="ai" />进入 Agent 实验室 <WorkspaceIcon name="next"/></RouterLink>
        <button v-else type="button" class="ops-help" :aria-controls="connected ? 'stack-chat' : undefined" :aria-expanded="connected ? expanded : undefined" @click="ask"><WorkspaceIcon name="ai" />向小栈提问 <WorkspaceIcon name="next"/></button>
      </section>
    </div>
    <section class="ops-panel ops-updates">
      <div class="ops-heading">
        <h2><button type="button" :aria-pressed="!filesTab" @click="tab='events'">活动日程</button></h2>
        <button v-if="level >= 1" type="button" :aria-pressed="filesTab" @click="tab='resources'">最新资源</button>
        <RouterLink :to="filesTab ? '/dashboard/resources' : '/competitions'">查看全部 <WorkspaceIcon name="next"/></RouterLink>
      </div>
      <div v-if="initial" class="ops-blank">正在读取…</div>
      <template v-else-if="filesTab">
        <RouterLink v-for="file in data.files" :key="file.id" class="ops-line" :to="fileLink(file.id)">
          <span>{{ activityDate(file.createTime,'short') }}</span><strong>{{ file.title }}</strong>
          <small>{{ file.category || '未分类' }}</small><span class="ops-tag">下载 {{ file.downloadCount ?? 0 }} 次</span><WorkspaceIcon name="next"/>
        </RouterLink>
        <p v-if="!data.files.length" class="ops-blank">{{ data.failed.includes('资源库') ? '资源列表暂不可用' : '暂无学习资源' }}</p>
      </template>
      <template v-else>
        <RouterLink v-for="e in recent" :key="e.id" class="ops-line" :to="eventLink(e.id)">
          <span>{{ activityDate(e.startTime,'short') }}</span><strong>{{ e.title }}</strong>
          <small>{{ e.department || e.venue || '协会活动' }}</small>
          <span class="ops-tag" :data-phase="activityPhase(e,now)">{{ activityPhase(e,now) === 'upcoming' ? '即将开始' : activityPhaseLabels[activityPhase(e,now)] }}</span>
          <WorkspaceIcon name="next"/>
        </RouterLink>
        <p v-if="!recent.length" class="ops-blank">{{ incomplete ? '暂时无法确认日程' : '近期暂无已排期的活动' }}</p>
      </template>
    </section>
    <section v-if="currentStep" ref="card" aria-label="工作台导览" tabindex="-1" role="region" class="ops-tour">
      <div aria-live="polite"><strong>{{ tour+1 }} / {{ steps.length }}&emsp;{{ currentStep.name }}</strong><p>{{ currentStep.tip }}</p></div>
      <div><button type="button" @click="closeTour">退出导览</button>
        <button v-if="tour > 0" type="button" @click="tour--">上一步</button>
        <button type="button" @click="tour === steps.length - 1 ? closeTour() : tour++">{{ tour === steps.length - 1 ? '完成' : '下一步' }}</button>
      </div>
    </section>
  </div>
</template>
