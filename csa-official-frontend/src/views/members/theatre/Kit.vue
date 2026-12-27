<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { cast, type StageName } from './cast'
import TokenArt from './TokenArt.vue'

const props = defineProps<{ slug:StageName, pocket?:HTMLElement }>()
const emit = defineEmits<{ inspect:[] }>()
const kit = cast[props.slug]
const selected = ref(-1)
const open = ref(true)
const belt = ref<HTMLElement>()
const card = ref<HTMLElement>()

async function inspect(i:number, fromCard = false) {
  emit('inspect')
  selected.value = i
  open.value = true
  await nextTick()
  if (!card.value) return
  if (fromCard) card.value.querySelector<HTMLButtonElement>('button.turn')?.focus({ preventScroll:true })
  const box = card.value.getBoundingClientRect()
  if (box.top < 14 || box.bottom > window.innerHeight - 8) {
    card.value.scrollIntoView({ block:'nearest',behavior:'instant' })
  }
}
function pack() {
  if (!open.value || selected.value<0) return
  open.value = false
  belt.value?.querySelectorAll('button')[Math.max(0,selected.value)]?.focus()
}
</script>

<template>
  <div class="shelf" data-pointer-effects-ignore>
    <div ref="belt" class="belt" role="group" @keydown.esc.stop="pack" :aria-label="kit.collection">
      <button v-for="([icon,name],i) in kit.items" :key="icon" type="button"
        @keydown.left.prevent="belt?.querySelectorAll('button')[(i+2)%3]?.focus()"
        @keydown.right.prevent="belt?.querySelectorAll('button')[(i+1)%3]?.focus()"
        :aria-pressed="open && selected===i" aria-controls="keepsake" @click="inspect(i)">
        <span><TokenArt :icon="icon" /></span>{{ name }}
      </button>
    </div>
    <!-- The title stays on the prop. Move the open story out of tilted or clipped artwork. -->
    <span v-if="selected>=0 && open" class="shelf-label" aria-hidden="true">{{ kit.collection }}</span>
    <button v-else-if="!open" class="turn" type="button" @click="inspect(selected,true)">
      {{ kit.collection }}
      <svg viewBox="0 0 18 18" width="18" height="18" fill="none" aria-hidden="true"><path d="M1 9h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.7"/></svg>
    </button>
    <Teleport :to="pocket || 'body'" :disabled="selected<0 || !pocket">
      <aside v-if="open" id="keepsake" ref="card" class="keepsake" :class="{ unpacked:selected>=0 }"
        :aria-label="kit.collection" data-pointer-effects-ignore @keydown.esc.stop="pack">
        <template v-if="selected>=0">
          <button type="button" class="pack" :aria-label="'收起'+kit.collection" @click="pack">
            <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14"/></svg>
          </button>
          <div class="slip" aria-live="polite" aria-atomic="true">
            <TokenArt :key="selected" :icon="kit.items[selected][0]" />
            <strong>{{ kit.items[selected][1] }} <small> 0{{ selected+1 }} / 03</small></strong>
            <p>{{ kit.items[selected][2] }}</p>
          </div>
        </template>
        <button type="button" class="turn" @click="inspect((selected+1)%kit.items.length,true)">
          {{ selected<0 ? kit.collection : '下一件' }}
          <svg viewBox="0 0 18 18" width="18" height="18" fill="none" aria-hidden="true"><path d="M1 9h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.7"/></svg>
        </button>
      </aside>
    </Teleport>
  </div>
</template>

<style scoped>
.shelf { min-width:0; color:inherit; }
.belt { display:flex; gap:1rem; align-items:center; }
.belt button,.shelf-label,.turn {
  display:flex; align-items:center; justify-content:center; gap:.38rem; color:inherit; font-size:.89rem;
  font-weight:650; min-height:44px; padding:0; margin:0; border:0; background:none; white-space:nowrap;
}
.belt button { flex-direction:column; min-width:44px; }
.belt span {
  width:clamp(2.75rem,4.35cqw,4.4rem); aspect-ratio:1; display:grid; place-items:center; border-radius:50%;
  background:var(--stone); border:1px solid var(--rim); transition:transform .18s,box-shadow .18s;
}
.belt .curio { width:81%; filter:drop-shadow(0 2px 2px #220b1d80); }
.belt button:is(:hover,:focus-visible,[aria-pressed=true]) span {
  box-shadow:0 0 0 2px currentColor,0 0 15px var(--glint); transform:translateY(-2px);
}
.shelf :is(.shelf-label,.turn) { font-size:.86rem; letter-spacing:.085em; min-width:6.8rem; }
.shelf .turn:hover { text-decoration:underline; text-underline-offset:4px; }
.shelf-label { opacity:.8; }
.shelf .turn svg { width:1rem; transition:translate .25s; }
.shelf .turn:hover svg { translate:3px; }
.unpacked {
  --badge:4.1rem;
  width:100%; padding:1.08rem 1.3rem 1rem calc(1.9rem + var(--badge));
  border:1.5px solid var(--rim); border-radius:var(--case,.9rem); color:var(--ink);
  background:radial-gradient(ellipse at 12% 60%,color-mix(in srgb,var(--glint) 34%,transparent),transparent 42%),var(--paper);
  box-shadow:0 12px 38px #07091050,inset 0 0 0 4px var(--paper),inset 0 0 0 5px var(--rim);
  animation:unfold-note .28s cubic-bezier(.22,.8,.33,1);
}
@keyframes unfold-note { from { opacity:.15; translate:0 8px; } }
:global(.portrait.still) .unpacked { animation:none; }
.pack { position:absolute; z-index:2; top:-.88rem; right:-.87rem; display:grid; place-items:center; width:44px; height:44px; padding:0; border-radius:50%; border:1px solid var(--rim); color:inherit; background:var(--paper); box-shadow:0 2px 8px #0d112837; }
.slip > svg { position:absolute; width:var(--badge); left:1rem; top:50%; translate:0 -50%; animation:token-gleam 2.6s ease-in-out infinite alternate; }
@keyframes token-gleam { from { rotate:-6deg; } to { rotate:6deg; filter:drop-shadow(0 0 6px var(--glint)); } }
.slip strong { display:block; font:700 1.13rem/1.55 var(--caption); }
.slip small { font:500 .75rem ui-monospace,monospace; }
.slip p { margin:.35rem 0 .62rem; color:inherit; font-size:.92rem; line-height:1.63; }
.unpacked .turn { padding:.25rem 1rem; background:var(--spot); color:var(--paper); border-radius:var(--case,.55rem); }
/* On a wide stage, keep the action beside the caption to leave the actor's face clear. */
@container member-page (width > 77rem) {
  .slip p { margin:.85rem 0 0; }
  .unpacked .turn { position:absolute; top:.4rem; right:2.28rem; padding:.28rem .88rem; min-width:5.5rem; }
}
@container(max-width:26rem) {
  .unpacked { --badge:2.8rem; padding:1.1rem; }
  .slip > svg { top:1.95rem; }
  .slip strong { margin:0 0 1rem 3.3rem; }
}
</style>
