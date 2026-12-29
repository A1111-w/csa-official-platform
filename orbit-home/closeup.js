"use strict";

// The landing page and the inspection view issue the same six commands.
// Neither the model nor its renderer is requested during an ordinary visit.
function attachInspector(scene,outpost,active) {
  const byId=id=>document.getElementById(id);
  const root=byId("observatory"),opener=byId("inspect"),stage=byId("inspect-stage");
  const help=byId("orbit-help"),message=byId("instrument-status"),initial=help.textContent;
  const board=byId("instruments");
  const elevation=byId("elevation"),reading=byId("bearing");
  const controls={},targets={power:"power",door:"door",dome:"opened"};
  const show=byId("island"),overlay=byId("equipment");
  let canvas=byId("turntable"),still=null,viewer=null,gl=null,serial=0,z=1;
  let begin=()=>{},end=()=>{},frame=0,timeout;
  const parts=[
    ["dish","调天线","M3 8a13 13 0 0 0 13 13l4-4L7 4 3 8ZM14 10l5-5m-1-2 3 3M4 21l5-5m-6 5h10"],
    ["tower","发信号","M10 19h4m-6 3 4-12 4 12M7 6a6 6 0 0 0 0 8M17 6a6 6 0 0 1 0 8M4 3a10 10 0 0 0 0 14M20 3a10 10 0 0 1 0 14M11 10a1 1 0 1 1 2 0 1 1 0 1 1-2 0"],
    ["dome","观测舱","M2 17h20M4 17v4h16v-4M3 14a9 9 0 0 1 18 0H3ZM11 14Q11 7 15 6M14 14q0-5 4-6"],
    ["console","监视器","M3 4h18v14H3zM8 21h8m-4 0v-3M6 11h3l2-4 2 7 2-3h3"],
    ["door","舱门","M3 21h18M6 21V4l1-1h10l1 1v17M14 12h1M9 6h6"],
    ["power","能源","M3 9l5-6h8l5 6-9 12L3 9ZM3 9h18M11 4 8 9l4 12 4-12-3-5"]
  ];
  function highlight(id){
    for(const [name,button] of Object.entries(controls))button.toggleAttribute("data-highlight",name===id);
    canvas.classList.toggle("aimed",!!id);
    if(root.dataset.render==="model")help.textContent=id==="dish"?"拖动天线调节角度，或在下方对准卫星。":initial;
  }
  function sync(state,action){
    const {power,angle,quality,note}=state;
    root.dataset.power=String(power);
    for(const [name,key] of Object.entries(targets))controls[name].setAttribute("aria-pressed",String(state[key]));
    const deg=Math.round(-angle*180/Math.PI);
    elevation.value=String(deg);
    reading.textContent=deg+"° · "+(power?quality+"%":"待机");
    elevation.setAttribute("aria-valuetext",deg+" 度，"+(power?"信号 "+quality+"%":"待机"));
    message.textContent=note||(power?("观测舱"+(state.opened?"开启":"关闭")+" · 舱门"+(state.door?"开启":"关闭")):"能源休眠中");
    if(viewer)viewer.sync(state,action);
    else{
      outpost.syncPose();
      scheduleStill();
    }
  }
  function mark(name){
    for(const [key,button] of Object.entries(controls))button.toggleAttribute("data-chosen",name===key);
  }
  function choose(name){
    mark(name);
    outpost.use(name);
    if(name==="tower")viewer?.sync(outpost.getState(),"tower");
  }
  for(const [id,title,path] of parts){
    const button=document.createElement("button");
    controls[id]=button;
    button.type="button";
    button.dataset.instrument=id;
    button.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+path+'"/></svg>';
    button.append(title);
    if(id in targets)button.append(document.createElement("i"));
    button.addEventListener("click",()=>choose(id));
    if(id==="dish")button.setAttribute("aria-controls","elevation");
    board.append(button);
  }
  function tilt(value){mark("dish");outpost.turn(value)}
  elevation.addEventListener("input",()=>tilt(Number(elevation.value)));
  byId("lock-signal").addEventListener("click",()=>{mark("dish");outpost.reset()});
  scene.addEventListener("equipmentchange",e=>{if(root.open)sync(e.detail)});
  function drawStill(){
    frame=0;
    if(!still||!show.naturalWidth||!root.open)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const w=still.width=Math.round(stage.clientWidth*dpr),h=still.height=Math.round(stage.clientHeight*dpr);
    const ctx=still.getContext("2d"),size=Math.min(w,h)*z;
    ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingQuality="high";
    for(const art of [show,overlay]){
      ctx.drawImage(art,448,0,1024,1024,(w-size)/2,(h-size)/2,size,size);
    }
  }
  function scheduleStill(){if(still&&!frame)frame=requestAnimationFrame(drawStill)}
  function preview(){
    if(still)return;
    still=document.createElement("canvas");
    still.className="station-preview";
    still.setAttribute("aria-hidden","true");
    stage.prepend(still);
    scheduleStill();
    stationReady.then(scheduleStill);
  }
  function retire(){
    clearTimeout(timeout);
    const focused=document.activeElement===canvas;
    const old=viewer;
    viewer=null;
    canvas.removeEventListener("webglcontextlost",lost);
    old?.dispose();
    if(!old&&gl&&!gl.isContextLost())gl.getExtension("WEBGL_lose_context")?.loseContext();
    gl=null;
    const next=canvas.cloneNode(false);
    next.removeAttribute("style");
    next.classList.remove("aimed");
    canvas.replaceWith(next);
    canvas=next;
    highlight("");
    if(focused&&root.open)canvas.focus({preventScroll:true});
  }
  function fallback(){
    retire();
    preview();
    root.dataset.render="still";
    help.textContent="当前为平面视图，可缩放或用下方按钮操作设备。";
    canvas.setAttribute("aria-label","观测站平面图，加减号缩放，Home 复位");
    outpost.syncPose();
    scheduleStill();
  }
  function lost(event){
    event.preventDefault();
    if(root.open)fallback();
  }
  function resize(){
    if(!root.open)return;
    viewer?.resize();
    scheduleStill();
  }
  const observer=new ResizeObserver(resize);
  function refresh(){
    if(root.open){
      viewer?.refresh();
      if(!document.hidden)resize();
    }
  }
  async function enter(){
    if(root.open)return;
    if(root.dataset.render)leave();
    const visit=++serial;
    root.dataset.render="loading";
    help.textContent="正在准备三维视角，可以先操作设备。";
    canvas.setAttribute("aria-label","观测站视角，方向键旋转，加减号缩放，Home 复位");
    z=1;
    for(const button of Object.values(controls))button.removeAttribute("data-chosen");
    root.showModal();
    root.scrollTop=0;
    begin();
    outpost.stopReceiver();
    preview();
    sync(outpost.getState());
    observer.observe(stage);
    try{
      gl=canvas.getContext("webgl2",{antialias:true,alpha:true,powerPreference:"low-power"});
      outpost.graphicsAvailable(!!gl);
      if(!gl)return fallback();
      canvas.addEventListener("webglcontextlost",lost);
      timeout=setTimeout(()=>{
        if(root.open&&visit===serial&&root.dataset.render==="loading")fallback();
      },12000);
      const {createViewer}=await import("/optics/viewer.js");
      if(!root.open||visit!==serial||root.dataset.render!=="loading")return;
      clearTimeout(timeout);
      viewer=createViewer(canvas,gl,{read:outpost.getState,active,tilt,select:choose,hover:highlight});
      still.remove();still=null;
      root.dataset.render="model";
      help.textContent=initial;
      if(z!==1)viewer.zoom(z);
    }catch{
      if(visit===serial&&root.open)fallback();
    }
  }
  function leave(){
    if(root.open||!root.dataset.render)return;
    ++serial;
    observer.disconnect();
    cancelAnimationFrame(frame);frame=0;
    still?.remove();still=null;
    retire();
    delete root.dataset.render;
    outpost.syncPose();
    outpost.resumeReceiver();
    end();
    opener.focus({preventScroll:true});
  }
  opener.addEventListener("click",enter);
  byId("leave-orbit").addEventListener("click",()=>root.close());
  root.addEventListener("close",leave);
  root.addEventListener("click",e=>{
    if(e.target!==root)return;
    const r=root.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)root.close();
  });
  function zoom(factor){
    if(viewer)viewer.zoom(factor);
    else {z=Math.max(.75,Math.min(2.8,z*factor));scheduleStill()}
  }
  function reset(){if(viewer)viewer.reset();else {z=1;scheduleStill()}}
  byId("home-pose").addEventListener("click",reset);
  byId("orbit-zoom-in").addEventListener("click",()=>zoom(1.22));
  byId("orbit-zoom-out").addEventListener("click",()=>zoom(1/1.22));
  stage.addEventListener("keydown",e=>{
    if(viewer||e.target!==canvas||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==="Home"||e.key==="0")reset();
    else if(["+","=","-"].includes(e.key))zoom(e.key==="-"?1/1.2:1.2);
    else return;
    e.preventDefault();
  });
  document.addEventListener("visibilitychange",refresh);
  window.addEventListener("pagehide",()=>{if(root.open)root.close()});
  return {get open(){return root.open},refresh,onOpen(fn){begin=fn},onClose(fn){end=fn}};
}
