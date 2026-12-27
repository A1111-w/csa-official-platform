import { Pen, tau, type Point } from './pen'
import { peak } from './landscapes'

/** A deterministic sky can be composited using the site's existing solar clock. */
export function daySky(p:Pen) {
  p.rect(0,0,720,360,p.sky(0,350,'#3e89ac','#73bbce','#8ec1c9','#e9cdb9','#ffbd8b','#79889b'))
  p.halo(598,177,216,'#ffcc84e6')
  p.halo(597,181,114,'#fff39adc')
  for(let i=0;i<95;i++){
    const x=p.random(100,770), y=p.random(16,261)
    const hue=p.pick(['#ffffff2e','#fff9e54f','#fffbd535','#d6faff34'])
    p.at(x,y,p.random(.34,1.34),()=>{
      p.path('M-71 4Q-5-1 5-4Q23-8 69-7Q12-4 5-1Q-22 3-71 4Z',hue)
    },p.random(-.28,.02))
  }
  for(let i=0;i<19;i++) {
    const x=p.random(408,802),y=p.random(131,245)
    p.halo(x,y,p.random(40,98),'#ffe2c560',.085)
  }
  p.halo(601,183,78,'#fff69df7')
  p.halo(601,183,47,'#fffbddec')
  p.dot(601,183,21,'#fffefa')
  p.rect(0,267,720,93,p.sky(267,83,'#febf97','#accad9','#7897aa'))
  for(let i=0;i<230;i++){
    const dx=p.random(-75,74)
    p.rect(595+dx, p.random(267,346),p.random(2,21),p.random(.16,1.19),'#fffaee4c')
  }
  for(const [x,y,w,h] of [[345,241,126,33],[481,213,265,60],[714,184,288,92],[268,229,176,41]])peak(p,x,y,w,h,'#7292ad','#edddd8')
  p.ridge([[0,267],[249,248],[347,260],[430,256],[552,272],[612,252],[735,231]],'#799bb6',4,277)
  p.rect(0,210,720,96,p.sky(210,84,'#ffebde00','#ffddb94d','#ffeddbb7','#d4e4ed00'))
  p.halo(619,189,137,'#ffdfae7a')
}

export function galaxy(p:Pen) {
  p.rect(0,0,720,360,p.sky(0,355,'#050c1d','#0b1b3a','#113260','#246076','#cb886b'))
  p.halo(589,191,182,'#5469c970')
  p.halo(403,290,243,'#51bbba55',.69)
  for(let i=0;i<265;i++){
    const x=p.random(0,775),y=248-x*.27+32*Math.sin(x*.008)+p.random(-35,38)
    p.g.globalAlpha=p.random(.015,.095)
    p.halo(x,y,p.random(9,74),p.pick(['#7fcbffb7','#818af9ea','#f9b2dfae','#dceaff97']),p.random(.3,.9))
  }
  p.g.globalAlpha=1
  p.stars(646,0,307)
  for(let i=0;i<490;i++){
    const x=p.random(74,770),y=248-x*.27+32*Math.sin(x*.008)+p.random(-28,28)*p.random()
    p.dot(x,y,p.random(.08,.57),'#fdf6e0b6')
  }
  p.ridge([[0,286],[126,274],[297,300],[418,263],[490,281],[555,241],[648,272],[720,265]],'#213769',9,322)
  p.ridge([[0,290],[238,276],[352,293],[445,281],[536,303],[670,265],[730,287]],'#122846',7)
  p.rect(0,303,720,57,p.sky(303,57,'#487285','#192447','#07112b'))
  for(let i=0;i<400;i++)p.rect(p.random(175,744),p.random(303,361),p.random(1,21),p.random(.2,1.2),'#a8dfdf23')
}

