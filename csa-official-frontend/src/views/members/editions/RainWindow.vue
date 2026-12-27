<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover rain-window">
    <div class="shower" aria-hidden="true"><i v-for="n in 42" :key="n" :style="{left:(n*31.4%105)+'%',animationDelay:-(n*1.57%2)+'s',animationDuration:(1.16+n%7*.16)+'s'}"></i></div>
    <div class="rain-side"><slot name="kit" /></div>
    <div class="lotus"><slot name="actor" /></div>
    <div class="rain-title"><slot name="office" /> <slot name="name" /> <slot name="quote" /></div>
    <div class="listen"><slot name="play" /> <div class="waves" aria-hidden="true"><i v-for="n in 61" :key="n" :style="{height:(15+Math.abs(Math.sin(n*.38)*Math.cos(n*2.3))*83)+'%'}" /></div> <slot name="learn" /></div>
  </div>
  <div v-else class="journal rain-window">
    <div class="walk-text"><slot name="bio" /> <slot name="skills" /></div><div class="walk-map"><slot name="exercise" /></div>
    <div class="walk-mail"><slot name="chat" /> <slot name="reading" title="散步路线" /></div>
  </div>
</template>

<style>
/* Rain is part of the window, the controls are on the sill. */
[data-portrait="gu-mingche"] .portrait:not(.playing) .backdrop { mask-image:linear-gradient(to bottom,#000 75%,transparent); object-position:right 56%; }
[data-portrait="gu-mingche"] .portrait:not(.playing)::after {
  background:linear-gradient(#051e29bb,transparent 25%,transparent 55%,#051c28e0 92%),linear-gradient(265deg,#061e27bb,transparent 68%);
}
.cover.rain-window {
  display:grid; grid-template-columns:13% 45% 42%; grid-template-rows:1fr auto; align-items:center;
  padding:var(--inset) 6% 4.1%; font-family:var(--serif);
}
.cover.rain-window .shower { position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:-1; }
.cover.rain-window .shower i { position:absolute; top:-24%; background:linear-gradient(transparent,#e3fdff90); height:11%; width:1px; animation:rain-streak linear infinite; }
@keyframes rain-streak { 0% { translate:0 0; rotate:8deg; opacity:0; } 38% { opacity:.7; } 100% { translate:-8cqw 1200%; rotate:8deg; opacity:.12; } }
.cover.rain-window .rain-side { justify-self:start; }
.cover.rain-window .shelf,.cover.rain-window .belt { display:flex; align-items:center; flex-direction:column; gap:1.45rem; }
.cover.rain-window .belt button { letter-spacing:.15em; color:#e0fffa; text-shadow:0 0 6px #061d28; }
.cover.rain-window .belt span { background:linear-gradient(45deg,#1f3f47d1,#8ec7b954); border-color:#c7f1e8a6; backdrop-filter:blur(8px); box-shadow:inset 0 2px 2px #fff5; }
.cover.rain-window .shelf :is(.turn,.shelf-label) { color:#eafaf8; border-block:1px solid #bcd4cd6b; background:#1742487d; }
.cover.rain-window .lotus { place-self:end center; width:98%; height:clamp(19rem,32cqw,33rem); margin-block:10% 4%; }
.cover.rain-window .rain-title { text-align:right; align-self:center; padding:5% 2% 5% 0; color:#fffde7; text-shadow:0 5px 22px #102320cf; }
.cover.rain-window .nameplate { justify-content:end; font-size:10.1cqw; margin:2.5cqw -.04em 1.65cqw 0; }
.cover.rain-window .nameplate h1 { letter-spacing:.035em; rotate:-3deg; }
.cover.rain-window .office { justify-content:end; color:#cfffe8; }
.cover.rain-window .lead { letter-spacing:.18em; line-height:2; }
.cover.rain-window .listen {
  grid-column:1/-1; margin-top:1.75rem; display:flex; align-items:center; gap:4cqw;
  border-top:1px solid #fff9; padding-top:1.35rem; color:#f7fff2;
}
.cover.rain-window .play-tag { padding:0; font-size:1.28em; gap:.95em; font-weight:500; }
.cover.rain-window .play-tag svg { display:none; }
.cover.rain-window .play-tag::before { content:"▶"; display:grid; place-items:center; width:3.7rem; height:3.7rem; background:#d9fff2; color:#194242; border-radius:50%; font-size:1.1rem; padding-left:.13em; box-shadow:0 0 0 6px #adffea24; }
.cover.rain-window .waves { flex:1; display:flex; justify-content:space-between; align-items:center; height:3rem; }
.cover.rain-window .waves i { background:#c5f5df96; border-radius:3px; width:.46%; min-width:1px; }
.cover.rain-window .try { color:#f3e2bd; }
.cover.rain-window + .pocket { --at:38%; --note-bottom:calc(7.3rem + 4cqw); }
.profile .journal.rain-window { width:min(calc(100% - 2 * var(--gutter)),57rem); grid-template-columns:1fr; gap:3.5rem; }
.journal.rain-window .walk-text { width:87%; margin:auto; text-align:center; }
.journal.rain-window .bio h2 { letter-spacing:.17em; font-size:clamp(1.8rem,3.2cqw,2.65rem); }
.journal.rain-window .prose { margin-top:1.9rem; text-align:justify; font-family:var(--serif); }
.journal.rain-window .skills { justify-content:center; }
.journal.rain-window .exercise { background:linear-gradient(110deg,#16484b,#113c45); border-radius:.32rem; border-color:#71aca4; }
.journal.rain-window .walk-mail { display:grid; grid-template-columns:1fr 1fr; gap:3rem; }
.journal.rain-window .topics button { background:#12343d; }
@container member-page (max-width:54rem) {
  .cover.rain-window { grid-template-columns:1fr; grid-template-rows:auto; padding:5rem 6% 1.7rem; }
  [data-portrait="gu-mingche"] .portrait:not(.playing)::after { background:linear-gradient(#062634b8 0%,#03222db5 29%,transparent 52%,#052831ec 81%); }
  .cover.rain-window .rain-title { grid-row:1; padding:.75rem 0; }
  .cover.rain-window .nameplate { font-size:min(19.6cqw,6.3rem); margin:.45rem 0 .55rem; }
  .cover.rain-window .lead { font-size:.93rem; letter-spacing:.09em; }
  .cover.rain-window .lotus { grid-row:2; width:min(80%,22rem); height:min(63cqw,18rem); margin:0 auto 0 0; }
  .cover.rain-window .listen { grid-row:3; margin-top:.36rem; padding-top:1rem; justify-content:space-between; gap:.62rem; }
  .cover.rain-window .play-tag { gap:.62em; font-size:1.07em; }
  .cover.rain-window .play-tag::before { width:2.8rem; height:2.8rem; font-size:.85rem; }
  .cover.rain-window .waves { height:2.1rem; }
  .cover.rain-window .waves i:nth-child(2n) { display:none; }
  .cover.rain-window .rain-side { grid-row:4; justify-self:center; margin-top:1.4rem; }
  .cover.rain-window .shelf,.cover.rain-window .belt { flex-direction:row; flex-wrap:wrap; justify-content:center; gap:1rem; }
  .cover.rain-window .shelf :is(.turn,.shelf-label) { font-size:.83rem; }
  .profile .journal.rain-window { width:min(calc(100% - 2.7rem),38rem); gap:2rem; }
  .journal.rain-window .walk-text { width:100%; }
  .journal.rain-window .walk-mail { grid-template-columns:1fr; gap:1.8rem; }
}
@container member-page (max-width:23rem) {
  .cover.rain-window .waves { display:none; }
}
</style>
