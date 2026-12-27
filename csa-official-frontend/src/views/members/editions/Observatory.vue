<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover orbit">
    <div class="orbit-title"><slot name="name" /> <slot name="office" /></div>
    <div class="astrolabe">
      <svg aria-hidden="true" viewBox="0 0 500 500" fill="none" stroke="currentColor">
        <circle cx="250" cy="250" r="245"/><circle cx="250" cy="250" r="235" stroke-dasharray="1 5.152" stroke-width="11"/>
        <circle cx="250" cy="250" r="224"/><circle cx="250" cy="250" r="171" stroke-dasharray="1 4"/>
        <path d="M0 250H500M250 0V500" opacity=".5"/><ellipse cx="250" cy="250" rx="248" ry="116" transform="rotate(-26 250 250)" />
        <g v-for="n in 12" :key="n" :transform="'rotate('+ n*30 +' 250 250)'"><path d="M250 3V26"/><path d="M250 28l4 7-4 7-4-7Z" fill="currentColor"/></g>
      </svg>
      <slot name="actor" />
    </div>
    <div class="star-log"><slot name="quote" /> <slot name="play" /> <slot name="learn" /></div>
    <div class="atlas"><slot name="kit" /></div>
  </div>
  <div v-else class="journal orbit">
    <div class="sky-note"><slot name="bio" /></div>
    <div class="sky-desk">
      <div class="sky-index"><slot name="skills" /> <slot name="reading" title="观测记录" /></div>
      <slot name="exercise" />
      <slot name="chat" />
    </div>
  </div>
</template>