export function planet(p:Pen,x:number,y:number,r:number,rings=true) {
  p.at(x,y,r/100,()=>{
    p.halo(0,0,146,'#6faff492')
    p.dot(0,0,101,'#b2ecff')
    p.dot(0,0,100,p.radial(-56,-79,187,'#fffac9','#b98e68','#807089','#294672','#08132a'))
    p.clip('M100 0a100 100 0 1 1-200 0a100 100 0 1 1 200 0',()=>{
      for(let i=0;i<138;i++) {
        const y=p.random(-104,112)
        p.line('M-110 '+y+'q66-5 118-17t109-28',p.pick(['#fda67d22','#fff6be4f','#443e6336','#99cedf38']),p.random(.4,2.25))
      }
      p.rect(-120,-121,243,257,p.radial(-66,-76,194,'#fefce068','#fff4d100','#101d4040','#040d26b0'))
    })
    if(!rings)return
    p.g.rotate(-.27)
    for(let i=0;i<55;i++){
      const radius=p.random(136,206)
      if(radius<153&&radius>149)continue
      const cut=Math.acos(98/radius)
      p.g.beginPath()
      p.g.ellipse(0,0,radius,radius*.18,0,-cut,Math.PI+cut)
      p.g.strokeStyle=p.pick(['#fae5b6b0','#94b3c690','#beb3dea6','#ed956949'])
      p.g.lineWidth=p.random(.45,1.65);p.g.stroke()
    }
  })
}

export function aurora(p:Pen) {
  for(let i=0;i<480;i++){
    const x=i*1.8, y=134+Math.sin(x/128)*31+Math.sin(x/55)*23
    p.g.globalAlpha=.16+.15*Math.cos(x/18)
    p.rect(x,y-109,2,113,p.sky(y-109,113,'#7c92ff00','#41d3df33','#62efbcaf','#3effc500'))
  }
  p.g.globalAlpha=1
}

export function observatory(p:Pen,x:number,y:number,s:number) {
  p.at(x,y,s,()=>{
    p.rect(-67,-41,134,43,p.linear(-64,0,65,0,'#b9b3ab','#596e88','#364359','#132345'),1,'#102746',1)
    p.rect(-70,-40,142,6,'#112d4d',1)
    p.dot(0,-46,58,p.linear(-56,-100,47,-9,'#fff5d3','#95b5d6','#3b5782','#11243d'),'#c1d6dc',1)
    p.rect(-61,-48,122,19,'#243856')
    p.rect(-65,-49,130,4,'#c7d7e4')
    for(let i=-2;i<=2;i++){
      p.g.beginPath();p.g.ellipse(0,-46,Math.max(.1,Math.abs(i)*19),58,0,Math.PI,tau)
      p.g.strokeStyle='#b5d7f659';p.g.stroke()
    }
    p.path('M-40-50Q-37-95-8-101H5Q-14-82-17-50Z','#112440','#e6d4ad',2)
    p.halo(-28,-62,23,'#ffb65e9e')
    p.dot(-29,-65,6,'#ffe8b1')
    for(let a=-56;a<=54;a+=11){
      p.rect(a,-24,7,9,'#ffdc85',.8)
      p.halo(a+3,-19,9,'#ff962f3e')
    }
    p.rect(-72,-8,143,5,'#091936');p.rect(-75,-3,152,5,'#2c4361')
    p.star(-40,-50,4,'#ffffde')
  })
}

function stationScene(p:Pen){
  p.ridge([[0,320],[339,301],[398,263],[498,251],[556,265],[683,234],[727,239]],'#1c3951',7)
  observatory(p,499,266,.82)
  for(const x of [602,655])dish(p,x,256,.48)
}

function dish(p:Pen,x:number,y:number,s:number) {
  p.at(x,y,s,()=>{
    p.path('M-28 0L0-72 28 0H7L0-38-12 0Z','#566a82','#c4e3f8',2)
    p.at(0,-80,1,()=>{
      p.path('M-62-12Q-5 70 62-12Z',p.sky(-12,51,'#d8e6e4','#55687d','#10243c'))
      p.oval(0,-12,62,13,'#b6cde2','#f8ffff',2)
      p.line('M-48-9L0-68 48-9M0-68V-10','#f5e5c5',2)
      p.dot(0,-68,6,'#ffab51')
    },-.46)
  })
}

