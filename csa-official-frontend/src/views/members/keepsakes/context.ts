import { inject, onBeforeUnmount, onMounted, ref, shallowRef, type InjectionKey, type Ref } from 'vue'
import type { EditorialSlug } from '../collection'
import { order } from './catalogue'

// On small screens the music player moves to a dedicated space after
// the game. It keeps its media session and never masks a game button.
export const playerSeat=shallowRef<HTMLElement>()
export const journeySeat=shallowRef<HTMLElement>()
export const room:InjectionKey<{still:Ref<boolean>,away:Ref<boolean>,collect:()=>void}>=Symbol('member activity')
export function useKeepsake() {
  const parent=inject(room)
  if(!parent)throw new Error('A keepsake needs its member page')
  return parent
}

// Background music, the piano, the rain player and the drum sequencer must
// never open competing playback sessions.
let releaseAudio:(()=>void)|undefined
export const audioBus={
  claim(stop:()=>void){
    if(stop===releaseAudio)return
    const old=releaseAudio
    releaseAudio=stop
    old?.()
  },
  release(stop:()=>void){if(stop===releaseAudio)releaseAudio=undefined},
}

const key='csa:portrait-stamp:v1:'
const earned=ref<EditorialSlug[]>([])
const temporary=ref(false)
const clearFailed=ref(false)
function refresh(){
  if(temporary.value)return
  try{earned.value=order.filter(id=>localStorage.getItem(key+id)==='1')}
  catch{ temporary.value=true }
}
function collect(id:EditorialSlug){
  if(earned.value.includes(id))return
  earned.value=order.filter(item=>item===id||earned.value.includes(item))
  try{localStorage.setItem(key+id,'1')}catch{temporary.value=true}
}
function clear(){
  clearFailed.value=false
  try{
    for(const id of order)localStorage.removeItem(key+id)
    temporary.value=false
  }catch{temporary.value=clearFailed.value=true}
  earned.value=[]
}
export function useStamps() {
  function storage(e:StorageEvent){if(!e.key||e.key.startsWith(key))refresh()}
  onMounted(()=>{refresh();window.addEventListener('storage',storage)})
  onBeforeUnmount(()=>window.removeEventListener('storage',storage))
  return {earned,temporary,clearFailed,clear,collect}
}
