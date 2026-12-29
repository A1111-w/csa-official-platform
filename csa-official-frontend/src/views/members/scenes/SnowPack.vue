<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SceneProps } from './index'

defineProps<SceneProps>()
const gear = [
  { label:'羽绒服', size:3, heat:6 }, { label:'热可可', size:2, heat:3 },
  { label:'绒帽', size:1, heat:2 }, { label:'暖贴', size:1, heat:2 },
]
// Equipment markers follow the ledges below the flag.
const markers = [[385,274],[456,244],[522,282],[586,227]]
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
        :style="{animationDuration:(4+i%7*.8)+'s',animationDelay:-i*.72+'s','--rest-y':(i*71%334+16)+'px'}"/>
    </g>
    <g v-if="active" fill="none" stroke="#b73411" stroke-width="2.8" stroke-linecap="round">
      <path d="M720 288Q556 281 652 247T610 206L560 164" stroke-dasharray="4 7" opacity=".65"/>
      <path d="M720 288Q556 281 652 247T610 206L560 164" pathLength="100" stroke-dasharray="100"
        :stroke-dashoffset="space>5?100:Math.max(0,100-warmth*10)" class="progress"/>
    </g>
    <g v-if="reached" transform="translate(568 125)" stroke="#ffdb64" stroke-width="3.2" stroke-linecap="round">
      <g class="twinkle">
        <path v-for="i in 11" :key="i" d="M0-20V-32" :transform="'rotate('+i*360/11+')'"/>
      </g>
    </g>
    <path class="flag" d="M566 123Q578 122 587 129L602 132 565 136Z" fill="#f04c17"/>
    <g v-if="active" transform="translate(481 183)">
      <g v-for="i in 5" :key="i" :transform="'translate('+(i-1)*22+' 0)'">
        <path d="M0 0 19-2 19 7 0 9Z" :fill="i<=space?space>5?'#b43732':'#fb7a24':'#385067'" stroke="#ffffffbd" stroke-width=".8"/>
      </g>
    </g>

    <g v-if="active" class="mountain-kit">
      <g v-for="(item,i) in gear" :key="item.label" :transform="'translate('+markers[i].join(' ')+')'"
        class="scene-handle backpack-item" :data-packed="packed.includes(i)" @click="pack(i)">
        <circle r="32" fill="transparent"/>
        <g class="marker">
          <g v-if="i===0" stroke="#ffe1c4" stroke-linejoin="round">
            <path d="M-5-14L-16-8-20 7-12 10-9 0-9 14H9V0L12 10 20 7 16-8 5-14Q0-7-5-14" fill="#ff7850"/>
            <path d="M0-10V13M-9-4H9M-9 3H9M-9 9H9"/>
          </g>
          <g v-else-if="i===1">
            <path d="M8-6H16Q22 6 7 7" stroke="#fee88e" stroke-width="4" fill="none"/>
            <path d="M-13-7H10V10Q0 16-13 10Z" fill="#ffd98c"/>
            <ellipse cx="-1" cy="-7" rx="11" ry="3" fill="#8b4729" stroke="#ffe7ab"/>
            <path d="M-4-9q-3-4 0-7M3-9q-4-4-1-7" stroke="white" fill="none"/>
          </g>
          <g v-else-if="i===2">
            <circle cy="-13" r="4.5" fill="#fff4dc"/>
            <path d="M-15 8Q-13-10 0-11T15 8Z" fill="#8fe7eb"/>
            <rect x="-17" y="5" width="34" height="8" rx="3" fill="#fff0cf"/>
          </g>
          <g v-else>
            <rect x="-14" y="-12" width="28" height="24" rx="4" fill="#ffede3"/>
            <path d="M0 8C-14-1-4-9-1-3Q0-8-1-10Q15 5 0 8" fill="#f46a42"/>
          </g>
        </g>
        <text class="overlight" y="25" text-anchor="middle" font-size="13" fill="#fff" stroke="#163953" stroke-width="3.2" paint-order="stroke" font-weight="700">{{ item.label }}</text>
        <g v-if="packed.includes(i)" transform="translate(11 -12)">
          <circle r="7.8" fill="#b3371a" stroke="#ffde98" stroke-width="1.2"/>
          <path d="M-4 0l3 3 5-6" stroke="#fff4a1" stroke-width="1.85" fill="none"/>
        </g>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p>点装备取放。用 5 格凑 10 点暖意。</p>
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
.still .snow { animation:none; transform:translateY(var(--rest-y)); opacity:.75; }
@keyframes snow { 0% { opacity:0; } 12% { opacity:.95; } 40% { transform:translate(-51px,157px); } 72% { transform:translate(-66px,265px); } 100% { opacity:0; transform:translate(-147px,366px); } }
.progress { transition:stroke-dashoffset .58s; }
.marker { transform:scale(.79); filter:drop-shadow(0 0 1px #173141) drop-shadow(1px 1.5px 1.5px #0d203cbb); transition:transform .16s; }
.backpack-item:is(:hover,[data-packed=true]) .marker { transform:scale(1); }
.flag { transform-origin:566px 124px; animation:wind 1.7s ease-in-out infinite alternate; }
@keyframes wind { to { transform:skewY(-6deg) scaleX(.88); } }
</style>
