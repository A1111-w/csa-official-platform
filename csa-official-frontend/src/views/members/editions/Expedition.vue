<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover expedition">
    <svg class="ridge" viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <path d="M-20 317 114 305 142 277 208 277 293 221 404 201 474 213 532 124 629 175 691 94 776 71 803 42" stroke="currentColor" stroke-width="2.4" stroke-dasharray="6 5"/>
      <g fill="#f5591c" stroke="white" stroke-width="3"><circle cx="142" cy="277" r="7"/><circle cx="293" cy="221" r="7"/><circle cx="532" cy="124" r="7"/></g>
    </svg>
    <div class="exp-name"><slot name="office" /> <slot name="name" /> <slot name="quote" /></div>
    <div class="climber"><slot name="actor" /></div>
    <div class="hike-route">
      <div class="hike-metrics"><b>05</b><span>背包容量<br/>登顶计划</span></div>
      <slot name="kit" />
      <div class="actions"><slot name="play" /> <slot name="learn" /></div>
    </div>
  </div>
  <div v-else class="journal expedition">
    <div class="waypoint"><span>01</span>大本营</div>
    <div class="route-copy"><slot name="bio" /> <slot name="skills" /></div>
    <div class="waypoint"><span>02</span>试试身手</div>
    <slot name="exercise" />
    <div class="waypoint"><span>03</span>山顶碰头</div>
    <div class="camp"><slot name="chat" /> <slot name="reading" title="下一处营地" /></div>
  </div>
</template>

