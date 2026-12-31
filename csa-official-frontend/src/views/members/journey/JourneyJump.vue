<template>
  <button type="button" class="j-open" aria-controls="journey" aria-label="进入 2D 简历" title="进入 2D 简历">
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">
      <path d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>
    </svg><strong>2D</strong><span>简历</span>
  </button>
</template>
<style scoped>
:is(.portrait .rail,.forge .mast) button.j-open {
  position:relative; display:inline-flex; align-items:center; justify-content:center;
  gap:.32rem; align-self:center; flex:none; min-height:44px; white-space:nowrap;
  padding:.4rem .88rem; background:var(--veil,#06151ae0); color:inherit;
  border:1px solid var(--faint,#ecc690a1); border-radius:3rem; font:600 .9rem/1 system-ui,sans-serif;
  cursor:pointer; backdrop-filter:blur(9px);
}
:is(.portrait .rail,.forge .mast) button.j-open:hover { border-color:currentColor; }
:is(.portrait .rail,.forge .mast) .j-open strong { font-family:Georgia,serif; font-size:1.05em; font-weight:700; }
.forge .mast button.j-open { margin-left:auto; }
@media (width <= 930px) {
  :is(.portrait .rail,.forge .mast) button.j-open { padding:.3rem .72rem; }
  :is(.portrait .rail,.forge .mast) .j-open svg { display:none; }
}
@media (width <= 760px) {
  :is(.portrait .rail,.forge .mast) button.j-open {
    flex-direction:column; justify-content:center; gap:0; width:44px; height:44px; padding:0;
  }
  :is(.profile .portrait .rail,.folio.forge .mast) .j-open span { display:block; font-size:.69rem; line-height:1.15; }
  :is(.profile .portrait .rail,.folio.forge .mast) .j-open strong { font-size:.84rem; line-height:1.05; }
}
</style>