<style>
/* A centred planetarium. The orbit and the familiar owl move independently. */
[data-portrait="luo-yuhang"] .portrait:not(.playing) .backdrop { opacity:.42; }
[data-portrait="luo-yuhang"] .portrait:not(.playing)::after {
  background:radial-gradient(ellipse at 52% 59%,#3077bf66,transparent 52%,#051b46c2 88%),
    radial-gradient(1px 1px at 63% 50%,#b8f2ff,transparent) 0 0/73px 89px,radial-gradient(1px 1px at 33% 13%,white,transparent) 0 0/91px 109px;
}
.cover.orbit {
  padding:clamp(4.7rem,6cqw,6.35rem) 6.7% 3.25%;
  display:grid; grid-template-columns:25% 50% 25%; grid-template-rows:auto 1fr; align-items:center;
}
.cover.orbit .orbit-title { grid-column:1/-1; text-align:center; justify-self:center; }
.cover.orbit .office { justify-content:center; margin:1rem auto 0; color:#ffe2ac; }
.cover.orbit .nameplate { font-size:clamp(4.4rem,6.68cqw,7.2rem); letter-spacing:.13em; }
.cover.orbit .nameplate h1 { letter-spacing:.15em; padding-left:.15em; text-shadow:0 0 .29em #69b6ff75; }
.cover.orbit .nameplate::before,.cover.orbit .nameplate::after { content:"✦"; color:#ffdb88; font:400 .32em Georgia,serif; }
.cover.orbit .astrolabe { grid-area:2/2/3/3; justify-self:center; width:min(94%,39cqw); aspect-ratio:1; position:relative; margin-top:1rem; }
.cover.orbit .astrolabe > svg { position:absolute; inset:0; width:100%; color:#ffdb8d; opacity:.78; animation:stage-circle 210s linear infinite; }
.cover.orbit .actor-hit { width:86%; height:86%; margin:7%; }
.cover.orbit .star-log { grid-area:2/1/3/2; display:grid; gap:1.05rem; justify-items:start; }
.cover.orbit .star-log::before { content:"✧"; display:inline-grid; width:100%; font:400 2rem Georgia,serif; color:#ffdf9d; padding-bottom:.6rem; border-bottom:1px solid #fbda905c; }
.cover.orbit .lead { font:400 clamp(1.3rem,2.1cqw,2.35rem)/1.7 var(--serif); text-wrap:balance; }
.cover.orbit .scene-opener { color:#132950; background:#fbdf9c; box-shadow:inset 0 0 0 4px #ffe7aa,inset 0 0 0 5px #875b20; }
.cover.orbit .try { color:#f4db95; }
.cover.orbit .atlas { justify-self:end; width:fit-content; }
.cover.orbit .belt { position:relative; display:grid; justify-items:start; gap:clamp(1rem,2cqw,2.2rem); }
.cover.orbit .belt::before { content:""; position:absolute; top:4%; bottom:5%; left:2.2cqw; width:1px; background:#c2dfff8f; z-index:-1; }
.cover.orbit .belt button { font-family:var(--serif); font-size:clamp(1rem,1.3cqw,1.35rem); flex-direction:row; gap:1.25rem; letter-spacing:.2em; }
.cover.orbit .belt span { box-shadow:0 0 0 5px #3169ac,0 0 0 6px #8bc6ed80; }
.cover.orbit .shelf :is(.turn,.shelf-label) { color:#ffe2a3; margin-top:1.65rem; width:100%; border-top:1px solid #ffebad8c; }
.cover.orbit + .pocket { --at:51%; --note-bottom:4%; }
.profile[data-portrait="luo-yuhang"] { --bg:#071c42; --surface:#102d5e; }
.journal.orbit { grid-template-columns:1fr; padding-top:4rem; }
.journal.orbit .sky-note { text-align:center; max-width:40rem; margin:auto; }
.journal.orbit .bio h2 { font:900 clamp(1.38rem,2.8cqw,2.3rem) var(--signature); letter-spacing:.06em; color:#ffe1a2; margin-bottom:1.8rem; }
.journal.orbit .prose p { text-align:justify; }
.journal.orbit .sky-desk { position:relative; display:grid; grid-template-columns:1fr 1.85fr 1fr; align-items:start; gap:2.1rem 4%; padding:2.4rem 0 0; border-top:1px solid #edce923d; }
.journal.orbit .sky-desk::before { content:"✧"; position:absolute; left:50%; top:0; translate:-50% -50%; padding:0 1rem; background:var(--bg); color:#ffcf78; font-size:1.8rem; }
.journal.orbit .skills { margin:0 0 1.9rem; gap:.5rem; }
.journal.orbit .skills li { border-radius:0; background:none; padding:.18rem .5rem; border:1px solid #edce9260; }
.journal.orbit .exercise { border-radius:0; background:#0a2449; border:1px solid #d8be8159; }
.journal.orbit .bio h2::before,.journal.orbit .bio h2::after { content:"✦"; color:#eecf89; font-size:.64em; margin:0 .8em; }
.journal.orbit .aside-chat h3,.journal.orbit .topics { justify-content:start; }
@container member-page (min-width:68rem) {
  .journal.orbit .topics { display:grid; justify-items:start; }
}
@container member-page (max-width:68rem) {
  .journal.orbit .sky-desk { grid-template-columns:1fr 1.7fr; }
  .journal.orbit .aside-chat { grid-column:1/-1; }
}
@container member-page (max-width:65rem) {
  .cover.orbit .play-tag { padding-inline:.93em; font-size:.98em; }
}
@container member-page (max-width:54rem) {
  .cover.orbit { grid-template-columns:1fr; grid-template-rows:auto; padding:5.35rem 6% 2rem; }
  .cover.orbit .nameplate { font-size:min(14cqw,5rem); }
  .cover.orbit .office { margin-top:.6rem; }
  .cover.orbit .astrolabe { grid-area:auto; width:min(78cqw,22rem); margin:1.05rem auto; }
  .cover.orbit .star-log { grid-area:auto; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:.6rem 1rem; }
  .cover.orbit .star-log::before,.cover.orbit .belt::before { display:none; }
  .cover.orbit .lead { width:100%; text-align:center; font-size:1rem; margin-bottom:.32rem; }
  .cover.orbit .atlas { margin:2rem auto 0; }
  .cover.orbit .belt { display:flex; align-items:center; gap:10cqw; }
  .cover.orbit .belt button { flex-direction:column; gap:.72rem; font-size:.91rem; }
  .cover.orbit .shelf :is(.turn,.shelf-label) { margin-top:.9rem; }
  .journal.orbit { grid-template-columns:1fr; padding-top:2.8rem; }
  .journal.orbit .sky-desk { grid-template-columns:1fr; }
  .journal.orbit .sky-index { grid-row:3; }
  .journal.orbit .skills { margin:0 0 1rem; }
}
</style>
