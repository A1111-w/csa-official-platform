<script setup lang="ts">
import { ref } from 'vue'
import type { SceneProps } from './index'

defineProps<SceneProps>()
const message = ref('')
const sent = ref('')
const count = ref(0)
function fold() {
  const text = message.value.trim()
  if (!text) return
  sent.value = text
  message.value = ''
  count.value++
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g fill="#fff4af">
      <path v-for="i in 15" :key="i" :transform="'translate('+(330+i*107%363)+' '+(52+i*61%185)+') scale('+(.27+i%4*.2)+')'"
        d="M0-9Q0 0 6 0Q0 0 0 9Q0 0-6 0Q0 0 0-9" class="twinkle" :style="{animationDelay:-i*.6+'s'}"/>
    </g>
    <path d="M428 238 Q360 180 432 155 T558 116 Q598 100 637 44" fill="none" stroke="#fff3d5" stroke-dasharray="2 6" opacity=".75" stroke-width="1.5"/>
    <g :key="count" :class="count?'launch':'drift'">
      <g class="paper" stroke-linejoin="round" stroke="#fff1dc" stroke-width=".65">
        <path d="M-46-1-12 5 12-4 28-22 40-19 30-17 19 10-7 15Z" :fill="count?'#b04048':'#e2a173'"/>
        <path d="M-11 7-19-25 12-4Z" :fill="count?'#fa9ca0':'#fff2c6'"/>
        <path d="M-11 7 12-4 19 10-7 15Z" fill="#ffe5bf"/>
        <path class="wing" d="M-12 6-28-28 12-4Z" :fill="count?'#f67278':'#fff9e8'"/>
        <path d="M-11 6-7 15 12-4Z" :fill="count?'#f78e74':'#fcd996'"/>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p>想留给明天的自己一句什么话？只在这一页折成纸鹤。</p>
    <form class="choices" @submit.prevent="fold">
      <input v-model="message" type="text" aria-label="给纸鹤的话" maxlength="28" autocomplete="off" placeholder="明天记得吃早饭"/>
      <button class="go" type="submit" :disabled="!message.trim()">放飞</button>
    </form>
    <p class="feedback" role="status">{{ count ? '第 '+count+' 只，带走了「'+sent+'」' : '写不出来的话，借你一句我的。' }}</p>
    <div class="choices">
      <button type="button" @click="message='希望下一次提交是绿色的'">借一句</button>
      <button v-if="count" type="button" @click="sent=''; count=0; message=''">清空便签</button>
    </div>
  </div>
</template>

<style scoped>
.profile .instruments input[type=text] { min-width:0; flex:1 1 10em; font-size:1rem; border:0; background:#fffae4; border-bottom:2px solid #b45831; color:#522b21; border-radius:.4rem; padding:.7rem; }
input::placeholder { color:#755548; }
.drift { transform:translate(407px,160px) rotate(-8deg) scale(.65); animation:float-crane 5s ease-in-out infinite alternate; }
.launch { transform:translate(620px,59px) scale(.6); animation:send-note 2.6s cubic-bezier(.24,.63,.48,1) both; }
.wing { transform-origin:0 2px; animation:flap 2.3s ease-in-out infinite alternate; }
.launch .wing { animation-duration:.6s; }
.paper { filter:drop-shadow(2px 5px 3px #9b342239); }
@keyframes float-crane { to { transform:translate(427px,138px) rotate(4deg) scale(.7); } }
@keyframes flap { to { transform:scaleY(.48) skewX(10deg); } }
@keyframes send-note {
  0% { transform:translate(430px,235px) scale(.28); }
  25% { transform:translate(397px,176px) rotate(-15deg) scale(1.13); }
  64% { transform:translate(501px,139px) rotate(9deg) scale(.87); }
  100% { transform:translate(620px,59px) scale(.6); }
}
</style>
