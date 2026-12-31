<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ResumeReading from '@/views/ResumeReading.vue'
import { landscapes, type Book } from './model'
import { useWalk } from './useWalk'
import '../../public/home/hero-type.css'

const props = defineProps<{ book: Book, frozen?: boolean }>()
defineEmits<{ action: [station: number] }>()
const {
  area, pins, canvas, art, paused, muted, reduced, overview, issue, ready, visited, selected,
  nearby, retry, select, keydown, keyup, hold, step, leap, unhold, release, down, up, move, clear, visit, pin,
} = useWalk(props.book.realm, () => !!props.frozen)
const guide = useId()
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
    ? e.target.closest<HTMLButtonElement>('.j-pin,.j-stop,.j-switch button,.j-toolbar button,.j-leap') : null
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
  <section class="journey" data-pointer-effects-ignore
    @touchstart.passive="touchStart" @touchmove.passive="touchMove" @touchend="touchEnd" @touchcancel="tap = undefined" :data-realm="book.realm" :data-reader="book.type"
    :data-selected="selected" :data-motion="!muted" :style="{ '--light': art?.accent }" :aria-label="book.name + '的 2D 简历'">
    <div class="j-head">
      <div class="j-title">
        <span class="j-kicker"><i lang="en">2D</i> {{ book.type === 'sample' ? '示例简历' : '场景简历' }}</span>
        <h2>{{ book.name }}</h2>
        <span class="j-sub">{{ book.caption }}</span>
      </div>
      <div class="j-toolbar">
        <slot name="tools"/>
        <template v-if="!issue">
          <button type="button" class="j-tool" :aria-pressed="overview" aria-label="全景" :title="overview ? '跟随角色' : '查看全景'" @click="overview = !overview">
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
      :aria-label="place + '，移动角色'" :aria-describedby="guide" :aria-busy="!ready && !issue"
      @keydown="keydown" @keyup="keyup" @blur="release">
      <canvas ref="canvas" aria-hidden="true" @pointerdown="down" @pointermove="move" @pointerup="up"
        @pointerleave="clear" @pointercancel="clear" @lostpointercapture="clear"/>
      <div ref="pins" class="j-pins" v-show="ready">
        <button v-for="(station, i) in book.chapters" :key="i" type="button" tabindex="-1"
          class="j-pin" :style="pin(i)" :aria-label="'探索' + station.label" :aria-pressed="selected === i"
          :class="{ found: visited & (1 << i), close: nearby === i }" @click="select(i)">
          <b>{{ i + 1 }}</b><span>{{ station.label }}</span>
        </button>
      </div>
      <div v-if="issue" class="j-skeleton" role="status">场景暂时无法显示，可通过章节继续阅读。<button type="button" class="j-tool" @click="retry">重新加载</button></div>
      <div v-else-if="!ready" class="j-skeleton" role="status">正在前往{{ place }}…</div>
    </div>
    <div class="j-console">
      <div class="j-place">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m16 7-2.3 6.2L8 17l2.5-6.4Z" fill="currentColor"/></svg>
        {{ place }}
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
        <button v-if="!muted" type="button" class="j-tool j-leap" aria-label="跳跃" title="跳跃" @click="leap">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-6 6 6-6 6 6M5 20h14"/></svg>
        </button>
      </div>
    </div>
    <div class="j-note" :id="guide">
      <span v-if="issue">点章节查看内容</span>
      <span v-else-if="muted">动态效果已暂停，点击物件或章节可直接阅读。</span>
      <span v-else>
        <span class="j-wide">点物件读简历，点地面走动。聚焦画面后用 ← → 移动，空格跳跃，按 E {{ hint }}，按 1 至 4 切换章节。</span>
        <span class="j-small">点物件读简历，左右滑动走一走。</span>
      </span>
      <span class="j-score" :class="{ complete: count === 4 }" role="status"><i aria-hidden="true">✦</i> {{ count === 4 ? '全部点亮' : '已读 ' + count + ' / 4' }}</span>
    </div>
    <div class="j-article">
      <div class="j-index">
        <div class="j-number" aria-hidden="true"><i lang="en">Chapter</i> 0{{ selected + 1 }}</div>
        <h3 aria-live="polite">{{ chapter.title }}</h3>
      </div>
      <div class="j-body">
        <div v-if="chapter.tags?.length" class="j-tags">
          <span v-for="(item, index) in chapter.tags" :key="index">{{ item }}</span>
        </div>
        <p v-if="chapter.body" class="j-copy">{{ chapter.body }}</p>
        <ResumeReading v-if="bodyMarkdown" :content="bodyMarkdown" class="j-md"/>
        <template v-if="detail">
          <div class="j-switch" v-if="chapter.choices && chapter.choices.length > 1" role="group" :aria-label="chapter.title">
            <button type="button" v-for="(entry, n) in chapter.choices" :key="n" :aria-pressed="choice === n" @click="choose(n)">{{ entry.title }}</button>
          </div>
          <strong v-else>{{ detail.title }}</strong>
          <div aria-live="polite">
            <p class="j-copy" v-if="detail.text">{{ detail.text }}</p>
            <RouterLink v-if="detail.local" class="j-out" :to="detail.local">查看{{ detail.title }} →</RouterLink>
            <a v-else-if="detail.url" class="j-out" :href="detail.url" target="_blank" rel="noopener noreferrer nofollow ugc">访问{{ detail.title }} ↗</a>
          </div>
        </template>
        <button v-if="chapter.action" type="button" class="j-out" @click="$emit('action', selected)">{{ chapter.action }} ↗</button>
        <slot name="after" :station="selected"/>
      </div>
    </div>
  </section>
</template>

<style scoped src="./journey.css"></style>
