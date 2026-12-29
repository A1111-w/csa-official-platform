<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGardenRain } from './garden-rain'
import { useGesture, clamp } from './gesture'
import type { SceneProps } from './index'
import { useSound, rainBed } from './sound'

const props = defineProps<SceneProps>()
const level = ref(1)
const on = ref(false)
const pending = ref(false)
const muted = ref(false)
const rain = ['毛毛雨','檐下雨','大阵雨']
const notes = ['不用跑，慢慢看水面。','我在连廊这头等你。','先躲会儿吧，刚好能看雨打荷叶。']
let tune: ReturnType<typeof rainBed> | undefined
const audio = useSound(props, () => {
  tune = undefined
  on.value = false
  pending.value = false
})
watch(level, value => tune?.(value))
async function toggle() {
  if (on.value || pending.value) { audio.stop(); return }
  muted.value = false
  pending.value = true
  try {
    const ctx = await audio.start()
    if (!ctx) return
    tune = rainBed(ctx)
    tune(level.value)
    on.value = true
  } catch {
    audio.stop()
    muted.value = true
  } finally { pending.value = false }
}
const {grab,cancel}=useGesture(props)
// The desktop controls cover the western shore. On a phone that water is exposed.
const eastBank='M260 130Q285 182 345 204T442 259Q435 312 319 360H260Z'
const westBank='M0 125Q120 112 260 130V360H0Z'
const {stage,sheet,running,enabled,economical,disturb,cancelAfter}=useGardenRain(props,level,eastBank+westBank)
const streaks=computed(()=>running.value?5:(economical&&enabled.value?[13,27,49]:[29,73,139])[level.value])
const ripples=ref<{x:number,y:number,id:number}[]>([])
let waveId=0
function splash(event:PointerEvent){
  const initial=level.value, startId=waveId, before=ripples.value
  let prev={x:0,y:0}
  function ripple({x,y}:{x:number,y:number}){
    if(Math.hypot(x-prev.x,y-prev.y)<18)return
    prev={x,y}
    disturb(x,y,waveId+1)
    ripples.value=[...ripples.value.slice(-5),{x,y,id:++waveId}]
  }
  grab(event,{
    horizontal:true,
    start:ripple,
    move:(point,origin)=>{
      ripple(point)
      level.value=clamp(initial+Math.round((point.x-origin.x)/51),0,2)
    },
    tap:()=>{level.value=(level.value+1)%3},
    cancel:()=>{level.value=initial;cancelAfter(startId);ripples.value=before;waveId=startId},
  })
}
</script>

