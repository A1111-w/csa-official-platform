import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import type { SceneProps } from './index'

/** The portrait is the authority for both OS preference and the user's motion switch. */
export function useInstrumentMotion(stage:Ref<SVGSVGElement|undefined>, props:SceneProps) {
  const enabled=ref(false)
  const device=navigator as Navigator & { deviceMemory?:number, connection?:{saveData?:boolean} }
  const economical=Boolean(device.connection?.saveData || (device.hardwareConcurrency && device.hardwareConcurrency<=2) ||
    (device.deviceMemory && device.deviceMemory<=2))
  let observer:MutationObserver | undefined
  function sync() {
    const portrait=stage.value?.closest('.portrait')
    enabled.value=Boolean(portrait && props.active && props.visible && !document.hidden &&
      !portrait.classList.contains('still') && typeof requestAnimationFrame==='function')
  }
  onMounted(()=>{
    const portrait=stage.value?.closest('.portrait')
    if(portrait && typeof MutationObserver!=='undefined'){
      observer=new MutationObserver(sync)
      observer.observe(portrait,{attributes:true,attributeFilter:['class']})
    }
    document.addEventListener('visibilitychange',sync)
    sync()
  })
  watch(()=>props.active && props.visible,sync,{flush:'post'})
  onBeforeUnmount(()=>{
    observer?.disconnect()
    document.removeEventListener('visibilitychange',sync)
    enabled.value=false
  })
  return {enabled,economical}
}
