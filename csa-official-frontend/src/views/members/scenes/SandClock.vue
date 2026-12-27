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
  if (elapsed.value === null) return '点沙漏开始，默数五秒，再点一下。'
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
    <g v-if="active" transform="translate(551 139)">
      <defs>
        <linearGradient id="sand-pile" x2="0" y2="1">
          <stop stop-color="#fff2a8"/><stop offset=".32" stop-color="#f3b231"/><stop offset="1" stop-color="#c4652d"/>
        </linearGradient>
        <linearGradient id="timer-gold">
          <stop stop-color="#732f1a"/><stop offset=".16" stop-color="#ffda92"/><stop offset=".32" stop-color="#a44c1b"/>
          <stop offset=".63" stop-color="#ffe893"/><stop offset=".79" stop-color="#9f4a21"/><stop offset="1" stop-color="#f8bc66"/>
        </linearGradient>
        <linearGradient id="timer-glass">
          <stop stop-color="#fff3b5" stop-opacity=".67"/><stop offset=".24" stop-color="#672324" stop-opacity=".32"/>
          <stop offset=".67" stop-color="#fff2d7" stop-opacity=".12"/><stop offset="1" stop-color="#fffade" stop-opacity=".67"/>
        </linearGradient>
      </defs>
      <g>
        <path d="M-54-94H54C55-27 4-21 4 0S54 26 54 94H-54C-54 27-4 21-4 0S-55-28-54-94Z"
          stroke="#fff2b0" stroke-width="1.7" fill="url(#timer-glass)"/>
        <path d="M-48-60Q0-56 48-60Q44-32 0-4Q-44-32-48-60" fill="url(#sand-pile)" stroke="#ffe986" stroke-width="2"/>
        <path d="M-52 92Q-8 49 0 50T52 92" fill="url(#sand-pile)" stroke="#ffe986" stroke-width="2"/>
        <circle v-for="n in 100" :key="n" :cx="(n*31%19-9)*(n*47%35)*.1" :cy="55+n*47%35" :r=".3+n%4*.16" :fill="n%3?'#fff4a78c':'#b74324a3'"/>
        <path d="M-42-84C-44-42-23-39-16-23M30 41Q42 59 42 77" stroke="#fff3c9" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
      <g :class="['timepiece',{turning:running}]">
        <g v-for="i in [-1,1]" :key="i">
          <rect :x="i*69-5" y="-103" width="10" height="206" fill="url(#timer-gold)" rx="4"/>
          <rect x="-86" :y="i*103-10" width="172" height="20" rx="7" fill="url(#timer-gold)" stroke="#843811"/>
          <ellipse :cy="i*103-5" rx="83" ry="9" fill="#eeaf50" stroke="#ffe7a0" stroke-width="2"/>
          <circle v-for="j in [-1,1]" :key="j" :cx="j*69" :cy="i*91" r="8" fill="url(#timer-gold)" stroke="#572414"/>
        </g>
      </g>
    </g>
    <g v-if="running" transform="translate(551 139)">
      <path d="M0-3V55" stroke="#ffd866" opacity=".95" stroke-width="1.7"/>
      <circle v-for="i in 35" :key="i" class="grain" :cx="i%3-1" cy="0" :r="i%2+.47" fill="#fffad1"
        :style="{animationDelay:-i*.14+'s'}"/>
      <circle cy="53" r="39" fill="url(#sand-gold)" class="twinkle"/>
    </g>
    <path v-for="i in 22" :key="i" class="mote" :d="'M'+(330+i*107%360)+' '+(128+i*47%167)+'h.01'" stroke="#ffdf72" stroke-linecap="round"
      :stroke-width="1+i%3" :style="{animationDelay:-i*.43+'s'}"/>
    <circle v-if="running" cx="550" cy="139" r="117" stroke="#ffe994" fill="none" stroke-dasharray="2 10" stroke-width="2.6" class="dial"/>
    <rect v-if="active" x="462" y="23" width="178" height="237" rx="22" class="scene-handle glass-trigger" fill="transparent" @click="toggle"/>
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
.timepiece { transition:transform .6s cubic-bezier(.2,.78,.22,1.07); }
.timepiece.turning { transform:rotate(180deg); }
@media(prefers-reduced-motion:reduce){ .timepiece { transition:none } }
.grain { animation:pour .6s linear infinite; }
.mote { animation:drift 5s ease-in-out infinite; }
.dial { transform-origin:550px 139px; animation:turn 18s linear infinite; }
.profile .instruments .stopwatch { min-height:58px; font-size:1.1rem; }
.feedback { min-height:5em; }
@keyframes pour { 0% { opacity:.2; } 40% { transform:translateY(9px); opacity:1; } 100% { transform:translateY(56px); opacity:.32; } }
@keyframes turn { to { transform:rotate(360deg); } }
@keyframes drift { 0%,100% { opacity:0; } 46% { opacity:.93; } 100% { transform:translate(14px,-60px); } }
</style>