function panels(p:Pen,variant:string) {
  p.rect(0,0,720,360,p.linear(0,92,628,298,'#0c223b','#142452','#2e6687'))
  p.stars(190)
  p.halo(518,145,202,'#62deeb71')
  if(variant==='resume'){
    p.at(538,185,1,()=>{
      for(let i=0;i<15;i++)p.dot(0,0,12*i,undefined,'#8cc0cc30',.6)
      for(let i=0;i<60;i++)p.at(0,0,1,()=>p.line('M0 89v'+(i%5?4:11),'#bcf4f8aa',.8),tau*i/60)
      p.at(0,0,1,()=>{
        p.line('M-77 99L-9-41H8L68 95','#d09956',12)
        p.line('M-75 97L-8-40H9L68 94','#ffdfa8',4)
        p.dot(0,-41,14,'#e6b573','#fff6be',2)
        p.dot(0,-41,6,'#6e4a26')
        p.line('M-38 32H37','#fec781',5)
      },.58)
    },-.2)
  } else if(variant==='resources'){
    for(let j=0;j<6;j++)p.at(431+j*35,174-j*4,1,()=>{
      p.rect(-24,-66,48,130,p.linear(-23,0,22,0,'#e6cd8c','#324764','#496f92','#4b4166'),4,'#f5ecb8',1)
      p.rect(-17,-51,34,8,'#edc67c',2);p.rect(-13,43,26,4,'#fff1be')
      p.line('M-16-35H16M-16 34H16','#feeaaf',1.1)
      p.text('0'+(j+1),0,8,17,'#fff3cd')
    },j===5 ? .22 : -.11)
  } else if(variant==='ai'){
    const nodes:Point[]=[]
    for(let i=0;i<56;i++){
      const a=tau*i/56, r=i%3===0?94:i%3===1?60:35
      nodes.push([550+r*Math.cos(a),178+r*.78*Math.sin(a)])
    }
    for(let i=0;i<nodes.length;i++){
      const [x,y]=nodes[i]
      p.line('M'+x+' '+y+'L'+nodes[(i+9)%nodes.length].join(' '),'#bdaffe77',.75)
      p.dot(x,y,i%4?1.7:3.2,'#b8fcff')
    }
    p.halo(550,178,49,'#c182ffee')
    p.star(550,178,26,'#edfeff')
  } else {
    planet(p,511,153,78,true)
    for(let i=0;i<3;i++)p.path('M0 '+(220+i*42)+'L134 '+(232+i*29)+'L461 319 742 121V363H0Z',i===1?'#203d5b':'#0c1831')
    for(let j=0;j<32;j++)p.rect(636+j*3,223-j*1.9,2,12,'#aef2fa')
  }
}

export function atlas(p:Pen,name:string) {
  if(name==='home-day')return daySky(p)
  if(name==='home-night')return galaxy(p)
  if(['resources','ai','resume','compute-bridge'].includes(name))return panels(p,name)
  const dawn=['sunrise-light','ring-horizon-dawn','horizon-landscape'].includes(name)
  if(dawn)daySky(p)
  else galaxy(p)
  switch(name){
    case 'overview':aurora(p);stationScene(p);break
    case 'observatory-sky':stationScene(p);break
    case 'magnetic-veil':aurora(p);break
    case 'signal-array':for(const [x,s] of [[378,.47],[447,.68],[529,.94],[653,1.4]])dish(p,x,281,s);break
    case 'horizon-landscape':peak(p,473,80,484,218,'#3f6796','#fff2de');break
    case 'sunrise-light':stationScene(p);break
    case 'profile':case 'ring-horizon-dawn':case 'ring-horizon-midnight':planet(p,523,149,82,true);break
    case 'orbital-port':planet(p,511,157,108,false);stationScene(p);break
    case 'mirror-constellation':
      for(let i=0;i<7;i++){
        const x=195+i*63,y=198-77*Math.sin(.6*i)
        p.at(x,y,.43+i*.14,()=>p.path('M-36-21L0-45 40-23 40 21 0 45-36 21Z',p.linear(-21,-22,37,36,'#4568a4','#a1e4eb','#21446e'),'#e2cd96',2.4),.19)
      }
      break
    case 'comet-circuit':
      planet(p,556,159,70,false)
      for(let j=0;j<4;j++)p.line('M65 '+(154+j*35)+'l351-105','#f9c481',2.4)
      p.star(416,84,17,'#fffbdc');break
    case 'optical-archive':
      planet(p,520,132,62,false)
      for(let i=0;i<7;i++)p.oval(553+i*14,169,165-i*16,169-i*11,undefined,i%2?'#9cfbf5':'#324e70',i%2?1:11)
      break
    default:stationScene(p)
  }
}
