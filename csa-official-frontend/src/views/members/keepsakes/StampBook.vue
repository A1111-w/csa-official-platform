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
    <summary>随身纪念册 <span>{{earned.length}} / {{order.length}}</span> <small>在成员主页完成互动，收集印章</small></summary>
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
.stamp-book {margin:1rem 0;scroll-margin-top:6rem;border-radius:1rem;background:var(--surface);border:1px solid var(--border)}
summary {cursor:pointer;padding:.95rem 1.2rem;font-weight:650;color:var(--text)}
summary span {color:var(--accent);padding-inline:1rem}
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
@media(max-width:560px){summary small{display:block;margin-top:5px}}
</style>
