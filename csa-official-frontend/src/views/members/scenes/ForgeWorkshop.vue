<script setup lang="ts">
import { computed, ref } from 'vue'

defineProps<{ paused:boolean }>()
const emit = defineEmits<{ equip:[weapon: { hue:number, double:boolean, name:string }] }>()
const panel = ref<HTMLDialogElement>()
const metals = [
  { title:'赤焰', hue:16, effect:'顺着请求一路追，找出第一个出错的环节。' },
  { title:'寒魄', hue:186, effect:'先把报错那一帧冻住，输入和日志一起看。' },
  { title:'流萤', hue:274, effect:'点亮那些从来没人走过的分支，看看漏了什么。' },
]
const metal = ref(0)
const dual = ref(false)
const blade = computed(() => metals[metal.value])
const name = computed(() => blade.value.title + (dual.value?'双锋':'长剑'))
function equip() {
  panel.value?.close()
  emit('equip',{name:name.value,hue:blade.value.hue,double:dual.value})
}
defineExpose({ open: () => panel.value?.showModal() })
</script>

<template>
  <dialog ref="panel" class="smith" aria-label="铸剑炉" :class="{quiet:paused}" :style="{ '--temper':blade.hue }" @click.self="panel?.close()">
    <div class="forge-inner">
      <button type="button" class="exit" autofocus aria-label="关闭铸剑炉" @click="panel?.close()">×</button>
      <h2>铸剑炉</h2>
      <svg class="steel" viewBox="0 0 500 145" aria-hidden="true">
        <defs>
          <linearGradient id="steel-edge" x1="0" y1="0" x2="0" y2="1">
            <stop stop-color="#fff"/><stop offset=".38" stop-color="var(--fire)"/><stop offset=".5" stop-color="#fff"/>
            <stop offset=".51" stop-color="var(--cool)"/><stop offset="1" stop-color="var(--fire)"/>
          </linearGradient>
          <linearGradient id="guard" x2=".2" y2="1"><stop stop-color="#fff7b1"/><stop offset=".3" stop-color="#efb653"/><stop offset=".56" stop-color="#7b3010"/><stop offset=".88" stop-color="#ffce70"/><stop offset="1" stop-color="#c36722"/></linearGradient>
          <g id="crafted-blade">
            <path d="M123-15 396-11 462 0 396 11 123 15Z" fill="url(#steel-edge)" stroke="#ffffdb" stroke-width="1.8"/>
            <path d="m135-7 94 7-94 7 32-7Z" fill="#fff6bd" opacity=".9"/>
            <rect x="40" y="-8" width="96" height="16" rx="7" fill="#381a1c" stroke="#fac174" stroke-width="2"/>
            <path v-for="i in 6" :key="i" :transform="'translate('+(41+i*11)+' 0)'" d="m-5-7 9 14m-9 0 9-14" stroke="#be6b38" stroke-width="2"/>
            <path d="M27 0 45-14 53 0 45 14ZM108 0 128-14 110-38 142-24 157-3 164 0 157 3 142 24 110 38 128 14Z" fill="url(#guard)" stroke="#ffdb88" stroke-width="1.2"/>
            <path d="M120 0 137-9 154 0 137 9Z" fill="var(--fire)" stroke="#fff8ba" stroke-width="2"/>
          </g>
        </defs>
        <g class="glow" transform="translate(0 72)">
          <use href="#crafted-blade" :transform="dual?'translate(0 -28) scale(1 .81)':'rotate(-6 250 0)'"/>
          <use v-if="dual" href="#crafted-blade" transform="translate(500 28) scale(-1 .81)"/>
        </g>
        <circle v-for="i in 28" :key="i" :cx="62+i*47%387" :cy="103+i*19%42" :r="i%3*.57+.75"
          fill="var(--fire)" class="spark" :style="{animationDelay:-i*.43+'s'}"/>
      </svg>
      <div class="pick" role="group" aria-label="选择剑魂">
        <button v-for="(item,i) in metals" :key="item.title" type="button" :aria-pressed="metal===i" @click="metal=i">
          <i :style="{background:'hsl('+item.hue+' 100% 68%)'}"></i>{{ item.title }}
        </button>
      </div>
      <div class="pick" role="group" aria-label="选择剑式">
        <button type="button" :aria-pressed="!dual" @click="dual=false">长剑 · 一刀</button>
        <button type="button" :aria-pressed="dual" @click="dual=true">双锋 · 交叉斩</button>
      </div>
      <p role="status"><b>{{ name }}</b> {{ blade.effect }}</p>
      <button class="cast" type="button" @click="equip">铸好，试一刀</button>
    </div>
  </dialog>
</template>

<style scoped>
.smith { --fire:hsl(var(--temper) 100% 70%); --cool:hsl(var(--temper) 86% 36%); background:#120e12; color:#fff1ca; border:1px solid #e1af67; padding:0; width:min(92vw,33rem); max-height:91dvh; overscroll-behavior:contain; border-radius:.55rem; box-shadow:0 0 58px #000b; }
.smith::backdrop { background:#020b10ba; backdrop-filter:blur(4px); }
.forge-inner { padding:clamp(1rem,4vw,2rem); background:radial-gradient(ellipse at 50% 27%,hsl(var(--temper) 65% 21% / .6),transparent 54%),linear-gradient(#171721,#211512); }
.smith h2 { color:var(--gold); font:400 2.4rem/1.36 var(--brush); letter-spacing:.13em; text-align:center; margin:0; }
.smith button { color:#ffeac3; min-height:44px; min-width:0; border:1px solid #a16e3a; border-radius:.38rem; background:#1d1211; padding:.45rem .4rem; font-size:.92rem; }
.smith button:focus-visible { outline:2px solid #fff2b9; }
.smith .exit { position:absolute; width:44px; height:44px; right:.65rem; top:.65rem; font-size:1.6rem; border:0; background:transparent; }
.steel { width:100%; display:block; height:auto; margin-block:.74rem; }
.glow { filter:drop-shadow(0 0 7px var(--cool)); }
.spark { animation:heat 2.67s infinite ease-out; opacity:0; }
.quiet .spark { animation:none; }
@keyframes heat { from { opacity:0; } 28% { opacity:.92; } to { transform:translate(16px,-119px); opacity:0; } }
.pick { display:flex; gap:.56rem; margin-top:.72rem; }
.pick button { flex:1; }
.pick i { width:.67rem; height:.67rem; border-radius:50%; }
.pick button[aria-pressed=true] { background:#613114; border-color:#ffde85; color:white; box-shadow:0 0 0 1px #ffd36b55 inset; }
.smith p { color:#fff0d4; font:.95rem/1.85 system-ui,sans-serif; margin:1.25rem 0; min-height:3.7em; }
.smith b { color:var(--fire); }
.smith .cast { display:block; width:100%; font-size:1.04rem; font-weight:700; background:linear-gradient(#b33f19,#861208); border-color:#f6b34c; min-height:50px; }
</style>
