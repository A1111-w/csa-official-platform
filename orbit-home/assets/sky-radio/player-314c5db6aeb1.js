(() => {
  'use strict'
  const radio=document.querySelector('#radio')
  if(!radio || radio.dataset.ready) return
  const media=radio.querySelector('#bgm')
  const config=JSON.parse(radio.querySelector('.radio-catalog').textContent)
  const tracks=config.tracks
  if(!media || !tracks.length) return
  const $=selector=>radio.querySelector(selector)
  const main=$('#listen'), mixer=$('.mixer'), panel=$('#volume-panel')
  const level=$('#level'), volumeValue=$('output'), timer=$('.play-time'), seek=$('.radio-seek')
  const play=$('.radio-play'), repeat=$('.radio-repeat'), now=$('.radio-current'), hint=$('.radio-hint')
  const listing=$('.radio-list')
  const options=Array.from(listing.querySelectorAll('button'))
  const key='orbit:radio:'+config.id+':v2'
  let previous={}
  try { previous=JSON.parse(localStorage.getItem(key)||'{}') || {} } catch { /* no stored preferences */ }
  let index=Math.max(0,tracks.findIndex(t=>t.id===previous.id))
  let wanted=previous.paused!==true
  let loop=previous.repeat===true
  let loudness=Number.isFinite(previous.volume)?previous.volume:config.volume
  try {
    const legacy=localStorage.getItem('orbit:music:volume')
    if(previous.volume==null && legacy!==null && /^\d{1,3}$/.test(legacy))loudness=Number(legacy)
  } catch { /* normal defaults */ }
  let serial=0, unavailable=0, pending=false, leaving=false, started=false
  let state='off'
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
  const track=()=>tracks[index]
  const blocked=()=>document.hidden || leaving
  const active=()=>state==='playing'||state==='loading'
  function remember() {
    try { localStorage.setItem(key,JSON.stringify({id:track().id,paused:!wanted,repeat:loop,volume:loudness})) } catch { /* private browsing */ }
  }
  function volume(n) {
    loudness=Math.max(0,Math.min(100,Math.round(n)))
    let native=false
    try {
      media.volume=loudness/100
      native=Math.abs(media.volume-loudness/100)>.011
    } catch { native=true }
    media.muted=loudness===0
    radio.classList.toggle('is-muted',media.muted)
    level.value=String(loudness)
    level.setAttribute('aria-valuetext',loudness+'%')
    volumeValue.value=loudness+'%'
    $('.radio-device').hidden=!native
  }
  function time() {
    if(panel.hidden)return
    const seconds=Number.isFinite(media.duration)?media.duration:track().seconds
    const position=Number.isFinite(media.currentTime)?media.currentTime:0
    timer.textContent=fmt(position)+' / '+fmt(Math.round(seconds))
    seek.disabled=!(media.readyState>0 && Number.isFinite(media.duration))
    seek.value=String(Math.min(1000,Math.round(1000*position/seconds)))
    seek.setAttribute('aria-valuetext',timer.textContent)
  }
  function status(next) {
    state=next
    radio.dataset.state=next
    const action=next==='playing'?'暂停':next==='loading'?'取消加载':next==='failed'?'重试播放':'播放'
    main.title=action+'背景音乐《'+track().title+'》'
    main.setAttribute('aria-label',main.title)
    main.setAttribute('aria-pressed',String(active()))
    play.setAttribute('aria-label',action+'当前曲目')
    play.title=action
    mixer.title='曲目与音量 · '+track().title
    mixer.setAttribute('aria-label','曲目与音量')
    hint.hidden=next!=='blocked' && next!=='failed'
    hint.textContent=next==='blocked'?'轻点页面或按键即可开始播放。':next==='failed'?'这首歌暂时无法播放，请重试或换一首。':''
    time()
  }
  function paint() {
    radio.dataset.track=track().id
    $('.track').textContent=track().title
    now.textContent=track().title
    $('.radio-index').textContent=String(index+1).padStart(2,'0')+' / '+String(tracks.length).padStart(2,'0')
    repeat.setAttribute('aria-pressed',String(loop))
    repeat.textContent=loop?'单曲循环':'列表循环'
    media.loop=loop
    options.forEach((option,i)=>option.setAttribute('aria-pressed',String(i===index)))
    time()
  }
  function stop(manual) {
    serial++
    pending=false
    if(manual){wanted=false; remember()}
    media.pause()
    status(wanted?'away':'off')
  }
  async function begin(manual=false) {
    if(blocked() || pending || !wanted) return
    if(!media.paused && media.getAttribute('src')===track().src && !media.error) return
    const token=++serial
    pending=true
    status('loading')
    try {
      if(media.getAttribute('src')!==track().src || media.error) media.src=track().src
      await media.play()
      if(token!==serial)return
      if(blocked()||!wanted) { stop(false);return }
      unavailable=0
      if(!media.paused)status('playing')
    } catch(e) {
      if(token!==serial || !wanted) return
      if(blocked()){stop(false);return}
      if(e?.name==='NotAllowedError'){status('blocked');return}
      if(e?.name==='AbortError'){status('blocked');return}
      if(!manual && unavailable===0 && tracks.length>1) {
        unavailable++
        pending=false
        choose(index+1,false)
        return
      }
      status('failed')
    } finally {if(token===serial)pending=false}
  }
  function choose(next,manual=true) {
    if(manual)unavailable=0
    serial++
    pending=false
    media.pause()
    index=(next+tracks.length)%tracks.length
    wanted=true
    if(media.getAttribute('src')!==track().src || media.error) media.src=track().src
    else if(media.readyState>=1) media.currentTime=0
    paint()
    remember()
    void begin(manual)
  }
  function toggle() {
    if(active()){stop(true);return}
    wanted=true
    unavailable=0
    remember()
    void begin(true)
  }
  function contact(e) {
    if(!e.isTrusted || !wanted || state!=='blocked' || blocked())return
    if(e.type==='keydown' && (e.repeat || e.ctrlKey || e.altKey || e.metaKey || ['Shift','Control','Alt','Meta','Escape'].includes(e.key)))return
    if(e.target instanceof Element && e.target.closest('#listen,.radio-play,.radio-skip,.radio-list'))return
    void begin()
  }
  function pointToActive(){
    const current=options[index]
    const room=listing.getBoundingClientRect(),item=current.getBoundingClientRect()
    if(item.bottom>room.bottom)listing.scrollTop+=item.bottom-room.bottom+5
    if(item.top<room.top)listing.scrollTop-=room.top-item.top+5
  }
  function reveal(open,focus=false) {
    panel.hidden=!open
    mixer.setAttribute('aria-expanded',String(open))
    if(open) {
      const r=radio.getBoundingClientRect()
      panel.style.right=Math.min(0,Math.round(r.right-panel.offsetWidth-10))+'px'
      panel.style.maxHeight=Math.max(140,window.innerHeight-r.bottom-24)+'px'
      time()
      if(focus)play.focus({preventScroll:true})
      pointToActive()
    }
  }
  main.addEventListener('click',toggle)
  play.addEventListener('click',toggle)
  $('.radio-previous').addEventListener('click',()=>{choose(index-1);pointToActive()})
  $('.radio-next').addEventListener('click',()=>{choose(index+1);pointToActive()})
  repeat.addEventListener('click',()=>{loop=!loop;paint();remember()})
  options.forEach((opt,i)=>opt.addEventListener('click',()=>{if(i===index)toggle();else choose(i)}))
  level.addEventListener('input',()=>{volume(Number(level.value));remember()})
  seek.addEventListener('input',()=>{if(Number.isFinite(media.duration))media.currentTime=media.duration*Number(seek.value)/1000})
  mixer.addEventListener('click',()=>reveal(panel.hidden,true))
  $('.radio-close').addEventListener('click',()=>{reveal(false);mixer.focus({preventScroll:true})})
  for (const name of ['pointerdown','focusin'])document.addEventListener(name,e=>{
    if(!panel.hidden && !radio.contains(e.target))reveal(false)
  })
  radio.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();reveal(false);mixer.focus({preventScroll:true})}
  })
  for (const name of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(name,contact,{capture:true,passive:true})
  for (const name of ['timeupdate','loadedmetadata','durationchange','seeked'])media.addEventListener(name,time)
  media.addEventListener('playing',()=>{
    if(blocked()||!wanted){media.pause();return}
    if(!media.paused){started=true;unavailable=0;status('playing')}
  })
  media.addEventListener('waiting',()=>{if(wanted && !media.paused)status('loading')})
  media.addEventListener('ended',()=>{if(wanted&&!blocked()){choose(loop?index:index+1,false);if(!panel.hidden)pointToActive()}})
  media.addEventListener('pause',()=>{
    if(!media.paused || media.ended || pending || !wanted || blocked())return
    if(started && state==='playing')status('off')
  })
  media.addEventListener('error',()=>{if(wanted && !pending && !blocked())status('failed')})
  function restore(){
    if(blocked())stop(false)
    else if(wanted)void begin()
  }
  document.addEventListener('visibilitychange',restore)
  window.addEventListener('pagehide',()=>{leaving=true;stop(false)})
  window.addEventListener('pageshow',event=>{leaving=false;if(event.persisted)restore()})
  window.addEventListener('resize',()=>{if(!panel.hidden)reveal(true)})
  radio.dataset.ready='true'
  radio.hidden=false
  volume(loudness)
  paint()
  status('off')
  restore()
})()
