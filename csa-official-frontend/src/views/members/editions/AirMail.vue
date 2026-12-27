<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover letter">
    <div class="envelope" aria-hidden="true"></div>
    <div class="letter-sheet">
      <div class="postmark" aria-hidden="true">纸鹤<br/>邮局</div>
      <div class="to-line">写给下次又卡住的我</div>
      <slot name="quote" /> <slot name="name" /> <slot name="office" />
      <div class="actions"><slot name="play" /> <slot name="learn" /></div>
    </div>
    <div class="delivery"><slot name="actor" /></div>
    <div class="postage"><slot name="kit" /></div>
  </div>
  <div v-else class="journal letter">
    <div class="letter-body"><slot name="bio" /> <slot name="skills" /> <slot name="chat" /></div>
    <aside class="enclosure"><slot name="reading" title="随信附上" /> <slot name="exercise" /></aside>
  </div>
</template>

<style>
/* The signature follows the letter, the stamps stay outside its tilted sheet. */
[data-portrait="he-yishan"] .portrait:not(.playing)::after { background:linear-gradient(115deg,#ffdebb8a,transparent 72%),linear-gradient(#fff3dd87,transparent 27%); }
.cover.letter { color:#572617; display:grid; grid-template-columns:52% 48%; grid-template-rows:1fr auto; padding:calc(var(--inset) + 2%) 8.5% 7%; align-items:center; }
.cover.letter .envelope { position:absolute; left:8%; top:23%; width:48%; height:68%; z-index:-1; rotate:-9deg; background:linear-gradient(30deg,#de9860 49.6%,#bd6d34 50%,#f9cb97 50.4%); border-radius:.35rem; box-shadow:0 1rem 2rem #66321230; }
.cover.letter .letter-sheet {
  grid-area:1/1/3/2; padding:clamp(2.4rem,4.6cqw,5.5rem) clamp(2.1rem,3.9cqw,4.8rem) 2.8cqw;
  rotate:-3deg; position:relative; background:linear-gradient(135deg,#fff3d3,#fffaf0 42%,#ffefd4);
  box-shadow:0 1rem 3.5rem #61281536,1px 1px #dfac74; border-radius:.23rem;
}
.cover.letter .letter-sheet::after { content:""; pointer-events:none; position:absolute; inset:.75rem; border:1px solid #ae633342; }
.cover.letter .postmark { position:absolute; top:1.65rem; right:1.8rem; width:clamp(4rem,6.4cqw,8rem); aspect-ratio:1; display:grid; place-content:center; rotate:16deg; color:#b34830; font:700 clamp(.8rem,1.3cqw,1.35rem)/1.3 var(--serif); border:4px double; border-radius:50%; opacity:.76; }
.cover.letter .postmark::before { content:""; position:absolute; top:30%; right:95%; width:45%; height:20%; border-block:2px solid; box-shadow:0 .33em 0 -1px #ac492e; }
.cover.letter .to-line { font:600 clamp(1.24rem,2cqw,2rem)/1.7 var(--serif); margin:1rem 0 2.8cqw; }
.cover.letter .lead { font:400 clamp(1rem,1.46cqw,1.42rem)/2.4 var(--serif); letter-spacing:.06em; background:repeating-linear-gradient(transparent 0 calc(2.4em - 1px),#9f5a3252 calc(2.4em - 1px) 2.4em); }
.cover.letter .nameplate { justify-content:end; font-size:clamp(4rem,7cqw,8rem); rotate:-6deg; margin:2.6cqw 0 .3em; color:#782a14; }
.cover.letter .seal { display:block; padding:.2em; writing-mode:vertical-rl; font:400 .22em/1.1 var(--signature); color:#b3392b; border:2px solid; rotate:7deg; }
.cover.letter .office { justify-content:end; font-size:.91rem; }
.cover.letter .actions { margin:2.6cqw auto 0; padding-top:1.6cqw; border-top:1px solid #b9865b7d; gap:.6rem 1.5cqw; }
.cover.letter .scene-opener { color:#fff2dd; background:#a23524; outline:1px dashed #ffc29e; outline-offset:-5px; border-radius:.32rem; }
.cover.letter .play-tag { padding:.73em 1.1em; font-family:var(--serif); }
.cover.letter .delivery { grid-area:1/2/2/3; margin:-6% -16% 0 -5%; height:clamp(22rem,35cqw,40rem); }
.cover.letter .postage { justify-self:center; translate:9% 0; rotate:3deg; margin-top:.25rem; }
.cover.letter .shelf { display:grid; justify-items:center; gap:.85rem; }
.cover.letter .belt button {
  padding:.65rem .8rem .52rem; color:#78351c; border:4px dotted #f4c59b; background:#fff7dc;
  box-shadow:0 3px 7px #773b2233; font-family:var(--serif); font-size:.95rem; min-width:clamp(4rem,7.3cqw,7.5rem);
}
.cover.letter .belt span { background:linear-gradient(145deg,#efbb79,#9a4634); border:3px double #fff7da; border-radius:0; }
.cover.letter .shelf :is(.turn,.shelf-label) { border-radius:1.4rem; color:#fff4d8; background:#803822; padding:.3rem 1.1rem; box-shadow:0 4px 8px #71311a33; }
.cover.letter + .pocket { --at:72%; --note-bottom:35.8%; }
.journal.letter { grid-template-columns:1fr 1fr; gap:5%; align-items:start; }
.journal.letter .letter-body { padding:clamp(1.55rem,3cqw,3rem); background:repeating-linear-gradient(90deg,transparent 0 98%,#f9e9d4 100%),#fff8e9; border:1px solid #bd875656; box-shadow:.4rem .46rem #d2955840; }
.journal.letter .prose p { line-height:2.1; font-family:var(--serif); background:repeating-linear-gradient(transparent 0 calc(2.1em - 1px),#d1a88780 calc(2.1em - 1px) 2.1em); }
.journal.letter .skills { margin-bottom:2rem; }
.journal.letter .enclosure { display:grid; gap:1.6rem; }
.journal.letter .exercise { background:#fff4db; border-radius:.16rem; border:1px dashed #cc8560; }
@container member-page (max-width:62rem) {
  .cover.letter .postmark { right:1.32rem; width:3.65rem; top:1.2rem; }
  .cover.letter .postmark::before { display:none; }
  .cover.letter .actions { justify-content:space-around; }
}
@container member-page (max-width:54rem) {
  .cover.letter { grid-template-columns:1fr; padding:4.55rem 7% 2.4rem; }
  .cover.letter .letter-sheet { grid-area:2/1/3/2; justify-self:center; width:min(100%,30rem); padding:1.85rem 1.8rem 1.6rem; rotate:-2deg; }
  .cover.letter .envelope { top:35%; left:13%; width:76%; height:44%; }
  .cover.letter .delivery { grid-area:1/1/2/2; justify-self:end; width:90%; height:min(51cqw,14rem); margin:0 0 -.8rem; }
  .cover.letter .to-line { font-size:1rem; margin:.48rem 0 1.08rem; }
  .cover.letter .postmark { width:2.86rem; font-size:.64rem; }
  .cover.letter .lead { letter-spacing:.01em; font-size:.95rem; line-height:2.4; }
  .cover.letter .nameplate { font-size:3.88rem; }
  .cover.letter .office,.cover.letter .office span { font-size:.8rem; }
  .cover.letter .actions { padding-top:.84rem; margin-top:1rem; gap:.2rem .7rem; }
  .cover.letter .play-tag { font-size:.98em; padding-inline:.85em; }
  .cover.letter .postage { margin-top:1.72rem; translate:none; }
  .cover.letter .belt { gap:1.45rem; }
  .cover.letter .belt button { min-width:4rem; padding:.45rem; font-size:.86rem; }
  .cover.letter .shelf { gap:.8rem; }
  .journal.letter { grid-template-columns:1fr; gap:2rem; }
}
</style>
