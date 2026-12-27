<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SceneProps } from './index'

defineProps<SceneProps>()
// A text receiver. Integer tenths avoid the knob drifting off a station after repeated taps.
const stations = [
  { dial:885, name:'早八救场', message:'200 OK。你要的两条早八通知都到了，先去占个位。' },
  { dial:960, name:'超时茶水间', message:'等太久啦，先去喝口水。点重试之前看一眼，上一条到底发出去没。' },
  { dial:1035, name:'深夜空列表', message:'今晚查询成功，待办刚好零条。是时候关电脑了。' },
]
const dial = ref(943)
const tuned = computed(() => stations.find(s => s.dial===dial.value))
const nearest = computed(() => Math.min(...stations.map(s => Math.abs(s.dial-dial.value))))
const wave = computed(() => Array.from({length:201},(_,i) => {
  const step = (i%50 < 24 ? -10 : 10)
  const noise = Math.min(16, nearest.value * 1.2)
  return i + ',' + (step + noise * (Math.sin(i*23+dial.value) + Math.sin(i*11.4)) * .52).toFixed(1)
}).join(' '))
function seek() {
  dial.value = (stations.find(s => s.dial > dial.value) ?? stations[0]).dial
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <clipPath id="tuner-screen"><path d="M411 121 551 99Q560 99 559 113L557 146Q557 159 549 160L413 172Q404 173 405 158L407 129Q407 123 411 121"/></clipPath>
      <radialGradient id="tube-lamp"><stop stop-color="#fff8ae"/><stop offset=".36" :stop-color="tuned?'#83ffae':'#ff9e2b'"/><stop offset="1" stop-color="#ffba3a" stop-opacity="0"/></radialGradient>
    </defs>
    <g clip-path="url(#tuner-screen)">
      <g transform="matrix(1 -.125 -.03 1 402 148)">
        <rect x="0" y="-36" width="166" height="74" fill="#102e26" opacity=".96"/>
        <path v-for="i in 12" :key="i" :d="'M'+i*14+' -35v70'" stroke="#75ff93" opacity=".13"/>
        <path d="M0-18H170M0-4H170M0 10H170M0 24H170" stroke="#75ff93" opacity=".15"/>
        <polyline :points="active?wave:'0,10 18,10 18,-10 43,-10 43,10 68,10 68,-10 93,-10 93,10 118,10 118,-10 143,-10 143,10 168,10 168,-10 193,-10 193,10 211,10'"
          fill="none" :stroke="active && !tuned ? '#ffce75':'#99ffbc'" stroke-width="1.65" class="wave"/>
        <rect y="-38" width="17" height="71" fill="#acfaa8" opacity=".15" class="scanner"/>
      </g>
    </g>
    <circle cx="587" :cy="tuned?130:100" r="18" fill="url(#tube-lamp)" class="twinkle"/>
    <path d="M631 86 631 96" :transform="'rotate('+(dial-980)*1.35+' 631 111)'" stroke="#ffdda0" stroke-width="3.6" stroke-linecap="round"/>
  </svg>
  <div v-if="active" class="instruments">
    <p class="readout">FM {{ (dial/10).toFixed(1) }}  {{ tuned?.name ?? '正在寻台' }}</p>
    <div class="adjust">
      <button type="button" aria-label="调低频率" :disabled="dial===880" @click="dial--">−</button>
      <input v-model.number="dial" type="range" min="880" max="1080" aria-label="调节频率" :aria-valuetext="(dial/10).toFixed(1)+' MHz'"/>
      <button type="button" aria-label="调高频率" :disabled="dial===1080" @click="dial++">+</button>
    </div>
    <p role="status" class="feedback">{{ tuned?.message ?? (nearest < 6 ? '快对上了，用加减号再微调几格。' : '这是台文字收音机。拖动滑杆，波形越齐，离频道越近。') }}</p>
    <button class="go" type="button" @click="seek">搜下一个台</button>
  </div>
</template>

<style scoped>
.wave { animation:signal 1.9s linear infinite; filter:drop-shadow(0 0 3px #8efd9b); }
.scanner { animation:scan 2.1s linear infinite; }
@keyframes signal { to { transform:translateX(-50px); } }
@keyframes scan { from { transform:translateX(-20px); } to { transform:translateX(170px); } }
</style>
