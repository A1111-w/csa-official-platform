<script setup lang="ts">
import { ref, watch, nextTick, computed, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { collection, storyFor } from '../collection'
import { catalogue, order } from './catalogue'
import { useStamps } from './context'
import { useDownload } from './souvenir'
import Medal from './Medal.vue'

const route=useRoute()
const shelf=ref<HTMLDetailsElement>()
const confirm=ref(false)
const reset=ref<HTMLButtonElement>()
const cancel=ref<HTMLButtonElement>()
const {earned,temporary,clearFailed,clear}=useStamps()
const {notice,saving,download}=useDownload()
const names=new Map(collection.map(({member})=>[storyFor(member.id)!.slug,member.name]))
const preview=computed(()=>[
  ...earned.value.slice(-3), ...(['lin-zhiyuan','gu-mingche','tang-yuqing'] as const).filter(id=>!earned.value.includes(id)),
].slice(0,3))
const upcoming=computed(()=>order.find(id=>!earned.value.includes(id)))
let frame=0
onBeforeUnmount(()=>cancelAnimationFrame(frame))
watch(()=>route.hash,async hash=>{
  if(hash!=='#stamps')return
  await nextTick()
  if(shelf.value){
    shelf.value.open=true
    frame=requestAnimationFrame(()=>{
      shelf.value?.querySelector('summary')?.focus({preventScroll:true})
      shelf.value?.scrollIntoView({behavior:'instant',block:'start'})
    })
  }
},{immediate:true})
async function ask(value:boolean,erase=false){
  confirm.value=value
  notice.value=''
  if(erase)clear()
  await nextTick()
  ;(value?cancel:reset).value?.focus()
}
function save(){
  download(async()=>{
    const {printBook}=await import('./printBook')
    await printBook(earned.value,names)
  })
}
</script>

<template>
  <details id="stamps" ref="shelf" class="stamp-book" data-pointer-effects-ignore>
    <summary>
      <span class="preview" aria-hidden="true">
        <Medal v-for="id in preview" :key="id" :slug="id" :style="{color:catalogue[id].ink}"/>
      </span>
      <strong>随身纪念册</strong>
      <span class="count">{{ earned.length }} / {{ order.length }}</span>
      <span class="blurb">{{ earned.length===order.length?'收齐啦，保存这页相遇吧。':'串个门，玩一会儿，带枚章走。' }}</span>
      <span class="unfold">
        <span class="open-label">翻开</span><span class="close-label">合上</span>
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4 7 6 6 6-6"/></svg>
      </span>
    </summary>
    <div class="progress">
      <RouterLink v-if="upcoming" :to="'/members/'+upcoming+'#after-hours'">
        接着逛 · {{catalogue[upcoming].title}} →
      </RouterLink>
      <strong v-else>12 枚印章已收齐！</strong>
    </div>
    <ul>
      <li v-for="(id,index) in order" :key="id">
        <RouterLink :to="'/members/'+id+'#after-hours'" :class="{collected:earned.includes(id)}">
          <Medal :slug="id" :style="{'--stamp':catalogue[id].ink}"/>
          <span><small>{{String(index+1).padStart(2,'0')}} · {{names.get(id)}}</small>
            {{catalogue[id].title}}
            <small>{{earned.includes(id)?'已收下 · ':''}}{{catalogue[id].prize}}</small>
          </span>
        </RouterLink>
      </li>
    </ul>
    <div class="book-actions">
      <template v-if="confirm">
        <span>清空这台设备上的全部印章？</span>
        <button ref="cancel" @click="ask(false)">取消</button>
        <button @click="ask(false,true)">确认清空</button>
      </template>
      <template v-else>
        <button :disabled="saving" @click="save">保存纪念册 ↓</button>
        <button ref="reset" :disabled="!earned.length" @click="ask(true)">清空记录</button>
        <small>{{temporary?'仅在当前页面保存':'收集记录保存在当前浏览器'}}</small>
      </template>
      <span role="status">{{clearFailed?'未能清除浏览器中的记录，请检查存储权限。':notice}}</span>
    </div>
  </details>
</template>
<style scoped>
.stamp-book { padding:0; margin-top:clamp(1.25rem,2.6vw,2.35rem); scroll-margin-top:6rem; border-radius:.9rem; background:var(--surface); border:1px solid #c4b99c; box-shadow:0 4px 0 -2px #dfd3b8,0 5px 0 -2px #9c937c; }
summary {
  display:flex; align-items:center; gap:1rem; cursor:pointer; padding:.8rem 1.45rem; border-radius:calc(.9rem - 1px); color:#233f3e;
  background:#f9f3e5 radial-gradient(#d3c9ab80 .7px,transparent 1px) 0 0/12px 12px;
}
summary::-webkit-details-marker { display:none; }
summary:focus-visible { outline:3px solid #147575; outline-offset:2px; }
summary:hover { background-color:#f1e6ca; }
summary strong { letter-spacing:.06em; font:750 1.16rem/1.45 'Songti SC',SimSun,serif; color:inherit; }
.preview { display:flex; padding-right:.6rem; }
.preview svg { background:#f9f3e5; border-radius:50%; width:2.65rem; margin-right:-.6rem; rotate:-13deg; }
.preview svg:nth-child(2) { rotate:12deg; }
.count { color:#8a3c29; font:600 .87rem/1.5 monospace; font-variant-numeric:tabular-nums; }
.blurb { color:#4b615e; border-left:1px solid #c7bfa8; padding-left:1rem; font-size:.9rem; }
.unfold { display:flex; align-items:center; gap:.45rem; margin-left:auto; font-size:.94rem; font-weight:650; }
[open] > summary .unfold svg { rotate:180deg; }
[open] > summary .open-label, details:not([open]) > summary .close-label { display:none; }
small {font-weight:400;color:var(--muted)}
ul {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(225px,100%),1fr));gap:8px;list-style:none;padding-inline:1rem}
li a {display:flex;gap:12px;align-items:center;padding:12px;color:var(--text);background:var(--soft);border-radius:.6rem}
a svg {width:48px;flex:none;color:var(--muted);opacity:.6}
a.collected svg {color:var(--stamp);opacity:1;background:#fff3d8;border-radius:50%;padding:3px}
.progress {padding:0 1.2rem .5rem}
.progress a {min-height:44px;display:inline-flex;align-items:center;color:var(--accent);font-weight:620}
li small {display:block}
.book-actions {display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:1rem}
button {min-height:44px;background:var(--soft);color:var(--text);padding:0 14px;border-radius:.6rem;border:1px solid var(--border)}
button:disabled {opacity:.66}
@media(max-width:900px){ .blurb { display:none; } }
@media(max-width:620px){
  summary { gap:.55rem; padding:.8rem; }
  summary strong { letter-spacing:0; font-size:1rem; }
  .preview svg { width:2rem; margin-right:-.8rem; }
  .preview svg:nth-child(3) { display:none; }
  .count,.unfold { font-size:.8rem; }
  .unfold { gap:.15rem; }
}
@media(max-width:400px){ .preview svg:nth-child(2) { display:none; } }
</style>
