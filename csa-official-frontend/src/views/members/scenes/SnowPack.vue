<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SceneProps } from './index'

defineProps<SceneProps>()
const gear = [
  { label:'羽绒服', size:3, heat:6 }, { label:'热可可', size:2, heat:3 },
  { label:'绒帽', size:1, heat:2 }, { label:'暖贴', size:1, heat:2 },
]
const packed = ref<number[]>([])
const space = computed(() => packed.value.reduce((sum,i) => sum + gear[i].size,0))
const warmth = computed(() => packed.value.reduce((sum,i) => sum + gear[i].heat,0))
const reached = computed(() => space.value <= 5 && warmth.value >= 10)
function pack(i: number) {
  packed.value = packed.value.includes(i) ? packed.value.filter(n => n!==i) : [...packed.value,i]
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g fill="#fff">
      <circle v-for="i in 64" :key="i" class="snow" :cx="300+i*113%568" cy="-6" :r=".75+i%5*.38"
        :style="{animationDuration:(4+i%7*.8)+'s',animationDelay:-i*.72+'s'}"/>
    </g>
    <g v-if="active" fill="none" stroke="#b73411" stroke-width="2.8" stroke-linecap="round">
      <path d="M720 288Q556 281 652 247T610 206L560 164" stroke-dasharray="4 7" opacity=".65"/>
      <path d="M720 288Q556 281 652 247T610 206L560 164" pathLength="100" stroke-dasharray="100"
        :stroke-dashoffset="space>5?100:Math.max(0,100-warmth*10)" class="progress"/>
    </g>
    <g v-if="reached" transform="translate(568 125)" stroke="#ffdb64" stroke-width="3.2" stroke-linecap="round">
      <path v-for="i in 11" :key="i" d="M0-20V-32" :transform="'rotate('+i*360/11+')'" class="twinkle"/>
    </g>
    <path class="flag" d="M566 123Q578 122 587 129L602 132 565 136Z" fill="#f04c17"/>
    <g v-if="active" transform="translate(481 183)">
      <g v-for="i in 5" :key="i" :transform="'translate('+(i-1)*22+' 0)'">
        <path d="M0 0 19-2 19 7 0 9Z" :fill="i<=space?space>5?'#b43732':'#fb7a24':'#385067'" stroke="#ffffffbd" stroke-width=".8"/>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p>背包只有 5 格。保暖值凑到 10，旗子就亮了。</p>
    <div class="pack">
      <button v-for="(item,i) in gear" :key="item.label" type="button" :aria-pressed="packed.includes(i)" @click="pack(i)">
        {{ item.label }}<small>{{ item.size }} 格 · 暖 +{{ item.heat }}</small>
      </button>
    </div>
    <p role="status" class="feedback">
      {{ space }}/5 格 · 保暖 {{ warmth }}  {{ reached ? '登顶！可可留着下山喝。' : space>5 ? '多了 '+(space-5)+' 格，再点物品就能拿掉。' : space===5?'背包满了，换件试试？':'还差 '+(10-warmth)+' 点暖意。' }}
    </p>
  </div>
</template>

<style scoped>
.pack { display:grid; grid-template-columns:1fr 1fr; gap:.52rem; }
.pack button { display:grid; gap:0; }
.pack small { color:inherit; font-weight:400; }
.snow { animation:snow 5s linear infinite; }
@keyframes snow { 0% { opacity:0; } 12% { opacity:.95; } 40% { transform:translate(-51px,157px); } 72% { transform:translate(-66px,265px); } 100% { opacity:0; transform:translate(-147px,366px); } }
.progress { transition:stroke-dashoffset .58s; }
.flag { transform-origin:566px 124px; animation:wind 1.7s ease-in-out infinite alternate; }
@keyframes wind { to { transform:skewY(-6deg) scaleX(.88); } }
</style>
