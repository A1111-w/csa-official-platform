<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { HEIGHT, WIDTH, type Pen, type Realm, type World } from './world'
import type { Walk } from './motion'
import { moments, pose } from './moments'
import { emblems } from './emblems'

const props = defineProps<{
  realm: Realm
  world: World
  riding: boolean
  alternate: boolean
  chapter: number
  capture: (pen: Pen, frame: Walk, visitor: boolean) => boolean
}>()
const emit = defineEmits<{ composing: [opened: boolean] }>()
const dialog = ref<HTMLDialogElement>()
const paper = ref<HTMLCanvasElement>()
const viewport = ref<HTMLDivElement>()
const slider = ref<HTMLInputElement>()
const shutter = ref<HTMLButtonElement>()
const [duration, choice, primary] = moments[props.realm]
const cursor = ref<number>(choice)
const visitor = ref(true)
const mounted = ref(props.riding)
const playing = ref(false)
const saving = ref(false)
const ready = ref(false)
const outcome = ref('')
const closeup = ref(false)
const position = ref<number>()
const otherSky = ref(props.alternate)
const current = computed(() => {
  const snapshot=pose(props.realm, props.world, cursor.value, position.value,mounted.value)
  snapshot.station = props.chapter
  snapshot.guide.active = otherSky.value
  snapshot.guide.blend = Number(otherSky.value)
  return snapshot
})
let pen: Pen | null = null
let active = false
let raf = 0
let last = 0
let drag: number | undefined

function halt() {
  cancelAnimationFrame(raf)
  raf = last = 0
  playing.value = false
}
function draw() {
  if (!pen || !active) return
  try {
    ready.value = props.capture(pen, current.value, visitor.value)
  } catch { ready.value = false }
  if (!ready.value) {
    halt()
    outcome.value = '当前无法绘制，请关闭后再试。'
  }
}
function frame(time: number) {
  raf = 0
  if (!playing.value || !active) return
  if (last) cursor.value = Math.min(duration, cursor.value + Math.min(.075,(time-last)/1000))
  last = time
  draw()
  if (cursor.value >= duration) halt()
  else if (playing.value) raf = requestAnimationFrame(frame)
}
function toggle() {
  if (playing.value) { halt(); return }
  if (!active || !ready.value) return
  outcome.value = ''
  if (cursor.value >= duration) cursor.value = 0
  playing.value = true
  raf = requestAnimationFrame(frame)
}
function seek(seconds: number) {
  halt()
  cursor.value = Math.max(0, Math.min(duration,seconds))
  outcome.value = ''
  draw()
}
function place(e:PointerEvent) {
  if (drag !== e.pointerId || !paper.value) return
  const r = paper.value.getBoundingClientRect()
  visitor.value = true
  position.value = (e.clientX - r.left) / r.width * WIDTH
  outcome.value = ''
  draw()
}
function down(e:PointerEvent) {
  if (!e.isPrimary || e.button !== 0 || !paper.value) return
  drag = e.pointerId
  paper.value.setPointerCapture(e.pointerId)
  place(e)
}
function moveByKey(e:KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const dx = e.shiftKey ? 100 : 24
  if (e.key === 'Home') position.value = 49
  else if (e.key === 'End') position.value = WIDTH - 49
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') position.value = current.value.x - dx
  else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') position.value = current.value.x + dx
  else return
  e.preventDefault()
  visitor.value = true
  outcome.value = ''
  const box = viewport.value
  if (box && closeup.value) box.scrollLeft = current.value.x / WIDTH * box.scrollWidth - box.clientWidth / 2
  draw()
}
function drop() { drag = undefined }
async function zoom() {
  closeup.value = !closeup.value
  await nextTick()
  const box = viewport.value
  if (!box) return
  const x = visitor.value ? current.value.x : props.world.sights[primary].x
  box.scrollLeft = x / WIDTH * box.scrollWidth - box.clientWidth / 2
}
function visibility() { if (document.hidden) halt() }
async function open() {
  if (!dialog.value || active) return
  shutter.value?.focus({preventScroll:true})
  active = true
  mounted.value = props.riding
  otherSky.value = props.alternate
  emit('composing',true)
  document.addEventListener('visibilitychange',visibility)
  await nextTick()
  if (!active || !paper.value) return
  paper.value.width = WIDTH
  paper.value.height = HEIGHT
  pen = paper.value.getContext('2d',{alpha:false})
  outcome.value = pen ? '' : '浏览器暂时无法打开取景器。'
  dialog.value.showModal()
  dialog.value.scrollTop = 0
  slider.value?.focus({preventScroll:true})
  draw()
}
function release() {
  if (!active) return
  active = false
  halt()
  drop()
  document.removeEventListener('visibilitychange',visibility)
  ready.value = false
  closeup.value = false
  if (paper.value) paper.value.width = paper.value.height = 0
  pen = null
  emit('composing',false)
}
function close() {
  release()
  // Native dialogs return focus before queuing the close event. Preserve a
  // later pointer or keyboard choice if it happened during that interval.
  if (document.activeElement === document.body || dialog.value?.contains(document.activeElement)) {
    shutter.value?.focus({preventScroll:true})
  }
}
// The inline reader may be mounted inside a draft form. Dialog keystrokes
// belong to the camera and the range input has no business-form owner.
function shortcuts(event: KeyboardEvent) {
  event.stopPropagation()
  if (event.isComposing) return
  if (event.key === 'Enter' && event.target === slider.value) event.preventDefault()
  if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 's') {
    event.preventDefault()
    if (!event.repeat) save()
  }
}
function save() {
  if (saving.value || !ready.value || !paper.value) return
  saving.value = true
  halt()
  const canvas = paper.value
  try {
    // Encode the one bounded output buffer during this explicit gesture.
    // A background toBlob task can wait for unrelated paints on idle or
    // reduced-motion pages, missing the browser's download activation window.
    const image = canvas.toDataURL('image/png')
    if (!image.startsWith('data:image/png')) throw new Error('No canvas image')
    const link = document.createElement('a')
    link.download = 'CSA-' + props.world.title + '-' + Math.round(cursor.value * 100) + '.png'
    link.href = image
    link.hidden = true
    dialog.value?.append(link)
    try { link.click() } finally { link.remove() }
    outcome.value = '已生成全景 PNG'
  } catch { outcome.value = '无法下载，可长按画面保存。' }
  finally { saving.value = false }
}
onBeforeUnmount(() => {
  release()
})
</script>

