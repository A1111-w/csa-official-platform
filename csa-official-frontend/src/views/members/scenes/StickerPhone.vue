<script setup lang="ts">
import { ref } from 'vue'
import {useGesture, clamp} from './gesture'
import type { SceneProps } from './index'

const props=defineProps<SceneProps>()
const stamps = ['猫爪','樱花','闪电']
// Centres of the three paper squares on the tilted phone.
const startPositions = [[552,152],[473,170],[507,187]]
// The glass marbles and blossom on the desk double as sticker dispensers.
const sources = [[356,274],[675,71],[642,246]]
const places = ref(startPositions.map(pt=>[...pt]))
const {grab}=useGesture(props)
const carried=ref<{index:number,x:number,y:number}>()
function position(x:number,y:number) {
  const top=clamp(y,85,237)
  return [clamp(x,481-top*.11,577-top*.07),top]
}
function reposition(event:PointerEvent,index:number) {
  const original=[...places.value[index]]
  grab(event,{
    move:(point,origin)=>{
      places.value[index]=position(original[0]+point.x-origin.x,original[1]+point.y-origin.y)
    },
    tap:()=>{ink.value=(ink.value+1)%inks.length},
    cancel:()=>{places.value[index]=original},
  })
}
const inks = ['#b5468c','#e67364','#3652ac']
const order = ref<number[]>([])
const ink = ref(0)
const comments = ['猫猫签收了这块屏幕。', '樱花要贴在风吹过来的那边。', '电量不足？手动加个闪电！']
function add(index: number,point?:number[]) {
  if (order.value.length < 3) order.value.push(index)
  else order.value = [index]
  const slot=order.value.length-1
  places.value[slot]=point??[...startPositions[slot]]
}
function take(event:PointerEvent,index:number) {
  grab(event,{
    tap:()=>add(index),
    move:({x,y})=>{carried.value={index,x,y}},
    release:({x,y})=>{
      if(x>=464-y*.11&&x<=596-y*.07&&y>=55&&y<=260)add(index,position(x,y))
      carried.value=undefined
    },
    cancel:()=>{carried.value=undefined},
  })
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g v-for="i in 14" :key="i" :transform="'translate('+(408+i*93%376)+' -18)'">
      <path d="M0 0Q-3-10 5-9L8-6 10-7Q14 3 0 0" :fill="['#ffd1c4','#fe9cad','#fff3e1'][i%3]"
        class="petal" :style="{animationDelay:-i*1.7+'s',animationDuration:(6+i%4)+'s'}"/>
    </g>
    <g v-for="(stamp,i) in order" :key="i+'-'+stamp" :transform="'translate('+places[i].join(' ')+') rotate('+[-9,6,-6][i]+') scale('+[1.15,.73,.76][i]+')'"
      class="scene-handle drag stuck" @pointerdown="reposition($event,i)">
      <circle r="25" fill="transparent"/>
      <g class="print" :fill="inks[ink]" stroke="white" stroke-width="2" stroke-linejoin="round">
        <g v-if="stamp===0">
          <ellipse v-for="j in 3" :key="j" :cx="(j-2)*9" :cy="j===2?-9:-6" rx="4" ry="5"/>
          <path d="M-11 8Q0-10 11 8Q14 17 0 13Q-14 17-11 8"/>
        </g>
        <g v-else-if="stamp===1">
          <path v-for="j in 5" :key="j" :transform="'rotate('+j*72+')'" d="M0 4C-14-4-7-19 0-13C7-19 14-4 0 4Z"/>
          <circle r="4.5" fill="#ffd967"/>
        </g>
        <path v-else d="M2-16 -11 3 -2 3 -6 16 13-4 4-4 10-16Z"/>
      </g>
    </g>
    <g fill="#fffce4"><path v-for="(x,i) in [371,450,579,628]" :key="x" :transform="'translate('+x+' '+[247,165,88,254][i]+')'"
      d="M0-13Q0 0 9 0Q0 0 0 13Q0 0-9 0Q0 0 0-13" class="twinkle" :style="{animationDelay:-i*.84+'s'}"/></g>
    <g v-if="active">
      <g v-for="(mark,i) in stamps" :key="mark" :transform="'translate('+sources[i].join(' ')+')'"
        class="scene-handle drag sticker-bin" @pointerdown="take($event,i)">
        <circle r="41" fill="transparent"/>
        <g :id="'sticker-'+i" class="sticker-ink">
          <circle r="22" fill="#fff9fe" fill-opacity=".32" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>
          <g v-if="i===0" fill="#e77499">
            <ellipse v-for="j in 3" :key="j" :cx="(j-2)*12" :cy="j===2?-12:-8" rx="5" ry="6"/>
            <path d="M-14 9Q0-12 14 9Q17 20 0 16Q-17 20-14 9"/>
          </g>
          <g v-else-if="i===1" fill="#fb98bb">
            <path v-for="j in 5" :key="j" :transform="'rotate('+j*72+')'" d="M0 4C-17-5-9-24 0-17C9-24 17-5 0 4Z"/>
            <circle r="6" fill="#ffda60"/>
          </g>
          <path v-else d="M2-19 -14 4 -2 4 -7 19 16-5 5-5 13-19Z" fill="#ffce46" stroke="#b57c35" stroke-width="2"/>
        </g>
      </g>
    </g>
    <use v-if="carried" :href="'#sticker-'+carried.index" :transform="'translate('+carried.x+' '+carried.y+') scale(.74)'" class="carried"/>
  </svg>
  <div v-if="active" class="instruments">
    <p>点选或拖贴纸，轻点已贴图案换色。</p>
    <div class="choices"><button v-for="(stamp,i) in stamps" :key="stamp" type="button" @click="add(i)">{{ stamp }}</button></div>
    <div class="choices">
      <button type="button" @click="ink=(ink+1)%inks.length"><i :style="{background:inks[ink]}"></i>换个色</button>
      <button type="button" :disabled="!order.length" @click="order.pop()">撤掉一张</button>
    </div>
    <p role="status" class="feedback">{{ order.length }} / 3  {{ order.length===3?'贴满啦，再选一张就换个新版面。':order.length?comments[order[order.length-1]]:'试试先把猫爪贴在右上角。' }}</p>
  </div>
</template>

<style scoped>
.sticker-bin .sticker-ink { transform:scale(.78); filter:drop-shadow(1px 1px .8px #4c0b4777); transition:transform .16s; }
.sticker-bin:hover .sticker-ink { transform:scale(1); }
.sticker-bin:active .sticker-ink { transform:scale(.7); }
.carried { pointer-events:none;filter:drop-shadow(2px 5px 4px #61075060); }
.stuck:active .print {filter:drop-shadow(0 5px 4px #61075070)}
i { width:1rem; height:1rem; border-radius:50%; border:2px solid white; }
.petal { animation:petal-fall 8s linear infinite; transform-box:fill-box; transform-origin:center; }
@keyframes petal-fall { 0% { opacity:0; } 16% { opacity:.94; } 42% { transform:translate(-64px,160px) rotate(145deg); } 69% { transform:translate(-42px,255px) rotate(270deg); } 100% { transform:translate(-112px,360px) rotate(390deg); opacity:0; } }
.print { animation:stick .29s ease-out; filter:drop-shadow(1px 2px 1px #62204460); }
@keyframes stick { from { transform:scale(1.6) rotate(-12deg); } 75% { transform:scale(.9); } }
</style>
