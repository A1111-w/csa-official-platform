<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover sticker">
    <div class="snap">
      <div class="snap-frame"><PaintedScene small class="jacket" name="chen-yingxue"/><span class="tape" aria-hidden="true"></span><slot name="actor" />
        <div class="snap-line" aria-hidden="true">Yingxue <span>♥</span> &amp; Miao</div>
      </div>
      <svg class="doodle" aria-hidden="true" viewBox="0 0 120 130" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">
        <path d="M30 65c-31-32-15-47-3-26C44 19 55 39 30 65ZM72 89l6-21 8 20 22 6-20 6-9 22-7-22-21-4Z"/><path d="m59 19 8 12m20-21-4 18m27-1L98 37"/>
      </svg>
    </div>
    <div class="paste"><slot name="office" /> <slot name="name" /> <slot name="quote" />
      <div class="actions"><slot name="play" /> <slot name="learn" /></div>
      <div class="sticker-row"><slot name="kit" /></div>
    </div>
  </div>
  <div v-else class="journal sticker">
    <div class="memo"><slot name="bio" /> <slot name="skills" /></div><div class="bubble"><slot name="chat" /></div>
    <div class="checks"><slot name="exercise" /> <slot name="reading" title="贴在屏幕边上的小事" /></div>
  </div>
</template>

