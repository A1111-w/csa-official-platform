import { computed, ref } from 'vue'
import desk from './tracks.json'
import scenes from './scenes.json'

export type DeskSong = keyof typeof desk
export type FrontSong = keyof typeof scenes.front
export type Portrait = keyof typeof scenes.portraits
type Song = DeskSong | FrontSong | Portrait

export interface AudioFocus { claim: (cb:()=>void)=>void; release: (cb:()=>void)=>void }
function describe(key:Song) {
  if (Object.hasOwn(desk,key)) {
    const data=desk[key as DeskSong]
    return { ...data, file:'brand/desk-music/'+data.file }
  }
  if (Object.hasOwn(scenes.front,key)) return scenes.front[key as FrontSong]
  return { ...scenes.portraits[key as Portrait], title:'成员主页', english:'Portrait' }
}
type PlayerState = 'off' | 'loading' | 'playing' | 'blocked' | 'away' | 'failed'
const preferenceKey = 'csa.desk.music.v1'
const page = ref<Song>('overview')
const fixed = ref<Song|null>(null)
const selected = computed(() => fixed.value ?? page.value)
const track = computed(() => describe(selected.value))
const volume = ref(24)
const enabled = ref(true)
const phase = ref<PlayerState>('off')
const inPage = ref(false)
const names: Record<string,string> = {
  overview:'工作台概览', apps:'全部功能', profile:'个人资料', resources:'资源库', ai:'Agent 实验室',
  resume:'我的简历', 'resume-reviews':'简历审核', settings:'账户设置', collaborations:'协作比赛',
  competitions:'比赛看板', vote:'提案中心', departments:'部门人事', audit:'审计日志', contributions:'贡献记录',
  'member-export':'成员导出', carousels:'轮播管理',
}

interface Source {
  node:AudioBufferSourceNode
  gate:GainNode
  song:Song
  began:number
}

let context:AudioContext|undefined
let plain:HTMLAudioElement|undefined
let focus:AudioFocus|undefined
let interrupted=false
let fallbackReady=false
let resuming=false
let master:GainNode|undefined
let prepared:{ song:Song; data:AudioBuffer }|undefined
let playing:Source|undefined
let paused:{ song:Song; offset:number }|undefined
let owner:symbol|undefined
let pending:AbortController|undefined
let run=0
let nextStart=0
let initialized=false
let detachTimer:number|undefined

function storePreferences() {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify({ enabled:enabled.value, volume:volume.value }))
  } catch { /* Session-only playback is still available. */ }
}

function restorePreferences() {
  try {
    const value=JSON.parse(localStorage.getItem(preferenceKey) || '{}')
    // A saved user pause takes priority over this site's default autoplay.
    enabled.value = value?.enabled !== false
    if (Number.isFinite(value?.volume)) volume.value=Math.min(100,Math.max(0,Math.round(value.volume)))
  } catch { /* Keep the in-memory choice if storage is unavailable. */ }
}

function setVolume(n:number) {
  if (!Number.isFinite(n)) return
  volume.value=Math.min(100,Math.max(0,Math.round(n)))
  if (master && context) {
    master.gain.cancelScheduledValues(context.currentTime)
    master.gain.setTargetAtTime(volume.value/100,context.currentTime,.015)
  }
  if (plain) {
    try { plain.volume=volume.value/100 } catch { /* use the device buttons */ }
    plain.muted=volume.value===0
  }
  storePreferences()
}

function stop(fade:number,remember=false) {
  run++
  resuming=false
  focus?.release(interrupt)
  if (plain) {
    if (remember) paused={song:selected.value,offset:plain.currentTime}
    plain.pause()
    plain.removeAttribute('src')
    plain.load()
    plain=undefined
  }
  pending?.abort()
  pending=undefined
  if (!playing || !context) return
  const {node,gate,began,song}=playing
  playing=undefined
  const now=context.currentTime
  if (remember && node.buffer) {
    const duration=node.buffer.duration
    paused={song,offset:(Math.max(0,now-began)%duration)}
  }
  const until=now+(context.state==='running' ? fade:0)
  nextStart=until
  const current=gate.gain.value
  gate.gain.cancelScheduledValues(now)
  gate.gain.setValueAtTime(current,now)
  gate.gain.linearRampToValueAtTime(0,until)
  node.stop(until)
}

