<script setup lang="ts">
import { computed, ref, onBeforeUnmount, onMounted, provide, nextTick, shallowRef, type Component } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ScenePending from '../scenes/ScenePending.vue'
import type { EditorialSlug } from '../collection'
import { catalogue } from './catalogue'
import { studios } from './index'
import { room, useStamps, playerSeat } from './context'
import Medal from './Medal.vue'
import './studio.css'

const props=defineProps<{slug:EditorialSlug, paused:boolean}>()
const game=shallowRef<Component>()
const failure=ref<{assets:string[]}>()
const seat=ref<HTMLDivElement>()
const narrow=window.matchMedia('(max-width: 960px)')
let disposed=false
let navigateOnLoad=false
const userMoved=()=>{navigateOnLoad=false}
const inputEvents=['wheel','touchstart','pointerdown','keydown']
function stopListening(){
  for(const event of inputEvents)document.removeEventListener(event,userMoved)
}
let playerObserver:IntersectionObserver|undefined
let needsSeat=false
function setSeat(){
  if(needsSeat && narrow.matches)playerSeat.value=seat.value
  else if(playerSeat.value===seat.value)playerSeat.value=undefined
}
const description=computed(()=>catalogue[props.slug])
const {earned,collect,temporary}=useStamps()
const claimed=computed(()=>earned.value.includes(props.slug))
const fresh=ref(false)
const stage=ref<HTMLElement>()
const inView=ref(false)
const hidden=ref(document.hidden)
const away=computed(()=>!inView.value||hidden.value)
const still=computed(()=>props.paused||away.value)
provide(room,{away,still,collect:()=>{
  if(claimed.value)return
  fresh.value=!still.value
  collect(props.slug)
}})
function visit(){
  if(!game.value && !failure.value)navigateOnLoad=true
  const el=stage.value
  if(!el)return
  el.focus({preventScroll:true})
  el.scrollIntoView({block:el.offsetHeight>innerHeight-32?'start':'center',behavior:'instant'})
}
const initial=useRoute().hash==='#after-hours'
let observer:IntersectionObserver|undefined
let frame=0
function sync(){hidden.value=document.hidden}
onMounted(()=>{
  document.addEventListener('visibilitychange',sync)
  if(stage.value&&typeof IntersectionObserver==='function'){
    observer=new IntersectionObserver(([e])=>{inView.value=e.isIntersecting})
    observer.observe(stage.value)
  }else inView.value=true
  if(stage.value && typeof IntersectionObserver==='function'){
    playerObserver=new IntersectionObserver(([e])=>{
      needsSeat=e.isIntersecting
      setSeat()
    },{rootMargin:'0px 0px -70px 0px'})
    playerObserver.observe(stage.value)
  }
  narrow.addEventListener('change',setSeat)
  navigateOnLoad=initial
  for(const event of inputEvents)document.addEventListener(event,userMoved,{passive:true})
  const previous=new Set(document.querySelectorAll('link[rel="modulepreload"]'))
  studios[props.slug]().then(module=>{
    if(!disposed)game.value=module.default
  }).catch(()=>{
    const assets=Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]'))
      .filter(link=>!previous.has(link)).map(link=>new URL(link.href))
      .filter(url=>url.origin===location.origin&&url.pathname.endsWith('.js')).map(url=>url.href)
    if(!disposed)failure.value={assets}
  }).finally(async()=>{
    await nextTick()
    stopListening()
    if(!disposed && navigateOnLoad)frame=requestAnimationFrame(visit)
  })
})
onBeforeUnmount(()=>{
  disposed=true
  stopListening()
  if(playerSeat.value===seat.value)playerSeat.value=undefined
  playerObserver?.disconnect()
  narrow.removeEventListener('change',setSeat)
  observer?.disconnect()
  cancelAnimationFrame(frame)
  document.removeEventListener('visibilitychange',sync)
})
defineExpose({visit})
</script>

<template>
  <section id="after-hours" ref="stage" class="member-break" tabindex="-1" data-pointer-effects-ignore
    :aria-label="description.title" :data-still="still?'':undefined" :data-activity="slug">
    <component v-if="game" :is="game"/>
    <div v-else class="wait-for-drawing">
      <ScenePending v-if="failure" :error="failure"/>
      <span v-else role="status">正在打开{{description.title}}…</span>
    </div>
    <div class="imprint" :class="{collected:claimed, fresh:fresh&&claimed}">
      <Medal :slug="slug" @animationend="fresh=false"/>
      <div>
        <strong>{{ claimed?'已收下 · '+description.prize:description.prize }}</strong>
        <span>{{ claimed?description.note:description.hint }}</span>
        <small v-if="temporary">仅临时保存</small>
      </div>
      <RouterLink to="/members#stamps">翻开纪念册 <span>{{earned.length}}/12</span> ↗</RouterLink>
    </div>
  </section>
  <div ref="seat" class="studio-audio-seat"/>
</template>
