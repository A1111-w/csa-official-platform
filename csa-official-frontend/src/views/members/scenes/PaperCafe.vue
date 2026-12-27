<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGesture, clamp } from './gesture'
import type { SceneProps } from './index'

const props=defineProps<SceneProps>()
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
const {grab}=useGesture(props)
const carried=ref<{i:number,x:number,y:number}>()
const ingredients=[...bases,...extras]
function pour(event:PointerEvent,i:number) {
  function choose() {
    if(i<3)base.value=i
    else extra.value=i-3
    served.value=false
    carried.value=undefined
  }
  grab(event,{
    tap:choose,
    move:({x,y})=>{carried.value={i,x:clamp(x,371,692),y:clamp(y,42,310)}},
    release:({x,y})=>{ if(x>502&&x<626&&y>141&&y<241)choose();else carried.value=undefined },
    cancel:()=>{carried.value=undefined},
  })
}
</script>

<template>
  <svg class="scene-art" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g transform="translate(453 129)">
      <circle r="20" fill="#ffdc59" opacity=".34" class="twinkle"/>
      <circle r="4" fill="#fff7b6"/>
    </g>
    <path v-for="i in 5" :key="i" :d="'M'+(493+i*9)+' 65q-9-14 2-22t-2-26'" fill="none" class="steam"
      stroke="#fff8cc" stroke-width="2" stroke-linecap="round" :style="{animationDelay:-i*.76+'s'}"/>
    <g v-if="active && !served">
      <g class="scene-handle counter" transform="translate(560 194)" @click="served=true">
        <path d="M26-14H50Q61 11 26 14" stroke="#ffeccc" stroke-width="9" fill="none"/>
        <path d="M-34-25H34L26 27Q0 37-26 27Z" fill="#ff7d4d" stroke="#ffe8ad" stroke-width="3"/>
        <ellipse cy="-25" rx="34" ry="9" :fill="['#b76629','#fff9ef','#73341f'][base]" stroke="#fff1c2" stroke-width="3"/>
        <circle cx="16" cy="-25" r="7" :fill="['#ffca38','#8dcd62','#fff579'][extra]"/>
        <text y="9" fill="#58211b" text-anchor="middle" font-size="16" font-weight="700">出杯</text>
      </g>
      <g v-for="(name,i) in ingredients" :key="i" :transform="'translate('+(378+i*60)+' 291)'" class="scene-handle drag ingredient" @pointerdown="pour($event,i)">
        <rect x="-26" y="-27" width="52" height="57" rx="10" :fill="(i<3?base:extra+3)===i?'#ffdc70':'#fff7d8'" stroke="#78402a" stroke-width="1.6"/>
        <g v-if="i<3">
          <path d="M7-15H14Q21-7 8-5" stroke="#98532f" stroke-width="3" fill="none"/>
          <path d="M-12-16H10L8 0H-10Z" fill="#fff5d4" stroke="#98532f" stroke-width="1.3"/>
          <ellipse cy="-16" cx="-1" rx="11" ry="4" :fill="['#b16a1e','#fff','#52251b'][i]" stroke="#98532f" stroke-width="1.3"/>
        </g>
        <g v-else transform="translate(0 -10)">
          <g v-if="i===3">
            <ellipse v-for="n in 5" :key="n" :transform="'rotate('+n*72+')'" cy="-6" rx="5" ry="6" fill="#ffc84d" stroke="#b76120" stroke-width="1.2"/>
            <circle r="4" fill="#fff7a9" stroke="#d0802d"/>
          </g>
          <g v-else-if="i===4">
            <path d="M-1 8Q-18 6-14-9Q1-7-1 8Q-1-5 12-11Q18 6-1 8" fill="#4bb473" stroke="#13613a" stroke-width="1.5"/>
            <path d="M-9-4L-1 8 9-5" stroke="#ffead2" fill="none"/>
          </g>
          <g v-else>
            <circle r="11" fill="#ffbe34" stroke="#ab5514" stroke-width="1.4"/>
            <path v-for="n in 4" :key="n" d="M-10 0H10" stroke="#fff9ab" stroke-width="1.6" :transform="'rotate('+n*45+')'"/>
          </g>
        </g>
        <text y="19" fill="#542917" font-size="15" text-anchor="middle" font-weight="650">{{ name }}</text>
      </g>
      <g v-if="carried" :transform="'translate('+carried.x+' '+carried.y+')'">
        <circle r="24" fill="#ffeaba" stroke="white" stroke-width="2"/>
        <text y="5" fill="#683119" font-size="15" text-anchor="middle">{{ingredients[carried.i]}}</text>
      </g>
    </g>
    <g v-if="active && served" class="scene-handle finished-cup" @click="served=false" transform="translate(536 217) rotate(-6)">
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
    <p>{{ served?'轻点杯子，再调一杯。':'点选或拖配料入杯，点杯子出杯。' }}</p>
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
.ingredient:hover rect { stroke:#fff4a0; stroke-width:2.5; }
.counter:hover,.finished-cup:hover { filter:drop-shadow(0 0 5px #ffdd88b3); }
.steam { animation:steam 3.8s ease-out infinite; opacity:0; stroke-dasharray:15 25; }
.order { filter:drop-shadow(2px 8px 8px #28100b55); animation:serve .54s ease-out; }
.confetti { opacity:0; animation:burst 1.3s ease-out; }
@keyframes steam { 5% { opacity:0; } 35% { opacity:.75; } 100% { stroke-dashoffset:-35; transform:translate(10px,-47px); opacity:0; } }
@keyframes serve { 0% { transform:translateY(30px) scale(.4); } 70% { transform:translateY(-9px) scale(1.04); } }
@keyframes burst { 0% { opacity:0; transform:translateY(-48px); } 14% { opacity:1; } 100% { opacity:0; transform:translateY(-155px) rotate(250deg); } }
</style>
