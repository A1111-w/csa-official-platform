<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SceneProps } from './index'

defineProps<SceneProps>()
const points = [[579,283],[636,241],[687,218],[626,194],[594,181]]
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
  return history.value.length ? history.value.join('  ·  ') : '我藏了一个 1 到 31 的整数。五次机会，从哪里开始猜？'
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
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <radialGradient id="lantern-glow"><stop stop-color="#ffffbe" stop-opacity=".96"/><stop offset=".28" stop-color="#ffc328" stop-opacity=".54"/><stop offset="1" stop-color="#ed7820" stop-opacity="0"/></radialGradient>
    </defs>
    <g v-for="(pos,i) in points" :key="i" :transform="'translate('+pos.join(' ')+')'">
      <circle :r="seen>i?37:19" fill="url(#lantern-glow)" :class="{twinkle:seen<=i}" :style="{animationDelay:-i*.58+'s'}"/>
      <path v-if="seen>i" d="M0-22Q1-1 13 0Q1 1 0 22Q-1 1-13 0Q-1-1 0-22" fill="#fffacc"/>
    </g>
    <circle v-if="win" cx="608" cy="134" r="88" fill="url(#lantern-glow)" class="twinkle"/>
    <g fill="#fffad2">
      <circle v-for="i in 28" :key="i" class="firefly" :cx="289+i*137%408" :cy="142+i*61%173"
        :r=".7+i%4*.35" :style="{animationDelay:-i*1.82+'s',animationDuration:(4+i%6)+'s'}"/>
    </g>
    <path class="comet" d="m392 50-51 19" stroke="#fff6cc" stroke-linecap="round" stroke-width="1.4"/>
  </svg>
  <div v-if="active" class="instruments">
    <p class="feedback" role="status">{{ hint }}</p>
    <template v-if="!end">
      <div class="adjust">
        <span>{{ low }}</span>
        <input v-model.number="choice" type="range" aria-label="选择要猜的数" :min="low" :max="high" :disabled="low===high" />
        <span>{{ high }}</span>
      </div>
      <div class="choices"><button class="go" type="button" @click="guess">猜 {{ choice }}</button><span>还剩 {{ 5-count }} 次</span></div>
    </template>
    <button v-else class="go" type="button" @click="restart">再藏一个数</button>
  </div>
</template>

<style scoped>
.firefly { animation:firefly 6s ease-in-out infinite; filter:drop-shadow(0 0 3px #ffe032); }
@keyframes firefly { 0%,100% { opacity:.08; } 35% { transform:translate(14px,-22px); opacity:1; } 65% { transform:translate(-6px,-35px); opacity:.54; } }
.comet { stroke-dasharray:56; stroke-dashoffset:56; animation:comet 7s linear infinite; }
@keyframes comet { 0%,63%,100% { opacity:0; } 63% { transform:translate(70px,-26px); stroke-dashoffset:56; } 70% { opacity:.86; stroke-dashoffset:0; } 77% { transform:translate(-70px,26px); stroke-dashoffset:-56; opacity:0; } }
</style>
