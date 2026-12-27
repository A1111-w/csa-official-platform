<script setup lang="ts">
import { computed, ref } from 'vue'
import { lanterns } from '@/art/landscapes'
import { useGesture, clamp } from './gesture'
import type { SceneProps } from './index'

const props=defineProps<SceneProps>()
const low = ref(1)
const high = ref(31)
const choice = ref(16)
const secret = () => 1 + Math.floor(Math.random()*31)
const target = ref(secret())
const count = ref(0)
const win = ref(false)
const history = ref<string[]>([])
const end = computed(() => win.value || count.value === 5)
const seen = computed(() => win.value ? 5 : count.value)
const hint = computed(() => {
  if (win.value) return '就是 ' + target.value + '！用了 ' + count.value + ' 次，山顶的灯替你留着。'
  if (end.value) return '我藏的是 ' + target.value + '。下回每次从正中间猜，五次一定够。'
  return history.value.length ? history.value.join('  ·  ') : '拖灯笼选数，点山顶小亭猜数。1 到 31，五次机会。'
})
function guess() {
  if (end.value) return
  count.value++
  const n = choice.value
  win.value = n === target.value
  if (win.value) return
  history.value.push(n + (n < target.value ? ' 小了' : ' 大了'))
  if (n < target.value) low.value = n + 1
  else high.value = n - 1
  choice.value = Math.floor((low.value + high.value) / 2)
}
function restart() {
  low.value = 1
  high.value = 31
  choice.value = 16
  count.value = 0
  history.value = []
  target.value = secret()
  win.value = false
}
const {grab}=useGesture(props)
const lampX=computed(()=>low.value===high.value?461:385+(choice.value-low.value)/(high.value-low.value)*152)
function choose(e:PointerEvent){
  const initial=choice.value
  const follow=({x}:{x:number})=>{ choice.value=clamp(Math.round(low.value+(x-385)/152*(high.value-low.value)),low.value,high.value) }
  grab(e,{horizontal:true,start:follow,move:follow,cancel:()=>{choice.value=initial}})
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <radialGradient id="lantern-glow"><stop stop-color="#ffffbe" stop-opacity=".96"/><stop offset=".28" stop-color="#ffc328" stop-opacity=".54"/><stop offset="1" stop-color="#ed7820" stop-opacity="0"/></radialGradient>
    </defs>
    <g v-for="(pos,i) in lanterns" :key="i" :transform="'translate('+pos.join(' ')+')'">
      <circle :r="seen>i?37:19" fill="url(#lantern-glow)" :class="{twinkle:seen<=i}" :style="{animationDelay:-i*.58+'s'}"/>
      <path v-if="seen>i" d="M0-22Q1-1 13 0Q1 1 0 22Q-1 1-13 0Q-1-1 0-22" fill="#fffacc"/>
    </g>
    <circle v-if="win" cx="608" cy="134" r="88" fill="url(#lantern-glow)" class="twinkle"/>
    <g fill="#fffad2">
      <circle v-for="i in 28" :key="i" class="firefly" :cx="289+i*137%408" :cy="142+i*61%173"
        :r=".7+i%4*.35" :style="{animationDelay:-i*1.82+'s',animationDuration:(4+i%6)+'s'}"/>
    </g>
    <path class="comet" d="m392 50-51 19" stroke="#fff6cc" stroke-linecap="round" stroke-width="1.4"/>

    <g v-if="active">
      <g class="scene-handle cabin" @click="end?restart():guess()">
        <rect x="525" y="35" width="156" height="128" fill="transparent"/>
        <rect x="555" y="91" width="100" height="39" rx="6" fill="#45291b" stroke="#f6d195" stroke-width="1.6"/>
        <text x="605" y="117" fill="#ffe8aa" font-size="18" font-weight="700" text-anchor="middle">{{end?'再来':'猜 '+choice}}</text>
      </g>
      <g v-if="!end" class="scene-handle track trail-range" @pointerdown="choose">
        <rect x="352" y="191" width="218" height="89" rx="18" fill="transparent"/>
        <path d="M361 214Q461 225 561 214" stroke="#2f1e17" stroke-width="4.5" fill="none"/>
        <path d="M361 213Q461 224 561 213" stroke="#e7ba72" stroke-width="1.6" fill="none"/>
        <g v-for="(n,i) in [low,high]" :key="i" :transform="'translate('+(i?551:371)+' 202)'">
          <rect x="-15" y="-13" width="30" height="24" rx="6" fill="#493225" stroke="#ecb468"/>
          <text y="4.5" fill="#ffedb2" font-weight="700" font-size="15" text-anchor="middle">{{n}}</text>
        </g>
        <g :transform="'translate('+lampX+' 244)'">
          <circle r="37" fill="url(#lantern-glow)"/>
          <path d="M0-28V-18M0 18V31M-4 25L-6 33M4 25L6 33" stroke="#efa85a" stroke-width="2.2"/>
          <rect x="-10" y="-20" width="20" height="41" rx="2" fill="#7b391f" stroke="#ffc464" stroke-width="1.5"/>
          <ellipse rx="24" ry="18" fill="#ac3516" stroke="#ffbd57" stroke-width="2"/>
          <path d="M-8-17C-21-15-21 15-8 17M8-17C21-15 21 15 8 17" fill="none" stroke="#ff8145" stroke-width="1.7"/>
          <text y="6" font-weight="700" font-size="17" text-anchor="middle" fill="#fffbd6">{{ choice }}</text>
        </g>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p class="feedback" role="status">{{ hint }}</p>
    <div v-if="!end" class="adjust">
        <span>{{ low }}</span>
        <input v-model.number="choice" type="range" aria-label="选择要猜的数" :min="low" :max="high" :disabled="low===high" />
        <span>{{ high }}</span>
    </div>
    <div class="choices">
      <button class="go" type="button" @click="end?restart():guess()">{{ end?'再藏一个数':'猜 '+choice }}</button>
      <span v-if="!end">还剩 {{ 5-count }} 次</span>
    </div>
  </div>
</template>

<style scoped>
.firefly { animation:firefly 6s ease-in-out infinite; filter:drop-shadow(0 0 3px #ffe032); }
@keyframes firefly { 0%,100% { opacity:.08; } 35% { transform:translate(14px,-22px); opacity:1; } 65% { transform:translate(-6px,-35px); opacity:.54; } }
.comet { stroke-dasharray:56; stroke-dashoffset:56; animation:comet 7s linear infinite; }
@keyframes comet { 0%,63%,100% { opacity:0; } 63% { transform:translate(70px,-26px); stroke-dashoffset:56; } 70% { opacity:.86; stroke-dashoffset:0; } 77% { transform:translate(-70px,26px); stroke-dashoffset:-56; opacity:0; } }
</style>
