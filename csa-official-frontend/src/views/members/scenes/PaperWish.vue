<script setup lang="ts">
import { ref } from 'vue'
import { useGesture, clamp } from './gesture'
import type { SceneProps } from './index'

const props=defineProps<SceneProps>()
const borrowed='希望下一次提交是绿色的'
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
const {grab}=useGesture(props)
const lift=ref(0)
function send() {
  if(!message.value.trim())message.value=borrowed
  fold()
}
function fly(e:PointerEvent) {
  grab(e,{
    tap:send,
    move:({x,y},start)=>{ lift.value=clamp((start.y-y)+(x-start.x)*.25,0,72) },
    release:()=>{if(lift.value>22)send();lift.value=0},
    cancel:()=>{lift.value=0},
  })
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g fill="#fff4af">
      <path v-for="i in 15" :key="i" :transform="'translate('+(330+i*107%363)+' '+(52+i*61%185)+') scale('+(.27+i%4*.2)+')'"
        d="M0-9Q0 0 6 0Q0 0 0 9Q0 0-6 0Q0 0 0-9" class="twinkle" :style="{animationDelay:-i*.6+'s'}"/>
    </g>
    <path d="M472 240 Q372 176 462 146 T570 122 Q623 108 659 47" fill="none" stroke="#c3774e" stroke-dasharray="1 6" stroke-linecap="round" stroke-width="1.9"/>
    <g v-if="active" class="scene-handle crane" transform="translate(568 122)" @click="send">
      <ellipse cy="-9" rx="71" ry="45" fill="transparent"/>
      <g :key="count" :class="{launch:count}">
        <g class="paper" stroke-linejoin="round" stroke="#fff6d6" stroke-width="1">
          <path d="M-26 1-35-62 4-25 18-4Z" :fill="count?'#f78579':'#ffb955'"/>
          <path d="M-35-62-22-5-12 0Z" fill="#ffecd3"/>
          <path d="M-66 17-24-4 22 9-14 20Z" fill="#c25a3c"/>
          <path d="M-66 17-7-4 17 9Z" :fill="count?'#ff9b7a':'#ffca55'"/>
          <path d="M-25 0 2-22 22 7-11 17Z" fill="#ffebb9"/>
          <path d="M-10 17 2-22 22 7Z" fill="#e97646"/>
          <path d="M-6 14 39-35 49-36 71-20 48-24 22 7Z" :fill="count?'#f86f69':'#ee8f3a'"/>
          <path d="M22 7 48-24 39-35Z" fill="#c6573c"/>
          <path d="M39-35 49-36 71-20 47-28Z" fill="#ffeba9"/>
          <g class="wing">
            <path d="M-21 11-62-38 12 2Z" :fill="count?'#ffa398':'#ffd25d'"/>
            <path d="M-62-38-22 11 5 6Z" :fill="count?'#eb564b':'#fb913f'"/>
            <path d="M-62-38-15 1 12 2Z" fill="#fff3ba"/>
          </g>
        </g>
      </g>
    </g>

    <g v-if="active" class="scene-handle drag mail" @pointerdown="fly" :transform="'translate(483 '+(237-lift)+') rotate(-9)'">
      <rect x="-52" y="-32" width="104" height="64" rx="5" fill="#fff8da" stroke="#cb6d4d" stroke-width="2"/>
      <path d="M-51 29L0-11 51 29Z" fill="#ffe4a6"/>
      <path d="M-51-30L0 9 51-30Z" fill="#fef1bd" stroke="#bd603f" stroke-width="1.5"/>
      <circle r="10" cy="6" fill="#ca4f39" stroke="#ffbd7f" stroke-width="2"/>
      <path d="M-5 5L5 1 2 11 0 7Z" fill="#fff0ac"/>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p>点纸鹤或上抛信封。留空会借一句。</p>
    <form class="choices" @submit.prevent="fold">
      <input v-model="message" type="text" aria-label="给纸鹤的话" maxlength="28" autocomplete="off" placeholder="明天记得吃早饭"/>
      <button class="go" type="submit" :disabled="!message.trim()">放飞</button>
    </form>
    <p class="feedback" role="status">{{ count ? '第 '+count+' 只，带走了「'+sent+'」' : '写不出来的话，借你一句我的。' }}</p>
    <div class="choices">
      <button type="button" @click="message=borrowed">借一句</button>
      <button v-if="count" type="button" @click="sent=''; count=0; message=''">清空便签</button>
    </div>
  </div>
</template>

<style scoped>
.profile .instruments input[type=text] { min-width:0; flex:1 1 10em; font-size:1rem; border:0; background:#fffae4; border-bottom:2px solid #b45831; color:#522b21; border-radius:.4rem; padding:.7rem; }
input::placeholder { color:#755548; }
.launch { animation:send-note 1.6s cubic-bezier(.24,.63,.48,1) both; }
.wing { transform-origin:0 2px; animation:flap 2.3s ease-in-out infinite alternate; }
.launch .wing { animation-duration:1.5s; }
.paper { filter:drop-shadow(2px 5px 3px #9b342239); }
.mail { filter:drop-shadow(2px 4px 2px #96351a59); }
.crane:hover .paper,.mail:hover { filter:drop-shadow(2px 6px 4px #a439256b); }
@keyframes flap { to { transform:scaleY(.48) skewX(10deg); } }
@keyframes send-note {
  0% { transform:translate(-85px,110px) scale(.25); }
  25% { transform:translate(-139px,57px) rotate(-12deg) scale(.65); }
  70% { transform:translate(-55px,4px) rotate(7deg) scale(.86); }
  100% { transform:none; }
}
</style>
