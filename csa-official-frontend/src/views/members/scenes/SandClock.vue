<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { SceneProps } from './index'

const props = defineProps<SceneProps>()
const start = ref<number | null>(null)
const elapsed = ref<number | null>(null)
const best = ref<number | null>(null)
const running = computed(() => start.value !== null)
const feedback = computed(() => {
  if (running.value) return '嘘，心里数。觉得到了就停。'
  if (elapsed.value === null) return '点沙漏开始，闭眼默数五秒，再点同一个位置。'
  const gap = elapsed.value - 5000
  return '用了 ' + (elapsed.value/1000).toFixed(2) + ' 秒。' +
    (Math.abs(gap)<5 ? '正好五秒！' : (gap<0?'快了 ':'慢了 ') + (Math.abs(gap)/1000).toFixed(2)+' 秒。')
})
function toggle() {
  if (start.value === null) {
    start.value = performance.now()
    return
  }
  elapsed.value = performance.now() - start.value
  const gap = Math.abs(elapsed.value-5000)
  best.value = Math.min(gap,best.value ?? Infinity)
  start.value = null
}
watch(() => props.active && props.visible, here => { if (!here) start.value = null })
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs><radialGradient id="sand-gold"><stop stop-color="#fff2ac"/><stop offset="1" stop-color="#ffb429" stop-opacity="0"/></radialGradient></defs>
    <g transform="translate(551 139)">
      <path d="M0-2V55" stroke="#ffd866" opacity=".95" stroke-width="1.7"/>
      <circle v-for="i in (running?35:13)" :key="i" class="grain" :cx="i%3-1" cy="0" :r="i%2+.47" fill="#fffad1"
        :style="{animationDelay:-i*.14+'s',animationDuration:(running ? .6 : 1.2)+'s'}"/>
      <circle cy="53" :r="running?39:20" fill="url(#sand-gold)" class="twinkle"/>
    </g>
    <path v-for="i in 22" :key="i" class="mote" :d="'M'+(330+i*107%360)+' '+(128+i*47%167)+'h.01'" stroke="#ffdf72" stroke-linecap="round"
      :stroke-width="1+i%3" :style="{animationDelay:-i*.43+'s'}"/>
    <circle v-if="running" cx="550" cy="139" r="117" stroke="#ffe994" fill="none" stroke-dasharray="2 10" stroke-width="2.6" class="dial"/>
    <rect v-if="active" x="478" y="19" width="148" height="239" rx="21" class="scene-handle glass-trigger" fill="transparent" @click="toggle"/>
  </svg>
  <div v-if="active" class="instruments">
    <p class="feedback" role="status">{{ feedback }}</p>
    <button type="button" class="go stopwatch" @click="toggle" @keydown.enter="($event as KeyboardEvent).repeat && $event.preventDefault()">
      {{ running ? '停！' : elapsed!==null ? '再来一次' : '开始计时' }}
    </button>
    <p>{{ best===null ? '没有倒计时提示，放心猜。' : '本页最佳误差 ' + (best/1000).toFixed(2)+' 秒' }}</p>
  </div>
</template>

<style scoped>
.grain { animation:pour .6s linear infinite; }
.mote { animation:drift 5s ease-in-out infinite; }
.dial { transform-origin:550px 139px; animation:turn 18s linear infinite; }
.profile .instruments .stopwatch { min-height:58px; font-size:1.1rem; }
.feedback { min-height:5em; }
@keyframes pour { 0% { opacity:.2; } 40% { transform:translateY(9px); opacity:1; } 100% { transform:translateY(56px); opacity:.32; } }
@keyframes turn { to { transform:rotate(360deg); } }
@keyframes drift { 0%,100% { opacity:0; } 46% { opacity:.93; } 100% { transform:translate(14px,-60px); } }
</style>
