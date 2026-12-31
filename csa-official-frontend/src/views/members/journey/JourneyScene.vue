<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ResumeReading from '@/views/ResumeReading.vue'
import { landscapes, type Book } from './model'
import { useWalk } from './useWalk'
import GuideArt from './GuideArt.vue'
import Viewfinder from './Viewfinder.vue'
import { emblems } from './emblems'
import { WIDTH } from './world'
import { parkedDistance } from './carriage'
import '../../public/home/hero-type.css'

defineOptions({ inheritAttrs:false })
const props = defineProps<{ book: Book, frozen?: boolean, startSky?: boolean }>()
const emit = defineEmits<{ action: [station: number], sky: [enabled:boolean] }>()
const {
  area, pins, canvas, art, paused, muted, reduced, overview, issue, ready, visited, selected,
  plaqueDown, plaqueMove, plaqueEnd, openPlaque, nearby, retry, select, keydown, keyup, hold, step, leap, unhold, release, down, up, move, clear, visit, pin,
  alternate, creature, changeWeather, tourStep, tourText, tour, close, changeLens, openMap, riding, trick, power, cast, changeMode, composing, capture, mapDot, routeMap, mapView, chartDown, chartMove, chartUp, chartKey, explore, found, pointed, seeking, showing,
} = useWalk(props.book.realm, () => !!props.frozen, !!props.startSky)
watch(alternate,on=>emit('sky',on))
const guide = useId()
const cover = computed(() => emblems[props.book.realm])
const path = computed(() => {
  const track = art.value?.trail
  if (!track) return ''
  const points = track.knots
  let d = 'M0 ' + (points[0][1] - 302)
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i]
    const [oldX, oldY] = points[i - 1]
    const dx = (x - oldX) / 3
    d += ' C' + [oldX + dx, oldY - 302, x - dx, y - 302, x, y - 302].join(' ')
  }
  return d
})
const line = computed(() => {
  const world = art.value
  if (!world) return ''
  if (creature.value && world.companion) return (alternate.value ? '跟' + world.companion.title + '回到原景' : '轻点' + world.companion.title + '，唤来' + world.companion.sky)
  if (pointed.value >= 0) return world.sights[pointed.value].name
  if (found.value === 3) return world.duet
  if (seeking.value >= 0) return world.sights[seeking.value].result
  if (alternate.value && world.companion) return world.companion.title + '带来了' + world.companion.sky + '。'
  return cover.value.caption
})
const theatre = ref<HTMLDialogElement>()
const wideButton = ref<HTMLButtonElement>()
const expanded = ref(false)
const markings = ref(true)
const content = ref<HTMLElement>()
const reserved = ref(0)
let afterExit: number | undefined
let returnY = 0
let parentDialog: HTMLDialogElement | null = null
let dialogY = 0
let disposed = false
async function openStage() {
  const box = theatre.value
  if (!box) return
  if (expanded.value) { box.close(); return }
  // Teleporting a large focused section can make the browser anchor to the
  // article below it. Remember both scroll containers, including a custom
  // member's existing frame-independent dialog.
  returnY = window.scrollY
  parentDialog = content.value?.closest<HTMLDialogElement>('dialog[open]') ?? null
  dialogY = parentDialog?.scrollTop || 0
  reserved.value = content.value?.offsetHeight || 0
  expanded.value = true
  await nextTick()
  if (!box.isConnected || disposed) return
  box.showModal()
  box.scrollTop = 0
  visit()
}
function restore() {
  expanded.value = false
  markings.value = true
  void nextTick(() => {
    if (disposed) return
    if (parentDialog?.open) parentDialog.scrollTop = dialogY
    parentDialog = null
    window.scrollTo({ top:returnY, behavior:'instant' })
    if (afterExit !== undefined) emit('action', afterExit)
    else {
      wideButton.value?.focus({ preventScroll: true })
      const header = wideButton.value?.getBoundingClientRect()
      if (header && (header.bottom < 0 || header.top > innerHeight)) {
        content.value?.scrollIntoView({behavior:'instant',block:'start'})
      }
    }
    afterExit = undefined
  })
}
function action() {
  if (!theatre.value?.open) return emit('action',selected.value)
  afterExit = selected.value
  theatre.value.close()
}
onBeforeUnmount(() => {
  disposed = true
  if (theatre.value?.open) theatre.value.close()
})
const choice = ref(0)
const chapter = computed(() => props.book.chapters[selected.value])
const bodyMarkdown = computed(() => {
  const raw = chapter.value.markdown
  if (!raw) return ''
  const first = /^#{1,6}\s+([^\n]+)\n/.exec(raw)
  return first?.[1].trim() === chapter.value.title ? raw.slice(first[0].length) : raw
})
const detail = computed(() => chapter.value.choices?.[choice.value])
const count = computed(() => props.book.chapters.filter((_, i) => visited.value & (1 << i)).length)
const place = computed(() => landscapes[props.book.realm])
function choose(n: number) {
  choice.value = n
  select(selected.value)
}
const hint = computed(() => nearby.value >= 0 ? '打开' + props.book.chapters[nearby.value].label : '打开最近的章节')
watch(selected, () => { choice.value = 0 }, { flush: 'sync' })
// A browser can drop the compatibility click right after a horizontal fling.
// Complete a *new*, stationary touch on its original button. Cancelling the
// touchend prevents the subsequent native click from firing the action twice.
// Dragging the map, two-finger zoom, vertical scrolling and the hold pad keep
// their original gesture handling.
let tap: { id:number, x:number, y:number, button:HTMLButtonElement } | undefined
function touchStart(e: TouchEvent) {
  tap = undefined
  const button = e.target instanceof Element
    ? e.target.closest<HTMLButtonElement>('.j-atmosphere,.j-tour,.j-pin,.j-stop,.j-switch button,.j-toolbar button,.j-leap,.j-ride,.j-trigger,.j-replay,.vf-open,.vf-dialog button') : null
  if (!button || e.touches.length !== 1) return
  const t = e.touches[0]
  tap = { id:t.identifier, x:t.clientX, y:t.clientY, button }
}
function touchMove(e: TouchEvent) {
  const t = e.touches[0]
  if (tap && (e.touches.length !== 1 || t.identifier !== tap.id || Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 10)) tap = undefined
}
function touchEnd(e: TouchEvent) {
  const start = tap
  tap = undefined
  const t = e.changedTouches[0]
  if (!start || !e.cancelable || e.defaultPrevented || e.touches.length || !t || t.identifier !== start.id) return
  if (Math.hypot(t.clientX - start.x, t.clientY - start.y) > 10 || !start.button.isConnected) return
  e.preventDefault()
  start.button.click()
}
defineExpose({ visit })
</script>

