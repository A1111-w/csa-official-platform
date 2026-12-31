<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import type { Companion } from './companion'
import type { Realm } from './world'
import { portraitFrame } from './escort'
import { bookplate } from './bookplate'

const props=defineProps<{
  pet: Companion
  realm: Realm
  mini?: boolean
  alternate: boolean
  chapter: number
  visited?: number
}>()
const sheet=ref<HTMLCanvasElement>()
const failed=ref(false)
// Printed ornaments use the same small character drawing as the landscape.
// Only the theme and the four chapter indices reach this canvas.
function draw() {
  const g=sheet.value?.getContext('2d')
  if(!g) { failed.value=true;return }
  g.save()
  try {
    const frame=portraitFrame(1.6+props.chapter*.27,props.chapter,Number(props.alternate))
    g.lineJoin=g.lineCap='round'
    g.clearRect(0,0,g.canvas.width,g.canvas.height)
    if (props.mini) {
      const k=g.canvas.width/86
      g.setTransform(k,0,0,k,g.canvas.width/2,g.canvas.height*.51)
      props.pet.draw(g,frame)
    } else {
      g.setTransform(2,0,0,2,0,0)
      bookplate(g,props.realm,props.pet,frame,props.visited || 1)
    }
  } catch {failed.value=true}
  finally {g.restore()}
}
onMounted(draw)
watch(()=>[props.pet,props.chapter,props.alternate,props.visited], draw, {flush:'post'})
</script>

<template>
  <canvas v-if="!failed" ref="sheet" :class="mini ? 'guide-mini' : 'guide-art'" aria-hidden="true"
    :width="mini ? 110 : 288" :height="mini ? 96 : 264"/>
</template>
