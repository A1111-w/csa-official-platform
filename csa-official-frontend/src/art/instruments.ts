import { type Pen, tau } from './pen'
import { backToFront } from './keycaps'

function sunLeaf(p:Pen,x:number,y:number,size:number,angle:number) {
  p.at(x,y,size,()=>{
    const face='M0 0Q4-28 11-51C40-136 108-82 129-175Q140-27 0 0'
    p.path(face,p.linear(12,0,123,-105,'#58864c','#41745e','#82a444','#b1df56'))
    p.clip(face,()=>{
      p.path('M0 0Q85-68 130-175L130-25 5 8Z',p.sky(-145,150,'#f9ffb236','#e6eb7296'))
      for(let i=0;i<12;i++){
        const t=i/12, u=t*133, v=-106*t-64*t*t
        p.line('M'+u+' '+v+'q-12 -34 -15 -66','#f8ffc439',1.35)
        p.line('M'+u+' '+v+'q32 -8 72 -5','#fbffd834',1.2)
      }
    })
    p.line('M2-3Q85-68 129-175','#e7ef9c9e',2.2)
  },angle)
}

export function paperBird(p:Pen,x:number,y:number,scale=1,orange=false){
  const gold=orange?'#ef8060':'#ecc037', sun=orange?'#ffcf94':'#fff385'
  p.at(x,y,scale,()=>{
    p.path('M-8-6L-63-93 -10-45 9-16Z',p.sky(-90,83,'#fff596',gold))
    p.path('M-6-12L-69-73 -31-10 -9 8Z',p.linear(-61,-70,-8,-1,sun,gold),'#fff6ae',1)
    p.path('M-6-7L-70 14 -18 9 26 0 19-12Z','#dc911d')
    p.path('M-6-7L-70 14 -10 0 18-8Z',sun)
    p.path('M-27-17L-4-38 31-8 -11 8Z',p.linear(-16,-35,-8,8,sun,gold,'#b96817'))
    p.path('M-4-38L31-8 4-15Z','#fff2ac')
    p.path('M5-7L55-53 64-55 96-39 64-43 29-4 11 5Z',p.linear(30,-8,50,-55,'#c08308',gold,sun))
    p.path('M28-4L64-55 61-41Z','#bf7917')
    p.path('M55-53L64-55 96-39 61-46Z',sun)
    p.path('M22-6L-79-61 -35-6 -3 1Z',p.linear(-56,-48,0,2,sun,gold),'#fff8bb',.8)
    p.path('M-79-61L-20-5 19-6Z',gold)
    p.path('M-78-60L4-8 -18-12Z',sun)
    p.line('M-8 3L-2 22 13 25M1 3L9 14 25 17','#936123',3)
    p.line('M-7 4L-1 21 13 24M2 4L9 13 25 16','#fff4a1',1.4)
  })
}

/** Every visible key uses the same paths as the interactive overlay. */
export function keyboard(p:Pen,detail:boolean) {
  p.at(0,0,720/1680,()=>{
    p.rect(0,0,1680,840,p.linear(350,240,1620,790,'#c9e3fd','#afcff1','#e0edff','#9ac4e8'))
    p.halo(1120,434,616,'#ffffffc2')
    for (let i=0;i<25;i++) {
      const x=p.random(650,1800),y=p.random(-48,940)
      p.at(x,y,1,()=>p.halo(0,0,p.random(120,400),'#34629431',.14),-.45)
    }
    // Dappled sunlight and soft cast shadows fall down the same axis.
    for(const key of backToFront){
      const [x,y]=key.label
      p.at(x-20,y+31,1,()=>{
        p.g.transform(1,.19,-1,.49,0,0)
        p.halo(140,-12,250,'#204b7ba3',.51)
        p.rect(-49,-76,282,154,p.linear(-60,0,250,0,'#1637628e','#365e946b','#4d7ba700'),29)
      })
    }
    if (!detail) for(const cap of backToFront) {
      const blue=cap.id===2
      const [x,y,,size]=cap.label
      const r=size*2
      const porcelain=blue?['#436df3','#163cbd','#071c7a','#254fe0']:['#fff9ef','#ede3df','#c8c1c5','#ece6df']
      const sides=blue?['#0935b6','#224da8','#335ff4']:['#c7bfbb','#e1dfe5','#fffdf8']
      p.path(cap.body,p.linear(x-r,y,x+r*.78,y+r*.08,...porcelain),blue?'#2843a3':'#f1ebea',1.25)
      p.clip(cap.body,()=>{
        p.at(x,y,r,()=>{
          p.path('M.74-1L2.7-1V1.6H1Z',p.linear(1,0,2,-.32,...sides))
          p.line('M.71-.76L.98.92','#ffffff30',.049)
          p.rect(-2,-1.35,5,2.65,p.sky(-1.23,2.2,'#17266260','#4558a211','#15274725'))
          p.line('M-1.1.42L1.4 1','#ffffff45',.03)
        })
      })
      p.at(0,4,1,()=>p.path(cap.top,blue?'#152b99':'#d5c9c4'))
      p.path(cap.top,blue?p.linear(x-r,y-r,x+r,y,'#2645da','#4b80ff','#1e4bc7'):p.linear(x-r,y,x+r,y-r,'#fff6e9','#fffefa','#f3e8e2'),blue?'#6eeaff':'#fffffde6',blue?5:2)
      if (blue) {
        p.at(1230,362,1,()=>{
          p.halo(-39,-4,95,'#071d6a92',.23)
          p.path('M-61-12H24V-25L60-8 24 10V-4H-61Z','#fffef2')
        },.19)
      }
    }
    if (!detail)paperBird(p,1198,326,1.13)
    p.line('M1710 88Q1611 19 1459-17M1744 483Q1662 618 1657 808','#699246',9)
    sunLeaf(p,1368,147,1.13,.1)
    sunLeaf(p,1535,468,1.35,.07)
    sunLeaf(p,1629,542,.87,-.64)
    sunLeaf(p,1519,816,1.73,.16)
    sunLeaf(p,1608,787,1.05,-.4)
  })
}

