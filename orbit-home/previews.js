"use strict";
// Two small, live covers instead of screenshots. Links remain native anchors.
(() => {
  const tab=document.createElement("canvas");
  tab.width=tab.height=40;
  const fav=tab.getContext("2d");
  fav.fillStyle="#acefc8";fav.fillRect(0,0,40,40);
  fav.font="bold 31px monospace";fav.fillStyle="#0c1d28";fav.fillText("a",10,28);
  const mark=document.createElement("link");
  mark.rel="icon";mark.href=tab.toDataURL();document.head.append(mark);

  for (const el of document.querySelectorAll("canvas[data-project]")){
    const g=el.getContext("2d");
    el.width=1440;el.height=520;g.scale(2,2);
    const csa=el.dataset.project==="csa";
    const draw=(lift)=>{
      const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
      const grad=(color,light)=>{
        const t=g.createLinearGradient(72,10,630,231);
        t.addColorStop(0,color);t.addColorStop(1,light);return t;
      };
      const oval=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
      const line=(d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))};
      const poly=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
      const label=(txt,x,y,size,ink,style="bold",font="system-ui,sans-serif")=>{
        g.fillStyle=ink;g.font=style+" "+size+"px "+font;g.fillText(txt,x,y);
      };
      if(csa){
        const ink="#112f35";
        box(0,0,720,260,grad("#e6f1ea","#78bbc6"));
        const sun=g.createRadialGradient(601,114,14,601,114,192);
        sun.addColorStop(0,"#fff7ac");sun.addColorStop(.47,"#ffd497");sun.addColorStop(1,"#ffe1ae00");
        box(360,0,360,260,sun);oval(601,114-lift*4,20,"#fffefa");
        for(let i=0;i<21;i++) {
          const x=310+(i*67)%401,y=37+(i*21)%172;
          g.globalAlpha=.36;
          line("M"+x+" "+y+"l49-11","#fff",.8);
        }
        g.globalAlpha=1;
        poly("M0 262L91 232 315 219 383 177 473 202 560 155 649 184 733 137V262Z","#96adbc");
        poly("M298 227L382 179 416 187 379 185 371 199 364 197Z M503 188L560 155 611 174 562 165 535 189 540 177Z","#fcf6ec");
        poly("M135 263L424 215 527 180 655 188 723 168V263Z","#5c748c");
        poly("M412 261L501 215 652 192 722 202V262Z","#3c556a");
        const shell=g.createLinearGradient(471,0,585,0);
        ["#f9e9c4","#adc4dc","#3c5472","#698bb1","#334c6a"].forEach((c,i)=>shell.addColorStop(i/4,c));
        oval(523,170,51,shell);box(468,169,110,35,"#42556c");
        box(466,168,116,7,"#b3c6d1");
        poly("M476 167Q488 119 534 119Q500 138 502 167Z","#203749");
        oval(495,156,6,"#ffc66e");
        for(let i=0;i<13;i++)box(471+i*8,182,5,9,i%4===0&&lift<.5?"#264155":"#ffde8c");
        for(let i=0;i<4;i++){
          const x=414+i*32+13*lift, y=78-i*10;
          line("M"+x+" "+y+"q5-5 10 0 6-6 11-3","#3d6976",2);
        }
        label("Computer Science",47,87,23,"#355861","400","Georgia");
        label("Association",47+g.measureText("Computer Science").width+10,87,23,"#8a542b","italic","Georgia");
        label("计算机协会",44,158,61,ink,"bold","SimSun,serif");
        label("广州华立学院     /     CSA",50,202,15,"#32595c");
      }else{
        box(0,0,720,260,grad("#112835","#124642"));
        for(let i=0;i<156;i++)oval(i*109%720,i*i*19%260,i%2+1,"#b7ffff25");
        const x=196,y=129;
        for(let i=0;i<3;i++){g.beginPath();g.arc(x,y,72+i*21+lift*3,0,Math.PI*2);g.strokeStyle="#86d3b86b";g.lineWidth=1;g.stroke()}
        for(let i=0;i<8;i++){
          const a=i*.78+lift*.25;
          oval(x+93*Math.cos(a),y+93*Math.sin(a),i%3+3,i%2?"#a2edd9":"#eda571");
        }
        box(142,87,108,74,"#95ebd3");poly("M158 156V179L183 158Z","#95ebd3");
        for(let i=0;i<3;i++)oval(168+i*26,123+7*Math.sin(i*2+lift*4),7,"#124b48");
        label("SUPPORT",347,82,18,"#a3ead6","bold","monospace");
        label("AI 客服工作台",345,144,44,"#ecf8f2");
        label("会话接待     /     团队协作",347,190,18,"#b4d9d4","500");
      }
    };
    draw(0);
    let frame=0,value=0;
    function move(end){
      cancelAnimationFrame(frame);
      const still=matchMedia("(prefers-reduced-motion:reduce)").matches||document.body.classList.contains("paused");
      const begin=performance.now(),start=value;
      function step(now) {
        const t=still?1:Math.min(1,(now-begin)/440);
        value=start+(end-start)*(1-(1-t)**3);draw(value);
        if(t<1)frame=requestAnimationFrame(step);
      }
      frame=requestAnimationFrame(step)
    }
    const card=el.closest("a");
    card.addEventListener("pointerenter",()=>move(1));
    card.addEventListener("pointerleave",()=>move(0));
    card.addEventListener("focus",()=>move(1));
    card.addEventListener("blur",()=>move(0));
  }
})();
