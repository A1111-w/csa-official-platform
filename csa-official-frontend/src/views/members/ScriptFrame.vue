<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { personalDocument } from './custom-page'
import { prepareScript } from './script-guard'

const props = defineProps<{ html:string, css:string, js:string, title:string }>()
const emit = defineEmits<{ issue:[message:string] }>()
const shell = import.meta.env.BASE_URL + 'member-sandbox-v1.html'
const source = ref('')
const revision = ref(0)
const ready = ref(false)
let receiver:MessagePort | undefined
let timeout:ReturnType<typeof setTimeout>

function disconnect() {
  clearTimeout(timeout)
  receiver?.close()
  receiver = undefined
}
function fallback(message:string) {
  disconnect()
  source.value = ''
  emit('issue', message)
}

watch(() => [props.html,props.css,props.js], () => {
  disconnect()
  emit('issue','')
  ready.value = false
  revision.value++
  try {
    const suffix=crypto.getRandomValues(new Uint32Array(2)).join('_')
    const name='__csaLoop_'+suffix
    source.value = personalDocument(props.html,props.css,prepareScript(props.js,name),name)
    if (!source.value) { fallback('请检查 HTML 文档。'); return }
    timeout = setTimeout(()=>fallback('交互区未能启动，请重新运行。'),12000)
  } catch (e) {
    fallback(e instanceof Error ? e.message : '请检查 JavaScript 语法。')
  }
}, {immediate:true})
onBeforeUnmount(disconnect)

// Only the application starts the channel. The opaque frame is given the
// sanitized document once, no credentials, profile data or command interface.
function mount(event:Event) {
  const frame=event.currentTarget as HTMLIFrameElement
  if (!source.value || !frame.contentWindow || !frame.isConnected || receiver) return
  const {port1,port2}=new MessageChannel()
  receiver=port1
  port1.onmessage=event=>{
    if (receiver!==port1 || typeof event.data!=='string') return
    clearTimeout(timeout)
    if(event.data) fallback(event.data.slice(0,180))
    else ready.value = true
  }
  frame.contentWindow.postMessage(source.value,'*',[port2])
}
</script>

<template>
  <iframe v-if="source" :key="revision" :title="title" :src="shell" @load="mount"
    :aria-busy="!ready" :inert="!ready" :style="{ visibility:ready ? 'visible' : 'hidden' }"
    referrerpolicy="no-referrer" sandbox="allow-scripts"
    allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; fullscreen 'none'; clipboard-read 'none'; clipboard-write 'none'; display-capture 'none'; usb 'none'" />
  <iframe v-else :title="title" :srcdoc="personalDocument(html,css)" sandbox="" referrerpolicy="no-referrer" />
</template>
