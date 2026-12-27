import type { Pen } from './pen'

function terminal(p:Pen,x:number,y:number,scale:number,flip=1){
  p.at(x,y,scale,()=>{
    p.rect(-68,-91,136,92,'#15263d',6,'#d5e5eb',3)
    p.rect(-61,-82,122,72,p.sky(-83,73,'#224264','#101f36'),2)
    for(let i=0;i<3;i++)p.dot(-54+i*7,-76,2,['#fa7d54','#fbd26b','#5be0ac'][i])
    for(let j=0;j<7;j++){
      const x=-53+(j%3)*6,y=-65+j*7
      p.rect(x,y,p.random(24,68),2.4,p.pick(['#5fe7db','#7ea9f4','#efb6d4','#fed291']))
      p.rect(40,y,p.random(3,9),2,'#6180ae')
    }
    p.path('M-68-3H68L87 14H-87Z','#e2eaed','#415575',1)
    p.path('M-87 14H87L83 19H-82Z','#99afbd')
    p.path('M-14 4H14L19 11H-19Z','#bccadd')
  },0,scale*flip)
}
function person(p:Pen,x:number,y:number,top:string,hair:string,turn:number){
  p.at(x,y,1,()=>{
    p.path('M-67 127Q-75 59-46 30L-17 20H12Q49 24 71 118Z',top)
    p.path('M-26-23V28Q-17 47 9 36L13-15Z','#eaa37c')
    p.oval(0,-14,40,49,'#fac59c')
    p.path('M-43 15Q-68-61-13-66L-23-76Q9-72 34-54L51-52Q72-24 25-28L14-39Q9-22-19-21L-24 7-32-2-28 23-59 28Z',hair)
    p.oval(-25,-5,8,12,'#f6ba91')
    p.line('M7-12l10 1M30-13h5','#422a35',2.3)
    p.dot(14,-7,2.1,hair);p.dot(34,-8,2,hair)
    p.line('M23-5l3 7-4 1M16 12q8 5 12-2','#aa5745',1.5)
    p.oval(9,6,6,3,'#e88a7455')
    p.line('M12 32L-2 61-30 30','#fff2d2',5)
    p.line('M-37 49L-13 98 72 110',top,29)
    p.line('M63 109L92 108','#ffbc8e',16)
  },0,1*turn)
}

export function workshop(p:Pen){
  p.rect(0,0,720,360,p.sky(0,360,'#21435e','#69a1a4','#ffcc9a'))
  for(const x of [64,227,390,553]){
    p.rect(x,2,145,178,p.sky(10,170,'#96d3df','#fff1bf'),3,'#1a3c56',6)
    for(let i=0;i<8;i++){
      const h=p.random(20,64)
      p.rect(x+4+17*i,176-h,17,h,'#427d8790')
    }
    p.line('M'+(x+74)+' 6V174M'+x+' 105h144','#1a3c56',5)
  }
  p.path('M380 0L510 0 281 356H13Z','#ffe19844')
  p.rect(146,18,175,91,'#f2f4db',1,'#3b666d',4)
  for(let i=0;i<8;i++)p.rect(161+(i%4)*36,27+Math.floor(i/4)*32,27,24,p.pick(['#ffc76c','#ef9975','#6ab6bd']),1)
  for(const x of [174,539]){
    p.line('M'+x+' 0v43','#1e2b34',3)
    p.at(x,45,1,()=>{
      p.dot(0,6,9,'#ffefad')
      p.path('M-37 6Q0-50 37 6Z','#235660')
      p.halo(0,10,65,'#ffc762a0')
    })
  }
  p.rect(0,246,720,114,p.sky(246,111,'#e7a16c','#ae6244'))
  person(p,335,137,'#294567','#172137',1)
  p.g.save();p.g.translate(725,0);p.g.scale(-1,1);person(p,184,169,'#3e8381','#412937',1);p.g.restore()
  person(p,155,169,'#c05b3e','#23213a',1)
  terminal(p,352,255,1.02)
  p.at(475,304,1,()=>{
    p.rect(-69,-22,138,43,'#196760',4,'#92dbc6',1)
    for(let i=0;i<15;i++)p.rect(-61+i*8,-18,4,4,'#ffc974')
    for(let i=0;i<16;i++)p.rect(-55+i*7,13,4,4,'#ffc974')
    p.rect(-26,-14,45,28,'#14283f',4)
    p.text('CSA',-5,4,11,'#cbede9')
    p.line('M-59 1H-30M23 0H40L53-6','#dd9d48',2)
    p.dot(42,-6,4,'#92ffba');p.halo(42,-6,13,'#4dff8a')
  },-.12)
  p.oval(192,314,29,7,'#76352e84')
  p.rect(172,268,42,48,'#ffead0',8)
  p.oval(193,269,20,6,'#672a18','#ffead0',2)
  p.oval(215,293,11,13,undefined,'#ffead0',5)
}
export function poster(p:Pen,name:string) {
  const palettes:Record<string,string[]>={
    'api-workshop':['#091f42','#165d76','#6ad8c1'],
    'git-collaboration':['#351331','#8c3c50','#feb069'],
    'project-showcase':['#211942','#454190','#f1b4eb'],
    'responsive-workshop':['#034a4b','#146265','#ffe897'],
    'winter-team-up':['#041f4d','#126a95','#aae8ff'],
  }
  const [deep,mid,ink]=palettes[name]??palettes['api-workshop']
  p.rect(0,0,720,360,p.linear(120,0,650,350,deep,mid))
  for(let i=0;i<40;i++)p.line('M'+i*20+' 0v360M0 '+i*20+'h720','#eee0e51c',.8)
  p.halo(404,154,206,ink+'65')
  p.stars(85,0,360)
  if(name==='git-collaboration'){
    p.line('M180 270L280 200H442L550 57M280 200L396 75H554M442 200L529 286',ink,9)
    for(const [x,y] of [[180,270],[280,200],[396,75],[442,200],[550,59],[529,286]]){
      p.dot(x,y,21,deep,ink,6);p.dot(x,y,9,'#fff3dd')
    }
  }else if(name==='winter-team-up'){
    for(let m=0;m<4;m++)p.at(305+m*39,142,1,()=>{
      for(let j=0;j<6;j++)p.at(0,0,1,()=>{
        p.line('M0 0V-59M-13-47L0-32 13-47',ink,3)
      },j*Math.PI/3)
    },m*.19)
  }else{
    terminal(p,354,249,1.94)
    for(let i=0;i<6;i++)p.at(189+i*71,69+i%2*198,1,()=>{
      p.rect(-23,-21,46,42,deep,8,ink,1.7)
      p.text(['{}','/','<>','()','+','*'][i],0,7,20,ink)
    },.12*i-.27)
  }
}
