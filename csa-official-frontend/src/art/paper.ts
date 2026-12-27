import type { Pen } from './pen'
import { paperBird } from './instruments'

function bloom(p:Pen,x:number,y:number,r:number){
  p.at(x,y,r,()=>{
    for(let i=0;i<5;i++)p.at(0,0,1,()=>{
      p.path('M0 0Q-1-.9-.21-1.18L0-.98 .23-1.22Q1-.94 0 0',p.sky(-1.25,1.25,'#fff6f7','#ffabc3','#e9658e'),'#fff8ec',.025)
    },i*Math.PI*.4)
    p.dot(0,0,.22,'#ffd060')
  },p.random(-1,1))
}
function blossomTwigs(p:Pen) {
  p.line('M739 36Q676 41 631 22L577 18M684 37Q641 44 611 75M705 39Q690 98 663 117','#774662',3.2)
  p.line('M634 24L621 6M654 50L643 67M703 47L716 87','#82486f',1.9)
  for(let i=0;i<40;i++){
    const [x,y]=p.pick([[622,65],[660,48],[682,99],[631,22],[590,17],[704,63]])
    bloom(p,x+p.random(-21,23),y+p.random(-15,21),p.random(2.3,9))
  }
}

export function phone(p:Pen){
  p.rect(0,0,720,360,p.sky(0,354,'#b194ec','#ffc1cf','#fff2d3','#cca6ed'))
  p.halo(613,220,145,'#fff8c8ee')
  for(let i=0;i<68;i++){
    const x=p.random(312,726),y=p.random(40,260)
    p.dot(x,y,p.random(.3,9),'#fffaf44d')
  }
  p.path('M0 276Q269 240 459 266T720 218V360H0Z',p.sky(250,100,'#ffecdd','#e5c3fa'))
  p.oval(546,319,154,17,'#673c8844')
  p.at(492,181,1,()=>{
    p.rect(-81,-131,193,283,p.linear(-85,-80,116,128,'#5b438b','#e09fd0','#846fb9'),27,'#73589f',2)
    p.rect(-84,-138,191,281,p.sky(-140,281,'#e5ddff','#9387c8','#5a467b'),27,'#fff8fb',2)
    p.rect(-77,-132,177,269,'#362757',22)
    p.rect(-72,-127,167,259,p.sky(-130,263,'#807ed6','#e5aeda','#ffddad'),18)
    p.rect(-7,-125,47,8,'#2c1e4e',4)
    p.dot(32,-121,2,'#7771ba')
    p.rect(-48,-92,119,7,'#fffdf7bf',3)
    for(let i=0;i<5;i++)p.line('M-52 '+(-72+i*22)+'h123','#fff8',.55)
    p.rect(-62,-80,144,132,'#fff7edb0',9,'#ffdcef',1)
    for(const [x,y,color] of [[-31,-61,'#fde896'],[5,-18,'#ffc2bd'],[26,-63,'#dbc5fb']] as const){
      p.rect(x,y,35,38,color,2,'#b27ab955',.7);p.rect(x+8,y-4,19,7,'#ffffff80')
    }
    p.path('M-72 90L-28 51 5 76 42 40 95 90V118H-72Z','#bb8aca')
    for(let i=0;i<5;i++){
      const x=-64+i*31,y=(i%2===1?77:90)
      p.rect(x,y,27,34,i%2?'#fb946b':'#ffdd9b')
      p.path('M'+(x-4)+' '+y+'l17-19 17 19Z',i%2?'#984d99':'#655093')
      p.rect(x+9,y+6,9,10,'#fffbe6',1)
    }
    p.rect(-12,122,45,3,'#fffbea',2)
  },.06)
  p.at(338,258,1,()=>{
    p.line('M-22 34Q13-118 46-17T4 46Q-9 49-13 35','#ffeade',14)
    p.line('M-21 33Q15-117 46-17T4 46Q-9 49-13 35','#ff91ac',8)
    p.dot(7,19,23,p.radial(-5,7,38,'#fff7e2','#ffc796','#de7ca3'))
    p.star(0,12,5,'#fff')
  })
  blossomTwigs(p)
  for(let i=0;i<12;i++)bloom(p,p.random(591,704),p.random(279,345),p.random(2,10))
  p.star(400,65,11,'#fffdf3');p.star(627,174,15,'#fff5bd')
  p.star(368,123,6,'#fcfffd')
}
export function letters(p:Pen,detail=false) {
  p.rect(0,0,720,360,p.linear(235,50,556,370,'#f7bb95','#ffe4b9','#df805c'))
  for(let i=0;i<38;i++){
    const x=p.random(-35,368)
    p.line('M'+x+' -10l600 433','#fff0ca1a',p.random(2,9))
  }
  p.path('M442 0H706L402 350H204Z','#fff0bd5a')
  p.at(518,237,1,()=>{
    p.rect(-166,-74,344,154,'#9a4444',9)
    p.rect(-163,-88,340,156,'#ecba92',7,'#9a493d')
    for(let i=0;i<4;i++)p.rect(-161,-97-i*2,336,156,'#ffe9b6',5,'#cc8963',.8)
    p.rect(-163,-112,338,159,p.sky(-110,150,'#fff6cc','#ffecc2'),5,'#ffe7a7')
    for(let i=0;i<19;i++)p.line('M-142 '+(-96+i*7)+'h301','#ad816e55',.55)
    for(let i=0;i<11;i++){
      const y=-97+i*13
      p.dot(-145,y,3,'#92543c');p.line('M-145 '+y+'c-37-17-40 12-15 7','#935844',4)
      p.line('M-145 '+(y-1)+'c-37-17-40 12-15 7','#ffd79e',1.6)
    }
    if(!detail)for(let i=0;i<4;i++){
      p.at(-85+i*62,-42+i%2*22,1,()=>{
        p.rect(-25,-23,52,42,'#ab664b33')
        p.rect(-24,-26,50,41,i%2?'#ef9c7a':'#ffcc57')
        p.path('M-24-26L1-1 26-26','#fff8b88f','#fff3b6',.65)
        p.dot(0,-1,4,'#b94c3a')
      },i*.04-.12)
    }
    if(detail) {
      p.path('M72 7l76-8 2 33-78 8Z','#ffc27c83')
      p.path('M83 11l59-5 1 21-59 6Z','#fff2c5','#d78352',.8)
      p.line('M91 21l31-3','#d78352',1.3)
      bloom(p,131,17,7)
      bloom(p,-99,-73,8)
      bloom(p,-85,-79,5)
    }
    p.rect(-70,77,155,11,'#b76523',2)
    p.rect(-70,77,155,7,'#ffb636',2)
    p.path('M85 77l22 6-22 5Z','#f5db92')
    p.path('M101 81l8 2-8 2Z','#774832')
    p.rect(-80,77,15,11,'#eb8585',2);p.rect(-66,77,9,11,'#eece93')
  },-.19)
  p.oval(478,83,48,13,'#c5704c56')
  p.path('M451 1L444 80Q478 99 510 78L501 0',p.sky(0,84,'#f7b56e4f','#fddb7eac','#ffb741c9'),'#fff1be',2)
  for(let i=0;i<9;i++)p.line('M480 78Q'+p.random(435,523)+' 22 '+p.random(413,540)+' -7','#866532b0',1.7)
  if(!detail){paperBird(p,565,99,.42,true);paperBird(p,648,43,.29)}
  p.halo(593,55,180,'#fff38ebe')
  for(let i=0;i<36;i++)p.star(p.random(310,711),p.random(7,212),p.random(1,4),'#fff6c7a3')
}
export function cafe(p:Pen){
  p.rect(0,0,720,360,p.sky(0,360,'#085447','#14886c','#0a4b41','#092b2a'))
  for(let i=0;i<31;i++)p.line('M'+(i*24)+' 0v360M0 '+(i*24)+'h720','#ffef9240',.5)
  p.halo(473,106,180,'#ffee986e')
  p.oval(535,307,180,27,'#001d2bc7')
  p.path('M322 264L493 233 530 251 704 240 696 316 527 329 505 316 342 335Z','#663427','#fd9864',2.5)
  p.path('M325 257L501 232 527 239 705 234 694 307 528 322 500 308 339 326Z',p.linear(367,275,630,332,'#ffe6ab','#fcba82','#ffeca5'))
  for(let i=0;i<55;i++) {
    const x=p.pick([p.random(332,422),p.random(632,693)]),y=p.random(197,274)
    p.oval(x,y,p.random(5,16),p.random(14,26),p.pick(['#355534','#c5b951','#63a660','#1b7352']),'#193f3480',1,p.random(-.8,.8))
  }
  p.path('M417 105H657V268L483 285 410 264Z',p.linear(399,125,661,186,'#cf6430','#ffad4b','#ffe082'),'#693a22',2)
  p.path('M485 108L640 99 643 267 485 285Z','#ffd572')
  p.rect(427,162,48,106,'#753525',6,'#ffe3a2',4)
  p.rect(433,169,35,60,'#21605b',3,'#ffbe7b',3)
  p.dot(467,240,3,'#ffcb4e')
  p.rect(496,145,132,93,'#583e31',0,'#964a21',3)
  p.rect(500,149,124,84,p.sky(145,84,'#321f19','#b46229','#ed9246'),0,'#ffe0a1',2)
  for(let i=0;i<9;i++)p.rect(508+i*13,158,6,68,'#442c233b')
  p.rect(495,231,139,16,'#713322',3,'#e89150',2)
  p.rect(483,250,159,19,'#b1512e',3,'#ffdd86',2)
  p.path('M388 105L471 46H607L677 101 504 113Z','#332025')
  p.path('M388 105L474 45L522 105Z','#ea6534','#803126',2)
  p.path('M474 42H607L676 105H520Z','#bc4026')
  for(let i=0;i<13;i++)p.line('M'+(473+i*11)+' 44l'+(47+i*1.5)+' 61','#ff9c49',2)
  p.rect(492,87,154,28,'#225f4d',5,'#fede94',2)
  p.text('COFFEE   CLUB',570,106,13,'#fff0bd')
  for(let i=0;i<9;i++){
    const x=481+i*19
    const color=i%2?'#ffb72f':'#fff3c8'
    p.path('M'+x+' 113h19l-9 29h-20Z',color)
    p.path('M'+(x-10)+' 141h20v4q-10 16-20 0Z',color,'#d77233',.6)
  }
  p.line('M453 106V127','#622922',2)
  p.oval(453,132,11,8,'#ffc845','#fff3be',2)
  p.halo(453,129,26,'#ffe963ac')
  p.rect(611,44,20,32,'#f6b656',2);p.rect(607,41,28,9,'#ff7940')
  p.star(462,67,6,'#fff7b3')
  for(let i=0;i<13;i++){
    p.at(369+i*23,46+33*Math.sin(i*.22),1,()=>{
      p.path('M-12-4L11-4 1 15Z',i%2?'#ffbd46':'#f3654e','#fffabc',.6)
    })
  }
}
