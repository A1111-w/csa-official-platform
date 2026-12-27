import { type Pen, type Point } from './pen'

function pine(p:Pen,x:number,y:number,h:number,ink:string,rim?:string) {
  p.at(x,y,h/100,()=>{
    p.path('M-3 0L0-100 3 0Z',ink)
    for(let i=0;i<8;i++) {
      const w=7+i*2.8, top=-100+i*9
      for(const sign of [-1,1])p.at(0,top,sign,()=>{
        const branch='M0-3Q'+w*.56+' 11 '+w+' 16l-5-1 2 4-9-3 1 3-10-4V-1Z'
        p.path(branch,ink)
        if(rim && sign>0)p.line('M0-2Q'+w*.56+' 11 '+w+' 16',rim,1.1)
      },p.random(-.14,.14),1)
    }
  })
}

export function peak(p:Pen,x:number,y:number,w:number,h:number,shade:string,light:string) {
  p.at(x,y,1,()=>{
    const summit:Point[]=[[-w*.66,h],[-w*.31,h*.46],[-w*.24,h*.49],[-w*.09,h*.17],[0,0],[w*.09,h*.13],[w*.13,h*.14],[w*.37,h*.63],[w*.49,h*.65],[w*.65,h]]
    const d=p.ridge(summit,shade,Math.min(h*.06,8),h)
    p.clip(d+'V'+h+'H'+(-w)+'Z',()=>{
      p.path('M0-10L-18 '+h*.37+' 6 '+h*.33+' -30 '+h+'H'+w+'V-20Z',light)
      for(let i=0;i<36;i++) {
        const sign=i%2?1:-1, left=p.random(0,w*.53)*sign
        const a=p.random(0,h*.71)
        p.path('M'+left+' '+a+'l'+(w*sign*.11)+' '+(h*.45)+' '+(-w*sign*.09)+' '+(-h*.17)+' 5 '+(h*.28)+'Z',p.pick(sign===1?['#ffe1b65a','#fffefb91','#6c9eba45']:['#cfeaf165','#112e4b48','#6791b970']))
      }
      p.path('M'+(-w)+' -10H'+w+'L'+(w*.45)+' '+(.43*h)+' '+(w*.27)+' '+(.3*h)+' '+(w*.31)+' '+(.47*h)+' 14 '+(.12*h)+' -2 '+(.26*h)+' -7 '+(.2*h)+' '+(-w*.23)+' '+(.44*h)+' '+(-w*.08)+' '+(.16*h)+' '+(-w*.5)+' '+(.33*h)+'Z','#fbffffd6')
    })
  })
}
export function mountain(p:Pen){
  p.rect(0,0,720,360,p.sky(0,245,'#3a75ae','#a8d6e7','#ffe9cb'))
  p.halo(634,76,127,'#fff9bfce')
  p.dot(638,71,27,'#fff7d8')
  for(let i=0;i<56;i++){
    const x=p.random(248,779),y=p.random(28,182)
    p.oval(x,y,p.random(19,106),p.random(1,9),'#fbf9ee42',undefined,1,-.1)
  }
  peak(p,358,109,313,151,'#7facc8','#f3fafb')
  peak(p,491,65,309,188,'#7297b8','#fff7f0')
  peak(p,694,95,231,143,'#6890ae','#ddeef1')
  p.rect(0,123,720,237,p.sky(123,150,'#dfe8f100','#dfe8f1ba','#a8d7e9'))
  for(let i=0;i<32;i++) {
    const x=p.random(325,720)
    pine(p,x,264+18*Math.sin(x/75),p.random(23,74),'#3b6d8a')
  }
  const cliff='M288 359L359 300 412 252 461 227 490 185 558 154 622 179 680 153 724 149V360Z'
  p.path(cliff,p.sky(149,211,'#293e5c','#617d96','#96bad7'))
  p.clip(cliff,()=>{
    for(let i=0;i<84;i++){
      const x=p.random(357,740),y=p.random(127,362)
      p.path('M'+x+' '+y+'l-16 47 17-13-8 37 33-62Z',p.pick(['#263f5eaf','#82a6bd82','#ecffff73']))
    }
  })
  p.path('M287 360L401 247 465 214 496 173 563 149 628 168 678 151 724 141V178L665 173 642 199 590 172 551 186 522 180 500 200 474 216 459 246 417 243Z','#f2f9fe')
  p.path('M407 252L479 199 447 245 473 233 447 269Z','#f2fbff')
  p.path('M-1 314Q218 241 405 286T644 212L721 182V360H-1Z',p.linear(502,224,651,365,'#eefaff','#7da5cb','#d3ebf3'))
  p.ridge([[0,298],[320,278],[492,304],[542,295],[587,270],[628,224],[725,198]],'#f4faff',2.3)
  p.path('M553 156L721 209V167L658 174 625 167Z','#deedf1')
  p.line('M558 163L566 118','#172e52',2.8)
  p.path('M566 123L601 132 566 136Z','#f26428')
  p.line('M562 159l-13 4 7-6 8-2','#567899',2)
  for(let i=0;i<3;i++)pine(p,681+i*32,225-i*12,58-i*6,'#133659','#b6d5e2')
  p.halo(628,90,140,'#ffdca142')
}

