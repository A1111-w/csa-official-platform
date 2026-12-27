<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover theatre">
    <div class="dial">
      <svg aria-hidden="true" viewBox="0 0 600 600" stroke="currentColor" fill="none">
        <circle cx="300" cy="300" r="296" stroke-width="2"/><circle cx="300" cy="300" r="288"/>
        <circle cx="300" cy="300" r="277" stroke-width="12" stroke-dasharray="2 27.007"/>
        <circle cx="300" cy="300" r="228" stroke-width="2" /><circle cx="300" cy="300" r="222"/>
        <g v-for="(mark,n) in ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']" :key="n" :transform="'rotate('+ n*30 +' 300 300)'">
          <text x="300" y="63" text-anchor="middle" font-size="26" font-family="Georgia,serif" fill="currentColor" stroke="none">{{ mark }}</text>
        </g>
      </svg>
      <slot name="actor" />
    </div>
    <div class="ticket">
      <div class="ticket-print"><span>暮 光 剧 场</span><b>00 : 05</b></div>
      <slot name="name" /> <slot name="office" /> <slot name="quote" /> <slot name="play" /> <slot name="learn" />
      <div class="tear"><slot name="kit" /></div>
    </div>
  </div>
  <div v-else class="journal theatre">
    <div class="playbill"><slot name="bio" /> <slot name="skills" /></div><div class="bill-time"><slot name="exercise" /> <slot name="chat" /></div><slot name="reading" title="散场之后" />
  </div>
</template>

<style>
[data-portrait="tang-yuqing"] .portrait:not(.playing) .backdrop { object-position:65% 55%; }
[data-portrait="tang-yuqing"] .portrait:not(.playing)::after {
  background:linear-gradient(180deg,#310a22d4,transparent 30%,#430521b0),
    repeating-linear-gradient(95deg,#350320e8 0 1%,#78122c9b 2%,#27021fe0 4%);
  mask-image:linear-gradient(90deg,black,transparent 18%,transparent 77%,black),linear-gradient(black,transparent 28%,transparent 76%,#000a);
}
.cover.theatre {
  position:relative; display:grid; grid-template-columns:53% 41%; column-gap:6%; align-items:center; align-content:center;
  padding:var(--inset) 9% 4.5%; color:#ffde99;
}
.cover.theatre::before { content:''; position:absolute; inset:0; z-index:-1; background:radial-gradient(ellipse closest-side at 29% 50%,#ffd08030,#3e071cc2 71%,transparent); }
.cover.theatre .dial { aspect-ratio:1; position:relative; border-radius:50%; background:radial-gradient(circle,#56122e66 52%,#3b1227c9 52.5%,#390923bf 67%,transparent 68%); }
.cover.theatre .dial > svg { position:absolute; width:100%; inset:0; filter:drop-shadow(0 0 4px #ff973e88); pointer-events:none; }
.cover.theatre .dial::before { content:''; position:absolute; inset:3.4%; border-radius:50%; border:1px solid #fec76d80; background:conic-gradient(transparent 98%,#ffdd9d9c 99%,#fffcd4 100%); animation:clock-sweep 60s linear infinite; }
@keyframes clock-sweep { to { rotate:1turn; } }
.cover.theatre .actor-hit { width:77%; height:77%; position:absolute; top:11.5%; left:11.5%; }
.cover.theatre .ticket {
  --red:#882337; position:relative; text-align:center; padding:1.45rem 1.45rem .7rem;
  color:#582137; background:repeating-linear-gradient(35deg,#8f58140a 0 1px,transparent 1px 4px),linear-gradient(150deg,#fff8df,#fce2b4);
  box-shadow:inset 0 0 0 6px #fbe2b8,inset 0 0 0 7px #b37040,0 32px 50px #16031978; border-radius:.35rem;
}
.cover.theatre .ticket-print { color:var(--red); display:flex; justify-content:space-between; gap:.5rem; flex-wrap:wrap; padding:0 0 .85rem; border-bottom:3px double currentColor; font:700 1.12rem var(--serif); }
.cover.theatre .ticket-print b { font:600 1rem ui-monospace,monospace; letter-spacing:.09em; }
.cover.theatre .nameplate { justify-content:center; color:var(--red); margin:.23em 0 .14em; font-size:clamp(3.4rem,5.8cqw,6.8rem); }
.cover.theatre .office { justify-content:center; }
.cover.theatre .lead { margin:1.05rem auto; max-width:18em; font-size:clamp(.98rem,1.27cqw,1.28rem); text-wrap:balance; }
.cover.theatre .play-tag { background:var(--red); padding-inline:1.4rem; color:#fff6d7; border-radius:.22rem; outline:1px solid #f5cda9; outline-offset:-5px; }
.cover.theatre .try { display:flex; margin:.25rem auto; }
.cover.theatre .tear { position:relative; padding:1.15rem 0 0; margin:.65rem -1.45rem 0; border-top:2px dashed #984d28a3; }
.cover.theatre .tear::before,.cover.theatre .tear::after { content:''; position:absolute; top:-.67rem; width:.65rem; height:1.25rem; background:#421627; }
.cover.theatre .tear::before { left:0; border-radius:0 1rem 1rem 0; }
.cover.theatre .tear::after { right:0; border-radius:1rem 0 0 1rem; }
.cover.theatre .belt { justify-content:center; gap:clamp(.85rem,3cqw,2.7rem); }
.cover.theatre .belt span { border-radius:50%; width:clamp(2.8rem,3.8cqw,4.2rem); border:3px double #ffca88; }
.cover.theatre :is(.shelf-label,.turn) { margin:0 auto; color:var(--red); }
.cover.theatre + .pocket { --at:30%; }
.journal.theatre .playbill { text-align:center; border-top:3px double var(--spot); max-width:45rem; margin:0 auto; }
.journal.theatre .playbill h2 { display:inline-block; padding:0 1.4rem; background:var(--bg); translate:0 -.75em; color:var(--spot); font-family:var(--signature); }
.journal.theatre .prose { text-align:left; text-indent:2em; }
.journal.theatre .skills { justify-content:center; }
.journal.theatre .bill-time { display:grid; grid-template-columns:1.3fr 1fr; gap:clamp(1.8rem,5cqw,5rem); align-items:center; }
.journal.theatre .exercise { border-radius:.15rem; border:3px double var(--line); }
.journal.theatre .reading { text-align:center; }
.journal.theatre .work a { justify-content:center; gap:2rem; }
@container member-page (max-width:54rem) {
  .cover.theatre { grid-template-columns:min(88%,25rem); justify-content:center; padding:var(--inset) 0 2rem; }
  .cover.theatre .dial { width:min(68cqw,19rem); justify-self:center; margin-bottom:-4%; }
  .cover.theatre .nameplate { font-size:clamp(3.1rem,13cqw,4.6rem); margin:.14em 0; }
  .cover.theatre .ticket { padding:1rem 1.2rem .65rem; }
  .cover.theatre .ticket-print { font-size:.9rem; padding-bottom:.55rem; }
  .cover.theatre .lead { margin:.64rem auto; }
  .cover.theatre .tear { margin:.35rem -1.2rem 0; padding-top:.9rem; }
  .cover.theatre .belt { gap:1.8rem; }
  .journal.theatre .bill-time { grid-template-columns:100%; }
  .journal.theatre .playbill { margin-top:1rem; }
}
</style>
