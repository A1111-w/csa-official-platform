<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { journeySeat, playerSeat } from '../../members/keepsakes/context'
import { soundtrack, type AudioFocus, type Portrait } from './soundtrack'

const props=defineProps<{story:{slug:Portrait;record:{title:string}};bus:AudioFocus}>()
const token=Symbol('portrait music')
const {phase,volume}=soundtrack
const title=computed(()=>props.story.record.title)
const expanded=ref(false)
const active=computed(()=>phase.value==='playing'||phase.value==='loading')
const label=computed(()=>({
  loading:'取消加载背景音',playing:'关闭背景音',off:'播放背景音',away:'播放背景音',failed:'重试背景音',blocked:'播放背景音',
})[phase.value]+'《'+title.value+'》')
const main=ref<HTMLButtonElement>()
const mini=ref<HTMLButtonElement>()
const level=ref<HTMLInputElement>()
const dock=ref<HTMLElement>()
let aboutFrame=0

function toggle() {
  expanded.value=!active.value
  soundtrack.toggle()
}
function stop() {
  if(active.value)soundtrack.toggle()
  else if(phase.value==='failed')soundtrack.dismissError()
  expanded.value=false
  main.value?.focus({preventScroll:true})
}
function volumeBy(by:number){ if(active.value)soundtrack.setVolume(volume.value+by) }
async function showVolume() {
  const hasFocus=dock.value?.contains(document.activeElement)
  expanded.value=!expanded.value
  await nextTick()
  if(hasFocus) (expanded.value?level.value:mini.value)?.focus({preventScroll:true})
}
function dismiss(event:Event) {
  if(event.target instanceof Node && !dock.value?.contains(event.target) && !main.value?.contains(event.target))expanded.value=false
}
function minimize() {
  if(!dock.value?.contains(document.activeElement))expanded.value=false
}
function read() {
  const el=document.getElementById('about-me')
  el?.focus({preventScroll:true})
  el?.scrollIntoView({block:'start',behavior:'instant'})
  expanded.value=false
}
onMounted(()=>{
  soundtrack.enterScene(token,props.story.slug,props.bus)
  if(location.hash==='#about-me')aboutFrame=requestAnimationFrame(read)
  document.addEventListener('pointerdown',dismiss)
  window.addEventListener('scroll',minimize,{passive:true})
})
onBeforeUnmount(()=>{
  cancelAnimationFrame(aboutFrame)
  document.removeEventListener('pointerdown',dismiss)
  window.removeEventListener('scroll',minimize)
  soundtrack.leave(token)
})
</script>
<template>
  <button ref="main" type="button" class="sound-toggle" :aria-pressed="active" :aria-label="label" :title="label"
    :data-state="phase" @click="toggle" @keydown.esc.stop="stop" @keydown.up.prevent="volumeBy(5)" @keydown.down.prevent="volumeBy(-5)">
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path v-for="(size,i) in [6,13,19,10,5]" :key="i" :d="'M'+(4+i*4)+' '+(12-size/2)+'v'+size" :style="{'--beat-delay':-i*.21+'s'}" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round"/>
    </svg>
    <span>{{ phase==='loading'?'正在加载':title }}</span>
  </button>
  <Teleport :to="journeySeat || playerSeat || 'body'">
    <div v-if="active || phase==='failed'" ref="dock" class="listening-dock" :class="{full:expanded,error:phase==='failed'}" :data-portrait="story.slug"
      data-pointer-effects-ignore role="group" aria-label="背景音控制" @keydown.esc.stop="expanded && active?showVolume():stop()">
      <template v-if="phase==='failed'">
        <span role="status">没能播放这段声音，请检查网络后重试。</span>
        <button type="button" class="again" @click="toggle">重试</button>
      </template>
      <template v-else>
        <button ref="mini" type="button" class="music-wheel" :aria-expanded="expanded" :aria-label="expanded?'收起音量调节':'调整背景音量'"
          :title="expanded?'收起':'调整音量'" @click="showVolume">
          <svg width="32" height="32" viewBox="0 0 34 34" aria-hidden="true">
            <circle cx="17" cy="17" r="16" fill="#101616" stroke="currentColor" stroke-width="1"/>
            <circle cx="17" cy="17" r="11" stroke="currentColor" opacity=".4" fill="none" stroke-width="5" stroke-dasharray="14 20.55"/>
            <circle cx="17" cy="17" r="6" fill="currentColor"/><circle cx="17" cy="17" r="1.7" fill="#152025"/>
          </svg>
        </button>
        <label v-show="expanded">
          <span>{{ phase==='loading'?'正在加载…':title }} <small>{{ volume }}%</small></span>
          <input ref="level" type="range" min="0" max="100" step="1" aria-label="背景音量" :aria-valuetext="volume+'%'" :value="volume" @input="soundtrack.setVolume(Number(($event.target as HTMLInputElement).value))">
        </label>
        <button v-if="expanded" type="button" class="read" aria-controls="about-me" @click="read">读自述</button>
      </template>
      <button type="button" :aria-label="active?'停止背景音':'关闭声音提示'" @click="stop">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path v-if="!active || phase==='loading'" d="m6 6 12 12M18 6 6 18"/><path v-else d="M8 5v14M16 5v14" stroke-width="4"/>
        </svg>
      </button>
    </div>
  </Teleport>
</template>
