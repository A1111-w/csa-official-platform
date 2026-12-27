<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover radio">
    <div class="receiver">
      <i v-for="n in 4" :key="n" class="screw" aria-hidden="true"></i>
      <div class="receiver-top"><strong>PEINING <em>Radio</em></strong><slot name="office" /></div>
      <div class="speaker"><slot name="actor" /></div>
      <div class="broadcast">
        <div class="receiver-display"><slot name="name" />
          <div class="frequencies" aria-hidden="true"><span>FM</span><span>88.5</span><span>94.3</span><span>96.0</span><span>103.5</span><span>MHz</span></div>
        </div>
        <slot name="quote" />
        <div class="actions"><slot name="play" /> <slot name="learn" /></div>
      </div>
      <div class="presets"><slot name="kit" /></div>
    </div>
  </div>
  <div v-else class="journal radio">
    <div class="logbook"><slot name="bio" /> <slot name="skills" /> <slot name="reading" title="频道索引" /></div>
    <div class="terminal"><slot name="exercise" /> <slot name="chat" /></div>
  </div>
</template>

<style>
[data-portrait="xu-peining"] .portrait:not(.playing)::after { background:linear-gradient(10deg,#100a09b8,#06180a25),radial-gradient(ellipse at 65% 26%,#f5721b46,transparent 55%); }
.cover.radio { display:grid; place-items:center; padding:var(--inset) 7% 6%; --brass:#f9c688; }
.cover.radio .receiver {
  width:100%; display:grid; grid-template-columns:43% 1fr; grid-template-rows:auto 1fr auto;
  gap:1.95cqw 4%; position:relative; align-items:center; padding:2.6cqw 4%;
  border-radius:2.7cqw; color:#fce7c5; border:2px solid #cf9655;
  background:linear-gradient(110deg,#6463502b,#050e1000,#edb97516),repeating-linear-gradient(0deg,#101c1b,#101c1b 1px,#15211f 2px,#1d2824 3px);
  box-shadow:0 0 0 4px #180f09,0 0 0 10px #8d4722,0 0 0 13px #d88b4b,0 0 0 17px #5f331c,0 2.3rem 3rem #030607c9,inset 0 1px 10px #f9d69370,inset 0 0 0 8px #041012b5;
}
.cover.radio .screw { position:absolute; width:.81rem; aspect-ratio:1; background:linear-gradient(32deg,#ba7c3d,#ebb976 44%,#2f211b 45% 55%,#bb793e 56%,#714834); border-radius:50%; box-shadow:0 0 0 2px #161414; }
.cover.radio .screw:nth-child(odd) { left:1.36rem; }
.cover.radio .screw:nth-child(even) { right:1.36rem; }
.cover.radio .screw:nth-child(-n+2) { top:1.36rem; }
.cover.radio .screw:nth-child(n+3) { bottom:1.36rem; }
.cover.radio .receiver-top { grid-column:1/-1; display:flex; align-items:center; gap:2.4cqw; color:var(--brass); }
.cover.radio .receiver-top strong { font:700 clamp(1rem,1.7cqw,2rem) Georgia,serif; letter-spacing:.12em; }
.cover.radio .receiver-top em { letter-spacing:.025em; font-weight:400; }
.cover.radio .receiver-top::after { content:""; height:6px; flex:1; border-block:1px solid #b48250; }
.cover.radio .office { order:1; letter-spacing:.06em; }
.cover.radio .speaker {
  position:relative; width:100%; aspect-ratio:1; grid-area:2/1/4/2; border-radius:50%; background:radial-gradient(circle,#12110e 1.8px,transparent 2px) 0 0 /7px 7px,#534b34;
  box-shadow:0 0 0 3px #0d0e0e,0 0 0 5px #bc8752,0 0 0 11px #273733,inset 0 0 0 4px #faca89,inset 0 0 3rem 1.5rem #110c0abd;
}
.cover.radio .broadcast { align-self:center; }
.cover.radio .receiver-display {
  background:repeating-linear-gradient(0deg,#42c6900f,#60efc51a 1px,transparent 2px,transparent 4px),linear-gradient(124deg,#373e2e,#131e18 39%,#0c2829);
  padding:1.2rem 2.3rem 1.5rem; color:#adffd8; border:3px solid #372f23; border-radius:1.3rem;
  box-shadow:0 0 0 2px #cd9c62,inset .2rem .4rem .9rem #000c,0 4px 3px #070a09;
}
.cover.radio .nameplate { font-size:clamp(4.6rem,8.1cqw,8rem); color:#ffda98; text-shadow:0 1px 4px #ff6226,0 2px 14px #f56b0e80; margin:0 0 1rem; justify-content:center; }
.cover.radio .frequencies { display:flex; justify-content:space-between; position:relative; padding-top:1.43rem; font:500 clamp(.75rem,1.15cqw,1.18rem) Consolas,monospace; }
.cover.radio .frequencies::before { content:""; position:absolute; inset:0 0 auto; height:1rem; background:repeating-linear-gradient(90deg,#a3dcc9 0 1px,transparent 1px 2.25%); border-top:1px solid; }
.cover.radio .frequencies::after { content:""; position:absolute; top:-.52rem; left:38%; width:3px; height:1.85rem; background:#ff713d; box-shadow:0 0 7px #ff7839; }
.cover.radio .lead { margin-block:1.55rem 1rem; font-size:clamp(1rem,1.33cqw,1.3rem); }
.cover.radio .play-tag { padding:0; }
.cover.radio .play-tag svg { width:clamp(3.6rem,5cqw,5.55rem); height:auto; padding:.85rem; color:#413123; background:conic-gradient(#a46935,#ffe7ad,#996039,#fff1b2,#a46935); border:4px solid #533725; border-radius:50%; box-shadow:0 0 0 3px #0e130f,0 3px 0 4px #090908,0 0 0 5px #b0885a; rotate:-15deg; transition:rotate .33s; }
.cover.radio .scene-opener:hover svg { rotate:50deg; }
.cover.radio .play-tag { gap:1.2rem; color:var(--brass); }
.cover.radio .try { font-size:.92rem; color:#c0e6df; }
.cover.radio .presets { border-top:1px solid #ac926b80; padding-top:1.24rem; }
.cover.radio .shelf { display:flex; align-items:center; gap:1.4rem; }
.cover.radio .belt { flex:1; gap:.48rem; }
.cover.radio .belt button { flex:1; border:1px solid #dbc59b; background:linear-gradient(#fff2c8,#eac390 77%,#cc9e64); color:#191e20; border-radius:.25rem; padding:.35rem .18rem; box-shadow:0 5px #916744,0 8px 2px #020705,inset 0 2px #fff8; }
.cover.radio .belt button:active,.cover.radio .belt button[aria-pressed=true] { translate:0 4px; box-shadow:0 2px #52321a; }
.cover.radio .belt span { width:2.55rem; border-radius:.46rem; }
.cover.radio .shelf :is(.shelf-label,.turn) { color:#ffca92; }
.cover.radio + .pocket { --at:29%; --note-bottom:10%; }
.journal.radio { grid-template-columns:1fr 1fr; column-gap:6%; font-family:system-ui,sans-serif; }
.journal.radio .logbook .bio h2::before { content:""; width:.46em; height:.46em; display:inline-block; border-radius:50%; background:#ff804b; box-shadow:0 0 11px #ff804ba1; margin-right:.74em; vertical-align:.1em; }
.journal.radio .reading { margin-top:2rem; }
.journal.radio .terminal { display:grid; gap:1.6rem; border:1px solid #956a47; background:#131d1e; border-radius:.6rem; padding:1.45rem; }
.journal.radio .exercise { background:#071614; border:1px solid #354d4a; border-radius:.5rem; }
@container member-page (max-width:64rem) {
  .cover.radio .shelf { gap:.6rem; }
  .cover.radio .receiver-display { padding:1rem 1.35rem; }
  .cover.radio .play-tag { font-size:.94em; }
}
@container member-page (max-width:54rem) {
  .cover.radio { padding:6rem max(6%,1.5rem) 2.8rem; }
  .cover.radio .receiver { width:min(100%,32rem); grid-template-columns:1fr; padding:1.55rem 1.35rem 2rem; gap:1.6rem; border-radius:1.4rem; box-shadow:0 0 0 4px #190e07,0 0 0 9px #ac5d2d,0 0 0 11px #e3a362,0 21px 28px #0009; }
  .cover.radio .receiver-top { flex-wrap:wrap; justify-content:center; gap:.26rem; }
  .cover.radio .receiver-top::after { display:none; }
  .cover.radio .screw { display:none; }
  .cover.radio .speaker { grid-area:auto; width:min(60cqw,14.5rem); margin:auto; }
  .cover.radio .receiver-display { padding:.45rem .75rem .8rem; }
  .cover.radio .nameplate { font-size:clamp(3.1rem,16cqw,5.5rem); margin-bottom:.77rem; }
  .cover.radio .office { justify-content:center; width:100%; font-size:.81rem; letter-spacing:.08em; gap:.9rem; white-space:nowrap; }
  .cover.radio .office span { font-size:inherit; }
  .cover.radio .office span::after { display:none; }
  .cover.radio .lead { margin:1rem 0 .65rem; font-size:.94rem; }
  .cover.radio .actions { justify-content:space-around; gap:.32rem .72rem; }
  .cover.radio .play-tag { gap:.65rem; }
  .cover.radio .play-tag svg { width:2.5rem; padding:.48rem; }
  .cover.radio .shelf { flex-direction:column; gap:.6rem; }
  .cover.radio .belt { width:100%; }
  .cover.radio .belt button { font-size:.82rem; }
  .cover.radio .receiver-top strong { font-size:1.04rem; letter-spacing:.12em; }
  .journal.radio { grid-template-columns:1fr; }
  .journal.radio .terminal { padding:1rem; }
}
</style>