function screw(p:Pen,x:number,y:number,r=5) {
  p.dot(x,y,r+1,'#160e25','#ac637f',.7)
  p.dot(x,y,r,p.radial(x-1.4,y-1.4,r*1.42,'#fff8db','#e3a390','#522443','#efb584'))
  p.line('M'+(x-r*.62)+' '+(y+r*.42)+'l'+r*1.24+' '+(-r*.84),'#451926',.95)
}
export function arcade(p:Pen,detail=false){
  p.rect(0,0,720,360,p.sky(0,350,'#130e36','#422062','#38113e','#100d24'))
  p.halo(550,134,226,'#ee3a9ab0')
  p.halo(370,192,168,'#524ddc8a')
  p.stars(57,22,245)
  p.rect(155,283,580,80,p.sky(280,80,'#24082b','#271340','#110d30'))
  p.halo(487,308,243,'#fe22868c',.17)
  for(let i=0;i<160;i++){
    const x=p.random(295,720),y=p.random(284,343)
    p.rect(x,y,p.random(7,90),.54,p.pick(['#fd76d51f','#fcbe8c21','#75ecff21']))
  }
  p.oval(498,297,216,17,'#0b041dc5')
  const rim=p.linear(294,109,637,274,'#263681','#f35baf','#751653','#190c35','#ad275d','#541461')
  const top=p.linear(442,45,453,97,'#24103a','#922569','#fa62b6','#63247c')
  p.path('M300 200L369 99Q375 88 402 84L579 64Q628 57 648 90L685 252 671 283 606 303Z',rim,'#fc8fca',1)
  p.path('M340 135L378 71Q382 62 399 60L591 45Q610 44 626 65L639 86 470 123Z',top,'#f29ee9',1)
  p.path('M317 129Q323 95 358 91L584 74Q628 72 642 124L665 236 646 272 610 292 276 258Z',p.linear(330,76,619,286,'#d94699','#471453','#81144c','#190e37','#d22c83'),'#ffa2b5',1.8)
  p.path('M312 131Q318 98 349 96L583 79Q614 77 621 105L651 248 278 263Z',p.sky(73,179,'#731758','#170e2e','#0c0921','#411035'),'#ffbc9c',1.9)
  p.path('M274 258L638 249 673 270 674 294 624 308 271 290 264 274Z',p.sky(246,68,'#792164','#fe59a6','#70194e','#331540','#b63183'),'#3e194a',2)
  p.line('M266 273L628 284 675 268','#ffacc7',2)
  p.line('M292 261L615 258','#edbc97',2)
  p.line('M283 293L626 311 662 300','#160a30',4)
  p.rect(403,259,112,8,'#080e25',3)
  p.rect(411,259,96,5,p.linear(410,265,504,266,'#36aacf','#88ffff','#42ccff'),2)
  p.halo(462,262,64,'#64f9ff8a',.17)
  p.oval(647,192,19,31,'#300e26','#e8ae8e',3)
  if(!detail) {
    p.line('M647 194H669L680 227H700',p.sky(185,49,'#fce4bd','#a55543','#f1bf83'),9)
    p.rect(683,213,36,24,p.sky(212,27,'#903f52','#f9b678','#602633'),7,'#efc69e')
    for(let i=0;i<7;i++)p.line('M'+(687+i*4)+' 217v15','#44152d')
  }
  p.at(463,187,1,()=>{
    p.g.transform(1,0,-.0875,1,0,0)
    p.g.rotate(-.035)
    p.rect(-153,-61,305,123,'#190c31',18,'#df9878',2)
    for(const j of [-1,1]){
      p.rect(-144,j*25-2,286,5,'#ffca96',2)
      for(let i=0;i<5;i++){
        const x=i*55-110,y=25*j
        p.dot(x,y,18,p.radial(x-5,y-5,25,'#ffdacc',j<0?'#ed449e':'#39c2eb','#290931'))
      }
    }
  })
  for(const [x,y] of [[338,110],[593,94],[300,236],[621,228],[279,283],[644,285]])screw(p,x,y)
  p.rect(482,75,53,17,'#f04787',5,'#ffb4ad',1.1)
  p.rect(498,65,21,12,p.linear(496,6,523,6,'#995655','#fff2d1','#9a5b5b'),3)
  p.star(348,96,6,'#fff4d9');p.star(614,280,8,'#ffebea')
}

