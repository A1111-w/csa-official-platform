<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover album">
    <div class="sleeve-art"><div class="lp" aria-hidden="true"></div>
      <div class="album-cover"><PaintedScene small class="jacket" name="shen-jiahe"/><span aria-hidden="true">♫ JIAHE</span><slot name="actor" /></div>
    </div>
    <div class="album-text"><slot name="office" /> <slot name="name" /> <slot name="quote" /></div>
    <div class="player"><slot name="play" /> <slot name="learn" /></div>
    <div class="tracks"><slot name="kit" /></div>
  </div>
  <div v-else class="journal album">
    <div class="side-a"><slot name="bio" /> <slot name="skills" /> <slot name="chat" /></div><div class="side-b"><slot name="exercise" /> <slot name="reading" title="接着听" /></div>
  </div>
</template>

<style>
[data-portrait="shen-jiahe"] .portrait:not(.playing) .backdrop { filter:blur(35px); opacity:.27; }
[data-portrait="shen-jiahe"] .portrait:not(.playing)::after { background:linear-gradient(114deg,#f8ffeeb0,#f2fbff42 49%,#f0f5ffb8 72%); }
.cover.album {
  display:grid; align-content:center; grid-template-columns:58% 42%; grid-template-rows:auto auto auto;
  gap:1.35rem 0; padding:var(--inset) 7% 5%; color:#122a65;
}
.cover.album .sleeve-art {
  align-self:center; grid-row:1/4; position:relative; width:72%; aspect-ratio:1; isolation:isolate;
  filter:drop-shadow(0 20px 22px #1a407234);
}
.cover.album .lp {
  position:absolute; top:2%; left:28%; width:96%; aspect-ratio:1; border-radius:50%; z-index:-1; border:4px solid #101827;
  background:radial-gradient(circle,#0d1c35 0 2%,#ffb747 2.2% 29%,transparent 30%),
    repeating-radial-gradient(transparent 0 1px,#65769672 1px 2px,transparent 2px 3px),
    conic-gradient(#080e1c,#4b5b79 7%,#080e1c 14%,#090c1f 25%,#506588 34%,#06091c 42% 60%,#435570 73%,#070915 80%,#080e1c);
  box-shadow:inset 0 0 0 2px #667695,2px 3px 6px #0a183874;
}
.cover.album .lp::before { content:''; position:absolute; inset:5%; border-radius:50%; border:1px solid #adc7ff30;
  background:conic-gradient(transparent 4%,#d5dbff38 12%,transparent 16% 56%,#838fc828 66%,transparent 73%);
  animation:turn-record 13s linear infinite; }
@keyframes turn-record { to { rotate:1turn; } }
.cover.album .album-cover {
  position:relative; height:100%; isolation:isolate;
  border:clamp(4px,.58cqw,10px) solid white; border-radius:.35rem; overflow:hidden; box-shadow:3px 0 10px #07143377;
}
.cover.album .album-cover > span { position:absolute; left:6%; top:4.5%; font:800 clamp(1rem,2cqw,2rem)/1.2 system-ui; letter-spacing:.15em; color:white; text-shadow:0 1px 7px #0410549e; }
.cover.album .album-cover .actor-hit { width:90%; height:90%; margin:8% auto 0; }
.cover.album .office { color:#33549d; }
.cover.album .nameplate { margin:.2em 0 .13em; letter-spacing:-.05em; color:#1c46b5; font-size:clamp(4.6rem,7.5cqw,8rem); }
.cover.album .player { display:flex; align-items:center; gap:.6rem clamp(.85rem,2.2cqw,2.3rem); flex-wrap:wrap; }
.cover.album .play-tag { border-radius:4rem; background:#194bcb; color:#fff; box-shadow:0 6px 18px #1748d435; }
.cover.album .play-tag svg { color:white; }
.cover.album .shelf { display:flex; flex-direction:column-reverse; }
.cover.album .shelf :is(.turn,.shelf-label) { justify-content:start; color:#305094; }
.cover.album .belt { display:grid; grid-template-columns:1fr; gap:0; counter-reset:song; }
.cover.album .belt button {
  display:flex; justify-content:start; flex-direction:row; width:100%; border-top:1px solid #23478938;
  gap:1.2em; padding:.36rem .5rem; font-size:.98rem; transition:background .2s; counter-increment:song;
}
.cover.album .belt button::before { content:counter(song,decimal-leading-zero); font:500 .8rem ui-monospace,monospace; color:#385488; }
.cover.album .belt button::after { content:'♫'; margin-left:auto; font-size:1.28em; color:#3457a4; }
.cover.album .belt button:hover,.cover.album .belt button[aria-pressed=true] { background:#ffffff85; }
.cover.album .belt span { width:2.45rem; border-radius:.48rem; }
.cover.album + .pocket { --at:28%; }
.journal.album { grid-template-columns:1fr; }
.journal.album > div { display:grid; grid-template-columns:4.2rem 1.2fr 1fr; gap:0 6%; padding:2rem 0; border-top:1px solid var(--border); }
.journal.album > div::before { content:'A'; grid-row:1/3; width:100%; aspect-ratio:1; display:grid; place-items:center; border-radius:50%; font:bold 1.7rem/1 Georgia,serif; border:5px double var(--bg); background:var(--pen); color:white; }
.journal.album .side-b::before { content:'B'; }
.journal.album .aside-chat { grid-row:1/3; grid-column:3; }
.journal.album .skills { grid-column:2; }
.journal.album .exercise { grid-column:2; }
@container member-page (max-width:54rem) {
  .cover.album { grid-template-columns:100%; justify-content:center; text-align:center; gap:1.15rem; padding:var(--inset) max(6%,(100% - 29rem) / 2) 1.75rem; }
  .cover.album .sleeve-art { grid-row:auto; width:min(56cqw,17rem); justify-self:center; margin-right:14%; }
  .cover.album :is(.office,.nameplate,.player) { justify-content:center; }
  .cover.album .nameplate { font-size:clamp(3.65rem,15cqw,5.5rem); margin:.08em 0; }
  .cover.album .shelf { flex-direction:row; flex-wrap:wrap; justify-content:center; }
  .cover.album .belt { width:100%; }
  .cover.album .belt button { padding:.18rem; }
  .cover.album .belt span { width:2.2rem; }
  .cover.album .player { column-gap:1rem; }
  .journal.album > div { display:flex; flex-direction:column; padding:1.25rem 0 0; gap:1rem; }
  .journal.album > div::before { width:3rem; font-size:1.16rem; }
  .journal.album .skills { margin:0 0 1rem; }
}
.cover.album .album-cover > .jacket { position:absolute; inset:0; object-position:right center; z-index:-2; }
.cover.album .album-cover::before { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(158deg,#0a2daa86,transparent 40%); }
</style>
