"use strict";

// Coordinates are in the same 1536 × 1024 plane as the orbit and the pilot.
// The base layer is drawn once. Only the instruments repaint when they change.
function createOutpost(scene, enabled, signal) {
  const base = scene.querySelector("#island");
  const display = scene.querySelector("#equipment");
  const pads = scene.querySelector(".station-pads");
  const readout = scene.querySelector(".station-hint");
  const scale = .75;
  const ink="#0a1520", dark="#152638", shade="#3b4552", ice="#fcf0cf";
  const warm="#ff974c", mint="#78ffcd";
  const tau=Math.PI*2;
  let seed=3550;
  function rand(low,high) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return low+(high-low)*seed/4294967296;
  }
  function choose(list){return list[Math.floor(rand(0,list.length))]}
  function layer(el) {
    el.width=1536*scale;el.height=1024*scale;
    const c=el.getContext("2d");
    c.scale(scale,scale);
    c.imageSmoothingEnabled=false;c.lineCap="square";c.lineJoin="bevel";
    return c;
  }
  let g=layer(base);
  const moving=layer(display);
  function fill(d,paint,stroke,width=3) {
    const path=new Path2D(d);
    if(paint){g.fillStyle=paint;g.fill(path)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path)}
  }
  function line(d,stroke,w=3){fill(d,null,stroke,w)}
  function rect(x,y,w,h,c,stroke,sw=3) {
    g.fillStyle=c;g.fillRect(x,y,w,h);
    if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.strokeRect(x,y,w,h)}
  }
  function oval(x,y,a,b,c,border,w=3){
    g.beginPath();g.ellipse(x,y,a,b,0,0,tau);
    if(c){g.fillStyle=c;g.fill()}
    if(border){g.strokeStyle=border;g.lineWidth=w;g.stroke()}
  }
  function halo(x,y,r,c,h=1) {
    const fade=g.createRadialGradient(0,0,0,0,0,r);
    fade.addColorStop(0,c);fade.addColorStop(1,c.slice(0,7)+"00");
    g.save();g.translate(x,y);g.scale(1,h);rect(-r,-r,r*2,r*2,fade);g.restore();
  }
  function gradient(x,y,dx,dy,...colors) {
    const color=g.createLinearGradient(x,y,x+dx,y+dy);
    colors.forEach((v,i)=>color.addColorStop(i/(colors.length-1),v));
    return color;
  }
  function at(x,y,fn,theta=0,zoom=1) {
    g.save();g.translate(x,y);g.rotate(theta);g.scale(zoom,zoom);fn();g.restore();
  }
  function face(x,y,slope,fn) {
    g.save();g.transform(1,slope,0,1,x,y);fn();g.restore();
  }
  function stripe(x,y,w,angle) {
    face(x,y,angle,()=>{
      rect(0,0,w,19,"#dbb890");
      for(let i=0;i<w-16;i+=25) fill("M"+i+" 18l11-17h13l-11 17Z","#c95c20");
      rect(0,17,w,2,"#88513d");
    });
  }
  function iso(x,y,w,d,h,top="#e1c8aa",front="#958882",side="#59606a") {
    const fy=y+.31*w,edge=fy-d*.39;
    fill("M"+x+" "+y+"l"+w+" "+(.31*w)+"v"+h+"l-"+w+" -"+(.31*w)+"Z",front,ink,4);
    fill("M"+(x+w)+" "+fy+"l"+d+" "+(-.39*d)+"v"+h+"l-"+d+" "+(.39*d)+"Z",side,ink,4);
    fill("M"+x+" "+y+"l"+w+" "+(.31*w)+" "+d+" "+(-.39*d)+" -"+w+" -"+(.31*w)+"Z",top,ink,4);
    line("M"+(x+3)+" "+(y+3)+"L"+(x+w)+" "+(fy+3),ice,2);
    line("M"+(x+w+2)+" "+(fy+2)+"L"+(x+w+d-3)+" "+(edge+2),"#f2ceb9",2);
  }
  function pipe(d,diameter,color,light) {
    line(d,ink,diameter+7);
    line(d,color,diameter);line(d,light,diameter*.25);
  }
  function beacon(x,y,height) {
    rect(x-4,y-height,8,height,"#342e35",ink,2);rect(x-2,y-height,3,height,"#f8d9b5");
    rect(x-6,y-17,12,17,shade,ink);
    rect(x-5,y-height-5,11,15,warm,ink,1.5);
    rect(x-2,y-height-4,5,7,"#fff1a9");
  }
  function crystal(x,y,s){
    at(x,y,()=>{
      halo(0,-7,80,"#39ffbd5b");
      fill("M0-47L23-7 22 15 0 59-20 18-23-10Z","#209779","#153e3a",3);
      fill("M0-47L23-7 1 7Z","#94ffe3");
      fill("M-23-10L1 7 0 59-20 18Z","#61cf9c");
      line("M0-47L1 7-23-10M1 7L23-7M1 7L0 53","#d5ffe6",2);
    },.08,s);
  }
  function vent(x,y,w,h,slope) {
    face(x,y,slope,()=>{
      rect(0,0,w,h,"#222b34",ink);
      for(let y=4;y<h-4;y+=6)rect(3,y,w-6,2,"#79838b");
    });
  }
  function safetyRail(x,y,w,rise) {
    const steps=Math.round(Math.abs(w)/46);
    for(const size of [6,3]) {
      for(let i=0;i<=steps;i++){
        const f=i/steps;
        line("M"+(x+w*f)+" "+(y+rise*f)+"v-38",size>4?ink:"#e49543",size);
      }
      for(const h of [16,38])line("M"+x+" "+(y-h)+"l"+w+" "+rise,size>4?ink:"#f3a346",size);
    }
  }

  // Hanging basalt buttresses. Each column has a lit face, a shadow plane
  // and a cap cut at a different angle; their depths narrow towards the core.
  fill("M502 557L953 341 1405 444 1367 584 946 941 614 711Z","#111725",ink,5);
  for(let row=0;row<4;row++){
    for(let n=0;n<19;n++){
      const x=525+n*46+rand(-9,9);
      const y=517+Math.min(n,18-n)*21+rand(-15,13)-20*row;
      const len=(1-Math.abs(n-9)/12)*(210-30*row)+rand(-22,42);
      const w=rand(47,74);
      at(x,y,()=>{
        fill("M-27 2L0-18 34-9 24 "+len*.57+" 12 "+len+"-20 "+len*.82+"Z",choose(["#282938","#302e3b","#3b3641"]),ink);
        fill("M-27 0L6 10 -3 "+len*.72+" -18 "+len*.84+"Z",choose(["#171c2b","#221f2f","#202938"]));
        fill("M-29 0L2-22 36-9 12 12 -9 10Z",choose(["#58535f","#514d58","#403b4a"]),"#1e2130");
        line("M-25 1L-7 9 8 10","#8e786f",2);
        for(let f=0;f<10;f++)rect(rand(-18,17),rand(12,len*.67),rand(1,6),rand(2,9),"#1719248f");
      },rand(-.075,.075),w/60);
    }
  }
  for(const [x,y,s] of [[570,599,.63],[593,638,.5],[753,748,.58],[780,804,.58],[917,871,.8],[936,924,.8],[1062,764,.81],[1096,723,.59],[1289,670,.6],[1323,615,.55]])crystal(x,y,s);
  for(const [x,y] of [[613,495],[714,573],[910,639],[1140,593],[1272,520]]){
    iso(x,y,22,22,96,"#ddd1b5","#73665f","#435063");
    rect(x+6,y+49,4,35,ink);
    face(x+24,y+27,.31,()=>{
      rect(0,0,65,12,"#d65b21",ink);
      rect(4,3,57,6,"#fff2ac");halo(37,6,54,"#ff8514ad",.52);
    });
  }
  pipe("M683 564V625Q683 667 754 654V602M834 614V658Q857 726 914 661V618M1112 606V660Q1156 689 1224 643V558",11,"#b84719","#ff9828");
  pipe("M642 548V623L656 641M818 618V678Q841 723 918 699L956 657M1136 621V679Q1203 700 1258 640V571",13,"#4a5560","#b3ab9f");
  iso(556,472,432,402,36,"#918178","#686065","#444452");
  iso(635,558,325,396,36,"#b5a397","#95867c","#515162");
  // Deck panels follow the same two vanishing axes as the railings.
  for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    const a=639+i*53+j*56,b=555+i*16.43-j*21.84;
    fill("M"+a+" "+b+"l50 15.5 51-20-50-15.5Z",choose(["#c7ad98","#b6a196","#a38f85","#bdab99"]),"#706369",1.4);
    rect(a+43,b+7,3,2,"#3b3538");
  }
  stripe(642,566,112,.31);stripe(872,635,77,.31);
  safetyRail(554,473,130,-50);safetyRail(1275,390,117,36);
  safetyRail(1391,426,-77,81);
  safetyRail(557,472,100,32);
  beacon(589,479,119);beacon(1329,364,158);

  // Utility annex and its cooling manifold.
  iso(1210,374,75,66,113);
  vent(1224,403,41,37,.31);vent(1298,391,38,31,-.39);
  face(1287,438,-.39,()=>{rect(0,0,51,19,"#263a41",ink);rect(4,4,43,9,mint);halo(26,10,49,"#5bffbb6b",.35)});
  iso(1216,513,40,45,54);vent(1224,533,21,20,.31);
  for(const x of [1163,1177,1192]){
    pipe("M"+x+" 493V370Q"+x+" 343 "+(x-20)+" 334V291",10,"#8f421f","#f58b42");
  }
  oval(1196,503,33,11,"#33373f",ink);
  rect(1166,407,60,92,gradient(1166,404,62,0,"#92837a","#ffe0b9","#aa9889","#5b5154"),ink);
  oval(1196,406,30,10,"#e8d9c3",ink);
  for(const y of [422,480])rect(1167,y,58,6,"#b95128");
  rect(1188,387,14,20,"#726d66",ink);
  pipe("M1195 389V370L1211 363V348",9,"#59626b","#d2bea6");

  // The habitation module. A sloping control room fills the front face.
  iso(680,370,240,246,141,"#cdb8a1","#a59789","#63585a");
  iso(680,368,240,246,23,"#ead4b8","#ddba98","#a47f6b");
  for(let i=1;i<5;i++)line("M"+(680+i*48)+" "+(368+i*14.88)+"l246-96","#7c6759",1.9);
  iso(897,347,105,140,55,"#d9c2a9","#a78e7d","#756863");
  vent(933,376,47,20,.31);
  for(let v=0;v<2;v++) {
    const x=863+v*42,y=398-v*17;
    oval(x,y,32,13,shade,ink);
    for(let i=0;i<8;i++)line("M"+x+" "+y+"l"+Math.cos(i*tau/8)*25+" "+Math.sin(i*tau/8)*10,"#c5aa8f",2);
  }
  face(681,366,.31,()=>{
    fill("M10 18H220L231 31V111L219 125H15L6 113V27Z","#21313a",ink,5);
    fill("M20 27H212L222 36V101L209 114H24L15 106V37Z","#102425","#627364",3);
    rect(67,19,78,5,"#ffd095");halo(96,30,53,"#ffb6474a",.6);
    for(let x=18;x<214;x+=38)rect(x,5,4,4,"#826d5b");
    rect(12,115,210,15,"#534d4b");rect(26,130,185,6,"#dfc5a7");
  });
  stripe(831,545,56,.31);
  face(926,448,-.39,()=>{
    rect(0,0,226,129,"#8d7767",ink,4);
    rect(84,-17,107,40,"#d7c1ae","#524548",4);
    rect(4,7,55,81,"#665a53","#ad998b");
    for(let i=0;i<6;i++)rect(10,21+i*7,42,3,ink);
    rect(93,32,88,97,"#393638",ink,4);
    rect(101,40,72,89,"#aa7a47","#201d23",3);
    rect(109,44,56,10,"#ffbf58");halo(134,50,53,"#ffb135a6",.5);
    rect(114,50,44,4,"#fff8d4");
    rect(103,62,66,67,"#282d35",ink);
    for(const pos of [61,187]){rect(pos,76,28,56,"#a39385",ink);rect(pos+6,86,16,8,mint,ink,2);rect(pos+6,105,16,19,shade)}
  });
  stripe(1011,401,98,-.39);
  pipe("M805 566L900 595Q938 601 939 574L940 552",14,"#da591f","#ffc45d");
  pipe("M798 586L890 614Q961 621 961 572V539",10,"#44545d","#e7dfb9");
  for(const x of [805,884])iso(x,563+(x-805)*.31,19,16,32);
  safetyRail(1023,627,237,-92);
  safetyRail(1245,542,74,-29);
  safetyRail(1319,512,-38,-26);
  iso(748,334,71,59,20);iso(771,311,41,34,21);

  // Lattice mast with independently lit repeaters.
  for(let i=0;i<6;i++){
    const x=908+i*1.8,y=295-i*30,w=46-i*3.6;
    line("M"+x+" "+y+"l"+(w-2)+" -30M"+(x+w)+" "+y+"l-"+(w-2)+" -30","#9c958d",5);
    line("M"+x+" "+y+"h"+w,ice,3);
  }
  pipe("M902 295L917 109H944L958 277",6,"#716861","#ffe0b0");
  beacon(929,111,78);beacon(873,167,92);
  for(let i=0;i<3;i++){
    iso(866+19*i,129+i*6,13,10,45);
    for(let n=0;n<4;n++)rect(870+i*19,138+i*6+n*9,4,5,"#504a48");
  }

  // Observatory ring, service band and track. Top geometry is shared by
  // the shutter states so the moving optical tube never leaves the mount.
  oval(1106,302,120,46,"#2a2a35",ink,6);
  rect(986,241,240,59,gradient(986,0,240,0,"#ac9d86","#514951","#262937","#51403c"),ink,5);
  for(let i=0;i<19;i++){
    const a=.08+i*.163;
    rect(1101+115*Math.cos(a),289+39*Math.sin(a),11,10, i%6<4?"#ffad45":"#4b4140",ink,1.5);
  }
  oval(1106,257,137,58,"#514b4a",ink,6);
  oval(1106,244,136,55,"#dec7af",ink,5);
  oval(1106,234,131,54,"#071d25",ink,5);
  fill("M977 239C972 140 1053 78 1137 110Q1248 124 1237 243Q1103 308 977 239Z","#0d2a2b",ink,5);
  line("M1018 220Q1087 165 1177 220M1031 175Q1105 121 1190 175M1099 112L1120 219","#274142",4);
  const shell=gradient(969,169,267,55,"#7c6e6a","#fff0d7","#ecdbc8","#ae9991","#908187");
  fill("M978 238C976 162 1036 82 1124 105Q1025 127 1012 260L976 244Z",shell,ink,5);
  fill("M1147 121Q1230 133 1239 230L1236 252Q1195 278 1104 276Q1102 178 1147 121Z",shell,ink,5);
  line("M1000 157L1026 180M979 216L1016 229M1111 212Q1190 220 1231 188M1124 163Q1173 177 1211 156M1177 133Q1221 195 1215 267M1145 125Q1184 191 1170 273","#514858",2.8);
  line("M1087 105Q1031 122 1004 181M1148 121Q1129 139 1117 192","#ffecd1",5);
  fill("M978 240Q1100 310 1235 246L1239 267Q1110 333 975 259Z",shell,ink,4);
  for(let i=0;i<11;i++){
    const x=988+i*24, y=248+35*Math.sin(i*.3);
    rect(x,y+6,4,4,"#4c4441");rect(x+5,y+4,2,2,ice);
  }
  const state={angle:-.59,lamp:true,power:true,mode:0,door:false,opened:true};
  let last="",until=0,active="",timer=0,lastTime=0;

  function beam(x,y,r){
    g.save();g.translate(x,y);g.strokeStyle="#9df8cd";g.lineWidth=2.8;
    for(let i=0;i<3;i++){
      g.globalAlpha=1-i*.22;g.beginPath();g.arc(0,0,20+r*63+i*19,Math.PI*1.04,Math.PI*1.68);g.stroke();
    }
    g.restore();
  }
  function paint(t) {
    lastTime=t;
    const tick=enabled()?Math.floor(t/65):0;
    const phase=tick/15;
    const key=[tick,active,...Object.values(state)].join();
    if(key===last)return;
    last=key;
    g=moving;
    g.clearRect(0,0,1536,1024);
    g.lineJoin="round";

    const ripple=phase%1;
    if(state.power){
      halo(930,902,112,"#43e9b479");
      halo(1108,326,101,"#ff962868",.28);
      for(const [x,y] of [[928,34],[589,364],[1329,206]]){
        halo(x,y,23+Math.cos(phase*3+x)*6,"#ff9924e0");
        rect(x-3,y-4,7,12,"#ffedbd");
      }
    }
    // CRT scan lines, activity graph, and a switchable radar display.
    face(697,407,.31,()=>{
      for(const x of [14,85,145]){
        rect(x,9,52,52,"#4c6359",ink,4);
        rect(x+5,14,41,30,state.power?"#16514b":"#082b31","#061c21",3);
        if(state.power){
          halo(x+24,27,38,"#80fbc951");
          if(state.mode===0){
            for(let j=0;j<7;j++) {
              const h=4+Math.floor(7*(1+Math.sin(phase*4+x+j)));
              rect(x+j*5+8,40-h,3,h,mint);
            }
          }else if(state.mode===1){
            for(let j=0;j<4;j++)rect(x+9,18+j*6,7+(j*13+x)%25,2,mint);
            rect(x+32,35,5,3,Math.floor(phase*2)%2?"#fff":"#aafbcf");
          }else{
            oval(x+25,29,12,10,null,mint,1);
            line("M"+(x+25)+" 29l"+(11*Math.sin(phase*4))+" "+(9*Math.cos(phase*4)),mint,2);
            rect(x+17,23,4,4,ice);
          }
        }
        rect(x+7,50,16,4,"#0c2525");rect(x+32,50,6,4,state.power?mint:"#172328");
      }
      rect(0,65,205,12,"#627571",ink);
      for(let i=0;i<21;i++)rect(i*9+9,67,6,4,i%6===0?warm:"#a0a884");
    });
    face(926,448,-.39,()=>{
      if(state.door){
        halo(137,100,50,"#ffbd4555");
        rect(111,64,49,65,"#683520");
        rect(115,68,39,61,"#ffae43");
        rect(117,72,34,57,"#ffe591");
        rect(124,90,23,19,shade,ink,2);rect(125,94,19,11,"#183240");
        rect(129,96,3,5,mint);rect(138,96,3,5,mint);
        rect(127,110,17,14,"#ff6f20",ink,2);
        rect(126,122,6,7,ink);rect(139,122,6,7,ink);
      }else{
        rect(107,61,58,68,"#775442",ink);
        rect(115,67,41,40,"#ba8053","#4a3127",3);
        rect(121,72,30,12,"#784729",ink,2);
        rect(128,76,16,3,warm);
        rect(118,113,30,16,"#432c26");
        rect(145,97,11,3,ice);
      }
    });
    if(state.opened) {
      at(1081,210,()=>{
        rect(-12,0,29,48,"#5f5754",ink);
        oval(3,38,27,9,"#444249",ink);
        at(0,0,()=>{
          rect(-32,-17,59,34,"#928d84",ink,4);
          for(let i=0;i<4;i++)rect(-29+i*13,-15,6,30,i%2?ice:"#373943");
          oval(-30,0,14,20,"#e7d3b6",ink,3);
          oval(-31,0,9,15,state.power?mint:"#253033",ink,2);
          if(state.power)halo(-35,-3,39,"#55edc9a6");
        },.48+.08*Math.sin(phase*.7));
      });
    }else{
      fill("M1012 258Q1024 126 1125 105L1147 121Q1100 203 1104 276Z",shell,ink,4);
      line("M1047 268Q1067 153 1134 113M1030 201L1112 218",shade,3);
    }
    at(799,284,()=>{
      fill("M-26 38L-10-11H16L23 38Z","#77665e",ink,4);
      oval(0,3,13,13,"#909499",ink);
      at(-24,-42,()=>{
        fill("M-90 0Q-12 108 91 0Z",gradient(0,-4,0,65,"#ede0c0","#95867d","#4c4856"),ink,5);
        oval(0,0,90,35,shell,ink,5);
        oval(0,0,82,28,gradient(4,-28,0,60,"#846860","#e8d2b5","#fff0c7"),"#91786b",2);
        for(let j=-2;j<=2;j++)line("M0 0L"+(34*j)+" "+(j%2?18:-21),"#847268",2);
        line("M-68 14L0-64 56 7M0-64L3 26","#38414c",5);
        line("M-68 14L0-64 56 7M0-64L3 26","#d3c2ae",2);
        rect(-9,-72,18,20,"#b3a48e",ink,3);rect(-6,-73,12,6,state.lamp?ice:shade);
        if(state.lamp && state.power)halo(0,-71,21,"#ffb773a6");
      },state.angle);
    });
    if((active==="dish"||active==="tower") && (performance.now()<until || !enabled())){
      beam(active==="tower"?928:736,active==="tower"?35:173,ripple);
    }

    if(pads.dataset.power!==String(state.power))pads.dataset.power=String(state.power);
  }

  const controls=[
    ["dish","转动天线",777,235,184,169],
    ["tower","发射信号",923,146,85,248],
    ["dome","开合观测舱",1108,215,258,229],
    ["console","切换监视器",801,473,221,112],
    ["door","开关舱门",1065,503,109,137],
    ["power","切换能源",928,888,135,161],
  ];
  function status(id,message) {
    active=id;
    until=performance.now()+1600;
    readout.hidden=false;
    scene.classList.add("touched");
    readout.textContent=message;
    clearTimeout(timer);
    timer=setTimeout(()=>{readout.hidden=true;active="";last="";paint(lastTime)},1900);
    last="";
    signal();
  }
  function use(id) {
    switch (id) {
      case "dish":
        state.angle=state.angle>-.36?-1.02:Math.min(-.05,state.angle+.31);
        status(id,"天线方向 "+Math.round(-state.angle*180/Math.PI)+"°");
        break;
      case "tower":
        state.power=true;
        state.lamp=true;
        status(id,"信号已发出，卫星收到！");
        break;
      case "dome":
        state.opened=!state.opened;
        status(id,state.opened?"观测舱打开，望远镜就位":"观测舱已合拢");
        break;
      case "console":
        state.power=true;
        state.mode=(state.mode+1)%3;
        status(id,["监视器 · 信号强度","监视器 · 运行日志","监视器 · 雷达扫描"][state.mode]);
        break;
      case "door":
        state.door=!state.door;
        status(id,state.door?"舱门打开，小轨来迎接你了":"舱门已关闭");
        break;
      case "power":
        state.power=!state.power;
        state.lamp=state.power;
        status(id,state.power?"晶体发光，系统已唤醒":"观测站进入省电模式");
    }
    scene.classList.toggle("standby",!state.power);
  }
  for(const [id,title,x,y,w,h] of controls) {
    const el=document.createElement("button");
    el.type="button";el.className="station-pad";
    el.style.left=x/15.36+"%";el.style.top=y/10.24+"%";
    el.style.width=w/15.36+"%";el.style.height=h/10.24+"%";
    el.setAttribute("aria-label",title);
    el.dataset.part=id;el.dataset.label=title;
    el.setAttribute("aria-controls","station-readout");
    let dragging=null,dragged=false;
    el.addEventListener("click",event=>{
      if(dragged && event.detail){dragged=false;return}
      use(id);
    });
    if(id==="dish"){
      const turn=ang=>{
        state.angle=Math.max(-1.1,Math.min(-.05,ang));
        status(id,"天线方向 "+Math.round(-state.angle*180/Math.PI)+"°");
      };
      el.addEventListener("pointerdown",e=>{
        if(!e.isPrimary||e.button!==0)return;
        dragged=false;
        dragging={x:e.clientX,y:e.clientY,angle:state.angle,id:e.pointerId};
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove",e=>{
        if(!dragging||dragging.id!==e.pointerId)return;
        const dx=e.clientX-dragging.x;
        const dy=e.clientY-dragging.y;
        if(!dragged) {
          if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
          if(Math.abs(dx)<=Math.abs(dy)*1.3) {
            dragged=true;
            dragging=null;
            return;
          }
        }
        dragged=true;
        turn(dragging.angle+dx/Math.max(54,el.offsetWidth));
      });
      for(const event of ["lostpointercapture","pointercancel","pointerup"]){
        el.addEventListener(event,e=>{
          if(dragging?.id!==e.pointerId)return;
          if(event==="pointercancel" && dragged){
            state.angle=dragging.angle;
            readout.hidden=true;
            active="";last="";paint(lastTime);
          }
          dragging=null;
        });
      }
      el.addEventListener("keydown",e=>{
        if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
          e.preventDefault();turn(state.angle+(e.key==="ArrowLeft"?-.1:.1));
        }
      });
    }
    pads.append(el);
  }
  paint(0);
  return {paint,pads};
}