function brassDial(p:Pen,x:number,y:number,r:number,indicator=true) {
  p.at(x,y,r,()=>{
    const gold=p.linear(-1,-1,1,1,'#ffe3aa','#a46839','#f6c16c','#693f22','#f7c374')
    p.dot(.04,.12,1.13,'#0c0c0c')
    p.dot(0,0,.98,gold)
    p.dot(0,0,.88,'#342017')
    for(let i=0;i<48;i++)p.at(0,0,1,()=>p.line('M0-.83V-.92','#d49851',.032),i*tau/48)
    p.dot(0,0,.76,p.radial(-.46,-.68,1.48,'#c7a271','#423324','#1e1919','#493328'),gold,.036)
    p.dot(0,0,.61,undefined,'#ffffff23',.015)
    if(indicator)p.line('M0-.34V-.72','#fff4ac',.105)
  })
}

export const aerialBase=[459,79] as const
export function aerialTip(dial:number) {
  return [425-(dial-880)*.304,61-(dial-880)*.143] as const
}
export function radio(p:Pen,detail=false) {
  p.rect(0,0,720,360,p.linear(390,130,640,360,'#041f24','#53372a','#0b1718'))
  p.halo(574,157,213,'#ff9829a0')
  for(let i=0;i<25;i++){
    const x=p.random(300,729),y=p.random(25,210)
    p.dot(x,y,p.random(1,7),p.pick(['#ffde602a','#45c9c030','#f7a4542a']))
  }
  p.path('M0 313L720 233V360H0Z',p.sky(248,105,'#915431','#4a2a21','#181413'))
  for(let i=0;i<180;i++){
    const x=p.random(325,755),y=p.random(248,363)
    p.line('M'+x+' '+y+'l-86 9',p.pick(['#f7af5330','#090f1454','#ffcd9b0c']),p.random(.1,1))
  }
  p.oval(527,282,182,23,'#07091293',undefined,1,-.09)
  const brass=p.linear(420,62,677,222,'#9c6031','#f1bc79','#916740','#ffc372','#916139')
  p.line('M453 92L460 58Q461 48 474 46L556 33Q568 31 572 45L575 68','#372417',13)
  p.line('M453 90L460 58Q461 48 474 46L556 33Q568 31 572 45L575 68',brass,3)
  p.path('M345 120L382 92 642 41 693 68 701 228 672 254 405 289 355 275Z',p.linear(334,119,701,149,'#65432d','#281f1b','#573221','#87552e','#301c15'),brass,2)
  p.path('M348 120L382 92 642 41 686 65 400 114Z',p.sky(39,87,'#b17a47','#452e20'))
  for(let i=0;i<20;i++)p.line('M'+(355+i*2)+' '+(126+i*.44)+'l4 145','#e59a483b',1)
  p.at(390,112,1,()=>{
    p.g.transform(1,-.148,.02,1,0,0)
    p.rect(-1,-7,295,186,p.sky(-7,187,'#535043','#31382c','#172725','#1c1819'),12,brass,2.4)
    p.rect(5,-1,283,171,'#17191930',8,'#291a12',2)
    p.rect(11,4,165,69,'#251d17',7,brass,3)
    p.rect(17,12,150,55,'#113936',4,'#040a0a',2)
    p.rect(12,86,261,67,p.sky(80,78,'#131c1a','#454035','#18201e'),7,'#b58255',1.4)
    for(let i=0;i<28;i++)p.line('M'+(19+9*i)+' 85v-5','#e3cb99',.9)
    for(let i=0;i<5;i++){
      brassDial(p,34+i*40,113,14)
      p.rect(22+i*40,136,22,4,'#cfac76',1)
    }
    for(let i=0;i<5;i++)p.rect(218,96+i*9,42,4,'#090f12',1.75,'#9a744c',.45)
    for(let i=0;i<8;i++)p.rect(19+i*26,158,20,5,i===4?'#f27737':'#998769',2)
    for(const x of [10,284]) for(const y of [2,165])screw(p,x,y,2.4)
    p.text('FM    CSA',239,78,7,'#fff2be')
  })
  for(const [x,y,ink] of [[587,100,'#fcaf42'],[587,130,'#81ff9f']] as const){
    p.dot(x,y,8,'#0f211d',brass,1)
    p.dot(x,y,5,p.radial(x-2,y-2,7,'#ffffda',ink,'#493516'))
  }
  for(let i=-12;i<13;i++)p.at(631,111,1,()=>p.line('M0-32v'+(i%3===0?5:2),'#ffe2a0',.8),i*.18)
  brassDial(p,631,111,27,false)
  if(!detail) {
    const [x,y]=aerialTip(943)
    const stem='M'+aerialBase.join(' ')+'L'+x+' '+y
    p.line(stem,'#48291c',5)
    p.line(stem,'#ffddac',2)
    p.dot(x,y,5,'#fcbc63','#755033',1.4)
    p.dot(...aerialBase,7,brass,'#5a361a',1.5)
  }
  p.halo(486,142,92,'#73e59532',.63)
  p.star(552,92,5,'#fffacf')
}
export function telescope(p:Pen) {
  p.rect(0,0,720,360,p.sky(0,360,'#061b3c','#0f3e74','#215582'))
  p.halo(540,157,235,'#358acf66')
  p.stars(280,5,349)
  p.at(520,168,1,()=>{
    for(let i=-8;i<=8;i++) {
      p.line('M-300 '+i*24+'h620M'+i*24+' -222v444','#93d0f022',.45)
    }
    for(let i=1;i<8;i++)p.dot(0,0,32*i,undefined,'#b9ebff33',.45)
    for(let i=0;i<72;i++)p.at(0,0,1,()=>p.line('M0-157v'+(i%6===0?11:4),'#f4d48ea6',.8),i*tau/72)
  },-.21)
  const brass=p.linear(350,70,643,286,'#ffe59d','#9d6630','#ebca71','#936140')
  for (const x of [435,543,614]){
    const leg='M521 203L'+x+' 325'
    p.line(leg,'#09213b',10);p.line(leg,brass,5);p.line(leg,'#e5faff',.72)
    p.oval(x,326,10,3.5,'#092441')
  }
  brassDial(p,521,213,22)
  p.at(519,151,1,()=>{
    p.rect(-177,-14,87,28,p.sky(-14,28,'#eaf3d9','#274d64','#143455','#6ba4b6'),3,brass,1.4)
    p.rect(-129,-32,228,64,p.sky(-32,65,'#fff5cc','#95bad4','#285d91','#12314b','#26578a','#ebc583'),8,brass,1.2)
    p.rect(-115,-25,217,8,'#ffffff44',3)
    for(const x of [-120,-54,40,87])p.rect(x,-35,10,70,p.sky(-36,70,'#fceeb8','#81582f','#f8c171','#996d31'),2)
    p.rect(92,-41,62,82,p.sky(-40,80,'#e6dac3','#5e7994','#123451','#2a6696'),4,brass,2)
    for(const x of [-180,-159,-133,100,153]){
      const r=x>0?43:x===-133?34:17
      p.oval(x,0,r*.31,r,p.linear(x-9,-r,x+9,r,'#061b42','#7ab7ed','#032355'),brass,2)
      p.oval(x+2,-r*.2,r*.19,r*.62,'#c5f3ff4f')
    }
    p.rect(-37,-58,105,16,'#255276',3,brass,1.5)
    p.rect(-22,-44,10,15,brass);p.rect(38,-44,10,15,brass)
    p.oval(66,-50,4.5,11,'#19445c',brass,1.5)
  },-.43)
  for(const [x,y] of [[331,90],[686,244],[573,22],[413,274]]){
    p.star(x,y,5,'#ffe197');p.halo(x,y,10,'#ffbf3540')
  }
  p.text('CSA    /    OBSERVATORY',393,332,7,'#ffecb1')
}

