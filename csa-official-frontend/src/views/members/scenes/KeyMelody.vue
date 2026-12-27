<script setup lang="ts">
import { ref, watch } from 'vue'
import type { SceneProps } from './index'
import { strikeKey, useSound } from '@/views/members/scenes/sound'

const props = defineProps<SceneProps>()
// Native pixels in the 1680 × 840 artwork. Top, front and side are
// intentionally different for each key. Draw distant keys first, so a
// nearer key owns any shared edge. The printed labels sit on the fronts.
const keys = [
  {
    name:'Do', label:[733,715,13,55], cue:[759,564],
    top:'M669 636 Q667 629 680 622 L752 570 Q772 556 800 563 L917 589 Q949 595 926 614 L854 665 Q840 678 807 671 L695 646 Q673 642 669 636Z',
    body:'M669 631 Q663 638 656 655 L623 737 Q616 752 635 757 L807 801 Q838 809 857 795 L982 704 Q992 697 985 685 L935 598Z',
  },
  {
    name:'Re', label:[963,572,10,49], cue:[993,438],
    top:'M893 497 Q890 493 900 485 L959 446 Q972 437 994 441 L1096 462 Q1123 467 1104 482 L1056 518 Q1044 529 1021 526 L913 505 Q899 503 893 497Z',
    body:'M893 491 Q884 503 877 518 L837 606 L1018 643 Q1041 648 1058 636 L1156 564 Q1164 558 1157 546 L1116 473Z',
  },
  {
    name:'Mi', label:[1183,468,11,48], cue:[1085,316],
    // The crane stands on the left edge of the blue return key.
    top:'M1101 385 L1163 314 Q1174 301 1200 305 L1342 327 Q1370 333 1352 355 L1299 418 Q1284 439 1253 433 L1116 405 Q1093 400 1101 385Z',
    body:'M1097 387 L1047 487 Q1042 495 1063 499 L1270 540 Q1298 545 1312 526 L1399 422 Q1406 415 1400 406 L1359 337Z',
    crane:'M1123 340 L1153 321 1171 308 1151 290 1118 229 1144 244 1129 206 1207 267 1212 264 1229 278 1255 253 1267 253 1297 274 1260 268 1248 291 1234 318 1197 335 1226 350 1212 361 1186 342 1178 330Z',
  },
  {
    name:'Fa', label:[1423,262,9,41], cue:[1369,180],
    top:'M1366 201 Q1361 196 1370 190 L1408 158 Q1419 149 1435 152 L1529 166 Q1550 169 1537 182 L1501 215 Q1494 223 1478 221 L1383 207 Q1371 205 1366 201Z',
    body:'M1364 196 Q1359 202 1355 211 L1320 286 Q1314 300 1334 304 L1475 325 Q1495 328 1507 318 L1574 251 Q1580 247 1575 236 L1545 175Z',
  },
  {
    name:'Sol', label:[1565,135,7,36], cue:[1502,112],
    top:'M1522 81 Q1520 78 1526 73 L1557 45 Q1565 39 1579 42 L1655 52 Q1677 55 1665 67 L1638 93 Q1632 99 1617 98 L1537 87 Q1526 86 1522 81Z',
    body:'M1522 78 Q1517 82 1512 94 L1481 158 Q1478 168 1491 172 L1616 188 Q1631 190 1640 183 L1680 146 V85 L1670 61Z',
  },
]
const backToFront = keys.map((key, id) => ({...key,id})).reverse()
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
        <mask id="melody-bird">
          <rect width="1680" height="840" fill="white"/>
          <path :d="keys[2].crane" fill="black"/>
        </mask>
      </defs>
      <g v-for="cap in backToFront" :key="cap.id" class="melody-key"
        :data-key="cap.id+1" :class="{lit:note===cap.id, blue:cap.id===2}" @click="playIllustration(cap.id)">
        <path class="key-hit" :d="cap.body" fill="transparent"/>
        <path class="key-hit" :d="cap.top" fill="transparent"/>
        <path v-if="cap.crane" class="key-hit" :d="cap.crane" fill="transparent"/>
        <path class="key-cap" :d="cap.top" :mask="cap.crane?'url(#melody-bird)':undefined"/>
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
    <p>点插画里的琴键，或按数字键 1–5。</p>
    <div ref="keyboard" class="keyboard" role="group" aria-label="演奏琴键">
      <button v-for="(key,i) in keys" :key="key.name" type="button" :aria-label="key.name+' '+(i+1)" :aria-keyshortcuts="String(i+1)"
        :class="{ lit:note===i }" @click="record(i)">{{ i+1 }}<small>{{ key.name }}</small></button>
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
.melody-key { cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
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
  .key-cap { transition:none; }
}
</style>

<style>
/* The painted image and its hit map must have the same bounds at every zoom. */
.profile[data-portrait="shen-jiahe"] .portrait.playing .melody-art { z-index:0; }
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
    max-width:none; width:110cqw; height:55cqw; left:-10cqw;
    mask-image:linear-gradient(transparent,#000 6%,#000 94%,transparent);
  }
  .profile[data-portrait="shen-jiahe"] .portrait.playing:has(.melody-art) .byline {
    padding-top:calc(55cqw + .65rem);
  }
}
</style>