function idle(keepPlace=true) {
  stop(0,keepPlace)
  phase.value=enabled.value&&!interrupted?'away':'off'
  if (context?.state==='running') void context.suspend().catch(()=>{})
}

// The existing portrait games also use the sound focus bus. Yield to a deliberate
// game action without saving a permanent music preference or reclaiming the bus.
function interrupt() {
  interrupted=true
  stop(0,true)
  phase.value='off'
}

const gestures=['pointerdown','pointerup','touchend','click','keydown'] as const
function activate(event:Event) {
  if (!event.isTrusted || !enabled.value || !inPage.value || document.hidden || interrupted) return
  if (phase.value!=='blocked' && !resuming) return
  if (event instanceof KeyboardEvent && (event.isComposing || event.repeat || event.ctrlKey || event.altKey ||
      event.metaKey || ['Shift','Control','Alt','Meta','Escape'].includes(event.key))) return
  if (event.target instanceof Element && event.target.closest('.score-box,#score-panel,.sky-audio,.sky-panel,.sound-toggle,.listening-dock')) return
  void start(true)
}

function hooks(on:boolean) {
  if (fallbackReady===on) return
  fallbackReady=on
  for(const name of gestures) {
    if (on) document.addEventListener(name,activate,{capture:true,passive:true})
    else document.removeEventListener(name,activate,true)
  }
}

// Decode only the requested MP3. A superseded request must never start a stale song.
async function start(userGesture=false) {
  if (!enabled.value || !inPage.value || document.hidden || interrupted) { idle();return }
  const song=selected.value
  if ((playing?.song===song && context?.state==='running') || (plain && !plain.paused && phase.value==='playing' && plain.dataset.song===song)) return
  stop(.18)
  focus?.claim(interrupt)
  const ticket=++run
  const valid=()=>ticket===run && enabled.value && inPage.value && !document.hidden && selected.value===song
  phase.value='loading'
  try {
    const url=import.meta.env.BASE_URL+describe(song).file
    if (typeof AudioContext!=='function') {
      const audio=plain=new Audio(url)
      audio.dataset.song=song
      audio.loop=true
      audio.muted=volume.value===0
      try { audio.volume=volume.value/100 } catch { /* hardware volume */ }
      if (paused?.song===song)audio.currentTime=paused.offset
      await audio.play()
      if(valid()) { phase.value='playing';paused=undefined }
      return
    }
    if (!context || context.state==='closed') {
      context=new AudioContext()
      master=context.createGain()
      master.gain.value=volume.value/100
      master.connect(context.destination)
      nextStart=0
    }
    const ctx=context
    if (ctx.state!=='running') {
      // Even the first visit should start without an extra click when the browser permits it.
      // A suspended context can hold resume() indefinitely until a trusted gesture.
      resuming=true
      if (!userGesture) phase.value='blocked'
      let timeout=0
      try {
        await Promise.race([ctx.resume(),new Promise<void>(resolve=>{timeout=window.setTimeout(resolve,1400)})])
      } finally { window.clearTimeout(timeout) }
      if (!valid()) return
      resuming=false
      if (String(ctx.state)!=='running') { phase.value='blocked';return }
      phase.value='loading'
    }
    if (!prepared || prepared.song!==song) {
      const job=new AbortController()
      pending=job
      const timeout=window.setTimeout(()=>job.abort(),20000)
      try {
        const response=await fetch(url,{signal:job.signal,credentials:'same-origin'})
        if (!response.ok) throw new Error('音乐加载失败')
        const bytes=await response.arrayBuffer()
        if (!valid()) return
        const data=await ctx.decodeAudioData(bytes)
        if (!valid()) return
        prepared={song,data}
      } finally {
        window.clearTimeout(timeout)
        if (pending===job) pending=undefined
      }
    }
    if (!valid() || !master) return
    const node=ctx.createBufferSource()
    const gate=ctx.createGain()
    node.buffer=prepared.data
    node.loop=true
    node.connect(gate)
    gate.connect(master)
    const when=Math.max(ctx.currentTime,nextStart)
    const offset=paused?.song===song ? paused.offset : 0
    paused=undefined
    gate.gain.setValueAtTime(0,ctx.currentTime)
    gate.gain.setValueAtTime(0,when)
    gate.gain.linearRampToValueAtTime(1,when+.34)
    node.onended=()=>{ node.disconnect(); gate.disconnect() }
    node.start(when,offset)
    playing={node,gate,song,began:when-offset}
    phase.value='playing'
  } catch (error) {
    if (valid()) {
      resuming=false
      phase.value=error instanceof DOMException && error.name==='NotAllowedError'?'blocked':'failed'
      if (phase.value==='failed') focus?.release(interrupt)
    }
  }
}

