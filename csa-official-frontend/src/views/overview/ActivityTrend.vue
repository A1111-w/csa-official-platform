<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import type { timeline } from './data'
import { activityDate, activityTime } from '../public/activity'
import WorkspaceIcon from '../WorkspaceIcon.vue'

const props = defineProps<{ points: ReturnType<typeof timeline>; pending: boolean; unavailable: boolean }>()
const chosen = ref<number | null>(null)
const panel = ref<HTMLElement>()
const page = ref(0)
const total = computed(() => Math.max(1, Math.ceil(props.points.length / 8)))
const items = computed(() => {
  const end = props.points.length - 8 * page.value
  return props.points.slice(Math.max(0, end - 8), end)
})
watch(() => props.points, () => {
  page.value = Math.min(page.value, total.value - 1)
  if (!items.value.some(item => item.id === chosen.value)) chosen.value = null
})
const selected = computed(() => items.value.find(item => item.id === chosen.value) ?? items.value.at(-1))
const ceiling = computed(() => {
  const max = Math.max(1, ...items.value.flatMap(item => [item.capacity || 0, item.count || 0]))
  const step = max / 4
  const unit = Math.max(1,10 ** Math.floor(Math.log10(step)))
  return ([1,2,5,10].find(tick => tick * unit >= step) ?? 10) * 4 * unit
})
const date = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric' })
function short(value: string | null) { return date.format(activityTime(value)) }
const dots = computed(() => items.value.map((item, i) => ({
  ...item,
  x: (i + .5) * 800 / items.value.length,
  y: 180 * (1 - (item.capacity || 0) / ceiling.value),
  z: item.count == null ? null : 180 * (1 - item.count / ceiling.value),
})))
const line = computed(() => dots.value.map(p => p.x + ',' + p.y).join(' '))
const fill = computed(() => {
  const first = dots.value[0], last = dots.value.at(-1)
  return first && last ? first.x + ',180 ' + line.value + ' ' + last.x + ',180' : ''
})
const registrations = computed(() => dots.value.map((p, i) =>
  p.z == null ? '' : (dots.value[i-1]?.z == null ? 'M' : 'L') + p.x + ' ' + p.z).join(' '))
function move(event: KeyboardEvent, index: number) {
  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.value.length - 1
    : Math.max(0, Math.min(items.value.length - 1, index + (event.key === 'ArrowLeft' ? -1 : 1)))
  panel.value?.querySelectorAll('button')[next]?.focus()
}
</script>

<template>
  <section class="ops-panel ops-chart" aria-label="活动名额与报名">
    <div class="ops-heading">
      <h2>活动名额与报名</h2>
      <div v-if="total > 1" class="ops-pager">
        <button :disabled="page >= total-1" aria-label="较早活动" @click="page++; chosen = null">‹</button>
        <button :disabled="!page" aria-label="较新活动" @click="page--; chosen = null">›</button>
      </div>
      <div class="ops-legend"><span>名额</span><span>已报名</span></div>
    </div>
    <div v-if="!items.length" class="ops-blank">
      {{ pending ? '正在同步报名数据…' : unavailable ? '暂时无法读取活动数据' : '暂无已设置名额的活动' }}
    </div>
    <template v-else-if="selected">
      <div class="ops-plot">
        <span v-for="i in 5" :key="i" class="ops-y" :style="{top:(i - 1) * 25 + '%'}">{{ ceiling * (5-i) / 4 }}</span>
        <svg aria-hidden="true" viewBox="0 0 800 180" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ops-shade" x1="0" x2="0" y1="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity=".015"/>
            </linearGradient>
          </defs>
          <path class="ops-gridline" d="M0 0H800M0 45H800M0 90H800M0 135H800M0 180H800"/>
          <polygon :points="fill" fill="url(#ops-shade)"/>
          <polyline :points="line" class="ops-track"/>
          <path :d="registrations" class="ops-track ops-aqua"/>
        </svg>
        <div ref="panel" class="ops-columns" role="group" aria-label="选择活动查看报名人数">
          <button v-for="(d,i) in dots" :key="d.id" type="button" :aria-pressed="selected.id === d.id"
            :aria-label="d.title + '，名额 ' + d.capacity + '，已报名 ' + (d.count ?? '未知')"
            @focus="chosen=d.id" @pointerenter="chosen=d.id" @click="chosen=d.id" @keydown="move($event, i)">
            <i aria-hidden="true" :style="{top: d.y / 1.8 + '%'}"></i>
            <i v-if="d.z != null" aria-hidden="true" class="ops-aqua" :style="{top:d.z / 1.8 + '%'}"></i>
            <span>{{ short(d.startTime) }}</span>
          </button>
        </div>
      </div>
      <RouterLink class="ops-point" :to="{path:'/competitions', query:{event:selected.id}}" :title="selected.title">
        <span>{{ activityDate(selected.startTime,'short').split('周')[0] }}</span>
        <strong>{{ selected.title }}</strong>
        <b>名额 {{ selected.capacity }}</b><b>已报名 {{ selected.count ?? '—' }}</b><WorkspaceIcon name="next"/>
      </RouterLink>
    </template>
  </section>
</template>