function dais(p:Pen,x:number,y:number,scale:number) {
  p.at(x,y,scale,()=>{
    p.rect(-51,0,102,8,'#1f2433',1,'#c18b55',.8)
    p.rect(-41,-46,82,47,p.sky(-46,46,'#572e27','#ba7041'))
    for(let i=-3;i<=3;i++){
      const a=i*11
      p.rect(a-4,-40,8,36,p.sky(-40,35,'#ea7c23','#ffdd68','#e4862a'),1)
      p.line('M'+a+'-40v36m-4-25h8m-8 9h8','#783723',.8)
    }
    for(const x of [-43,-24,24,43])p.rect(x-2,-48,4,53,'#451e17',.4,'#ec9a44',.75)
    for(let i=0;i<2;i++){
      const w=i?50:71, y=-45-i*22
      p.at(0,y,w/70,()=>{
        p.path('M-74-18Q-49-4-9-28L0-38 9-28Q49-4 74-18L58-1Q0 6-59-1Z',p.sky(-32,35,'#35545c','#1d3646','#0c1c2e'),'#f0b055',1)
        for(let i=-9;i<=9;i++)p.line('M'+(i*4)+' '+(-29+Math.abs(i)*1.67)+'Q'+(i*5)+' -6 '+(i*6.6)+' -3','#71939c6b',1.1)
        p.line('M-72-14Q0 7 72-14','#ebad50',1.5)
        p.rect(-45,-2,90,5,'#7c4220',1)
        for(const i of [-1,1]){
          p.line('M'+(i*55)+' -3v12','#c98846',.8)
          p.halo(i*55,10,12,'#ff982582');p.oval(i*55,10,3.1,4.7,'#ffc44e')
        }
      })
    }
    p.line('M0-85V-101','#ffc568',2);p.dot(0,-97,2.25,'#fefba9')
    p.halo(0,-20,61,'#f8a12d47',.58)
  })
}

export const lanterns=[[579,283],[636,241],[687,218],[626,194],[594,181]] as const
export function grove(p:Pen) {
  p.rect(0,0,720,360,p.sky(0,355,'#05142e','#145273','#278488','#132f3a'))
  p.stars(191,12,170)
  p.halo(449,68,88,'#defdc373')
  p.dot(449,68,22,'#fff2c4')
  p.dot(438,63,20,'#224a62')
  for(let i=0;i<3;i++)p.ridge([[0,121],[345,100+i*30],[381,124+i*27],[471,114+i*15],[533,166+i*21],[697,85+i*40],[730,116+i*30]],['#1a4b62','#113c53','#092d43'][i],12)
  for(let i=0;i<86;i++){
    const x=p.random(315,752),y=180+Math.sin(x*.035)*21+p.random(0,40)
    pine(p,x,y,p.random(22,83),p.pick(['#0d3041','#133e45','#0c2d3b']),'#5ba39e')
  }
  p.ridge([[0,280],[340,250],[432,207],[512,189],[546,161],[608,153],[718,169]],p.sky(145,194,'#244839','#092932','#0a1e31'),6)
  p.line('M608 158Q522 175 634 190T645 245Q500 271 550 345','#473624',21)
  p.line('M608 158Q522 175 634 190T645 245Q500 271 550 345',p.sky(159,192,'#a39567','#615844','#59605b'),14)
  for(let i=0;i<360;i++){
    const x=p.random(0,744),y=p.random(158,366)
    if((y<207&&x>512&&x<665)||(y>=206&&y<258&&x>600)||(y>=250&&x>519&&x<600))continue
    const c=p.pick(['#193d38','#2b5149','#0f292b','#28453e','#112222','#255048'])
    for(let j=0;j<6;j++)p.oval(x+p.random(-15,15),y+p.random(-4,9),p.random(2,17),p.random(2,8),c,undefined,1,p.random(-.3,.3))
  }
  p.ridge([[512,170],[539,159],[590,153],[670,158],[703,159]],'#1d3835',2,176)
  dais(p,605,151,1.08)
  for(const [x,y] of lanterns){
    p.line('M'+x+' '+y+'v15','#b5773a',2)
    p.rect(x-5,y-7,10,15,'#603e27',1,'#fbb341',1)
    p.rect(x-3,y-5,6,11,'#ffd873',1)
    p.path('M'+(x-8)+' '+(y-6)+'l8-6 8 6Z','#0a2733','#fdca61',.8)
    p.halo(x,y,20,'#ffb31f6f')
  }
  p.line('M735 5Q707 24 673 33T572 25M687 31Q682 6 635 8','#0c2533',6)
  for(let i=0;i<142;i++){
    const x=p.random(562,736)
    p.oval(x,p.random(0,34)-Math.abs(Math.sin(x*.038))*6,p.random(5,18),p.random(1.4,5.8),p.pick(['#091d25','#0f302e','#1b4842','#2b6251']))
  }
  p.halo(601,128,83,'#ffc54742')
}