function toggle() {
  if (phase.value==='playing' || phase.value==='loading') {
    enabled.value=false
    stop(.09,true)
    phase.value='off'
  } else {
    enabled.value=true
    interrupted=false
    if (!volume.value) setVolume(24)
    void start(true)
  }
  storePreferences()
}

function dismissError(){
  if(phase.value==='failed') { stop(0); phase.value='off'; interrupted=true }
}

function pin() {
  fixed.value=fixed.value ? null : page.value
  if (enabled.value && phase.value!=='blocked' && selected.value!==playing?.song) void start(true)
}

function visibility() {
  if (document.hidden) idle()
  else if (enabled.value && inPage.value) void start()
}
function leavePage() { idle() }
function onStorage(event:StorageEvent) {
  if (event.key!==preferenceKey) return
  const wasEnabled=enabled.value
  restorePreferences()
  if (master && context) master.gain.setTargetAtTime(volume.value/100,context.currentTime,.015)
  if (wasEnabled && !enabled.value) idle()
  else if (!wasEnabled && enabled.value && !document.hidden) void start()
}

function enter(token:symbol,path:string) {
  const key=(path.split('/')[2] || 'overview') as Song
  if (!path.startsWith('/dashboard') || !Object.hasOwn(desk,key)) return
  enterScene(token,key)
}

function enterScene(token:symbol,key:Song,bus?:AudioFocus) {
  if(owner===token && page.value===key && focus===bus)return
  window.clearTimeout(detachTimer)
  owner=token
  inPage.value=true
  const fresh=!initialized
  if (fresh) {
    initialized=true
    restorePreferences()
    hooks(true)
    document.addEventListener('visibilitychange',visibility)
    window.addEventListener('pagehide',leavePage)
    window.addEventListener('pageshow',visibility)
    window.addEventListener('storage',onStorage)
  }
  const last=selected.value
  const fromDesk=Object.hasOwn(desk,page.value)
  if (!fromDesk || !Object.hasOwn(desk,key)) fixed.value=null
  if (focus!==bus) {focus?.release(interrupt);focus=bus}
  interrupted=false
  page.value=key
  if (last!==selected.value) paused=undefined
  if (enabled.value && (fresh || last!==selected.value || phase.value==='away')) void start()
}
function leave(token:symbol) {
  if (owner!==token) return
  // Router components are exchanged in the same turn. Keep one shared graph during that exchange.
  detachTimer=window.setTimeout(()=>{
    if (owner!==token) return
    owner=undefined
    inPage.value=false
    initialized=false
    hooks(false)
    idle(false)
    interrupted=false
    focus=undefined
    fixed.value=null
    paused=undefined
    prepared=undefined
    document.removeEventListener('visibilitychange',visibility)
    window.removeEventListener('pagehide',leavePage)
    window.removeEventListener('pageshow',visibility)
    window.removeEventListener('storage',onStorage)
    if (context && context.state!=='closed') void context.close().catch(()=>{})
    context=undefined
    master=undefined
    nextStart=0
    phase.value='off'
  },0)
}

export const soundtrack={names,selected,track,fixed,phase,volume,enabled,enter,enterScene,leave,toggle,pin,setVolume,dismissError}
