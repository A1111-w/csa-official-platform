import { onBeforeUnmount, watch } from 'vue'
import type { SceneProps } from './index'

export interface TouchPoint {
  x:number
  y:number
  clientX:number
  clientY:number
}
type Action = (point:TouchPoint, start:TouchPoint)=>void
type Handlers = {
  horizontal?:boolean
  start?:Action
  move?:Action
  release?:Action
  tap?:Action
  cancel?:()=>void
}

// A prevented touch pointerdown can produce a click with detail === 0.
// Keyboard and assistive activations have no physical pointer type.
export function keyboardClick(event:MouseEvent) {
  return event.detail===0 && !('pointerType' in event && event.pointerType)
}

/** A drag belongs to its initiating pointer only. Local coordinates include
 * viewBox scaling, layout zoom, and the object's own perspective transforms. */
export function useGesture(props?:SceneProps) {
  const held = new Map<number,()=>void>()
  const cancel=()=>{for(const stop of held.values())stop()}
  if(props)watch(()=>props.active && props.visible,live=>{ if(!live)cancel() })
  onBeforeUnmount(cancel)
  function grab(event:PointerEvent, actions:Handlers, space?:SVGGraphicsElement) {
    if(event.button!==0 || !(event.currentTarget instanceof Element))return
    const touch=event.pointerType==='touch'
    if(touch && !event.isPrimary){cancel();return}
    const el=event.currentTarget
    const pointerId=event.pointerId
    held.get(pointerId)?.()
    const layer=space || (el instanceof SVGElement?el.ownerSVGElement:null)
    function point(e:PointerEvent):TouchPoint {
      const {clientX,clientY}=e
      const matrix=layer?.getScreenCTM?.()
      const {x,y}=matrix?new DOMPoint(clientX,clientY).matrixTransform(matrix.inverse()):{x:clientX,y:clientY}
      return {x,y,clientX,clientY}
    }
    const origin=point(event)
    // Browsers send pointerdown and often a move before deciding to scroll.
    // On a horizontal control wait for a real tap or sideways movement first.
    const defer=touch && actions.horizontal
    let moved=false
    // Prevent only an accepted drag from becoming a browser fling. Without
    // this some touch browsers discard the very next tap after a fast sweep.
    function keepDrag(e:Event) {
      if(e.cancelable && (moved || !defer))e.preventDefault()
    }
    function move(e:PointerEvent) {
      if(e.pointerId!==pointerId)return
      if(!moved){
        const dx=Math.abs(e.clientX-origin.clientX), dy=Math.abs(e.clientY-origin.clientY)
        if(Math.hypot(dx,dy)<(touch?8:4))return
        if(defer && dy>dx){abort();return}
        moved=true
        if(defer)actions.start?.(origin,origin)
      }
      actions.move?.(point(e),origin)
    }
    function finish(e:PointerEvent) {
      if(e.pointerId!==pointerId)return
      move(e)
      if(!held.has(pointerId))return
      const last=point(e)
      detach()
      if(moved)actions.release?.(last,origin)
      else {
        if(defer)actions.start?.(origin,origin)
        actions.tap?.(last,origin)
      }
    }
    function abort(e?:PointerEvent) {
      if(e&&e.pointerId!==pointerId)return
      detach()
      actions.cancel?.()
    }
    const blur=()=>abort()
    function detach() {
      held.delete(pointerId)
      if(touch)el.removeEventListener('touchmove',keepDrag)
      window.removeEventListener('pointermove',move)
      window.removeEventListener('pointerup',finish)
      window.removeEventListener('pointercancel',abort)
      window.removeEventListener('blur',blur)
      el.removeEventListener('lostpointercapture',lost)
      if(el.hasPointerCapture?.(pointerId))el.releasePointerCapture(pointerId)
    }
    function lost(e:Event){if(e instanceof PointerEvent)abort(e)}
    held.set(pointerId,abort)
    if(touch)el.addEventListener('touchmove',keepDrag,{passive:false})
    window.addEventListener('pointermove',move)
    window.addEventListener('pointerup',finish)
    window.addEventListener('pointercancel',abort)
    window.addEventListener('blur',blur)
    el.addEventListener('lostpointercapture',lost)
    if(el.isConnected)el.setPointerCapture?.(pointerId)
    if(!defer)actions.start?.(origin,origin)
  }
  return {grab,cancel}
}

/** Keep the turn continuous where atan2 jumps between −π and π. */
export function turn(from:number,to:number) {
  return Math.atan2(Math.sin(to-from),Math.cos(to-from))
}
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
