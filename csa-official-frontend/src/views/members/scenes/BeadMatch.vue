<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { clamp, keyboardClick, useGesture } from './gesture'
import { useBeadMotion } from './bead-motion'
import type { SceneProps } from './index'

const props=defineProps<SceneProps>()
const motion=useBeadMotion(props)
const {stage,handle}=motion
const rounds = [
  { up:[1,3,6,8,9], down:[2,4,5,7,11], goal:10 },
  { up:[1,2,4,7,13], down:[3,6,8,10,12], goal:15 },
  { up:[2,5,8,11,14], down:[1,4,7,9,13], goal:18 },
]
const index = ref(0)
const round = computed(() => rounds[index.value])
const rails = computed(() => [round.value.up, round.value.down])
const selected = ref([0, rails.value[1].length-1])
const values = computed(() => rails.value.map((row,j) => row[selected.value[j]]))
const sum = computed(() => values.value[0]+values.value[1])
const delta = computed(() => sum.value-round.value.goal)
const solved = computed(() => delta.value === 0)
const total = ref<HTMLElement>()

// A match is a game event. It can come from either set of beads or a keypress.
watch(solved, match => {
  if (match) total.value?.dispatchEvent(new CustomEvent('bead-match', {bubbles:true}))
}, { flush:'post' })

// Walking from opposite ends normally only needs two directions. After a
// manual jump past all possible pairs, guide the player back one position.
const pairs = computed(() => round.value.up.flatMap((value, i) => {
  const j = round.value.down.indexOf(round.value.goal-value)
  return j < 0 ? [] : [{ i, j }]
}))
const hint = computed(() => {
  const [top,bottom] = selected.value
  const ahead = pairs.value.some(({i,j}) => i >= top && j <= bottom)
  if (ahead) return delta.value < 0 ? {row:0,right:true} : {row:1,right:false}
  const distance = ({i,j}: {i:number,j:number}) => Math.abs(i-top) + Math.abs(j-bottom)
  const closest = pairs.value.reduce((a,b) => distance(a) <= distance(b) ? a : b)
  return closest.i < top ? {row:0,right:false} : {row:1,right:true}
})

const {grab,cancel}=useGesture(props)
const direction=(row:number,column:number)=>Math.sign(column-selected.value[row]) || (column<2?1:-1)
function select(row:number, column:number) {
  cancel()
  motion.push(row,column,direction(row,column))
  selected.value[row] = column
}
function slide(event:PointerEvent,j:number,i:number) {
  const initial=selected.value[j]
  const origin=event.currentTarget as Element
  const rail=origin.parentElement as Element
  const svg=rail instanceof SVGGraphicsElement ? rail : undefined
  const panel=origin.closest('#play-space')?.querySelectorAll('.beads')[j]??rail
  const keys=[...panel.querySelectorAll('button')]
  const buttons=svg ? [] : keys.map(el=>el.getBoundingClientRect())
  const sign=direction(j,i)
  let previousX=0, travel=0
  function choose(column:number) {
    selected.value[j]=column
    if(document.activeElement!==keys[column])keys[column]?.focus({preventScroll:true})
  }
  grab(event,{
    horizontal:true,
    start:({x})=>{previousX=x;choose(i);motion.push(j,i,sign,true)},
    move:({x})=>{
      const pitch=svg?55:buttons[1].left-buttons[0].left
      if(!pitch)return
      const distance=svg?(x+110)/pitch:(x-buttons[0].left-buttons[0].width/2)/pitch
      const column=clamp(Math.round(distance),0,rails.value[j].length-1)
      const step=(x-previousX)*55/pitch
      previousX=x
      if(step*travel<0)travel=0
      travel=clamp(travel+step,-21,21)
      motion.follow(j,column,travel)
      choose(column)
    },
    release:motion.release,
    tap:motion.release,
    cancel:()=>{selected.value[j]=initial; motion.clear()},
  },svg)
}
function reset(crank=false) {
  cancel()
  selected.value = [0,rails.value[1].length-1]
  motion.settle(crank)
}
function next() {
  index.value = (index.value+1)%rounds.length
  reset(true)
}
function navigate(event:KeyboardEvent, row:number, column:number) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const end = rails.value[row].length-1
  switch (event.key) {
    case 'ArrowLeft': column=Math.max(0,column-1); break
    case 'ArrowRight': column=Math.min(end,column+1); break
    case 'Home': column=0; break
    case 'End': column=end; break
    case 'ArrowUp': row=0; column=selected.value[row]; break
    case 'ArrowDown': row=1; column=selected.value[row]; break
    default: return
  }
  event.preventDefault()
  select(row,column)
  const board = (event.currentTarget as HTMLElement).closest('.bm-rails')
  board?.querySelectorAll('.beads')[row].querySelectorAll('button')[column]?.focus()
}
</script>

