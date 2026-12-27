<script setup lang="ts">
defineProps<{cover?:boolean}>()
</script>

<template>
  <div v-if="cover" class="cover scroll">
    <div class="moon-pass" aria-hidden="true">
      <svg viewBox="0 0 360 360" fill="none" stroke="currentColor">
        <circle cx="180" cy="180" r="170" stroke-width=".55"/><circle cx="180" cy="180" r="153" stroke-dasharray="1 6"/>
        <path d="M8 204h93l-26 7H9m34-71h57c35-4-1-23-7-9h32m129 21h98m-66 9h57m-55 53h50" opacity=".74"/>
        <path d="M158 15q12 3 22-11 9 13 22 11-12 2-22 13-10-10-22-13Z" fill="currentColor"/>
      </svg>
    </div>
    <div class="inscription"><slot name="name" /> <slot name="office" /></div>
    <div class="fox-walk"><slot name="actor" /></div>
    <div class="chapter-ribbon"><slot name="kit" /></div>
    <div class="trail-call"><slot name="quote" /> <div class="actions"><slot name="play" /> <slot name="learn" /></div></div>
  </div>
  <div v-else class="journal scroll">
    <div class="scroll-text"><slot name="bio" /> <slot name="skills" /></div>
    <div class="scroll-notes"><span class="scroll-index">卷一 · 松下习题</span><slot name="exercise" /></div>
    <div class="scroll-more"><slot name="chat" /> <slot name="reading" title="沿途拾遗" /></div>
  </div>
</template>

