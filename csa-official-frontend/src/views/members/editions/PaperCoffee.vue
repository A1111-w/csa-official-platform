<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover cafe">
    <div class="awning" aria-hidden="true"></div>
    <div class="cafe-sign"><slot name="name" /> <slot name="office" /></div>
    <div class="shopkeeper"><slot name="actor" /></div>
    <div class="blackboard">
      <div class="specials">今日手作</div><slot name="quote" /> <slot name="play" /> <slot name="learn" />
    </div>
    <div class="counter"><slot name="kit" /></div>
  </div>
  <div v-else class="journal cafe">
    <div class="cafe-owner"><slot name="bio" /> <slot name="skills" /></div><div class="order-sheet"><slot name="exercise" /></div>
    <slot name="reading" title="常客的菜单" /> <slot name="chat" />
  </div>
</template>

<style>
[data-portrait="jiang-shuning"] .portrait:not(.playing) .backdrop { object-position:69% center; }
[data-portrait="jiang-shuning"] .portrait:not(.playing)::after { background:linear-gradient(#052722ee 0 9%,#0c3023a6 24%,#251a0a39 58%,#24170791); }
.cover.cafe {
  display:grid; position:relative; grid-template-columns:30% 40% 30%; grid-template-rows:auto 1fr auto;
  padding:calc(var(--inset) - .6rem) 5% 0; align-items:center;
}
.cover.cafe .awning {
  --band:calc(100% / 20);
  position:relative; z-index:1; grid-column:1/-1; height:clamp(3.6rem,6.1cqw,7.7rem);
  margin:0 -5.55555%; border-top:5px solid #63371c;
  background:linear-gradient(#66291055,transparent 47%,#87472154 49%,#39170860 50%,transparent 76%),
    repeating-linear-gradient(90deg,#df6034 0 var(--band),#ffebbf var(--band) calc(var(--band) * 2));
  mask:linear-gradient(black 0 52%,transparent 52%),radial-gradient(ellipse 50.5% 50% at 50% 50%,#000 99%,transparent) 0 0 / var(--band) 100% repeat-x;
}
.cover.cafe .cafe-sign {
  position:relative; align-self:start; justify-self:center; --drop:clamp(2.5rem,6cqw,7rem); margin:var(--drop) 0 0;
  width:100%; text-align:center; color:#184032; background:linear-gradient(165deg,#fff3c6,#f6dba2); padding:2rem .85rem; rotate:-3deg;
  border-radius:48% 48% 1.2rem 1.2rem / 1.8rem 1.8rem 1.2rem 1.2rem;
  border:5px solid #64381f; box-shadow:0 7px 0 #341b13,0 15px 24px #241a1491,inset 0 0 0 6px #ffedbd,inset 0 0 0 8px #94482b;
  transform-origin:50% -4rem; animation:shop-sign 6s ease-in-out infinite alternate;
}
@keyframes shop-sign { 0%,14% { rotate:-2deg; } 85%,100% { rotate:1deg; } }
.cover.cafe .cafe-sign::before,.cover.cafe .cafe-sign::after {
  content:''; position:absolute; bottom:calc(100% - 1rem); height:calc(var(--drop) + 2.9rem); width:.5rem; border:1px solid #6c482a;
  background:repeating-linear-gradient(35deg,#ffe3b1 0 4px,#a46a3d 4px 7px); border-radius:2rem; box-shadow:0 2px 2px #41240f;
}
.cover.cafe .cafe-sign::before { left:15%; }
.cover.cafe .cafe-sign::after { right:15%; }
.cover.cafe :is(.office,.nameplate) { justify-content:center; }
.cover.cafe .nameplate { font-size:clamp(3.4rem,6.1cqw,7rem); color:#8d3a15; margin:0 0 .15em; }
.cover.cafe .shopkeeper { place-self:end center; position:relative; width:min(100%,max(25rem,59svh)); aspect-ratio:1; margin-bottom:-3%; }
.cover.cafe .blackboard {
  box-shadow:inset 0 0 0 3px #60341a,inset 0 0 40px #00100863,0 0 0 2px #67371c,0 15px 25px #180e06a1;
  background:linear-gradient(130deg,#224639e8,#11352efc),#194134; border:clamp(7px,.78cqw,12px) solid #be8753;
  padding:clamp(1rem,2cqw,2rem); margin:2rem 0; border-radius:.24rem; text-align:center;
}
.cover.cafe .specials { font:400 clamp(2rem,3cqw,3.7rem)/1.2 Traveler,var(--serif); color:#ffdc86; padding-bottom:.83rem; border-bottom:2px dashed #f8eac884; }
.cover.cafe .lead { margin:1.1rem auto; text-wrap:balance; }
.cover.cafe .play-tag { background:#fbdb80; color:#4b280f; border-radius:2rem; box-shadow:0 3px #b47732; }
.cover.cafe .try { display:flex; margin:.65rem auto 0; }
.cover.cafe .counter {
  grid-column:1/-1; margin:0 -5.55555%; padding:1.4rem 6% 1.6rem; isolation:isolate;
  border-top:6px solid #e1ab66; box-shadow:0 -3px #67351e,inset 0 5px 4px #fbedad42;
  background:repeating-linear-gradient(0deg,#55270d33 0 2px,transparent 2px 13px),linear-gradient(#ae5c29,#6b301c 65%,#3a2519);
}
.cover.cafe .shelf,.cover.cafe .belt { display:flex; justify-content:center; align-items:center; gap:clamp(1.2rem,3cqw,3.5rem); }
.cover.cafe .shelf :is(.shelf-label,.turn) { color:#ffedca; }
.cover.cafe .belt button { flex-direction:row; gap:.55rem; color:#4d2813; background:#ffedbb; border:3px double #a0582d; border-radius:3rem; padding:.2rem 1.28rem .2rem .25rem; font-size:1rem; box-shadow:0 3px #411609; }
.cover.cafe .belt span { width:clamp(2.7rem,4cqw,4.8rem); }
.cover.cafe + .pocket { --at:50%; --note-bottom:calc(5.3rem + clamp(2.7rem,3.6cqw,4.8rem)); }
.journal.cafe { grid-template-columns:1.05fr 1fr; }
.journal.cafe .cafe-owner { padding:1rem 0; }
.journal.cafe .bio h2,.journal.cafe .reading h2 { font:400 2.3rem var(--signature); color:#ffe091; }
.journal.cafe .order-sheet { grid-column:2; grid-row:1/3; padding:.54rem; border:1px dashed var(--line); }
.journal.cafe .exercise { border-radius:.1rem; }
.journal.cafe .work li { border-bottom:2px dotted var(--border); }
.journal.cafe .work a { border:0; }
.journal.cafe .aside-chat { grid-column:1/-1; padding:1.6rem 0 0; border-top:1px dashed var(--line); }
@container member-page (max-width:54rem) {
  .cover.cafe { grid-template-columns:1fr 1fr; grid-template-rows:auto auto auto auto auto; padding:4.6rem 5.5% 0; }
  .cover.cafe .awning { --band:calc(100% / 12); margin:0 -6.18%; height:clamp(2.6rem,9cqw,4rem); }
  .cover.cafe .cafe-sign { grid-column:1/3; width:min(76cqw,19rem); --drop:1.33rem; margin:var(--drop) 0 .9rem; padding:1.2rem .8rem 1rem; }
  .cover.cafe .office,.cover.cafe .office span { font-size:.79rem; gap:.5em; letter-spacing:.06em; }
  .cover.cafe .nameplate { font-size:clamp(2.7rem,12cqw,3.5rem); }
  .cover.cafe .shopkeeper { grid-column:1/3; width:min(55cqw,14rem); margin:-.6rem auto -.94rem; }
  .cover.cafe .blackboard { grid-column:1/3; padding:.8rem; z-index:1; justify-self:center; margin:0 0 .85rem; width:min(100%,26rem); }
  .cover.cafe .specials { display:none; }
  .cover.cafe .lead { margin:0 auto .8rem; font-size:.95rem; }
  .cover.cafe .try { display:inline-flex; margin:0 0 0 .8rem; vertical-align:middle; }
  .cover.cafe .counter { margin:0 -6.18%; padding:.85rem 2% 0; }
  .cover.cafe .shelf { flex-direction:column; gap:0; }
  .cover.cafe .belt { width:100%; gap:min(1.6rem,3cqw); }
  .cover.cafe .belt button { font-size:.83rem; gap:.15rem; padding:.28rem; }
  .cover.cafe .belt span { width:2.27rem; }
  .journal.cafe { grid-template-columns:100%; }
  .journal.cafe .order-sheet { grid-column:1; grid-row:auto; }
}
@container member-page (max-width:25rem) {
  .cover.cafe .belt button { flex-direction:column; padding:.48rem 1rem; border-radius:.7rem; }
  .cover.cafe .try { display:flex; margin:.2rem auto 0; }
  .cover.cafe .blackboard { padding:.8rem .85rem .5rem; }
}
</style>