<template>
  <div v-if="expanded" aria-hidden="true" :style="{ height:reserved + 'px' }"/>
  <dialog ref="theatre" class="j-theatre" :aria-label="book.name + '的全屏场景'" @close="restore"/>
  <Teleport :to="theatre || 'body'" :disabled="!expanded">
  <section ref="content" class="journey" v-bind="$attrs" data-pointer-effects-ignore :class="{ 'j-expanded':expanded }"
    :data-frame="cover.form" :data-found="found" :data-exploring="seeking" :data-shown="showing"
    @touchstart.passive="touchStart" @touchmove.passive="touchMove" @touchend="touchEnd" @touchcancel="tap = undefined" :data-realm="book.realm" :data-reader="book.type"
    :data-closeup="close" :data-tour="tourStep" :data-riding="riding" :data-alt="alternate" :data-casts="cast" :data-action="trick" :data-selected="selected" :data-motion="!muted" :style="{ '--light': art?.accent, '--j-tint':cover.tint }" :aria-label="book.name + '的 2D 简历'">
    <div class="j-head">
      <div class="j-title">
        <span class="j-kicker"><i lang="en">2D</i> {{ book.type === 'sample' ? '示例简历' : '场景简历' }}</span>
        <h2>{{ book.name }}</h2>
        <span class="j-sub">{{ book.caption }}</span>
        <span class="j-name" lang="en">{{ cover.title }}</span>
      </div>
      <div class="j-toolbar">
        <slot v-if="!expanded" name="tools"/>
        <button v-if="!issue && art?.ride" type="button" class="j-tool j-camera" aria-label="角色特写"
          :aria-pressed="close" :title="close ? '恢复标准视角 (C)' : '跟拍角色特写 (C)'" @click="changeLens">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5M7 10.5h7"/><path v-if="!close" d="M10.5 7v7"/></svg>
          <span>{{ close ? '标准' : '特写' }}</span>
        </button>
        <button v-if="!issue || expanded" ref="wideButton" type="button" class="j-tool j-wide-btn"
          :aria-label="expanded ? '退出沉浸模式' : '进入沉浸模式'" :title="expanded ? '退出沉浸模式' : '进入沉浸模式'" @click="openStage">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="expanded" d="m6 6 12 12m0-12L6 18"/>
            <path v-else d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM6 10V7h3m9 7v3h-3M6 17l4-4 2.5 2.5 3-4 2.5 2.5"/>
          </svg><span>{{ expanded ? '退出' : '沉浸' }}</span>
        </button>
        <template v-if="!issue">
          <button v-if="expanded && !close" type="button" class="j-tool j-labels" aria-label="章节标牌" :aria-pressed="markings"
            :title="markings ? '收起标牌' : '显示标牌'" @click="markings=!markings">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 3v3m0 7v8M4 6h13l4 3.5-4 3.5H4zM8 21h6"/>
              <path v-if="!markings" d="m3 3 18 18"/>
            </svg><span>{{ markings ? '收起标牌' : '显示标牌' }}</span>
          </button>
          <button type="button" class="j-tool" :aria-pressed="overview" aria-label="全景" :title="overview ? '跟随角色' : '查看全景'" @click="openMap">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path v-if="!overview" d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5"/>
              <path v-else d="M4 9h5V4m11 5h-5V4m0 16v-5h5M9 20v-5H4"/>
            </svg>{{ overview ? '跟随' : '全景' }}
          </button>
          <button v-if="!reduced && !frozen" type="button" class="j-tool j-pause" :aria-label="paused ? '继续场景动画' : '暂停场景动画'"
            :title="paused ? '继续场景动画' : '暂停场景动画'" @click="paused = !paused">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path v-if="paused" d="m8 5 11 7-11 7z" fill="currentColor"/><path v-else d="M8 6v12M16 6v12" stroke-width="3.5"/>
            </svg>
          </button>
        </template>
      </div>
    </div>
    <div ref="area" tabindex="0" role="group" class="j-area" :class="{ panorama: overview, drawn: ready, unavailable: issue }"
      :data-offset="riding ? parkedDistance : 115" :data-stops="art?.trail?.stops.join(',')" :data-secrets="art?.sights?.map(p=>[p.x,p.y].join(':')).join(',')"
      :aria-label="place + '，移动角色'" :aria-describedby="guide" :aria-busy="!ready && !issue"
      @keydown="keydown" @keyup="keyup" @blur="release">
      <canvas ref="canvas" aria-hidden="true" @pointerdown="down" @pointermove="move" @pointerup="up"
        @pointerleave="clear" @pointercancel="clear" @lostpointercapture="clear"/>
      <div ref="pins" class="j-pins" v-show="ready && markings && !close">
        <button v-for="(station, i) in book.chapters" :key="i" type="button" tabindex="-1"
          class="j-pin" :style="pin(i)" :aria-label="'探索' + station.label" :aria-pressed="selected === i"
          :class="{ found: visited & (1 << i), close: nearby === i }"
          @pointerdown="plaqueDown" @pointermove="plaqueMove" @pointerup="plaqueEnd"
          @pointercancel="plaqueEnd" @lostpointercapture="plaqueEnd" @click="openPlaque($event,i)">
          <b>{{ i + 1 }}</b><span>{{ station.label }}</span>
        </button>
      </div>
      <div v-if="issue" class="j-skeleton" role="status">场景暂时无法显示，可通过章节继续阅读。<button type="button" class="j-tool" @click="retry">重新加载</button></div>
      <div v-else-if="!ready" class="j-skeleton" role="status">正在前往{{ place }}…</div>
    </div>
    <div class="j-console">
      <div class="j-itinerary">
        <span class="j-place">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m16 7-2.3 6.2L8 17l2.5-6.4Z" fill="currentColor"/></svg>
          {{ place }}
        </span>
        <svg v-if="art?.trail && !issue" ref="routeMap" class="j-map" tabindex="0" role="slider"
          aria-label="沿路线移动" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"
          viewBox="0 0 2100 260" preserveAspectRatio="none"
          @keydown="chartKey" @pointerdown="chartDown" @pointermove="chartMove"
          @pointerup="chartUp" @pointercancel="chartUp" @lostpointercapture="chartUp">
          <title>点按或拖动路线移动角色</title>
          <path :d="path + ' V260 H0Z'" fill="currentColor" opacity=".09" stroke="none"/>
          <rect ref="mapView" y="16" height="228" rx="26" x="0" :width="WIDTH" fill="currentColor" opacity=".13" stroke="none"/>
          <path :d="path" stroke-width="12" fill="none"/>
          <circle v-for="(x,i) in art.trail.stops" :key="i" :cx="x" :cy="art.trail.y(x) - 302"
            :r="i === selected ? 36 : 26" stroke-width="14" :fill="visited & (1 << i) ? 'currentColor' : 'var(--j-bg)'"/>
          <path v-for="(obj,i) in art.sights" :key="i" :d="'M'+obj.x+' '+(art.trail.y(obj.x) - 377)+'l26 31-26 31-26-31z'"
            :fill="found & (1 << i) ? 'currentColor' : 'var(--j-bg)'" stroke-width="13"/>
          <circle ref="mapDot" r="49" stroke-width="15" stroke="var(--j-bg)" fill="var(--j-ink)"/>
        </svg>
      </div>
      <div class="j-steps" role="group" aria-label="简历章节">
        <button type="button" class="j-stop" v-for="(station, i) in book.chapters" :key="i"
          :aria-pressed="selected === i" :class="{ found: visited & (1 << i) }" @click="select(i)">
          <span aria-hidden="true">{{ visited & (1 << i) && selected !== i ? '✓' : '0' + (i + 1) }}</span>
          {{ station.label }}
        </button>
      </div>
      <div v-if="!issue" class="j-pad" role="group" aria-label="移动操作" @lostpointercapture="unhold">
        <button v-for="d in [-1, 1]" :key="d" type="button" class="j-tool" :aria-label="d < 0 ? '向左走' : '向右走'"
          :title="d < 0 ? '向左走' : '向右走'" @pointerdown="hold($event, d)" @pointerup="unhold" @pointercancel="unhold"
          @click="!$event.detail && step(d)" @contextmenu.prevent>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="d < 0 ? 'm14 5-7 7 7 7' : 'm10 5 7 7-7 7'"/></svg>
        </button>
        <button v-if="!muted" type="button" class="j-tool j-leap" :class="{ 'j-skill':riding }" @click="leap"
          :aria-label="riding && art?.ride ? '使出' + art.ride.trick : '跳跃'"
          :title="riding && art?.ride ? art.ride.trick + ' · ' + art.ride.description : '跳跃'">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="riding" d="m13 2-9 12h7l-1 8L21 9h-8l1-7Z"/>
            <path v-else d="M12 16V4m-6 6 6-6 6 6M5 20h14"/>
          </svg>
          <span v-if="riding && trick" ref="power" class="j-charge" aria-hidden="true"/>
        </button>
        <button v-if="art?.ride" type="button" class="j-ride" :aria-pressed="riding"
          :title="(riding ? '改为步行' : '换乘' + art.ride.title) + ' (V)'"
          :aria-label="(riding ? '改为步行，当前' : '换乘') + art.ride.title" @click="changeMode">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h17l-4-4M21 16H4l4 4"/></svg>
          <span>{{ art.ride.title }}</span>
        </button>
      </div>
    </div>
    <div v-if="art?.sights && !issue" class="j-discover" :class="{ 'j-complete': found === 3 }">
      <div class="j-triggers" role="group" aria-label="探索景物">
        <button v-for="(s,i) in art.sights" :key="i" type="button" class="j-trigger" :class="{ engaged:pointed === i || seeking === i }"
          :title="s.result" :data-found="!!(found & (1<<i))" :aria-label="s.name" @click="explore(i)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="cover.icons[i]"/></svg>
          {{ s.name }}
          <kbd aria-hidden="true">{{ i ? 'R' : 'Q' }}</kbd>
          <i v-if="found & (1 << i)" aria-hidden="true">✓</i>
        </button>
        <button type="button" v-if="art.companion" class="j-atmosphere"
          aria-keyshortcuts="B" :aria-pressed="alternate" :aria-label="(alternate ? '恢复原景' : art.companion.sky) + ' · ' + art.companion.title"
          :title="art.companion.title + (alternate ? ' · 恢复原景 (B)' : ' · 切换天色 (B)')" @click="changeWeather">
          <GuideArt :pet="art.companion" :realm="book.realm" :alternate="alternate" :chapter="selected" mini/>
          <span>{{ alternate ? '恢复原景' : art.companion.sky }}</span>
          <kbd aria-hidden="true">B</kbd>
        </button>
      </div>
      <div class="j-story" role="status" aria-live="polite">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z" stroke-width="1.3" :fill="found===3?'currentColor':'none'"/></svg>
        <span>{{ line }}</span>
        <span v-if="found!==3" class="j-count" :title="'探索两处，解锁' + art.duet">探索 {{ found ? 1 : 0 }} / 2</span>
        <template v-else>
          <button type="button" class="j-replay" :aria-label="'重现' + art.duet" @click="explore(seeking < 0 ? 0 : seeking)">重现 ↻</button>
          <Viewfinder :realm="book.realm" :world="art" :capture="capture" :riding="riding" :alternate="alternate" :chapter="selected" @composing="composing=$event"/>
        </template>
      </div>
    </div>
    <div class="j-note" :id="guide">
      <button v-if="ready && !muted && !issue" class="j-tour" type="button"
        :aria-pressed="tourStep>=0" :aria-label="tourStep < 0 ? '沿路线自动巡游' : '停止巡游'" @click="tour">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="tourStep<0" d="M8 5v14l11-7Z" fill="currentColor"/>
          <path v-else d="M6 6h12v12H6Z" fill="currentColor"/>
        </svg>{{ tourStep<0 ? '巡游' : '停止' }}
      </button>
      <span v-if="tourStep>=0" class="j-location">{{ tourStep + 1 }} / 6 · {{ tourText }}</span>
      <span v-else-if="issue">点章节查看内容</span>
      <span v-else-if="muted">动态效果已暂停，点击物件或章节可直接阅读。</span>
      <span v-else>
        <span class="j-wide">← → 移动，V 换乘，C 特写，空格{{ riding && art?.ride ? '使出「' + art.ride.trick + '」' : '跳跃' }}。E {{ hint }}，1–4 切章，Q / R 探索，B 换景。</span>
        <span class="j-small">{{ riding && art?.ride ? '点角色使出「' + art.ride.trick + '」' : '点物件读简历，滑动行走。' }}</span>
      </span>
      <span class="j-score" :class="{ complete: count === 4 }" role="status"><i aria-hidden="true">✦</i> {{ count === 4 ? '全部点亮' : '已读 ' + count + ' / 4' }}</span>
    </div>
    <div class="j-article" :data-leaf="selected">
      <div class="j-index">
        <GuideArt v-if="art?.companion && !issue" :pet="art.companion" :realm="book.realm"
          :alternate="alternate" :chapter="selected" :visited="visited"/>
        <div class="j-caption">
          <div class="j-number" aria-hidden="true"><i lang="en">Chapter</i> 0{{ selected + 1 }}</div>
          <h3 aria-live="polite">{{ chapter.title }}</h3>
        </div>
      </div>
      <div class="j-body">
        <div v-if="chapter.tags?.length" class="j-tags">
          <span v-for="(item, index) in chapter.tags" :key="index">{{ item }}</span>
        </div>
        <dl v-if="chapter.facts?.length" class="j-facts">
          <div v-for="[label, value] in chapter.facts" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <p v-if="chapter.body" class="j-copy">{{ chapter.body }}</p>
        <ResumeReading v-if="bodyMarkdown" :content="bodyMarkdown" class="j-md"/>
        <template v-if="detail">
          <div class="j-switch" v-if="chapter.choices && chapter.choices.length > 1" role="group" :aria-label="chapter.title">
            <button type="button" v-for="(entry, n) in chapter.choices" :key="n" :aria-pressed="choice === n" @click="choose(n)">{{ entry.title }}</button>
          </div>
          <strong v-else>{{ detail.title }}</strong>
          <div class="j-answer" aria-live="polite">
            <p class="j-copy" v-if="detail.text">{{ detail.text }}</p>
            <RouterLink v-if="detail.local" class="j-out" :to="detail.local">查看{{ detail.title }} →</RouterLink>
            <a v-else-if="detail.url" class="j-out" :href="detail.url" target="_blank" rel="noopener noreferrer nofollow ugc">访问{{ detail.title }} ↗</a>
          </div>
        </template>
        <button v-if="chapter.action" type="button" class="j-out" @click="action">{{ chapter.action }} ↗</button>
        <slot name="after" :station="selected"/>
      </div>
    </div>
  </section>
  </Teleport>
</template>

<style scoped src="./journey.css"></style>
<style scoped src="./journal.css"></style>
