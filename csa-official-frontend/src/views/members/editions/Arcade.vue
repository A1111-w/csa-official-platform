<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover arcade">
    <div class="machine">
      <div class="marquee"><slot name="office" /> <span aria-hidden="true">◀◀ TWO POINTERS ▶▶</span></div>
      <div class="crt"><PaintedScene small class="jacket" name="cheng-siyuan"/>
        <div class="scan" aria-hidden="true"></div>
        <div class="high-score"><slot name="name" /> <slot name="quote" /></div>
        <div class="fish"><slot name="actor" /></div>
      </div>
      <div class="console"><div class="stick" aria-hidden="true"><i></i></div>
        <slot name="kit" /> <div class="actions"><slot name="play" /> <slot name="learn" /></div>
      </div>
    </div>
  </div>
  <div v-else class="journal arcade">
    <div class="char-sheet"><slot name="bio" /> <slot name="skills" /></div>
    <div class="code-lab"><slot name="exercise" /></div>
    <div class="game-mail"><slot name="chat" /> <slot name="reading" title="下一关" /></div>
  </div>
</template>

<style>
[data-portrait="cheng-siyuan"] .portrait:not(.playing) .backdrop { opacity:.34; filter:blur(3px); }
[data-portrait="cheng-siyuan"] .portrait:not(.playing)::after { background:linear-gradient(#0d062a,transparent 43%,#130b2c); }
.cover.arcade {
  display:flex; flex-direction:column; justify-content:center; padding:var(--inset) 8% 4%;
  --pink:#ff45a8; --blue:#60f6ff; --edge:#7755ae; --arc-font:Consolas,'Courier New',monospace;
}
.cover.arcade .machine {
  background:linear-gradient(120deg,#381867 7%,#251733 30%,#24143b 77%,#351474);
  border:2px solid var(--edge); padding:0 1.6% 1.5%; border-radius:2rem 2rem .88rem .88rem;
  box-shadow:inset 0 4px #a074dc,inset 0 -6px #180a29,0 12px #0c0420,0 24px 70px #2106ba78;
}
.cover.arcade .marquee {
  display:flex; justify-content:space-between; gap:1rem; align-items:center; padding:.96rem 2.6%;
  font:bold clamp(.95rem,1.36cqw,1.4rem) var(--arc-font); color:var(--blue); letter-spacing:.15em;
}
.cover.arcade .office { color:#efffff; }
.cover.arcade .marquee::before {
  content:''; order:0; width:5.2rem; height:1.3rem; opacity:.95;
  background:repeating-conic-gradient(#fbf1ff 0 25%,transparent 0 50%) 0 0;
  background-size:1.3rem 1.3rem;
}
.cover.arcade .marquee > span { margin-left:auto; }
.cover.arcade .crt {
  position:relative; isolation:isolate; overflow:hidden; display:grid; grid-template-columns:53% 47%; align-items:center;
  padding:0 5.5%; border:5px solid #0a0115; outline:1px solid var(--edge); border-radius:4% / 8%;
}
.cover.arcade .crt > .jacket { position:absolute; inset:0; z-index:-3; object-position:right 62%; }
.cover.arcade .crt::after {
  content:""; position:absolute; inset:0; z-index:-2; pointer-events:none; border-radius:inherit;
  background:linear-gradient(95deg,#0b0632f5, #1c043abe 43%,#26004433);
  box-shadow:inset 0 0 40px #090115,inset 0 0 5px var(--blue);
}
.cover.arcade .scan { position:absolute; inset:0; pointer-events:none; z-index:2; background:repeating-linear-gradient(transparent 0 3px,#19042239 3px 4px); }
.cover.arcade .crt::before {
  content:''; position:absolute; inset:auto 0 -1px; height:44%; z-index:-1; transform-origin:bottom; transform:perspective(12rem) rotateX(53deg) scale(1.4);
  background:linear-gradient(90deg,#c344ff77 1px,transparent 1px) 50% 0 / 5% 100%,linear-gradient(0deg,#db58ff88 1px, transparent 1px) 0 0 / 100% 15%;
  mask-image:linear-gradient(transparent,#000);
}
.cover.arcade .fish { position:relative; aspect-ratio:1; width:min(104%,max(23rem,55svh)); justify-self:center; }
.cover.arcade .high-score { padding:2rem 0; }
.cover.arcade .nameplate { font-size:clamp(5.1rem,9.92cqw,11rem); }
.cover.arcade h1 {
  text-shadow:.033em .032em var(--pink),-.03em -.015em #37e4ff,0 0 .35em #9501eb;
  animation:crt-shift 8s steps(1) infinite;
}
@keyframes crt-shift { 0%,88%,96% { translate:0; } 86%,94% { translate:1px -1px; text-shadow:.055em .025em var(--pink),-.04em 0 #13ebff; } }
.cover.arcade .lead { margin:1.3rem 0 0; color:#f6edff; text-shadow:0 2px 4px #16052f; }
.cover.arcade .console {
  display:flex; position:relative; align-items:center; justify-content:space-between; gap:1rem;
  padding:1.45rem 4% .6rem; background:linear-gradient(#170e2680,#45226488 40%,transparent); border-bottom:2px solid #6c4397;
}
.cover.arcade .stick {
  flex:none; position:relative; width:clamp(4rem,7.2cqw,7.8rem); height:1.8rem; margin:3.2rem .8rem 0;
  background:radial-gradient(ellipse,#040312 25%,#3c2f5c 26% 42%,#150e32 46% 62%,#e378fe 65%,#291841 68%);
  border-radius:50%; box-shadow:0 3px 7px #040311;
}
.cover.arcade .stick i { position:absolute; bottom:44%; height:3.5rem; width:.85rem; left:44%; background:linear-gradient(90deg,#655a79,#f3d6ff,#605072); transform-origin:bottom; rotate:-14deg; }
.cover.arcade .stick i::before { content:''; position:absolute; top:-1.15rem; left:-1.2rem; width:3.25rem; height:3.25rem; border-radius:50%; background:radial-gradient(circle at 35% 25%,#fff4fa 4%,#ff569c 16%,#d4005c 40%,#740647 67%,#f14f8e); box-shadow:0 0 12px #f3249c66; }
.cover.arcade .belt { gap:clamp(1.1rem,2.2cqw,2.7rem); }
.cover.arcade .belt button { gap:.7rem; letter-spacing:.1em; }
.cover.arcade .belt span { width:clamp(2.75rem,4.25cqw,4.4rem); border:2px solid #56e2f7; box-shadow:0 5px #2873ab,0 7px 0 2px #080615,0 0 10px #29c3de; }
.cover.arcade .belt button:nth-child(2) span { border-color:#ff68ce; box-shadow:0 5px #be267d,0 7px 0 2px #080615,0 0 10px #f24fcd; }
.cover.arcade .belt button:nth-child(3) span { border-color:#ffeb66; box-shadow:0 5px #c56a2a,0 7px 0 2px #080615,0 0 10px #ed9e41; }
.cover.arcade .belt button:is(:hover,:focus-visible,[aria-pressed=true]) span { translate:0 4px; filter:brightness(1.5); }
.cover.arcade .shelf :is(.turn,.shelf-label) { color:#e0bfec; margin:0 auto; }
.cover.arcade .actions { justify-content:center; }
.cover.arcade .play-tag { color:#1d0629; background:#73f5ed; border-radius:.5rem; border:3px double #053347; box-shadow:0 6px #2d8bbc,0 8px #0c0718,0 0 12px #60fff755; }
.cover.arcade .try { color:#ffc7eb; }
.cover.arcade + .pocket { --at:73%; --note-bottom:29%; }
.journal.arcade { font-family:Consolas,system-ui,sans-serif; grid-template-columns:.92fr 1.15fr; --round:.1rem; }
.journal.arcade .bio h2,.journal.arcade .exercise h2 { font-family:inherit; color:#8bf7ff; }
.journal.arcade .bio h2::before { content:'> '; color:#ffafdc; }
.journal.arcade .skills li { border-left:3px solid currentColor; }
.journal.arcade .exercise { border-radius:.25rem; padding-top:2.6rem; box-shadow:inset 0 1.42rem #543d72; }
.journal.arcade .code-lab { position:relative; }
.journal.arcade .code-lab::before { content:'● ● ●'; position:absolute; left:1rem; top:0; font:.74rem/1.42rem ui-monospace,monospace; color:#ffbfed; }
.journal.arcade .game-mail { grid-column:1/-1; display:grid; grid-template-columns:1.1fr 1fr; gap:2rem; padding-top:2rem; border-top:1px dashed var(--pen); }
@container member-page (max-width:73rem) {
  .cover.arcade { padding-inline:5%; }
  .cover.arcade .actions { flex-direction:column; gap:.4rem; }
}
@container member-page (max-width:54rem) {
  .cover.arcade { padding:var(--inset) 4% 2.3rem; align-items:center; }
  .cover.arcade .machine { width:min(100%,31rem); padding:0 2.3% 1rem; border-radius:1.35rem; }
  .cover.arcade .marquee { padding:.8rem 3%; gap:.7rem; }
  .cover.arcade .marquee > span,.cover.arcade .stick { display:none; }
  .cover.arcade .marquee::before { width:3.9rem; height:1.3rem; }
  .cover.arcade .office,.cover.arcade .office span { font-size:.78rem; letter-spacing:.03em; gap:.32em; }
  .cover.arcade .crt { grid-template-columns:100%; background-position:right center; border-radius:1.1rem; }
  .cover.arcade .high-score { padding:1.3rem 0 0; text-align:center; }
  .cover.arcade .nameplate { justify-content:center; font-size:clamp(3.45rem,15cqw,5.6rem); }
  .cover.arcade .lead { margin:.5rem 0 0; font-size:.94rem; text-wrap:balance; }
  .cover.arcade .fish { width:min(100%,15.7rem); margin:-.43rem auto; }
  .cover.arcade .console { display:grid; grid-template-columns:1fr; gap:.6rem; padding:1.2rem .46rem .3rem; }
  .cover.arcade .belt { justify-content:center; gap:clamp(1.35rem,7cqw,2.75rem); }
  .cover.arcade .actions { flex-direction:row; gap:.4rem 1.2rem; }
  .journal.arcade,.journal.arcade .game-mail { grid-template-columns:100%; }
  .profile .journal.arcade .exercise { padding-top:2.7rem; }
}
@container member-page (max-width:54rem) { .cover.arcade .crt > .jacket { object-position:right center; } }
</style>