<style>
/* Vertical title, lantern walk and a silk bookmark down the right edge. */
[data-portrait="lin-zhiyuan"] .portrait:not(.playing)::after {
  background:linear-gradient(90deg,#011d2df2,#072535ab 25%,transparent 67%,#0217268a),linear-gradient(0deg,#021e2a 0%,transparent 28%);
}
.cover.scroll {
  display:grid; grid-template-columns:32% 55% 13%; grid-template-rows:1fr auto;
  padding:var(--inset) 4.8% clamp(2.6rem,4.7cqw,5.4rem) 8%;
  align-items:center; color:#ffeac2; font-family:var(--serif);
}
.cover.scroll::before,.cover.scroll::after { content:""; position:absolute; top:15%; bottom:8%; width:4px; border-inline:1px solid #ffd59762; pointer-events:none; }
.cover.scroll::before { left:3%; }
.cover.scroll::after { right:3%; }
.cover.scroll .inscription { display:flex; align-items:flex-start; gap:1.6cqw; padding-left:2cqw; }
.cover.scroll .nameplate { font-size:clamp(5.3rem,min(11.3cqw,17svh),10.2rem); align-items:end; position:relative; }
.cover.scroll h1 {
  writing-mode:vertical-rl; line-height:1.09; letter-spacing:.035em; color:#ffeabc;
  background:linear-gradient(115deg,#fffceb 18%,#ffcf77 73%,#eab563); background-clip:text; -webkit-text-fill-color:transparent;
  filter:drop-shadow(2px 2px 0 #704826) drop-shadow(0 0 14px #ffb3443b);
}
.cover.scroll .seal { position:absolute; bottom:.32em; right:-1.8em; display:block; writing-mode:vertical-rl; font:400 .21em/1.38 var(--signature); background:#b33518; border:1px solid; box-shadow:0 0 0 2px #aa2c14; padding:.3em 0; rotate:6deg; }
.cover.scroll .office { writing-mode:vertical-rl; letter-spacing:.32em; color:#ffdb92; margin-top:1em; }
.cover.scroll .office span::after { height:2em; width:1px; }
.cover.scroll .moon-pass { position:absolute; top:13%; left:35%; width:43%; aspect-ratio:1; z-index:-1; pointer-events:none; color:#ffdf99a8; }
.cover.scroll .moon-pass::before { content:""; position:absolute; inset:11%; border-radius:50%; background:radial-gradient(circle at 33% 24%,#fff9c5ec,#f7c16dba 55%,#de902827 78%); box-shadow:0 0 8cqw #edc15769; }
.cover.scroll .moon-pass svg { position:absolute; width:100%; }
.cover.scroll .fox-walk { grid-area:1/2/3/3; place-self:center; width:100%; height:clamp(26rem,44cqw,49rem); }
.cover.scroll .chapter-ribbon { grid-area:1/3/3/4; justify-self:end; }
.cover.scroll .shelf,.cover.scroll .belt { display:flex; flex-direction:column; align-items:center; gap:clamp(1rem,2.65cqw,2.7rem); }
.cover.scroll .belt { position:relative; font-size:.9rem; }
.cover.scroll .belt::before { content:""; position:absolute; left:50%; top:-30vh; bottom:0; width:1px; background:linear-gradient(transparent,#e9bb75 30%,#e9bb75 94%,transparent); z-index:-1; }
.cover.scroll .belt span { background:radial-gradient(ellipse at bottom,#48715a,#0a302e 55%); border:1px solid #ffe595; box-shadow:0 0 0 4px #133732,0 0 0 5px #e7b166; margin-bottom:.38em; }
.cover.scroll .belt button { text-shadow:0 0 3px #042236,0 0 7px #091924,0 0 9px #000; letter-spacing:.18em; }
.cover.scroll .shelf :is(.turn,.shelf-label) { color:#ffdda3; border-block:1px solid #ffdda386; background:#0c2927cc; }
.cover.scroll .trail-call { grid-area:2/1/3/3; justify-self:start; position:relative; margin-top:1.8rem; }
.cover.scroll .lead { text-shadow:0 1px 4px #01121e; letter-spacing:.07em; }
.cover.scroll .actions { margin-top:1.35rem; }
.cover.scroll .scene-opener { color:#ffebb2; border:1px solid #eabe77; border-radius:.28rem; background:linear-gradient(175deg,#245349,#0f382f); box-shadow:0 0 0 3px #092521,0 0 0 4px #f4cb85a8,inset 0 0 14px #79ffae1a; }
.cover.scroll .play-tag { font-family:var(--serif); letter-spacing:.15em; }
.cover.scroll + .pocket { --at:64%; }
.journal.scroll { grid-template-columns:1.2fr 1fr; column-gap:6%; }
.journal.scroll .scroll-text {
  grid-column:1/-1; padding:0 3.75% 2.8rem; border-bottom:1px solid var(--border);
  display:grid; grid-template-columns:1fr minmax(7rem,12%); gap:5%;
}
.journal.scroll .scroll-more { display:grid; gap:2rem; padding-top:2.35rem; }
.journal.scroll .bio { display:grid; grid-template-columns:3rem 1fr; gap:1.3rem; }
.journal.scroll .bio h2 { writing-mode:vertical-rl; font:400 2.1rem var(--serif); letter-spacing:.24em; border-right:1px solid var(--rim); padding-right:.4rem; }
.journal.scroll .prose { display:grid; grid-template-columns:repeat(2,1fr); gap:1.4rem 7%; padding:1.2rem 0 0; }
.journal.scroll .prose p { margin:0; text-indent:2em; text-align:justify; }
.journal.scroll .skills { display:grid; align-content:center; justify-items:center; gap:.75rem; margin:0; border-left:1px solid var(--border); }
.journal.scroll .skills li { font-family:var(--serif); letter-spacing:.16em; background:none; padding:.4rem; border-radius:0; border-bottom:1px solid var(--border); }
.journal.scroll .scroll-index { display:block; margin-bottom:.95rem; letter-spacing:.27em; color:var(--spot); font-size:.87rem; }
.journal.scroll .exercise { border-radius:.2rem; border-block:2px solid var(--rim); }
@container member-page (max-width:54rem) {
  [data-portrait="lin-zhiyuan"] .portrait:not(.playing)::after { background:linear-gradient(0deg,#001825 0%,#00192bc9 40%,transparent 61%),linear-gradient(90deg,#021e32cf,transparent 63%); }
  .cover.scroll { grid-template-columns:26% 74%; padding:5.3rem 6.7% 2rem; grid-template-rows:auto auto auto; }
  .cover.scroll .nameplate { font-size:clamp(3.3rem,13cqw,6rem); }
  .cover.scroll .inscription { padding:0; gap:.2rem; }
  .cover.scroll .office { font-size:.77rem; }
  .cover.scroll .moon-pass { width:62%; left:30%; top:17%; }
  .cover.scroll .fox-walk { grid-area:1/2/2/3; height:min(71cqw,24rem); width:110%; margin-left:4%; }
  .cover.scroll .trail-call { margin-top:1.55rem; width:100%; text-align:center; }
  .cover.scroll .actions { justify-content:center; gap:.65rem 1rem; margin-top:1rem; }
  .cover.scroll .lead { font-size:.96rem; letter-spacing:0; }
  .cover.scroll .chapter-ribbon { grid-area:3/1/4/3; margin:1.55rem auto 0; }
  .cover.scroll .shelf { gap:.9rem; }
  .cover.scroll .belt { flex-direction:row; gap:10cqw; }
  .cover.scroll .belt::before { left:-8%; right:-8%; top:22px; height:1px; width:auto; background:#eac68c75; }
  .journal.scroll { grid-template-columns:1fr; }
  .journal.scroll .scroll-text { display:block; padding:0 0 1.65rem; }
  .journal.scroll .scroll-more { padding:0; }
  .journal.scroll .prose { grid-template-columns:1fr; padding:0; gap:.94rem; }
  .journal.scroll .skills { display:flex; flex-wrap:wrap; gap:.6rem; margin-left:0; border:0; }
  .journal.scroll .bio { grid-template-columns:2rem 1fr; gap:.9rem; }
  .journal.scroll .bio h2 { font-size:1.5rem; }
}
</style>
