<script setup lang="ts">
import { ref, watch } from 'vue'
import { keyboardClick, useGesture } from './gesture'
import type { SceneProps } from './index'
import { strikeKey, useSound } from '@/views/members/scenes/sound'

import { keys, backToFront } from '@/art/keycaps'

const props = defineProps<SceneProps>()
const keyboard = ref<HTMLDivElement>()
const notes = ref<{ key:number, at:number }[]>([])
const note = ref(-1)
const tick = ref(0)
const playing = ref(false)
const muted = ref(false)
let lightTimer: ReturnType<typeof setTimeout>
let playTimer: ReturnType<typeof setTimeout>
const audio = useSound(props, () => {
  clearTimeout(lightTimer)
  clearTimeout(playTimer)
  note.value = -1
  playing.value = false
})
function hit(key: number) {
  note.value = key
  tick.value++
  clearTimeout(lightTimer)
  lightTimer = setTimeout(() => { note.value = -1 }, 380)
  void audio.start().then(ctx => {
    if (ctx) {
      strikeKey(ctx,key)
      muted.value = false
    }
  }).catch(() => { muted.value = true })
}
function record(key: number) {
  if (playing.value) audio.stop()
  notes.value = [...notes.value.slice(-7), { key, at:performance.now() }]
  hit(key)
}
function shortcut(e: KeyboardEvent) {
  if(!props.active || !props.visible)return
  if (!e.altKey && !e.ctrlKey && !e.metaKey && !e.repeat && /^[1-5]$/.test(e.key)) {
    e.preventDefault()
    record(Number(e.key)-1)
  }
}
// Scope number shortcuts to this open game, including the initially
// focused region and the illustrated keys. Do not listen on the document.
watch(keyboard, (el, _, cleanup) => {
  const panel = el?.closest<HTMLElement>('#play-space')
  panel?.addEventListener('keydown', shortcut)
  cleanup(() => panel?.removeEventListener('keydown', shortcut))
})
function playIllustration(i: number) {
  keyboard.value?.querySelectorAll('button')[i]?.focus({ preventScroll:true })
  record(i)
}
// One physical press can cross several keys. Hit-test each crossing
// despite pointer capture. Only a non-pointer click needs a separate note.
const {grab}=useGesture(props)
function glide(event:PointerEvent,index:number) {
  let last=index
  let x=event.clientX, y=event.clientY
  grab(event,{
    horizontal:true,
    start:()=>playIllustration(index),
    move:point=>{
      const dx=point.clientX-x, dy=point.clientY-y
      const steps=Math.min(32,Math.ceil(Math.hypot(dx,dy)/10))
      for(let n=1;n<=steps;n++){
        const key=document.elementFromPoint(x+dx*n/steps,y+dy*n/steps)?.closest('[data-pitch]')
        if(!key)continue
        const pitch=Number(key.getAttribute('data-pitch'))
        if(pitch!==last && keys[pitch]){
          last=pitch
          playIllustration(pitch)
        }
      }
      x=point.clientX; y=point.clientY
    },
  })
}
function listen() {
  if (playing.value) { audio.stop(); return }
  if (!notes.value.length) return
  playing.value = true
  function step(i: number) {
    const current = notes.value[i]
    if (!current) { playing.value = false; return }
    hit(current.key)
    const next = notes.value[i+1]
    // Keep the player's rhythm, but don't replay long pauses between attempts.
    playTimer = setTimeout(() => step(i+1), next ? Math.min(1200,Math.max(120,next.at-current.at)) : 600)
  }
  step(0)
}
</script>