export function hourglass(p:Pen,detail:boolean){
  p.rect(0,0,720,360,p.sky(0,356,'#331331','#a7323f','#fd9652','#5c1d35'))
  p.halo(548,167,207,'#ff8d32bc')
  p.dot(548,157,129,p.sky(23,265,'#ffe99a','#ffa339','#fa523e'))
  p.stars(127,5,200)
  for(let i=0;i<84;i++) {
    const x=p.random(280,737),y=p.random(29,245)
    p.oval(x,y,p.random(12,100),p.random(1.1,5.2),p.pick(['#f6745535','#ffd18850','#861e4228']))
  }
  p.ridge([[0,260],[304,218],[383,197],[469,225],[524,232],[690,175],[720,196]],'#9d3545',8)
  p.ridge([[0,219],[298,222],[403,233],[489,261],[578,242],[720,202]],'#62213e',13)
  p.ridge([[0,315],[389,262],[536,286],[720,220]],'#421839',6)
  p.path('M0 314L720 240V367H0Z',p.linear(352,304,720,307,'#45162d','#ae4938','#592038'))
  for(let i=0;i<46;i++){
    const x=p.random(315,760),y=p.random(268,353)
    p.line('M'+x+' '+y+'l-117 12','#eca2673e',.5)
  }
  p.at(551,287,1,()=>{
    for(const i of [1,0]){
      p.at(i*8,-9+i*27,1,()=>{
        p.rect(-131,-17,262,34,'#310a24',5,'#de8746',1.5)
        p.rect(-120,-11,244,22,p.sky(-11,23,'#ffd692','#ab5b32','#ffdf9c'),3)
        for(let i=0;i<6;i++)p.line('M-118 '+(i*3-8)+'h239','#582a254f',.6)
        p.path('M-131-15L-96-54 139-54 130-15Z','#923430','#ffc071',1.2)
        p.path('M-83-9L-81 33-72 27-65 33-67-9Z','#c93238','#ff9873',.6)
      },i ? .026 : -.085)
    }
  })
  p.oval(553,259,105,15,'#270d1f94')
  if(detail)return
  p.at(551,139,1,()=>{
    const gold=p.linear(-85,10,80,0,'#874014','#ffda7d','#a44b19','#ffd380','#793212','#ffdb94','#7c270d')
    const contour='M-54-94H54C55-27 4-21 4 0S54 26 54 94H-54C-54 27-4 21-4 0S-55-28-54-94Z'
    p.path(contour,p.linear(-53,0,56,0,'#ffffdc9c','#4b061c61','#ffe0b443','#ffc78853','#4c11246a','#ffe3acc3'),'#fff1c6',1.4)
    p.clip(contour,()=>{
      p.path('M-58-65Q-5-59 55-68L0 0Z',p.sky(-66,70,'#ffd880','#fa8932','#fcda84'))
      p.path('M-60 91L-5 51Q0 47 5 51L59 91Z',p.sky(44,49,'#fff5a5','#ffb62f','#eb6e16'))
      for(let i=0;i<430;i++){
        const y=p.random(53,91)
        p.dot(p.random(-1,1)*(y-49)*1.35,y,.5,p.pick(['#a2373450','#fffec99c','#fffc959b']))
      }
      p.line('M-44-89C-43-33 -14-29 -10-9M-17 23Q-44 53-43 82','#fff3debb',3)
      p.line('M42-73Q40-48 22-33M33 44Q43 60 44 77','#fff4e9ad',1.5)
    })
    for(const sign of [-1,1]){
      const x=sign*69
      p.rect(x-5,-98,10,203,p.linear(x-5,0,x+5,0,'#813c22','#ffcd75','#693319','#e29c41'),3)
      for(const y of [-81,81])p.rect(x-9,y-7,18,14,gold,4,'#5f2212')
      p.oval(0,sign*103,86,16,gold,'#5b2518',2)
      p.rect(-86,sign*103-9,172,18,gold,8,'#812316')
      p.oval(0,sign*103-6,84,9,sign<0?'#fcba5c':'#aa4b22','#ffe3a7',1.4)
      for(let i=-77;i<=77;i+=5)p.rect(i,sign*103+1,.8,5,'#2e0d2288')
    }
  })
  p.halo(551,197,37,'#fff376ba')
  for(const [x,y] of [[488,51],[625,231],[551,138],[440,306]])p.star(x,y,5,'#fff8bc')
}
