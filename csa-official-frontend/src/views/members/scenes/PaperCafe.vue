<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SceneProps } from './index'

defineProps<SceneProps>()
const bases = ['乌龙','牛奶','美式']
const extras = ['桂花','薄荷','柠檬']
const drinks = [
  ['秋天第一排','薄荷晚自习','放学去看海'],
  ['月亮请假了','绿野漫游','柠檬奶酪云'],
  ['桂花开工啦','早八续命水','周五气泡美式'],
]
const base = ref(0)
const extra = ref(0)
const served = ref(false)
const cup = computed(() => drinks[base.value][extra.value])
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g transform="translate(453 129)">
      <circle r="20" fill="#ffdc59" opacity=".34" class="twinkle"/>
      <circle r="4" fill="#fff7b6"/>
    </g>
    <path v-for="i in 5" :key="i" :d="'M'+(493+i*9)+' 65q-9-14 2-22t-2-26'" fill="none" class="steam"
      stroke="#fff8cc" stroke-width="2" stroke-linecap="round" :style="{animationDelay:-i*.76+'s'}"/>
    <g v-if="served" transform="translate(536 217) rotate(-6)">
      <g class="order">
        <ellipse cy="60" rx="83" ry="12" fill="#32211c" opacity=".4"/>
        <path d="M42-29h27Q98 0 49 22H38" stroke="#653310" stroke-width="19" fill="none"/>
        <path d="M42-29h27Q98 0 49 22H38" stroke="#fff1b7" stroke-width="13" fill="none"/>
        <path d="M-56-54H56L43 46Q4 65-43 46Z" fill="#ff7954" stroke="#ffe7a9" stroke-width="6"/>
        <path d="M-49-20Q0-6 49-20L44 26Q0 44-45 26Z" fill="#fff3ce"/>
        <path d="M0 21Q-32-1-12-5Q-6-7 0-1Q6-7 12-5Q32-1 0 21" fill="#f65140"/>
        <ellipse cy="-54" rx="56" ry="14" :fill="['#ba5e22','#fffaf5','#643220'][base]" stroke="#ffe7a9" stroke-width="5"/>
        <g v-if="extra===0" fill="#ffce44">
          <path v-for="i in 8" :key="i" :transform="'translate('+(i*19%72-36)+' '+(-61+i*31%14)+')'" d="M0-4Q4-7 5-2Q10 0 6 4Q4 8 0 4Q-6 7-4 1Q-8-4 0-4"/>
        </g>
        <path v-else-if="extra===1" d="M10-54Q-12-91-30-71Q-18-48 10-54Q29-51 33-80Q10-78 10-54" fill="#68b64c" stroke="#28634b" stroke-width="2"/>
        <g v-else transform="translate(33 -65) rotate(18)">
          <circle r="22" fill="#ffcb28" stroke="#ffe983" stroke-width="5"/><path v-for="i in 4" :key="i" d="M-21 0H21" stroke="#fffdd0" :transform="'rotate('+i*45+')'" stroke-width="2"/>
        </g>
      </g>
      <g v-for="i in 28" :key="i" :transform="'rotate('+i*137+')'">
        <path d="M0 0h4v9H0Z" :fill="['#fffcb9','#ff7162','#4bd8b9'][i%3]" class="confetti" :style="{animationDelay:i%5*.075+'s'}"/>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p>今天我值班。挑个杯底，再加点喜欢的味道。</p>
    <div class="choices" role="group" aria-label="杯底">
      <button v-for="(name,i) in bases" :key="name" type="button" :aria-pressed="base===i" @click="base=i;served=false">{{ name }}</button>
    </div>
    <div class="choices" role="group" aria-label="加料">
      <button v-for="(name,i) in extras" :key="name" type="button" :aria-pressed="extra===i" @click="extra=i;served=false">{{ name }}</button>
    </div>
    <button type="button" class="go" @click="served=!served">{{ served?'再调一杯':'出杯' }}</button>
    <p class="feedback" role="status">{{ served?'「'+cup+'」做好了，趁灵感还在，快画第一张草图吧。':extras[extra]+' + '+bases[base]+'，看看这杯叫什么？' }}</p>
  </div>
</template>

<style scoped>
.steam { animation:steam 3.8s ease-out infinite; opacity:0; stroke-dasharray:15 25; }
.order { filter:drop-shadow(2px 8px 8px #28100b55); animation:serve .54s ease-out; }
.confetti { opacity:0; animation:burst 1.3s ease-out; }
@keyframes steam { 5% { opacity:0; } 35% { opacity:.75; } 100% { stroke-dashoffset:-35; transform:translate(10px,-47px); opacity:0; } }
@keyframes serve { 0% { transform:translateY(30px) scale(.4); } 70% { transform:translateY(-9px) scale(1.04); } }
@keyframes burst { 0% { opacity:0; transform:translateY(-48px); } 14% { opacity:1; } 100% { opacity:0; transform:translateY(-155px) rotate(250deg); } }
</style>