<template>
  <svg class="scene-art melody-art" viewBox="0 0 1680 840" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g v-if="active">
      <defs>
        <radialGradient id="melody-light" cx=".47" cy=".43" r=".69">
          <stop stop-color="#fffce4" stop-opacity=".38"/>
          <stop offset=".8" stop-color="#ffca45" stop-opacity=".74"/>
          <stop offset="1" stop-color="#ffb831" stop-opacity=".9"/>
        </radialGradient>
        <linearGradient id="key-body" x2="1" y2=".12">
          <stop stop-color="#fff6ef"/><stop offset=".5" stop-color="#d5cfd2"/><stop offset=".58" stop-color="#beb9bf"/><stop offset=".62" stop-color="#e0dce5"/><stop offset="1" stop-color="#fffbef"/>
        </linearGradient>
        <linearGradient id="key-blue" x2="1" y2=".1">
          <stop stop-color="#4766ed"/><stop offset=".51" stop-color="#09288d"/><stop offset=".61" stop-color="#041d71"/><stop offset=".64" stop-color="#214bc5"/><stop offset="1" stop-color="#4869f9"/>
        </linearGradient>
        <linearGradient id="key-top" x2=".45" y2="1">
          <stop stop-color="#fff9ee"/><stop offset=".45" stop-color="#fffdfa"/><stop offset="1" stop-color="#f9ebe4"/>
        </linearGradient>
        <linearGradient id="key-azure" x2="1" y2=".47">
          <stop stop-color="#2a57e3"/><stop offset=".44" stop-color="#528cff"/><stop offset="1" stop-color="#2147cc"/>
        </linearGradient>
      </defs>
      <g v-for="cap in backToFront" :key="cap.id" class="scene-handle melody-key"
        :data-key="cap.id+1" :data-pitch="cap.id" :class="{lit:note===cap.id, blue:cap.id===2}"
        @pointerdown="glide($event,cap.id)" @mousedown.prevent @click="keyboardClick($event) && playIllustration(cap.id)">
        <path class="key-hit" :d="cap.body" :fill="cap.crane?'url(#key-blue)':'url(#key-body)'"/>
        <path class="key-hit" :d="cap.top" :fill="cap.crane?'url(#key-azure)':'url(#key-top)'"
          :stroke="cap.crane?'#74f5ff':'#fff9f3'" :stroke-width="cap.crane?5:2.5"/>
        <path class="key-cap" :d="cap.top"/>
        <g v-if="cap.crane" class="key-crane">
          <path d="M1162 351l100 19 9-12 34 23-45 6 5-10-105-20Z" fill="#fff"/>
          <ellipse cx="1189" cy="361" rx="56" ry="11" transform="rotate(10 1189 361)" fill="#13257955"/>
          <path d="M1187 329l18 29 17 3m-20-39 13 20 15 2" fill="none" stroke="#fabb51" stroke-width="4" stroke-linejoin="round"/>
          <path class="key-hit" :d="cap.crane" fill="#e9a319"/>
          <path d="M1129 206L1207 267 1224 312Z" fill="#ffeb65"/>
          <path d="M1118 229L1192 307 1234 318Z" fill="#ffd337"/>
          <path d="M1118 229L1212 311 1171 308Z" fill="#f9bc0c"/>
          <path d="M1118 229L1184 275 1234 318 1207 305Z" fill="#fff18d"/>
          <path d="M1123 340L1212 311 1234 318Z" fill="#ffeb6f"/>
          <path d="M1234 318L1255 253 1227 278Z" fill="#ffd02e"/>
          <path d="M1255 253L1267 253 1297 274 1259 263Z" fill="#fff394"/>
        </g>
        <text class="key-label" :transform="'translate('+cap.label[0]+' '+cap.label[1]+') rotate('+cap.label[2]+')'"
          :font-size="cap.label[3]" y=".35em" text-anchor="middle">{{ cap.id+1 }}</text>
      </g>
      <g v-if="note>=0" :key="tick" class="melody-cue" :transform="'translate('+keys[note].cue.join(' ')+')'">
        <g class="melody-rise">
          <path fill="#254a9e" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"
            d="M-5 4v-44l32-7v41c0 13-23 16-23 4q0-10 16-10v-24l-19 4V3c0 14-23 17-23 5q0-10 17-10Z"/>
          <path class="key-star" d="M-29-34q0 11 10 11-10 0-10 11 0-11-10-11 10 0 10-11ZM37-7q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9Z"/>
        </g>
      </g>
    </g>
  </svg>
  <div v-if="active" class="instruments melody-panel">
    <p>轻点或滑过琴键，也可按数字 1–5。</p>
    <div ref="keyboard" class="keyboard" role="group" aria-label="演奏琴键">
      <button v-for="(key,i) in keys" :key="key.name" type="button" :aria-label="key.name+' '+(i+1)" :aria-keyshortcuts="String(i+1)"
        :class="{ lit:note===i }" :data-pitch="i" @pointerdown="glide($event,i)" @click="keyboardClick($event) && record(i)">{{ i+1 }}<small>{{ key.name }}</small></button>
    </div>
    <p class="readout" role="status">{{ notes.map(n => n.key+1).join(' · ') || '先试试 1 · 2 · 3 · 5' }}</p>
    <div class="choices">
      <button class="go" type="button" :disabled="!notes.length" @click="listen">{{ playing?'停止回放':'回放旋律' }}</button>
      <button type="button" :disabled="!notes.length" @click="audio.stop();notes=[]">清空</button>
    </div>
    <small>{{ muted?'声音不可用，还可以看琴键亮起。':'只记住最近 8 个音，停顿太长会缩短。' }}</small>
  </div>