<style>
/* The Polaroid and hand-written sticker sheet live on a pastel grid. */
[data-portrait="chen-yingxue"] .portrait:not(.playing) .backdrop { opacity:.19; object-position:center; }
[data-portrait="chen-yingxue"] .portrait:not(.playing)::after {
  background:linear-gradient(90deg,#cc6da31a 1px,transparent 1px) 0 0/36px 36px,linear-gradient(#cc6da31a 1px,transparent 1px) 0 0/36px 36px,
    radial-gradient(ellipse at 68% 46%,#fff7e9cf,transparent 77%);
}
.cover.sticker {
  display:grid; grid-template-columns:47% minmax(0,1fr); align-items:center; gap:8%;
  padding:calc(var(--inset) + 2.5cqw) 8% clamp(5rem,7cqw,8rem);
}
.cover.sticker .snap { position:relative; rotate:-7deg; }
.cover.sticker .snap-frame { position:relative; background:#fffef9; padding:3.4%; box-shadow:1px 2px 4px #733d6850,0 20px 40px #66256128; border-radius:.19rem; }
.cover.sticker .snap-frame::before { content:""; position:absolute; z-index:-1; inset:1% 0 3%; rotate:12deg; background:#fff7d6; box-shadow:0 5px 10px #66324a30; }
.cover.sticker .snap-frame::after { content:""; position:absolute; inset:3.4% 3.4% 15%; background:linear-gradient(135deg,#f6c9f831,#f2cbef7d); }
.cover.sticker .tape,.journal.sticker .memo::before { content:""; position:absolute; top:0; left:32%; width:37%; height:3.55cqw; translate:0 -50%; z-index:3; rotate:6deg; background:repeating-linear-gradient(45deg,#ff7ea7cb 0 8px,#ffb2c8d6 8px 16px); clip-path:polygon(0 0,100% 0,98% 28%,100% 60%,98% 80%,100% 100%,0 100%,2% 76%,0 55%,2% 30%); }
.cover.sticker .actor-hit { aspect-ratio:1; height:auto; z-index:2; }
.cover.sticker .companion { scale:1.1; rotate:3deg; }
.profile .portrait:not(.still) .sticker .actor-hit:is(:hover,:focus-visible) .companion { scale:1.12; }
.cover.sticker .snap-line { display:flex; justify-content:center; gap:.5em; padding:.45em 0 .13em; font:italic 700 2.55cqw/1.2 Georgia,serif; color:#492957; }
.cover.sticker .snap-line span { color:#f3487e; }
.cover.sticker .doodle { position:absolute; width:23%; top:-8%; right:-13%; color:#f04b8f; rotate:16deg; filter:drop-shadow(1px 3px white); }
.cover.sticker .office { position:relative; display:inline-flex; color:#72326e; border-bottom:5px solid #ffd37c; rotate:-2deg; }
.cover.sticker .nameplate { font-size:10.75cqw; color:#af326b; rotate:-3deg; margin:1.75cqw 0 1.2cqw -.04em; }
.cover.sticker h1 { -webkit-text-stroke:.014em #913269; paint-order:stroke fill; filter:drop-shadow(.027em .025em 0 #fff) drop-shadow(-.025em -.02em 0 white) drop-shadow(.045em .06em #ed8eb7); }
.cover.sticker .lead { position:relative; color:#592e57; background:#fff9fb; border:2px solid #642155; padding:.65em 1.15em; border-radius:1.4rem 1.4rem 1.4rem .22rem; width:fit-content; box-shadow:4px 4px #e5a3c2; }
.cover.sticker .actions { margin-block:2.5cqw; color:#5d2248; }
.cover.sticker .scene-opener { background:#ff9cbf; border-radius:2rem; border:2px solid #542144; box-shadow:0 5px #542144; }
.cover.sticker .shelf { display:flex; gap:1.8cqw; align-items:center; }
.cover.sticker .belt button { color:#6c2054; }
.cover.sticker .belt span { background:#ffe69f; border:3px solid #fff; border-radius:.9rem; rotate:-7deg; box-shadow:0 2px 6px #68285e45; }
.cover.sticker .belt button:nth-child(2) span { background:#8ddfe5; rotate:8deg; }
.cover.sticker .belt button:last-child span { background:#ffa6cf; }
.cover.sticker .shelf :is(.shelf-label,.turn) { color:#8c2e56; border-bottom:2px dashed #da77a0; }
.cover.sticker + .pocket { --at:28%; }
.journal.sticker { grid-template-columns:1fr 1fr; gap:2.2rem 6%; }
.journal.sticker .memo { position:relative; padding:clamp(1.6rem,3.1cqw,3.5rem); background:#fffcf2; box-shadow:2px 7px 14px #5a316817; rotate:-1.3deg; border:1px solid #f0dfce; }
.journal.sticker .memo::before { height:1.95rem; rotate:4deg; }
.journal.sticker .checks { grid-area:1/2/3/3; display:grid; gap:2rem; }
.journal.sticker .exercise { background:#fff8ff; border:2px solid #4c1b54; border-radius:2rem; box-shadow:5px 6px #e8acd4; }
.journal.sticker .bubble { margin-left:4%; }
.journal.sticker .topics button { border:1px solid #823783; border-radius:1.3rem 1.3rem 1.3rem .1rem; }
@container member-page (max-width:54rem) {
  .cover.sticker { grid-template-columns:1fr; padding:6.3rem 6% 2.4rem; gap:.2rem; }
  .cover.sticker .snap { width:min(63cqw,19rem); margin:auto; }
  .cover.sticker .tape { height:1.45rem; }
  .cover.sticker .snap-line { font-size:1rem; }
  .cover.sticker .paste { display:flex; flex-direction:column; align-items:center; position:relative; }
  .cover.sticker .office { order:1; margin:.75rem 0; }
  .cover.sticker .nameplate { font-size:min(18.2cqw,6rem); margin:.65rem 0 0 11%; }
  .cover.sticker .lead { margin:.35rem 0 .3rem; order:2; padding:.59em .9em; font-size:.95rem; }
  .cover.sticker .actions { order:3; justify-content:center; margin:1.35rem 0; }
  .cover.sticker .sticker-row { order:4; }
  .cover.sticker .shelf { gap:.7rem; flex-wrap:wrap; justify-content:center; }
  .cover.sticker .belt { gap:.7rem; }
  .journal.sticker { grid-template-columns:1fr; }
  .journal.sticker .checks { grid-area:auto; }
}
.cover.sticker .snap-frame > .jacket { position:absolute; inset:3.4% 3.4% 15%; height:81.6%; width:93.2%; object-position:right center; }
</style>