<style>
/* A broad mountain poster with the weight allowance and pack list on the trail. */
[data-portrait="zhou-baichuan"] .portrait:not(.playing)::after { background:linear-gradient(109deg,#e0f2fc 2%,#edf8fece 31%,transparent 62%),linear-gradient(#dbedfad9,transparent 26%); }
.cover.expedition { display:grid; grid-template-columns:1fr 1.14fr; grid-template-rows:1fr auto; align-items:center; padding:var(--inset) 6% 3.4cqw; }
.cover.expedition .ridge { position:absolute; left:0; bottom:14%; width:92%; height:55%; color:#f05a1b; z-index:-1; }
.cover.expedition .exp-name { border-left:.6cqw solid #f35b19; padding:0 0 .6rem 2.25cqw; margin-bottom:5cqw; }
.cover.expedition .office { color:#143954; background:#f4fbffb8; border:1px solid #224b66; padding:.35rem .8rem; display:inline-flex; letter-spacing:.07em; }
.cover.expedition .nameplate { width:fit-content; font-size:13.35cqw; transform:skew(-8deg); margin:1.4cqw 0 1cqw -.09em; color:#0b3253; text-shadow:.025em .025em #fff; }
.cover.expedition .lead { font-weight:600; line-height:1.65; max-width:20em; text-wrap:balance; background:linear-gradient(transparent 65%,#fef2bfbc 65%); width:fit-content; }
.cover.expedition .climber { height:clamp(23rem,38cqw,42rem); margin-left:-3cqw; }
.cover.expedition .hike-route { grid-column:1/-1; background:#0c2e46; color:#f3fbff; position:relative; display:grid; align-items:center; grid-template-columns:auto 1fr auto; padding:1.45rem 2.7cqw; border-bottom:.38rem solid #ff6120; gap:2.5cqw; box-shadow:0 1.1rem 2.5rem -1.1rem #10395dcc; }
.cover.expedition .hike-metrics { display:flex; gap:.84rem; align-items:center; }
.cover.expedition .hike-metrics b { font:400 4rem/1 var(--signature),Impact,sans-serif; color:#ff8146; font-variant-numeric:tabular-nums; transform:skew(-6deg); }
.cover.expedition .hike-metrics span { font-size:.85rem; line-height:1.6; letter-spacing:.12em; }
.cover.expedition .shelf { display:flex; justify-content:space-around; align-items:center; border-inline:1px solid #c3d6ea66; }
.cover.expedition .belt { gap:2cqw; }
.cover.expedition .belt button { flex-direction:row; font-size:.97rem; }
.cover.expedition .belt span { background:transparent; width:3rem; border:0; }
.cover.expedition .belt button:hover span { background:#145182; box-shadow:none; }
.cover.expedition .shelf :is(.turn,.shelf-label) { color:#ffc986; }
.cover.expedition .scene-opener { background:#f66522; border-radius:.2rem; color:#111e2b; }
.cover.expedition .play-tag { font-weight:850; letter-spacing:.05em; }
.cover.expedition .actions { gap:.36rem 1.5cqw; }
.cover.expedition .try { font-size:.98rem; }
.cover.expedition + .pocket { --at:74%; --note-bottom:calc(10rem + 3.5cqw); }
.profile .journal.expedition { width:min(80%,62rem); grid-template-columns:9.2rem minmax(0,1fr); gap:0 4%; align-items:stretch; }
.journal.expedition .waypoint {
  position:relative; border-left:2px dashed #dd7736; font-size:1rem; font-weight:700;
  padding:0 0 2rem 1.8rem; color:#954129; letter-spacing:.12em;
}
.journal.expedition .waypoint::before { content:""; position:absolute; background:#ff5c22; left:-.61rem; top:1rem; width:1.1rem; aspect-ratio:1; border-radius:100%; border:3px solid var(--bg); box-shadow:0 0 0 1px #ff8142; }
.journal.expedition .waypoint span { display:block; font:400 4.7rem/1 var(--signature),Impact,sans-serif; color:#163950; transform:skew(-6deg); margin-bottom:.4rem; }
.journal.expedition .waypoint:nth-last-child(2) { border-color:transparent; }
.journal.expedition .route-copy { padding-bottom:3.65rem; }
.journal.expedition .exercise { border-radius:0; background:#f4fbff; border-top:.32rem solid #ff6925; margin-bottom:3.65rem; }
.journal.expedition .reading { margin:2rem 0 0 .7rem; padding-left:1.8rem; border-left:2px dashed #e17d4d; }
.journal.expedition .work li,.journal.expedition .reading h2 { position:relative; }
.journal.expedition .work li::before,.journal.expedition .reading h2::before { content:""; position:absolute; left:calc(-1.8rem - 7px); top:1.32rem; background:#fa601e; border:2px solid white; width:12px; height:12px; border-radius:50%; }
.journal.expedition .reading h2::before { top:.28rem; }
@container member-page (max-width:77rem) {
  .cover.expedition .hike-metrics { gap:.38rem; }
  .cover.expedition .hike-metrics b { font-size:2.8rem; }
  .cover.expedition .hike-metrics span { font-size:.74rem; white-space:nowrap; }
  .cover.expedition .belt button { flex-direction:column; }
  .cover.expedition .hike-route { padding-inline:2.2cqw; }
}
@container member-page (max-width:65rem) {
  .cover.expedition .hike-metrics { display:none; }
  .cover.expedition .hike-route { grid-template-columns:1fr auto; }
  .cover.expedition .shelf { border-left:0; }
}
@container member-page (max-width:54rem) {
  .cover.expedition { padding:5.4rem 0 0; grid-template-columns:1fr; grid-template-rows:auto auto auto; }
  .cover.expedition .exp-name { position:relative; z-index:1; margin:0 0 0 6%; border-width:.37rem; padding-left:4%; }
  .cover.expedition .nameplate { font-size:clamp(4.4rem,21cqw,7rem); margin:1.3cqw 0 .45rem -.04em; }
  .cover.expedition .office { font-size:.78rem; }
  .cover.expedition .lead { max-width:55%; font-size:.94rem; background:none; text-shadow:0 1px 3px #fff; }
  .cover.expedition .ridge { width:100%; bottom:24%; height:34%; }
  .cover.expedition .climber { width:min(72%,24rem); height:min(67cqw,21rem); margin:max(-10cqw,-3rem) 3% 0 auto; }
  .cover.expedition .hike-route { grid-template-columns:1fr; padding:1.1rem 5.2%; gap:.9rem; }
  .cover.expedition .shelf { justify-content:center; gap:1rem; border:none; flex-wrap:wrap; }
  .cover.expedition .belt { gap:3cqw; }
  .cover.expedition .belt button { font-size:.87rem; }
  .cover.expedition .actions { justify-content:center; gap:.4rem 1rem; }
  .cover.expedition .try { font-size:.88rem; }
  .profile .journal.expedition { grid-template-columns:100%; width:min(100% - 2.7rem,37rem); }
  .journal.expedition .waypoint { display:flex; gap:.7rem; align-items:center; font-size:.89rem; padding:0 0 .8rem; border:none; }
  .journal.expedition .waypoint::before { position:static; width:.75rem; }
  .journal.expedition .waypoint span { font-size:2.4rem; margin:0; }
  .journal.expedition .route-copy { padding-bottom:2rem; }
  .journal.expedition .exercise { margin-bottom:2rem; }
}
@container member-page (max-width:22rem) {
  .cover.expedition .shelf { gap:.3rem; }
  .cover.expedition .hike-route { padding-inline:3%; }
}
</style>
