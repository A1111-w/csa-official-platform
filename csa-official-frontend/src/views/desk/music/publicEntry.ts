import { watch } from 'vue'
import { soundtrack, type FrontSong } from './soundtrack'
import scenes from './scenes.json'
import './publicMusic.css'

// The same six destinations are present in both the archive and the newer deployed shell.
const links: Record<string,FrontSong> = {
  '/':'front-home', '/about':'front-about', '/competitions':'front-competitions',
  '/resources':'front-resources', '/contributors':'front-contributors', '/members':'front-members',
}
const owner=Symbol('CSA public music')
let current:FrontSong|undefined
let buttons:HTMLElement|undefined
let popup:HTMLElement|undefined
let shortcut:HTMLButtonElement|undefined
const compact=window.matchMedia('(max-width:1370px)')
function fit(){
  if(!buttons || !shortcut)return
  if(compact.matches)shortcut.remove()
  else if(shortcut.parentElement!==buttons)buttons.prepend(shortcut)
  place()
}
let expanded=false

function clock(seconds:number) {
  const n=Math.round(seconds)
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function place() {
  if (!buttons || !popup || !expanded) return
  const r=buttons.getBoundingClientRect()
  const width=Math.min(324,window.innerWidth-20)
  popup.style.left=Math.max(10,Math.min(window.innerWidth-width-10,r.right-width+12))+'px'
  popup.style.top=(r.bottom+9)+'px'
}
function close(restore=false) {
  expanded=false
  if (popup)popup.hidden=true
  buttons?.querySelector('.sky-menu')?.setAttribute('aria-expanded','false')
  if (restore)buttons?.querySelector<HTMLButtonElement>('.sky-menu')?.focus({preventScroll:true})
}
function show() {
  if(!buttons || !popup) return
  if(expanded) { close(true);return }
  expanded=true
  popup.hidden=false
  place()
  buttons.querySelector('.sky-menu')?.setAttribute('aria-expanded','true')
  popup.querySelector<HTMLButtonElement>('.sky-action')?.focus({preventScroll:true})
}
function dismiss(event:Event) {
  if(expanded && event.target instanceof Node && !buttons?.contains(event.target) && !popup?.contains(event.target)) close()
}
function escape(event:KeyboardEvent) {
  if(event.key==='Escape' && expanded){event.preventDefault();close(true)}
}
function paint(){
  if (!buttons || !popup || !current)return
  const state=soundtrack.phase.value, song=scenes.front[current]
  const moving=state==='playing'||state==='loading'
  const title=state==='playing'?'暂停背景音乐':state==='loading'?'取消加载音乐':state==='failed'?'重试播放':'播放背景音乐'
  const tip={off:'已暂停',loading:'正在加载',playing:'正在循环',away:'后台已暂停',failed:'音乐加载失败，点按重试',blocked:'轻点页面或按键开始播放'}[state]
  buttons.dataset.state=popup.dataset.state=state
  buttons.dataset.track=current
  const toggle=shortcut!
  toggle.title=title+'《'+song.title+'》'
  toggle.setAttribute('aria-label',toggle.title)
  toggle.setAttribute('aria-pressed',String(moving))
  toggle.querySelector<HTMLElement>('.sky-display')!.textContent=state==='blocked'?'播放':state==='failed'?'重试':'BGM'
  buttons.querySelector<HTMLElement>('.sky-menu')!.title='音乐设置 · '+song.title
  popup.querySelector<HTMLElement>('.sky-title')!.textContent=song.title
  popup.querySelector<HTMLElement>('.sky-english')!.textContent=song.english
  popup.querySelector<HTMLElement>('.sky-source')!.textContent=song.label+' · '+clock(song.seconds)
  popup.querySelector<HTMLElement>('.sky-status')!.textContent=tip
  popup.querySelector<HTMLButtonElement>('.sky-action')!.setAttribute('aria-label',title)
  popup.querySelector<SVGPathElement>('.sky-action path')!.setAttribute('d',moving?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3.5v17L21 12Z')
  const volume=popup.querySelector<HTMLInputElement>('input')!
  const percent=String(soundtrack.volume.value)
  volume.value=percent
  volume.setAttribute('aria-valuetext',percent+'%')
  popup.querySelector('output')!.value=percent+'%'
}
function attach(toolbar:HTMLElement){
  if(buttons && buttons.parentElement===toolbar)return
  if(buttons) {toolbar.prepend(buttons);return}
  buttons=document.createElement('div')
  buttons.className='sky-audio'
  buttons.dataset.pointerEffectsIgnore=''
  // Static template only. All track strings are assigned through textContent.
  buttons.innerHTML='<button type="button" class="sky-toggle"><span class="sky-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="sky-display">BGM</span></button>'+
    '<button type="button" class="sky-menu" aria-haspopup="dialog" aria-label="背景音乐设置" aria-controls="sky-music" aria-expanded="false">'+
    '<svg class="sky-arrow" viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m4 7 6 6 6-6"/></svg>'+
    '<svg class="sky-note" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M8 17V6l12-3v12M8 10l12-3"/><ellipse cx="5.2" cy="17.7" rx="3" ry="2.5"/><ellipse cx="17.2" cy="15.7" rx="3" ry="2.5"/></svg>'+
    '<small>BGM</small></button>'
  popup=document.createElement('section')
  popup.hidden=true
  popup.id='sky-music'
  popup.className='sky-panel'
  popup.dataset.pointerEffectsIgnore=''
  popup.setAttribute('role','dialog')
  popup.setAttribute('aria-label','背景音乐')
  popup.innerHTML='<header><span>背景音乐</span><span class="sky-name" lang="en">Sky <em>Journal</em></span><button type="button" aria-label="关闭音乐设置" class="sky-close">×</button></header>'+
    '<div class="sky-card"><span class="sky-record" aria-hidden="true"><i></i></span><div><strong class="sky-title"></strong><span lang="en" class="sky-english"></span><span class="sky-source"></span></div>'+
    '<button class="sky-action" type="button"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path/></svg></button></div>'+
    '<label class="sky-level" for="sky-level">音量<input type="range" id="sky-level" min="0" max="100" step="1"><output for="sky-level"></output></label>'+
    '<p><span class="sky-status" role="status"></span><span>随栏目切换</span></p>'
  shortcut=buttons.querySelector<HTMLButtonElement>('.sky-toggle')!
  shortcut.addEventListener('click',soundtrack.toggle)
  fit()
  buttons.querySelector('.sky-menu')!.addEventListener('click',show)
  popup.querySelector('.sky-action')!.addEventListener('click',soundtrack.toggle)
  popup.querySelector('.sky-close')!.addEventListener('click',()=>close(true))
  popup.querySelector('input')!.addEventListener('input',event=>soundtrack.setVolume(Number((event.target as HTMLInputElement).value)))
  toolbar.prepend(buttons)
  document.body.appendChild(popup)
  document.addEventListener('pointerdown',dismiss)
  document.addEventListener('focusin',dismiss)
  document.addEventListener('keydown',escape)
  window.addEventListener('resize',fit)
  compact.addEventListener('change',fit)
  window.addEventListener('scroll',place,{passive:true})
}
function destroy(){
  if(!buttons)return
  close()
  current=undefined
  buttons.remove()
  popup?.remove()
  popup=buttons=undefined
  document.removeEventListener('pointerdown',dismiss)
  document.removeEventListener('focusin',dismiss)
  document.removeEventListener('keydown',escape)
  window.removeEventListener('resize',fit)
  compact.removeEventListener('change',fit)
  shortcut=undefined
  window.removeEventListener('scroll',place)
  soundtrack.leave(owner)
}
function sync(){
  const base=import.meta.env.BASE_URL.replace(/\/$/,'')
  const path=location.pathname.slice(base.length).replace(/\/+$/,'').toLowerCase() || '/'
  const key=links[path]
  const toolbar=document.querySelector<HTMLElement>('#app .atlas-header .header-actions')
  if (!toolbar || !key){destroy();return}
  if(current===key && buttons?.parentElement===toolbar)return
  attach(toolbar)
  current=key
  close()
  soundtrack.enterScene(owner,key)
  paint()
}
const app=document.getElementById('app')
if(app) {
  // Router navigation updates document.title and the shell replaces its header when entering the desk.
  // Only observe those two small boundaries, never the animated scene tree.
  const observer=new MutationObserver(sync)
  observer.observe(app,{childList:true})
  const title=document.querySelector('title')
  if(title)observer.observe(title,{childList:true,subtree:true,characterData:true})
  window.addEventListener('popstate',sync)
  window.addEventListener('pageshow',sync)
  const unwatch=watch([soundtrack.phase,soundtrack.volume],paint)
  sync()
  if(import.meta.hot)import.meta.hot.dispose(()=>{
    observer.disconnect()
    window.removeEventListener('popstate',sync)
    window.removeEventListener('pageshow',sync)
    unwatch()
    destroy()
  })
}