<template>
  <svg ref="stage" class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <clipPath id="garden-pond"><path :d="eastBank"/><path :d="westBank"/></clipPath>
      <radialGradient id="garden-light">
        <stop stop-color="#fffbe3"/><stop offset=".16" stop-color="#fff1b1" stop-opacity=".86"/>
        <stop offset=".48" stop-color="#ffca71" stop-opacity=".21"/><stop offset="1" stop-color="#ffad5c" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="rain-streak" x2="0" y2="1">
        <stop stop-color="#ddffff" stop-opacity="0"/><stop offset="1" stop-color="#ddffff" stop-opacity=".82"/>
      </linearGradient>
    </defs>
    <rect width="720" height="360" :fill="level===0?'#ffdd9a':'#0d2140'" :opacity="[.085,0,.25][level]"/>
    <foreignObject v-if="active" width="720" height="360" pointer-events="none">
      <canvas ref="sheet" class="garden-weather" width="1" height="1"/>
    </foreignObject>
    <g v-for="i in streaks" :key="i" :transform="'translate('+(80+i*137%718)+' 0)'">
      <path class="rain" :d="'M0-26l-4 '+[10,16,25][level]" stroke="url(#rain-streak)" :stroke-width=".48+i%3*.22"
        :style="{animationDelay:-i*.173+'s',animationDuration:([1.83,1.15,.77][level]+i%4*.09)+'s','--rest-y':(i*47%332+24)+'px'}"/>
    </g>
    <g v-for="i in (running?0:12)" :key="'drop'+i" :transform="'translate('+(117+i*59%252)+' '+(153+i*37%149)+')'">
      <ellipse class="ripple" rx="25" ry="6" stroke="#d2fff5" stroke-width=".88" fill="none"
        :style="{animationDelay:-i*1.63+'s',animationDuration:([4.1,3.2,2.1][level]+i%4*.22)+'s'}"/>
    </g>
    <g v-if="running" class="twinkle" fill="url(#garden-light)">
      <circle cx="474" cy="214" r="9"/><circle cx="446" cy="306" r="10"/><circle cx="525" cy="164" r="10"/>
    </g>
    <g v-else class="twinkle" fill="#ffdf94">
      <circle cx="472" cy="215" r="2.6"/><circle cx="446" cy="306" r="3.1"/><circle cx="531" cy="162" r="3.7"/>
    </g>

    <g v-if="active">
      <g v-if="!running" clip-path="url(#garden-pond)">
        <g v-for="w in ripples" :key="w.id" :transform="'translate('+w.x+' '+w.y+')'" class="water-mark" :class="{last:w.id===waveId}">
          <g class="water-touch">
            <ellipse v-for="r in [19,33,52]" :key="r" :rx="r" :ry="r*.26" stroke="#d5fbff" stroke-width="1.4" fill="none"/>
          </g>
        </g>
      </g>
      <path class="scene-handle track pond" :d="eastBank" fill="transparent" @pointerdown="splash"/>
      <path class="scene-handle track west-bank" :d="westBank" fill="transparent" @pointerdown="splash"/>
      <g class="scene-handle bell" @click="toggle">
        <rect x="440" y="12" width="65" height="94" fill="transparent"/>
        <path :class="{overlight:!on}" d="M448 46Q441 56 448 66M495 46Q502 56 495 66M442 41Q433 56 442 71M501 41Q510 56 501 71" fill="none" stroke="#ffdf94" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p>点或横划水面换雨，点钟楼开关雨声。</p>
    <div class="choices">
      <button v-for="(item,i) in rain" :key="item" type="button" :aria-pressed="level===i" @click="cancel();level=i">{{ item }}</button>
    </div>
    <button type="button" class="go" :aria-pressed="on" @click="toggle">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="M2 7h3l5-4v14l-5-4H2Z"/><path v-if="on" d="M13 7q3 3 0 6m2-9q6 6 0 12"/><path v-else d="m13 7 6 6m0-6-6 6"/>
      </svg>
      {{ pending ? '取消播放' : on ? '关掉雨声' : '打开雨声' }}
    </button>
    <p class="feedback" role="status">{{ muted ? '浏览器没有打开声音，仍然可以换雨景。' : notes[level] + (on?'  离开画面，雨声就停。':'') }}</p>
  </div>
</template>

<style scoped>
.garden-weather { display:block; width:100%; height:100%; pointer-events:none; }
.west-bank { display:none; }
@media (height > 510px), (width < 35rem) {
  @container (max-width:49rem) { .west-bank { display:inline; } }
}
.water-touch{animation:spread .95s ease-out forwards}
@keyframes spread{from{transform:scale(.1);opacity:1}to{transform:scale(1.48);opacity:0}}
.still .water-mark:not(.last){display:none}
.still .water-touch { animation:none; opacity:.7; }
.rain { animation:fall linear infinite; }
.still .rain { animation:none; transform:translateY(var(--rest-y)); opacity:.66; }
.ripple { opacity:.38; animation:rings ease-out infinite; }
@keyframes fall { to { transform:translate(-66px,394px); } }
@keyframes rings { from { transform:scale(.05); opacity:.83; } to { transform:scale(1.3); opacity:0; } }
</style>
