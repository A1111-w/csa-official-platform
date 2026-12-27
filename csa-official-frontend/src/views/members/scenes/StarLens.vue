<script setup lang="ts">
import { computed, ref } from 'vue'
import { clamp, turn, useGesture } from './gesture'
import type { SceneProps } from './index'

const props=defineProps<SceneProps>()
const maps = [
  { target:72, name:'北斗七星', dots:[[-70,-18],[-47,-26],[-23,-20],[-6,-4],[38,-16],[53,16],[6,26]], edges:[0,1,2,3,4,5,6,3] },
  { target:34, name:'仙后座', dots:[[-64,-30],[-37,22],[-6,-11],[22,24],[57,-18]], edges:[0,1,2,3,4] },
  { target:86, name:'猎户座', dots:[[-38,-50],[29,-44],[16,-8],[0,0],[-15,8],[-33,48],[36,54]], edges:[0,1,2,3,4,0,4,5,6,2] },
]
const index = ref(0)
const focus = ref(12)
const chart = computed(() => maps[index.value])
const error = computed(() => Math.abs(focus.value-chart.value.target))
const sharp = computed(() => error.value <= 3)
const lines = computed(() => chart.value.edges.map(n => chart.value.dots[n].join(',')).join(' '))
const {grab}=useGesture(props)
function adjust(e:PointerEvent,turning:boolean){
  const initial=focus.value
  let last=0, value=initial
  grab(e,{
    horizontal:!turning,
    start:({x,y})=>{
      last=Math.atan2(y-164,x-533)
    },
    move:({x,y},start)=>{
      if(turning){
        const angle=Math.atan2(y-164,x-533)
        value=clamp(value+turn(last,angle)*50/Math.PI,0,100)
        last=angle
        focus.value=Math.round(value)
      } else focus.value=clamp(Math.round(value+(x-start.x)*.6),0,100)
    },
    tap:()=>{if(sharp.value)index.value=(index.value+1)%maps.length;else focus.value=chart.value.target},
    cancel:()=>{focus.value=initial},
  })
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <radialGradient id="lens-blue"><stop stop-color="#153e79"/><stop offset=".7" stop-color="#0d2850"/><stop offset="1" stop-color="#04152a"/></radialGradient>
    </defs>
    <g v-if="!active" stroke="#ffdf7b" fill="#fff9bd">
      <circle v-for="(pos,i) in [[373,91],[426,36],[551,13],[662,152],[671,262],[295,230]]" :key="i"
        :cx="pos[0]" :cy="pos[1]" r="3.3" class="twinkle" :style="{animationDelay:-i*.74+'s'}"/>
      <path d="M296 230Q493 93 666 31" fill="none" class="beam" stroke-dasharray="23 400" stroke-width="1.6"/>
      <ellipse cx="325" cy="178" rx="11" ry="25" transform="rotate(-13 325 178)" fill="#b7e8ff" stroke="#fff" class="glint"/>
    </g>
    <g v-else transform="translate(533 164)">
      <circle r="110" fill="#102e49" stroke="#fdde95" stroke-width="2"/>
      <circle r="104" fill="url(#lens-blue)" stroke="#bd9952" stroke-width="1.5"/>
      <circle r="81" stroke="#6184b9" fill="none" stroke-dasharray="1 5"/>
      <g :transform="'rotate(' + (focus*3.6) + ')'">
        <path v-for="i in 60" :key="i" :transform="'rotate('+i*6+')'" :d="i%5?'M0 99v-4':'M0 99v-10'" stroke="#b4d3fe" stroke-width="1.3"/>
        <path fill="#ffce62" d="M-5-102H5L0-89Z"/>
      </g>
      <g :style="{filter:'blur('+Math.min(error/7,6)+'px)'}">
        <polyline :points="lines" fill="none" stroke="#8bc7ff" stroke-width="1.2"/>
        <g v-for="([x,y],i) in chart.dots" :key="i" :transform="'translate('+x+' '+y+')'">
          <circle :r="sharp?3.1:4.5" fill="#fff8cb"/>
          <path v-if="sharp" class="twinkle" d="M0-13Q0 0 10 0Q0 0 0 13Q0 0-10 0Q0 0 0-13" fill="#ffeb96" :style="{animationDelay:-i*.68+'s'}"/>
        </g>
      </g>
    </g>
    <g v-if="active">
      <circle cx="533" cy="164" r="113" class="scene-handle drag focus-rim" fill="transparent" @pointerdown="adjust($event,true)"/>
      <circle cx="533" cy="164" r="75" class="scene-handle track focus-ring" fill="transparent" @pointerdown="adjust($event,false)"/>
    </g>
  </svg>
  <div v-if="active" class="instruments">
    <p>转动外圈调焦，轻点镜头对焦，再点换星图。</p>
    <label class="adjust">焦距<input v-model.number="focus" aria-label="焦距" type="range" min="0" max="100"/><span class="readout">{{ focus }}</span></label>
    <p role="status" class="feedback">{{ sharp ? '对上了！这张是'+chart.name+'。' : (error < 10 ? '快了，' : '有点糊，')+(focus<chart.target?'再往右调一点。':'往左退一点。') }}</p>
    <div class="choices">
      <button type="button" @click="focus=chart.target">自动对焦</button>
      <button class="go" type="button" @click="index=(index+1)%maps.length">换张星图 {{ index+1 }}/3</button>
    </div>
  </div>
</template>

<style scoped>
.beam { animation:travel 5.5s linear infinite; }
.glint { animation:glass 3.2s ease-in-out infinite alternate; }
@keyframes travel { to { stroke-dashoffset:423; } }
@keyframes glass { 0%,65% { opacity:0; } 100% { opacity:.45; } }
</style>
