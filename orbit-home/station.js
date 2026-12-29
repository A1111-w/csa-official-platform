"use strict";

// Everything uses the artist's 1536x1024 coordinates, including the orbit.
// The original, unlit pose is the fixed point of every mechanism. Parts are
// sampled separately, with the movable gimbal behind its pivot and the cabin
// behind its sliding hatch. Never stretch the whole scene to animate a part.
function createOutpost(scene, enabled, signal) {
  const display=scene.querySelector("#island");
  // Keep the source image as the stationary layer and as a material
  // for exposed details. A second full-size copy is only needed in standby.
  const base=display;
  const equipment=scene.querySelector("#equipment");
  const pads=scene.querySelector(".station-pads");
  const readout=scene.querySelector(".station-hint");
  const g=equipment.getContext("2d");
  const W=1536,H=1024,rad=Math.PI/180;
  const rest=-.638;
  const state={angle:rest,power:true,mode:0,door:false,opened:true};
  const pose={hatch:0,cover:0,energy:1,tilt:rest};
  const buttons={};
  let ready=false,lastTime=0,lastStamp="",timer,active="",tx=null;
  let dark,receiver,receiverPending,failed=false;
  let cleanupTimer=0,preparing=null;
  function cancelReceiver(){
    const gl=preparing;
    preparing=null;
    if(gl&&!gl.isContextLost())gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  const releaseDish=()=>{
    clearTimeout(cleanupTimer);
    cancelReceiver();
    const old=receiver;
    receiver=null;
    old?.dispose();
  };
  function offerReceiver(){
    if(!enabled() || failed || navigator.connection?.saveData || receiver || receiverPending)return;
    // Some browsers expose WebGL2RenderingContext but cannot create a
    // context. Acquire the actual small viewport before fetching Three.js.
    const canvas=document.createElement("canvas");
    let gl;
    try{gl=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"})}
    catch{gl=null}
    if(!gl){failed=true;pads.dataset.renderer="canvas";return}
    preparing=gl;
    receiverPending=import("/optics/receiver.js").then(({createDishRenderer})=>{
      if(preparing!==gl||gl.isContextLost()||document.hidden||!enabled()||document.getElementById("observatory").open)return;
      receiver=createDishRenderer(canvas,gl,()=>{
        failed=true;
        releaseDish();
        pads.dataset.renderer="canvas";
        rendered="";
        paint(lastTime);
      });
      preparing=null;
      failed=!receiver;
      pads.dataset.renderer=receiver?"webgl":"canvas";
      rendered="";
      paint(lastTime);
      if(receiver)cleanupTimer=setTimeout(releaseDish,45000);
    }).catch(()=>{
      failed=true;
      pads.dataset.renderer="canvas";
      rendered="";
      paint(lastTime);
    }).finally(()=>{cancelReceiver();receiverPending=null});
  }
  function showControl(name,value){
    if(name==="door" || name==="dome" || name==="power")
      buttons[name].setAttribute("aria-pressed",String(value));
  }
  function setSummary(){
    scene.dispatchEvent(new CustomEvent("equipmentchange",{detail:{...state,quality:quality(),note:readout.textContent}}));
  }
  window.addEventListener("pagehide",releaseDish);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)releaseDish()});
  function path(d,paint,stroke,width=1) {
    const p=typeof d==="string"?new Path2D(d):d;
    if(paint){g.fillStyle=paint;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  }
  function line(d,paint,width=1){path(d,null,paint,width)}
  function box(x,y,w,h,paint){g.fillStyle=paint;g.fillRect(x,y,w,h)}
  function grad(x1,y1,x2,y2,...colors) {
    const fill=g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((s,i)=>fill.addColorStop(i/(colors.length-1),s));
    return fill;
  }
  function glow(x,y,rx,ry,color) {
    const halo=g.createRadialGradient(0,0,0,0,0,1);
    halo.addColorStop(0,color);halo.addColorStop(1,color.slice(0,7)+"00");
    g.save();g.translate(x,y);g.scale(rx,ry);
    box(-1,-1,2,2,halo);g.restore();
  }
  const disk = new Path2D("M694 288 Q691 266 730 226 L729 210 L725 198 L730 192 L741 190 L755 204 Q835 159 848 194 Q856 220 827 260 L816 277 Q810 281 802 280 Q754 325 698 297Z");
  const hatch = new Path2D("M1027 485 L1034 475 L1081 459 L1090 469 L1090 545 L1027 568Z");
  const shutter = new Path2D("M1014 259 Q1018 153 1095 114 L1116 112 Q1137 113 1151 129 L1152 150 Q1111 201 1104 275 Q1047 272 1014 259Z");
  // Each power consumer is a material response, not a translucent black
  // rectangle. Oxide, handrails and hazard paint keep their own colour.
  function nightCircuit() {
    const cv=document.createElement("canvas");
    cv.width=W;cv.height=H;
    const destination=cv.getContext("2d",{willReadFrequently:true});
    destination.drawImage(base,0,0);
    const raw=destination.getImageData(0,0,W,H),data=raw.data;
    // Bands are segments in the lamp plane [ax,ay,bx,by,core,falloff].
    // The short falloff follows the lens. The long tail only removes light
    // reflected on adjacent metal and never replaces the metal itself.
    const amber=[
      [928,29,928,39,4,21],[871,74,871,81,2,12],[945,99,945,108,3,15],
      [1329,200,1329,212,4,20],[589,353,589,365,4,20],
      [1044,320,1101,327,5.4,9],[1155,326,1193,314,5,8],
      [752,401,786,412,3.6,9],[1043,454,1081,441,5,25],
      [689,616,724,629,4.4,13],[961,676,1002,660,5.4,17],[1253,625,1290,611,5.1,15]
    ];
    for(const [ax,ay,bx,by,radius,fade] of amber){
      const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,pad=radius+fade;
      for(let y=Math.floor(Math.min(ay,by)-pad);y<Math.max(ay,by)+pad;y++){
        for(let x=Math.floor(Math.min(ax,bx)-pad);x<Math.max(ax,bx)+pad;x++){
          const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l));
          const dist=Math.hypot(x-ax-dx*t,y-ay-dy*t);
          if(dist>pad)continue;
          const i=(y*W+x)*4,r=data[i],a=data[i+1],b=data[i+2];
          const spill=Math.max(0,1-Math.max(0,dist-radius)/fade);
          const core=Math.max(0,Math.min(1,(radius+2-dist)*.5));
          const light=Math.min(1,Math.max(0,(r-b-6)/48));
          // Preserve the gaps between light elements as well as specular rivets.
          const weight=light*Math.max(core*.91,spill*spill*(r<110?.91:.46));
          const dim=(r*.25+a*.57+b*.18)*.165;
          data[i]=r*(1-weight)+dim*weight;
          data[i+1]=a*(1-weight)+dim*weight;
          data[i+2]=b*(1-weight)+(dim+8)*weight;
        }
      }
    }
    // No green paint is present in the exterior stone. Isolate emissive
    // crystals, telescope glass and phosphor without clipping at tile edges.
    for(let v=116;v<990;v++)for(let u=498;u<1403;u++){
      if(v<538 && !(u>=680 && u<910 && v>=362) &&
        !(u>1025 && u<1160 && v<228) &&
        !(u>1230 && u<1340 && v>387))continue;
      const i=(v*W+u)*4,r=data[i],a=data[i+1],b=data[i+2];
      const light=a-r;
      if(light<=3)continue;
      const weight=Math.min(.97,(light-3)*.052);
      const dim=(r*.22+a*.56+b*.22)*.21;
      data[i]=r*(1-weight)+dim*.85*weight;
      data[i+1]=a*(1-weight)+dim*weight;
      data[i+2]=b*(1-weight)+(dim+8)*weight;
    }
    cv.getContext("2d").putImageData(raw,0,0);
    return cv;
  }
  function dish(angle){
    const delta=angle-rest;
    if(Math.abs(delta)<.0001)return;
    g.save();
    // Reveal the sky behind the bowl and the short column that carries it.
    path(disk,"#071017","#071017",4);
    path("M776 311L801 272L820 276L811 293L793 317Z",grad(778,284,806,301,"#1b191e","#78665b","#4a4548","#11171c"),"#141722",2);
    line("M780 310L804 278","#ceb39a",2);
    if(receiver && enabled()){
      try{
        if(receiver.stamp(g,angle,pose.energy)){g.restore();return}
      }catch{
        failed=true;
        releaseDish();
        pads.dataset.renderer="canvas";
      }
    }
    g.save();
    g.translate(817,290);g.rotate(delta);g.translate(-817,-290);
    path("M786 263L822 281L820 297L770 287Z","#38313c","#141623",2);
    g.clip(disk);
    g.drawImage(base,681,150,194,173,681,150,194,173);
    // The reflector faces a stationary light as it turns.
    g.globalCompositeOperation="source-atop";
    g.globalAlpha=Math.min(.18,Math.abs(delta)*.26);
    path("M699 286Q690 265 778 206Q833 164 845 195Q862 226 761 289Q707 317 699 286Z",
      grad(712,285,839,202,delta>0?"#ffd579":"#1b2d53","#ddd1b800"));
    g.restore();
    g.beginPath();g.arc(817,290,9,0,Math.PI*2);g.fillStyle="#201e23";g.fill();
    g.beginPath();g.arc(816,290,6.6,0,Math.PI*2);g.fillStyle="#665952";g.fill();
    box(815,288,3,4,"#efd9a6");
    g.restore();
  }
  function skylight(phase) {
    if(phase<.001)return;
    // Rolling shutters follow the spherical meridians of the split dome.
    g.save();g.clip(shutter);
    const arc=(u) => {
      const p=1011+101*u,q=1081+85*u;
      return [p,283,p+1,199-u*25,q-23,117+u*7,q,98+24*u];
    };
    const trace=(p,q) => {
      const a=arc(p),b=arc(q);
      return "M"+a[0]+" "+a[1]+"C"+a.slice(2).join(" ")+"L"+b[6]+" "+b[7]+"C"+b.slice(0,6).reduce((s,x,i,v)=>i%2?s:[x,v[i+1],...s],[]).join(" ")+"Z";
    };
    const edge=phase*.52;
    for (const [a,b] of [[-.13,edge],[1.04-edge,1.18]]) {
      g.save();
      const shell=new Path2D(trace(a,b));
      g.clip(shell);
      box(1008,104,158,180,grad(1020,135,1114,270,"#ffedd7","#ecceae","#b6a29a","#8f827c"));
      for(let i=0;i<155;i++) {
        const x=1010+(i*157%129),y=123+(i*i*41%154);
        box(x,y,i%4===0?2:1,1,i%3?"#341a242d":"#fffadb62");
      }
      for(const y of [143,194,246]){
        line("M1004 "+y+"q67 29 146 13","#4a363a",2.3);
        line("M1003 "+(y+2)+"q67 29 146 13","#ffecd1",1);
      }
      for (let i=1;i<=2;i++){
        const x=arc((a+b)/2);
        const y=170+i*39;box(x[0]+(260-y)*.31,y,2,2,"#66524c");
      }
      g.restore();
      path(shell,null,"#3a3037",3.5);
      const p=arc(a===-.13?b-.026:a+.026);
      line("M"+p[0]+" "+p[1]+"C"+p.slice(2).join(" "),"#ffe0bd",2.3);
    }
    g.restore();
  }
  function openHatch(fraction) {
    if(fraction<.001)return;
    g.save();g.clip(hatch);
    g.save();g.transform(1,-.354,0,1,1026,476);
    box(0,0,69,98,grad(0,0,0,98,"#161322","#623729","#ffc077"));
    for(let x=4;x<62;x+=6)box(x,18,2,56,"#622d2b7f");
    box(6,8,51,65,"#29263a");box(8,12,47,57,"#995837");
    box(14,13,34,50,"#ec9851");box(19,16,28,49,"#ffda88");
    box(10,9,43,4,"#fff5bc");
    for(let i=0;i<4;i++)box(4,66+6*i,56,3,"#623127");
    line("M2 13V88M60 8V90","#291829",3);
    // The door remains operable in standby. The opening reveals the same
    // unlit passage as the 3D cabin, with no amber light cast on the deck.
    if(pose.energy<1){
      g.globalAlpha=.94*(1-pose.energy);
      box(-6,-14,90,130,"#101923");
    }
    g.restore();
    g.save();g.translate(0,-105*fraction);g.clip(hatch);
    g.drawImage(base,1023,456,72,115,1023,456,72,115);
    g.restore();g.restore();
    g.save();g.globalAlpha=fraction*.86*pose.energy;
    glow(1056,559,83,24,"#ffbd6159");
    path("M1031 565L1089 544L1133 562L1064 581Z",grad(1072,551,1094,576,"#ffa94771","#ffb04103"));
    g.restore();
  }
  function terminals(t) {
    if(!state.power || !state.mode)return;
    for(const [x,y,xScale,size] of [[737,441,-.301,26],[805,437,.327,27],[868,464,.29,12]]) {
      g.save();g.transform(1,xScale,0,1,x,y);g.scale(size/27,size/27);
      box(0,0,26,25,"#102e2b");
      if(state.mode===1){
        for(let i=0;i<4;i++)box(2,3+i*5,5+(i*11+Math.floor(t/550))%18,2,i===1?"#ffcc8f":"#8effc6");
        box(21,21,3,2,"#fcffff");
      }else{
        g.beginPath();g.arc(13,12,10,0,Math.PI*2);g.strokeStyle="#70eeb6";g.lineWidth=1;g.stroke();
        const a=(enabled()?t*.002:1)+(x-737)*.03;
        line("M13 12l"+10*Math.cos(a)+" "+10*Math.sin(a),"#acfbea",2);
        box(6,5,2,2,"#fafeab");box(15,17,2,2,"#a6ffde");
      }
      glow(13,12,42,38,"#52ffb839");g.restore();
    }
  }

  let previous=0,rendered="",sat={x:515,y:214};
  function approach(now,goal,dt) {
    if (!enabled() || Math.abs(now-goal)<.0005)return goal;
    return now+(goal-now)*(1-Math.exp(-dt/102));
  }
  function quality(){
    // Nominal tracking elevation and half-power beamwidth of the relay.
    const error=Math.abs(state.angle-rest)/rad;
    return Math.round(100*Math.exp(-Math.pow(error/19,2)));
  }
  function bearing(){
    return "天线方向 "+Math.round(-state.angle/rad)+"° · "+(!state.power?"待机":quality()>=35?"信号 "+quality()+"%":state.angle>rest?"向左调":"向右调");
  }
  function wave(x,y,r,alpha) {
    g.save();g.beginPath();g.globalAlpha=alpha;g.strokeStyle="#82ffd2";
    g.lineWidth=2.6;g.arc(x,y,r,0,Math.PI*2);g.stroke();g.restore();
  }
  function packet() {
    if(!tx)return;
    if(!state.power){tx=null;return}
    const progress=enabled()?Math.min(1,(performance.now()-tx.start)/600):1;
    const x=928,y=34;
    const received=tx.gain>=35;
    const pos=(received?1:.54)*progress;
    const px=x+(sat.x-x)*pos,py=y+(sat.y-y)*pos;
    if(progress>=1) {
      tx=null;
      if(active!=="tower")return;
      status("tower",received?"卫星已接收 · 中继信号 "+quality()+"%":"未锁定卫星 · "+(state.angle>rest?"向左调天线":"向右调天线"),received);
      return;
    }
    if(active!=="tower"){tx=null;return}
    if(enabled()){
      const opacity=received?1:(1-progress);
      g.save();g.globalAlpha=opacity;
      g.setLineDash([6,9]);g.beginPath();g.moveTo(x,y);g.lineTo(px,py);
      g.strokeStyle="#82ffd2b8";g.lineWidth=2;g.stroke();g.restore();
      wave(x,y,9+progress*92,.84*(1-progress));
      glow(px,py,19,19,"#82ffd2bb");
      box(px-3,py-3,6,6,"#d6fff8");
    }
  }
  function paint(t,location) {
    if (location) sat=location;
    const dt=Math.min(70,Math.max(0,t-previous));previous=lastTime=t;
    if(!ready)return;
    pose.hatch=approach(pose.hatch,+state.door,dt);
    pose.energy=approach(pose.energy,+state.power,dt);
    pose.cover=approach(pose.cover,+!state.opened,dt);
    pose.tilt=approach(pose.tilt,state.angle,dt*2);
    const stamp=[pose.hatch,pose.cover,pose.tilt,pose.energy,state.mode,active,tx?Math.floor(performance.now()/16):0,
      state.power && state.mode && enabled()?Math.floor(t/70):0,enabled()].join(":");
    if(stamp===rendered)return;
    rendered=stamp;
    g.clearRect(0,0,W,H);
    if(pose.energy<1){
      if(!dark)dark=nightCircuit();
      g.globalAlpha=1-pose.energy;
      g.drawImage(dark,0,0);
      g.globalAlpha=1;
    }
    dish(pose.tilt);
    skylight(pose.cover);
    openHatch(pose.hatch);
    terminals(t);
    if(active==="dish" && state.power){
      const a=pose.tilt-rest;
      const x=817-81*Math.cos(a)+91*Math.sin(a),y=290-81*Math.sin(a)-91*Math.cos(a);
      glow(x,y,21,21,quality()>=35?"#80ffcaaf":"#ffb777ad");
    }
    packet();
  }

  const controls=[
    ["dish","转动天线",775,243,166,146],
    ["tower","发射信号",925,143,78,246],
    ["dome","开合观测舱",1109,209,245,225],
    ["console","切换监视器",797,470,196,109],
    ["door","开关舱门",1058,513,91,120],
    ["power","切换能源",930,914,126,145],
  ];
  function status(id,message,received=false) {
    clearTimeout(timer);
    active=id;
    readout.hidden=false;
    readout.textContent=message;
    setSummary();
    scene.classList.add("touched");
    timer=setTimeout(()=>{
      readout.hidden=true;
      active="";rendered="";paint(lastTime);
    },2400);
    if(received)signal();
    if(!enabled())paint(lastTime);
  }
  function turn(angle) {
    state.angle=Math.max(-1.10,Math.min(-.05,angle));
    if(!document.querySelector("#observatory").open && state.angle!==rest){
      offerReceiver();
      if(receiver){
        clearTimeout(cleanupTimer);
        cleanupTimer=setTimeout(releaseDish,45000);
      }
    }
    tx=null;
    buttons.dish.setAttribute("aria-description",bearing());
    status("dish",bearing());
  }
  function use(id) {
    if(id!=="tower")tx=null;
    switch(id){
      case "dish":
        turn(state.angle>-.36?-1.10:Math.min(-.05,state.angle+.31));
        break;
      case "tower":
        if(!state.power){status(id,"先点亮下方晶体，恢复供电");break}
        tx={start:performance.now(),gain:quality()};
        // The sky loop sleeps while the full model is open. Resolve once
        // against the original transmission, even if the dialog closes.
        if(enabled()){
          const sent=tx;
          setTimeout(()=>{if(tx===sent)packet()},615);
        }
        status(id,"正在发送信号…");
        break;
      case "dome":
        state.opened=!state.opened;
        showControl("dome",state.opened);
        status(id,state.opened?"观测舱打开，望远镜就位":"观测舱已合拢");
        break;
      case "console":
        if(!state.power){status(id,"监视器已休眠 · 点亮下方晶体");break}
        state.mode=(state.mode+1)%3;
        status(id,["监视器 · 常规画面","监视器 · 运行日志","监视器 · 雷达扫描"][state.mode]);
        break;
      case "door":
        state.door=!state.door;
        showControl("door",state.door);
        status(id,state.door?(state.power?"舱门打开，走廊灯已亮":"舱门打开 · 走廊灯已关闭"):"舱门已关闭");
        break;
      case "power":
        state.power=!state.power;
        pads.dataset.power=String(state.power);
        scene.classList.toggle("standby",!state.power);
        showControl("power",state.power);
        buttons.dish.setAttribute("aria-description",bearing());
        status(id,state.power?"晶体发光，系统已唤醒":"观测站进入省电模式");
    }
    rendered="";
    paint(lastTime);
  }
  pads.dataset.power="true";
  for(const [id,title,x,y,w,h] of controls) {
    const el=document.createElement("button");
    buttons[id]=el;
    el.type="button";el.className="station-pad";
    el.style.left=x/15.36+"%";el.style.top=y/10.24+"%";
    el.style.width=w/15.36+"%";el.style.height=h/10.24+"%";
    el.setAttribute("aria-label",title);
    el.dataset.part=id;el.dataset.label=title;
    el.setAttribute("aria-controls","station-readout");
    if(["door","dome","power"].includes(id))el.setAttribute("aria-pressed",String(id!=="door"));
    // A fast drag can suppress the following compatibility click on
    // Chromium touchscreens. Commit a primary tap once on release. Click
    // remains available to a mouse, keyboard or assistive technology.
    let dragging=null,dragged=false,contact=null,handled=-Infinity;
    el.addEventListener("pointerdown",event=>{
      if(event.pointerType!=="touch" || !event.isPrimary || event.button!==0){
        contact=null;
        return;
      }
      contact={id:event.pointerId,x:event.clientX,y:event.clientY};
    });
    el.addEventListener("pointermove",event=>{
      if(event.pointerId===contact?.id &&
         Math.hypot(event.clientX-contact.x,event.clientY-contact.y)>=6)contact=null;
    });
    el.addEventListener("pointerup",event=>{
      if(event.pointerType!=="touch" || !event.isPrimary)return;
      handled=performance.now();
      const tap=event.pointerId===contact?.id &&
        Math.hypot(event.clientX-contact.x,event.clientY-contact.y)<6;
      contact=null;
      if(tap)use(id);
    });
    el.addEventListener("pointercancel",()=>{contact=null});
    el.addEventListener("click",event=>{
      const physicalTouch=event.pointerType==="touch" || event.sourceCapabilities?.firesTouchEvents;
      if(performance.now()-handled<850 && (physicalTouch || (!event.pointerType && event.detail))){
        dragged=false;
        return;
      }
      if(dragged && event.detail){dragged=false;return}
      use(id);
    });
    if(id==="dish"){
      el.addEventListener("pointerenter",event=>{if(event.pointerType==="mouse")offerReceiver()});
      el.addEventListener("focus",offerReceiver);
      el.addEventListener("pointerdown",e=>{
        if(!e.isPrimary||e.button!==0)return;
        dragged=false;
        offerReceiver();
        dragging={x:e.clientX,y:e.clientY,angle:state.angle,id:e.pointerId};
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove",e=>{
        if(!dragging||dragging.id!==e.pointerId)return;
        const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
        if(!dragged) {
          if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
          if(Math.abs(dx)<=Math.abs(dy)*1.3){dragged=true;dragging=null;return}
        }
        dragged=true;
        turn(dragging.angle+dx/Math.max(54,el.offsetWidth));
      });
      for(const event of ["lostpointercapture","pointercancel","pointerup"]){
        el.addEventListener(event,e=>{
          if(dragging?.id!==e.pointerId)return;
          if(event==="pointercancel" && dragged){
            state.angle=dragging.angle;
            setSummary();
            el.setAttribute("aria-description",bearing());
            readout.hidden=true;active="";rendered="";paint(lastTime);
          }
          dragging=null;
        });
      }
      el.addEventListener("keydown",e=>{
        if(["ArrowLeft","ArrowRight","Home"].includes(e.key)){
          e.preventDefault();turn(e.key==="Home"?rest:state.angle+(e.key==="ArrowLeft"?-.1:.1));
        }
      });
    }
    pads.append(el);
  }
  stationReady.then(ok=>{
    if(!ok){
      readout.textContent="观测站暂未加载，请刷新重试";
      readout.hidden=false;
      return;
    }
    ready=true;
    paint(lastTime);
  });
  return {
    paint,pads,use,
    syncPose(){
      pose.hatch=+state.door;pose.cover=+!state.opened;
      pose.energy=+state.power;pose.tilt=state.angle;
      rendered="";
      paint(lastTime);
    },
    turn(degrees){turn(-degrees*rad)},
    getState(){return {...state,quality:quality()}},
    reset(){turn(rest)},
    graphicsAvailable(available){
      failed=!available;
      if(!available)pads.dataset.renderer="canvas";
    },
    resumeReceiver(){if(state.angle!==rest)offerReceiver()},
    stopReceiver:releaseDish
  };
}