<template>
  <button type="button" ref="shutter" class="vf-open" aria-haspopup="dialog" aria-label="打开全景取景器" @click="open">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v12H3zM12 10a3.7 3.7 0 1 0 .01 0"/></svg>留影
  </button>
  <dialog ref="dialog" class="vf-dialog" aria-label="全景取景器" data-pointer-effects-ignore @keydown="shortcuts" @close="close" @click.self="dialog?.close()">
    <div class="vf-card">
      <div class="vf-top">
        <div class="vf-name"><span lang="en">{{ emblems[realm].title }}</span><h2>{{ world.duet }}</h2></div>
        <button class="vf-x" type="button" aria-label="关闭取景器" @click="dialog?.close()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>
        </button>
      </div>
      <div class="vf-viewport" ref="viewport" :class="{ 'vf-zoom': closeup }">
        <canvas ref="paper" width="0" height="0" :aria-label="world.title + '，用方向键摆放旅人'" tabindex="0" role="slider"
          aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(current.x / WIDTH * 100)"
          @keydown="moveByKey"
          @pointerdown="down" @pointermove="place" @pointerup="drop" @lostpointercapture="drop" @pointercancel="drop"/>
      </div>
      <div class="vf-edit">
        <button class="vf-play" type="button" :aria-label="playing?'暂停联动':'播放联动'" :disabled="!ready" @click="toggle">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path v-if="playing" d="M8 6v12M16 6v12" stroke-width="4"/><path v-else d="m8 5 11 7-11 7z" fill="currentColor"/></svg>
        </button>
        <input ref="slider" class="vf-time" type="range" form="" min="0" :max="duration" step=".01" aria-label="取景时间"
          :value="cursor" :aria-valuetext="cursor.toFixed(2)+' 秒'" @input="seek(($event.target as HTMLInputElement).valueAsNumber)"/>
        <span class="vf-timer">{{ cursor.toFixed(2) }} / {{ duration.toFixed(2) }} s</span>
      </div>
      <div class="vf-bottom">
        <div class="vf-features">
          <button type="button" @click="seek(choice)">精选瞬间</button>
          <button type="button" :aria-pressed="closeup" @click="zoom">{{ closeup ? '返回全景' : '放大细节' }}</button>
          <button v-if="world.ride" type="button" :aria-pressed="mounted && visitor" @click="mounted = !mounted; visitor=true; draw()">{{ mounted ? '改为步行' : '搭乘' + world.ride.title }}</button>
          <button v-if="world.companion" type="button" class="vf-weather" :aria-pressed="otherSky"
            @click="otherSky = !otherSky; draw()">{{ otherSky ? '恢复原景' : world.companion.sky }}</button>
          <button type="button" :aria-pressed="visitor" @click="visitor = !visitor; draw()">{{ visitor ? '隐藏旅人' : '显示旅人' }}</button>
        </div>
        <button type="button" class="vf-save" aria-keyshortcuts="Control+s Meta+s" title="保存全景图 (Ctrl / ⌘ + S)" :disabled="saving || !ready" @click="save">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>{{ saving?'正在生成…':'保存全景图' }}
        </button>
      </div>
      <div class="vf-note">
        <span>拖动时间轴定格画面，点图摆放旅人。仅保存风景与角色。</span>
        <span role="status">{{ outcome }}</span>
        <span>PNG · 2100 × 560</span>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.vf-open.vf-open {
  display:inline-flex; align-items:center; justify-content:center; gap:.38rem; cursor:pointer;
  font:600 .88rem/1.3 system-ui,sans-serif; border:1px solid var(--j-rule); padding:0 .7rem; min-height:44px;
  border-radius:.55rem; color:var(--j-accent); font-weight:600; background:var(--j-soft); white-space:nowrap;
}
.vf-open.vf-open:hover { border-color:var(--j-accent); }
.vf-open svg { width:1.02rem; height:1.02rem; fill:none; stroke:currentColor; stroke-linecap:round; stroke-linejoin:round; stroke-width:1.7; }
dialog.vf-dialog {
  margin:auto; border:1px solid var(--j-rule); width:min(94vw,106rem); min-width:0;
  max-height:94dvh; max-width:none; padding:0; color:var(--j-ink); background:var(--j-bg);
  border-radius:1.15rem; box-shadow:0 24px 90px #02091480; overscroll-behavior:contain; overflow:auto;
}
.vf-dialog:not([open]) { display:none; }
.vf-dialog::backdrop { background:#010819c9; backdrop-filter:blur(8px); }
:global(html:has(.vf-dialog[open])) { overflow:hidden; }
.vf-card { padding:clamp(.75rem,1.8vw,1.8rem); }
.vf-top,.vf-name,.vf-edit,.vf-features,.vf-bottom,.vf-note {
  display:flex; gap:.65rem; align-items:center; flex-wrap:wrap;
}
.vf-top,.vf-bottom,.vf-note { justify-content:space-between; }
.vf-name { flex-direction:row-reverse; gap:.65rem 1.2rem; }
.vf-name span { font:italic 400 clamp(1.5rem,2vw,2rem)/1 var(--j-display); color:var(--j-accent); }
.vf-dialog .vf-name h2 { font:700 clamp(1.5rem,2.2vw,2.15rem)/1.32 var(--j-serif); color:inherit; margin:0; }
.vf-viewport { margin-top:1rem; width:100%; overflow-x:auto; border-radius:.72rem; background:var(--night); }
.vf-viewport canvas { display:block; cursor:crosshair; width:100%; aspect-ratio:2100/560; touch-action:pan-y pinch-zoom; }
.vf-viewport canvas:focus-visible { outline:3px solid var(--j-accent); outline-offset:-4px; }
.vf-zoom canvas { width:clamp(100%,2100px,220%); touch-action:pan-x pan-y pinch-zoom; }
.vf-edit { flex-wrap:nowrap; padding:.8rem 0; }
.vf-dialog button {
  cursor:pointer; font:600 .9rem/1.4 system-ui,sans-serif; background:var(--j-soft); border:1px solid var(--j-rule);
  color:var(--j-ink); min-height:44px; min-width:44px; border-radius:.64rem; padding:.5rem .85rem;
  display:inline-flex; align-items:center; justify-content:center; gap:.4rem;
}
.vf-dialog button svg { width:1.18rem; height:1.18rem; fill:none; stroke:currentColor; stroke-linecap:round; stroke-width:2; }
.vf-dialog .vf-x,.vf-dialog .vf-play { padding:.2rem; border-radius:50%; }
.vf-dialog button.vf-save { color:var(--j-bg); background:var(--j-accent); }
.vf-dialog button:focus-visible,.vf-dialog input:focus-visible { outline:3px solid var(--j-accent); outline-offset:3px; }
.vf-dialog button:is(:hover,[aria-pressed=true]) { border-color:var(--j-accent); }
.vf-timer { font:500 .9rem/1.4 ui-monospace,monospace; font-variant-numeric:tabular-nums; }
.vf-dialog .vf-time { accent-color:var(--j-accent); box-shadow:none; background:none; padding:0; flex:1; min-width:45px; height:40px; border:0; cursor:ew-resize; }
.vf-note { margin-top:.8rem; color:var(--j-faint); font-size:.82rem; font-weight:450; }
@media (max-width:680px) {
  .vf-top { gap:.35rem; }
  .vf-name { align-items:flex-start; flex-direction:column; gap:.18rem; }
  .vf-name span { font-size:1.25rem; }
  .vf-dialog .vf-name h2 { font-size:1.2rem; }
  .vf-note { font-size:.79rem; }
  .vf-features { gap:.25rem; width:100%; }
  .vf-dialog .vf-features { display:grid; grid-template-columns:1fr 1fr; }
  .vf-dialog .vf-features button.vf-weather { grid-column:1 / -1; order:5; }
  .vf-dialog .vf-features button { flex:1; padding-inline:.3rem; font-size:.82rem; }
  .vf-timer { font-size:.75rem; }
  .vf-dialog .vf-save { width:100%; }
  .vf-card { padding:.7rem; }
}
@media(max-width:360px) {
  .vf-open.vf-open { padding:0 .4rem; }
  .vf-open svg { display:none; }
}
</style>
