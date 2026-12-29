<script setup lang="ts">
import { computed, ref } from 'vue'
import { clamp, turn, useGesture } from './gesture'
import type { SceneProps } from './index'

const props=defineProps<SceneProps>()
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
const aerialBase=[459,79]
const tip=computed(()=>[425-(dial.value-880)*.304,61-(dial.value-880)*.143])
// Brass sockets on the top row have unequal spacing in perspective.
const sockets=[[470,198],[523,197],[580,195],[616,194],[653,194]]
const aerial=computed(()=>'M'+aerialBase.join(' ')+'L'+tip.value.join(' '))
const {grab}=useGesture(props)
function snap() {
  const found=stations.find(s=>Math.abs(s.dial-dial.value)<3)
  if(found)dial.value=found.dial
}
function twist(event:PointerEvent){
  const initial=dial.value
  let angle=0, value=initial, linear=false
  grab(event,{
    start:({x,y})=>{
      angle=Math.atan2(y-111,x-631)
      linear=Math.hypot(x-631,y-111)<10
    },
    move:({x,y},origin)=>{
      if(linear){
        dial.value=clamp(Math.round(initial+(x-origin.x-y+origin.y)*1.4),880,1080)
        return
      }
      const current=Math.atan2(y-111,x-631)
      value=clamp(value+turn(angle,current)*180/Math.PI/1.35,880,1080)
      angle=current
      dial.value=Math.round(value)
    },
    tap:seek,
    release:snap,
    cancel:()=>{dial.value=initial},
  })
}
function scan(event:PointerEvent){
  const initial=dial.value
  const set=({x}:{x:number})=>{dial.value=clamp(Math.round(880+(x-410)*200/143),880,1080)}
  grab(event,{horizontal:true,start:set,move:set,release:snap,cancel:()=>{dial.value=initial}})
}
function extend(event:PointerEvent){
  const initial=dial.value
  grab(event,{
    horizontal:true,
    move:({x},origin)=>{dial.value=clamp(Math.round(initial+(origin.x-x)/.304),880,1080)},
    tap:seek,
    release:snap,
    cancel:()=>{dial.value=initial},
  })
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
    <g v-if="active">
      <g class="scene-handle track antenna" stroke-linecap="round" @pointerdown="extend">
        <path :d="aerial" stroke="transparent" stroke-width="38"/>
        <path :d="aerial" stroke="#49281e" stroke-width="3.7"/>
        <path :d="aerial" stroke="#ecc894" stroke-width="1.3"/>
        <path d="M459 79L437 68" stroke="#7f482c" stroke-width="5"/>
        <path d="M459 78L437 67" stroke="#ebb469" stroke-width="2.8"/>
        <circle :cx="aerialBase[0]" :cy="aerialBase[1]" r="4.3" fill="#da9956" stroke="#704226" stroke-width="2"/>
        <circle :cx="tip[0]" :cy="tip[1]" r="4.5" :fill="tuned?'#aaffe0':'#ffbd5e'" stroke="#4c3022" stroke-width="1.8"/>
        <circle :cx="tip[0]-2" :cy="tip[1]-2" r="2" fill="#fffaeb"/>
      </g>
      <path :transform="'translate('+(410+.715*(dial-880))+' '+(147-.09*(dial-880))+')'" d="M0 -20V20" stroke="#ffe9a9" stroke-width="1.6"/>
      <path class="scene-handle track receiver" fill="transparent" d="M404 117L562 94V161L401 178Z" @pointerdown="scan"/>
      <circle class="scene-handle drag dial" cx="631" cy="111" r="41" fill="transparent" @pointerdown="twist"/>
      <g v-for="(label,i) in ['1','2','3','−','+']" :key="label" class="scene-handle preset"
        :transform="'translate('+sockets[i].join(' ')+')'" @click="dial=i<3?stations[i].dial:clamp(dial+(i===3?-1:1),880,1080)">
        <rect :x="i<2?-25:-18" y="-20" :width="i<2?50:36" height="40" fill="transparent"/>
        <circle r="14" :class="{overlight:i>=3||tuned!==stations[i]}" fill="url(#tube-lamp)"/>
        <text y="3.5" text-anchor="middle" fill="#ffe7b4" stroke="#21140c" stroke-width="2.3"
          paint-order="stroke" font-size="11" font-family="Arial,sans-serif" font-weight="700">{{ label }}</text>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p class="readout">FM {{ (dial/10).toFixed(1) }}  {{ tuned?.name ?? '正在寻台' }}</p>
    <div class="adjust">
      <button type="button" aria-label="调低频率" :disabled="dial===880" @click="dial--">−</button>
      <input v-model.number="dial" type="range" min="880" max="1080" aria-label="调节频率" :aria-valuetext="(dial/10).toFixed(1)+' MHz'"/>
      <button type="button" aria-label="调高频率" :disabled="dial===1080" @click="dial++">+</button>
    </div>
    <p role="status" class="feedback">{{ tuned?.message ?? (nearest < 6 ? '快对上了，用加减号再微调几格。' : '拉天线或转旋钮调频，点插孔上的 1、2、3 选台。') }}</p>
    <button class="go" type="button" @click="seek">搜下一个台</button>
  </div>
</template>

<style scoped>
.antenna:hover circle { stroke:#fff6bf; }
.wave { animation:signal 1.9s linear infinite; filter:drop-shadow(0 0 3px #8efd9b); }
.scanner { animation:scan 2.1s linear infinite; }
@keyframes signal { to { transform:translateX(-50px); } }
@keyframes scan { from { transform:translateX(-20px); } to { transform:translateX(170px); } }
</style>
