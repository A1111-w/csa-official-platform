<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { soundtrack } from './soundtrack'
import './music.css'

const route=useRoute()
const {selected, track, fixed, phase, volume, toggle, setVolume, pin}=soundtrack
const identity=Symbol('workspace music')
const expanded=ref(false)
const anchor=ref<HTMLButtonElement>()
const box=ref<HTMLElement>()
const panel=ref<HTMLElement>()
const player=ref<HTMLButtonElement>()
const left=ref(12)
const top=ref(61)
const moving=computed(()=>phase.value==='playing'||phase.value==='loading')
const action=computed(()=>moving.value?'暂停背景音乐':phase.value==='failed'?'重试播放':phase.value==='blocked'?'继续播放':'播放背景音乐')
const message=computed(()=>({
  off:'已暂停', playing:'正在循环', loading:'加载中…', away:'后台已暂停',
  failed:'加载失败，请重试', blocked:'轻点页面或按键播放',
})[phase.value])
const duration=computed(()=> '0:'+String(Math.round(track.value.seconds)).padStart(2,'0'))

function position() {
  const bounds=anchor.value?.getBoundingClientRect()
  if (!bounds) return
  const width=Math.min(window.innerWidth-22,330)
  left.value=Math.floor(Math.max(11,Math.min(window.innerWidth-width-11,bounds.right-width+18)))
  top.value=Math.ceil(bounds.bottom+9)
}
function close(restore=false) {
  expanded.value=false
  if (restore) anchor.value?.focus({preventScroll:true})
}
async function show() {
  if (expanded.value) { close(true);return }
  position()
  expanded.value=true
  await nextTick()
  player.value?.focus({preventScroll:true})
}
function dismiss(event: Event) {
  if (!expanded.value || !(event.target instanceof Node)) return
  if (!box.value?.contains(event.target) && !panel.value?.contains(event.target)) close()
}
function escape(event:KeyboardEvent) {
  if (event.key==='Escape' && expanded.value) { event.preventDefault();close(true) }
}
function navigate(path:string){ close(); soundtrack.enter(identity,path) }
watch(()=>route.path,navigate)
onMounted(()=>{
  navigate(route.path)
  document.addEventListener('pointerdown',dismiss)
  document.addEventListener('focusin',dismiss)
  document.addEventListener('keydown',escape)
  window.addEventListener('resize',position)
})
onBeforeUnmount(()=>{
  document.removeEventListener('pointerdown',dismiss)
  document.removeEventListener('focusin',dismiss)
  document.removeEventListener('keydown',escape)
  window.removeEventListener('resize',position)
  soundtrack.leave(identity)
})
</script>

<template>
  <Teleport to=".desk-bar .desk-tools">
    <div ref="box" class="score-box" :data-state="phase" :data-track="selected">
      <button class="score-play" :title="action+' · '+track.title" :aria-label="action" type="button" @click="toggle">
        <span class="score-wave" aria-hidden="true"><i/><i/><i/><i/><i/></span>
        <span>{{ phase==='failed'?'重试':phase==='blocked'?'继续':'BGM' }}</span>
      </button>
      <button ref="anchor" type="button" class="score-menu" aria-haspopup="dialog" aria-controls="score-panel"
        :aria-expanded="expanded" aria-label="背景音乐设置" :title="'背景音乐 · '+track.title" @click="show">
        <svg class="score-caret" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="m4 7 6 6 6-6"/></svg>
        <svg class="score-note" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 17V6l12-3v12M8 10l12-3"/><ellipse cx="5.2" cy="17.7" rx="3" ry="2.5"/><ellipse cx="17.2" cy="15.7" rx="3" ry="2.5"/>
        </svg>
        <small>BGM</small>
      </button>
    </div>
  </Teleport>
  <Teleport to="body">
    <div v-if="expanded" id="score-panel" ref="panel" role="dialog" aria-label="背景音乐" :data-state="phase"
      :style="{left:left+'px',top:top+'px'}">
      <header>
        <span>背景音乐</span><span class="score-kicker" lang="en">Campus <em>Orbits</em></span>
        <button type="button" aria-label="关闭音乐设置" @click="close(true)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
        </button>
      </header>
      <div class="score-composition">
        <span class="score-record" aria-hidden="true"><i/></span>
        <div class="score-track">
          <strong>{{ track.title }}</strong>
          <span>{{ soundtrack.names[selected] }} · {{ duration }}</span>
          <small aria-live="polite">{{ message }}</small>
        </div>
        <button ref="player" type="button" class="score-action" :aria-label="action" :title="action" @click="toggle">
          <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="currentColor">
            <path v-if="moving" d="M5 4h5v16H5zM14 4h5v16h-5z"/><path v-else d="M6 3.5v17L21 12Z" />
          </svg>
        </button>
      </div>
      <div class="score-volume">
        <label for="score-volume">音量</label>
        <input id="score-volume" type="range" min="0" max="100" step="1" :value="volume"
          :aria-valuetext="volume+'%'" @input="setVolume(Number(($event.target as HTMLInputElement).value))"/>
        <span>{{ volume }}%</span>
      </div>
      <button type="button" class="score-follow" role="switch" :aria-checked="!fixed" @click="pin">
        <span>跟随页面切换</span><i aria-hidden="true"></i>
      </button>
      <p>{{ fixed ? '已锁定《'+track.title+'》，切页时继续播放。' : '自动跟随当前页面播放，切到后台时暂停。' }}</p>
    </div>
  </Teleport>
</template>