export function courtyard(p:Pen){
  p.rect(0,0,720,360,p.sky(0,360,'#296276','#669796','#276467','#113a48'))
  p.halo(577,82,142,'#ffeaad8e')
  for(let i=0;i<120;i++){
    const x=p.random(60,739),y=p.random(100,193)
    p.oval(x,y,p.random(11,38),p.random(30,67),p.pick(['#163e47','#275651','#1d5050','#34645c']))
  }
  p.rect(0,181,720,179,p.sky(180,174,'#0c3344','#326162','#183e46'))
  for(let i=0;i<1123;i++){
    const x=p.random(118,736), y=p.random(189,362)
    p.rect(x,y,p.random(3,33),p.random(.13,1.18),p.pick(['#afdddd59','#84bfcf57','#103b4c97','#13434ec7']))
  }
  function hall(x:number,y:number,w:number,h:number){
    p.rect(x,y,w,h,p.sky(y,h,'#503b32','#8b5440','#463c38'),0,'#ac7955',1)
    for(let i=0;i<Math.round(h/5);i++) p.rect(x,y+i*5,w,.7,'#3d2b2590')
    for(let a=x+7;a<x+w-8;a+=15){
      for(let b=y+10;b<y+h-8;b+=24){
        const color=p.pick(['#ffc866','#fbb654','#fff098','#173548'])
        p.rect(a,b,8,13,color,.4,'#39281d',2)
        p.line('M'+(a+4)+' '+b+'v13m-4-7h8','#56322a',.8)
        if(color!=='#173548')p.halo(a+4,b+7,9,'#ffae3645')
      }
    }
    p.path('M'+(x-8)+' '+y+'l18-23h'+(w-18)+'l15 22Z',p.sky(y-20,24,'#284456','#102d39'),'#b9beb1',.75)
  }
  hall(417,110,159,84);hall(561,87,126,110);hall(482,56,42,140)
  p.path('M474 58L503 20 532 58Z',p.sky(22,35,'#b4845d','#263d43'),'#e3bf8b')
  p.line('M503 22V12','#ffd68e',1.4)
  p.dot(503,74,13,'#ebbb76','#322325',2)
  p.line('M503 65V74L510 77','#33454c',1.8)
  p.path('M720 199Q670 186 611 192L474 190 414 202Q471 240 660 216L720 226Z','#163839')
  for(let i=0;i<292;i++){
    const x=p.pick([p.random(414,490),p.random(527,619),p.random(655,730)])
    const y=p.random(201,335)
    p.oval(x,y,p.random(1,10),p.random(.3,1.2),p.pick(['#ffc56570','#ffd79780','#ffca6140']))
  }
  for(let i=0;i<2;i++){
    const x=480+i*148
    p.line('M'+x+' 206v-36h8','#13242e',2)
    p.halo(x+8,175,18,'#ffbf4ab0');p.dot(x+8,175,3,'#fff5bf')
  }
  p.path('M720 237Q637 253 564 360H720Z','#113330')
  p.line('M716 230Q632 254 551 367','#90ba9e',2)
  p.line('M742 28Q655 28 595 4M735 31Q695 75 684 134M359-20Q421 52 455 9','#0b2029',8)
  for(let i=0;i<800;i++){
    const x=p.random(300,760),y=p.random(-15,360)
    if(y>Math.abs(x-530)*.52-38&&y<376-Math.max(0,x-558)*.65)continue
    p.oval(x,y,p.random(2,10),p.random(1.6,4.3),p.pick(['#0b262d','#18443c','#2c654c','#366450','#497e61','#668f57']),undefined,.9,p.random(-1,1))
  }
}