</template>

<style scoped>
.keyboard { display:grid; grid-template-columns:repeat(5,1fr); gap:.4rem; }
.profile .keyboard button { display:grid; gap:0; background:linear-gradient(#fff,#eaf4ff); border:1px solid #7c9bce; border-radius:.55rem; color:#14265d; padding:.5rem 0; box-shadow:0 4px 0 #89a5d4; font-size:1.05rem; }
.keyboard small,.instruments small { color:inherit; }
.profile .keyboard button.lit { background:#ffdf63; box-shadow:0 2px 0 #c89937; transform:translateY(2px); }
.melody-key { transition:transform .13s ease-out; }
.melody-key.lit { transform:translateY(6px); transition:none; }
.key-crane { pointer-events:none; }
.melody-key, .key-hit, #play-space .keyboard button { user-select:none; cursor:pointer; touch-action:pan-y pinch-zoom; -webkit-tap-highlight-color:transparent; }
.key-hit { pointer-events:all; }
.key-cap, .key-label, .melody-cue { pointer-events:none; }
.key-cap {
  fill:url(#melody-light); stroke:#fff6c9; stroke-width:3;
  opacity:0; transition:opacity .16s;
}
.key-label {
  font-family:Arial,system-ui,sans-serif; font-weight:700;
  fill:#273558; text-shadow:0 1.4px 1px #fffc; user-select:none;
}
.blue .key-label { fill:#effaff; text-shadow:0 2px 3px #031250; }
@media (hover:hover) {
  .melody-key:hover .key-cap { opacity:.28; }
}
.melody-key.lit .key-cap, .melody-key:active .key-cap {
  opacity:1; filter:drop-shadow(0 0 13px #ffb81991); transition:none;
}
.melody-key.lit .key-label { fill:#643707; }
.melody-key.lit.blue .key-label { fill:#ffec87; }
.melody-cue { filter:drop-shadow(0 4px 6px #183b8440); }
.melody-rise { animation:key-rise .38s ease-out forwards; }
.key-star { fill:#ffcc47; stroke:#fff5e1; stroke-width:1.6; }
@keyframes key-rise {
  from { transform:translateY(9px) scale(.72); }
  38% { transform:translateY(-16px) scale(1.08); }
  to { transform:translateY(-45px) scale(.95); opacity:0; }
}
@container (max-width:62rem) {
  .key-label { font-size:53px; }
  .melody-key[data-key="5"] .key-label { font-size:47px; }
}
@media (prefers-reduced-motion:reduce) {
  .melody-rise { animation:none; }
  .key-cap, .melody-key { transition:none; }
  .melody-key.lit { transform:none; }
}
</style>

<style>
/* The painted image and its hit map must have the same bounds at every zoom. */
@container (width > 49rem) {
  .profile[data-portrait="shen-jiahe"] .portrait.playing:has(.melody-art) :is(.backdrop,.melody-art) {
    width:calc(var(--scene-width) * .82); height:calc(var(--scene-width) * .41);
    left:calc(50cqw - var(--scene-width) * .32);
    mask-image:linear-gradient(90deg,transparent,#000 25%,#000 calc(100% - clamp(0px,100cqw - var(--scene-width),5%)),transparent),
      linear-gradient(transparent,#000 6%,#000 94%,transparent);
  }
}
@container (max-width:49rem) {
  .profile[data-portrait="shen-jiahe"] .portrait.playing:has(.melody-art) :is(.backdrop,.melody-art) {
    max-width:none;
    mask-image:linear-gradient(transparent,#000 6%,#000 94%,transparent);
  }
}
</style>