<template>
  <svg ref="stage" class="scene-art bm-machine" viewBox="0 0 720 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g v-if="active" transform="translate(463 187) skewX(-5) rotate(-2)">
      <defs>
        <linearGradient id="bm-metal" x2="0" y2="1">
          <stop stop-color="#ffe0b5"/><stop offset=".26" stop-color="#915661"/>
          <stop offset=".75" stop-color="#623348"/><stop offset="1" stop-color="#ecc690"/>
        </linearGradient>
        <linearGradient id="bm-felt" x2="0" y2="1">
          <stop stop-color="#1b0b23"/><stop offset=".48" stop-color="#321437"/>
          <stop offset="1" stop-color="#101031"/>
        </linearGradient>
        <radialGradient v-for="j in [0,1]" :id="'bm-bead-'+j" :key="j" cx=".36" cy=".25" r=".79">
          <stop :stop-color="j?'#4484ae':'#b25b84'"/>
          <stop offset=".65" :stop-color="j?'#244669':'#693055'"/>
          <stop offset=".9" :stop-color="j?'#13284f':'#3d173a'"/>
          <stop offset="1" :stop-color="j?'#3c779e':'#b45c87'"/>
        </radialGradient>
        <radialGradient v-for="j in [0,1]" :id="'bm-lit-'+j" :key="j" cx=".38" cy=".23" r=".82">
          <stop :stop-color="j?'#d6fffa':'#ffdeec'"/>
          <stop offset=".56" :stop-color="j?'#57f6fc':'#ff84bb'"/>
          <stop offset=".86" :stop-color="j?'#23b7de':'#ed3989'"/>
          <stop offset="1" :stop-color="j?'#85faff':'#ff9dc2'"/>
        </radialGradient>
      </defs>
      <rect x="-147" y="-53" width="294" height="106" rx="15" fill="url(#bm-felt)" stroke="url(#bm-metal)" stroke-width="3"/>
      <rect x="-142" y="-48" width="284" height="96" rx="11" fill="none" stroke="#07061a" stroke-width="2"/>
      <g v-for="(row,j) in rails" :key="j" :transform="'translate(0 '+(j?25:-25)+')'" :class="j?'bm-down':'bm-up'">
        <rect x="-142" y="-3" width="284" height="6" fill="url(#bm-metal)"/>
        <path d="M-141-2H141" stroke="#ffe2ba" stroke-opacity=".7"/>
        <g v-for="(n,i) in row" :key="i" :transform="'translate('+(i*55-110)+' 0)'"
          class="scene-handle bm-remote" :class="{'bm-selected':selected[j]===i}" @pointerdown="slide($event,j,i)" @mousedown.prevent @click="keyboardClick($event) && select(j,i)">
          <rect x="-27" y="-24" width="54" height="48" fill="transparent"/>
          <g class="bm-roller">
            <circle cy="2" r="20" fill="#070318" opacity=".85"/>
            <circle v-if="selected[j]===i" r="22" fill="none" :stroke="solved?'#ffe686':'currentColor'" stroke-width="2"/>
            <circle r="18.8" :fill="'url(#bm-'+(selected[j]===i?'lit':'bead')+'-'+j+')'" stroke="currentColor" stroke-width=".9"/>
            <path d="M-13-9Q-9-15-3-15" stroke="#fff" opacity=".57" fill="none" stroke-width="1.8" stroke-linecap="round"/>
            <text y="6" font-size="17.5" font-family="Arial, sans-serif" font-weight="bold" text-anchor="middle"
              :fill="selected[j]===i?'#190c2a':'#fff'">{{ n }}</text>
            <path v-if="selected[j]===i" :d="j?'M-8 34H8L0 23Z':'M-8-34H8L0-23Z'" fill="currentColor" stroke="#fff" stroke-width="1.4"/>
          </g>
        </g>
      </g>
    </g>
    <foreignObject v-if="active" x="639" y="163.7142857" width="81" height="90" pointer-events="none">
      <canvas ref="handle" class="bm-grip" width="189" height="210"/>
    </foreignObject>
    <g v-if="active" class="scene-handle crank" @click="next">
      <path d="M642 148H682L689 207H717V263H640Z" fill="transparent"/>
      <g class="overlight">
        <path d="M666 184L657 232H669M672 222H705" stroke="#ffefbb" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M688 211Q689 223 698 223Q689 225 688 236Q686 225 678 223Q686 223 688 211" fill="#fff3cd"/>
      </g>
    </g>
    <g v-else>
      <path d="M364 167Q471 171 581 163" stroke="#fffca5" class="bm-shine"/>
      <path d="M345 212Q448 220 572 205" stroke="#c1ffff" class="bm-shine bm-reverse"/>
      <path d="M427 118H451L439 138Z" fill="#ff5489" stroke="white" stroke-width="2" class="twinkle"/>
      <path d="M500 250H524L512 230Z" fill="#23c9ee" stroke="white" stroke-width="2" class="twinkle"/>
    </g>
  </svg>
  <div v-if="active" class="instruments bm-panel" :class="{'bm-won':solved,'bm-visible':visible}">
    <div class="bm-display">
      <div class="bm-target">
        <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
          <circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 9-9m-4 4V4l4-3v3h3l-3 4z"/>
        </svg>
        目标 <strong>{{ round.goal }}</strong>
      </div>
      <div class="bm-math" aria-hidden="true">
        <b class="bm-up">{{ values[0] }}</b>
        <span>+</span>
        <b class="bm-down">{{ values[1] }}</b>
        <span>=</span>
        <b ref="total" class="bm-total">{{ sum }}</b>
      </div>
    </div>

    <div class="bm-rails">
      <p class="bm-guide">点选或划动算珠，点摇柄换一盘</p>
      <div v-for="(row,j) in rails" :key="j" role="group" :aria-label="j?'下排':'上排'" class="beads" :class="j?'bm-down':'bm-up'">
        <span class="bm-row-label" aria-hidden="true">{{ j?'下排':'上排' }}</span>
        <button v-for="(n,i) in row" :key="i" type="button" :aria-pressed="selected[j]===i"
          @pointerdown="slide($event,j,i)" @click="keyboardClick($event) && select(j,i)" @keydown="navigate($event,j,i)"><span>{{ n }}</span></button>
      </div>
    </div>

    <div class="bm-hint" role="status" aria-atomic="true" :class="hint.row?'bm-down':'bm-up'">
      <span class="bm-spoken">{{ values[0] }} + {{ values[1] }} = {{ sum }}，</span>
      <template v-if="solved">
        <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
          <path d="M6 3h12v5q0 8-6 8T6 8ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 16v5m-5 0h10"/>
        </svg>
        <b>对上了！</b><span>{{ values[0] }} + {{ values[1] }} 正好是 {{ round.goal }}</span>
      </template>
      <template v-else>
        <b>{{ delta>0?'多了':'还差' }} {{ Math.abs(delta) }}</b>
        <span>{{ hint.row?'下排':'上排' }}往{{ hint.right?'右':'左' }}挪一格</span>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path :d="hint.right?'M3 12h17m-7-7 7 7-7 7':'M21 12H4m7-7-7 7 7 7'"/>
        </svg>
      </template>
    </div>

    <div class="bm-footer">
      <div class="bm-progress">
        <span>第 {{ index+1 }} / {{ rounds.length }} 盘</span>
        <span aria-hidden="true"><i v-for="(_,i) in rounds" :key="i" :class="{current:i===index}"></i></span>
      </div>
      <button type="button" class="bm-reset" aria-label="重置本盘" title="重置本盘" @click="reset()">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>
        </svg>
        重置
      </button>
      <button type="button" class="bm-next" @click="next">
        换一盘
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m5 6 6 6-6 6m8-12 6 6-6 6"/></svg>
      </button>
    </div>
  </div>
</template>

<style src="./bead-match.css"></style>
