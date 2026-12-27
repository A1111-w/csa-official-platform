<script setup lang="ts">
import { ref } from 'vue'
import type { SceneProps } from './index'

defineProps<SceneProps>()
const stamps = ['猫爪','樱花','闪电']
const places = ['translate(552 152) rotate(-9) scale(1.15)','translate(473 170) rotate(6) scale(.73)','translate(507 187) rotate(-6) scale(.76)']
const inks = ['#b5468c','#e67364','#3652ac']
const order = ref<number[]>([])
const ink = ref(0)
const comments = ['猫猫签收了这块屏幕。', '樱花要贴在风吹过来的那边。', '电量不足？手动加个闪电！']
function add(index: number) {
  if (order.value.length < 3) order.value.push(index)
  else order.value = [index]
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g v-for="i in 14" :key="i" :transform="'translate('+(408+i*93%376)+' -18)'">
      <path d="M0 0Q-3-10 5-9L8-6 10-7Q14 3 0 0" :fill="['#ffd1c4','#fe9cad','#fff3e1'][i%3]"
        class="petal" :style="{animationDelay:-i*1.7+'s',animationDuration:(6+i%4)+'s'}"/>
    </g>
    <g v-for="(stamp,i) in order" :key="i+'-'+stamp" :transform="places[i]">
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
  </svg>
  <div v-if="active" class="instruments">
    <p>挑三张贴纸，贴到我手机里的小公告板上。</p>
    <div class="choices"><button v-for="(stamp,i) in stamps" :key="stamp" type="button" @click="add(i)">{{ stamp }}</button></div>
    <div class="choices">
      <button type="button" @click="ink=(ink+1)%inks.length"><i :style="{background:inks[ink]}"></i>换个色</button>
      <button type="button" :disabled="!order.length" @click="order.pop()">撤掉一张</button>
    </div>
    <p role="status" class="feedback">{{ order.length }} / 3  {{ order.length===3?'贴满啦，再选一张就换个新版面。':order.length?comments[order[order.length-1]]:'先贴右上角那张最大的。' }}</p>
  </div>
</template>

<style scoped>
i { width:1rem; height:1rem; border-radius:50%; border:2px solid white; }
.petal { animation:petal-fall 8s linear infinite; transform-box:fill-box; transform-origin:center; }
@keyframes petal-fall { 0% { opacity:0; } 16% { opacity:.94; } 42% { transform:translate(-64px,160px) rotate(145deg); } 69% { transform:translate(-42px,255px) rotate(270deg); } 100% { transform:translate(-112px,360px) rotate(390deg); opacity:0; } }
.print { animation:stick .29s ease-out; filter:drop-shadow(1px 2px 1px #62204460); }
@keyframes stick { from { transform:scale(1.6) rotate(-12deg); } 75% { transform:scale(.9); } }
</style>
