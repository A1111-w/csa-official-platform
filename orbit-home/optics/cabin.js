import * as T from '../vendor/three-r188.js'
import { group, batch, tau, aura } from './kit.js'

const iron=0x33313c,metal=0x665c5a,edge=0x9f9086,beige=0xdcc8af,ivory=0xf9e4c9
const paint=0xd95524,brass=0xc99558,lamp=0xffb75b,H=Math.PI/2

// This group is built looking along +Z. The entrance rotates it onto the
// right wall, the radio bay stays recessed in the cabin's front wall.
function entrance(parent,m){
  const port=group(parent,'Hatch',1.914,.033,.354)
  port.rotation.y=H
  port.userData.part='door'
  const jamb=batch(),lights=batch(),slab=batch()
  jamb.box(0,.635,-.148,.86,1.28,.11,0x281e24)
  jamb.box(0,.64,-.084,.72,1.14,.028,0x805036)
  for(let i=0;i<6;i++)jamb.box(-.303+.118*i,.65,-.045,.076,1.12,.03,i%2?0x653d29:0xab7545)
  lights.box(0,.72,-.029,.56,.93,.021,0xffb060)
  lights.box(0,.74,-.011,.29,.86,.016,0xffdd95)
  for(let i=0;i<5;i++)jamb.box(0,.015+i*.043,.212-i*.04,.83,.044,.113,0x654939)
  for(const x of [-.445,.445]){
    jamb.beveled(x,.617,.092,.122,1.24,.238,.027,iron)
    jamb.box(x,.593,.22,.047,1.08,.024,brass)
    for(let i=0;i<5;i++)jamb.cylinder(x,.165+i*.215,.246,.016,.018,iron,6,[H,0,0])
  }
  jamb.beveled(0,1.24,.092,1,.157,.244,.054,iron)
  jamb.box(0,1.312,.144,.91,.181,.152,edge)
  lights.box(0,1.309,.23,.757,.075,.034,0xffcf71)
  for(let i=0;i<4;i++)jamb.box(.645,.67+i*.046,.088,.138,.024,.014,iron)
  jamb.beveled(.648,.52,.03,.268,.46,.087,.015,metal)
  lights.box(.647,.632,.086,.11,.058,.032,0x87ebce)
  jamb.mount(port,m.body,'Lock assembly')
  lights.mount(port,m.amber,'Warm cabin light',false)
  const leaf=group(port,'Hatch panel',0,0,.095)
  slab.beveled(0,.603,0,.764,1.182,.079,.038,0x85542e)
  slab.beveled(0,.624,.046,.68,1.043,.025,.026,0xb07745)
  for(const y of [.29,.895]){
    slab.beveled(0,y,.078,.55,.305,.034,.038,0x573924)
    slab.beveled(0,y,.094,.49,.246,.022,.028,0x996439)
  }
  slab.box(0,.914,.109,.36,.14,.014,0x412e29)
  slab.box(0,.924,.118,.274,.071,.01,0xe58c40)
  for(const x of [-.267,.267]){
    slab.cylinder(x,.611,.103,.048,.052,iron,12,[H,0,0])
    slab.box(x,.611,.135,.035,.166,.029,brass)
  }
  // Use a local clipping plane on the wall face. The motor can travel up
  // inside the casing without geometry showing above the cabin roof.
  const coating=m.bronze.clone()
  coating.clipShadows=true
  coating.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),1.222)]
  slab.mount(leaf,coating,'Sliding door slab')
  const glow=aura(port,m.halo,0xff9823,0,1.302,.255,1.68,.42)
  const warm=new T.PointLight(0xff8d3d,1.43,2.88,1.7)
  warm.position.set(0,1.07,.39)
  port.add(warm)
  return (open,energy)=>{
    leaf.position.y=open*1.258
    leaf.visible=open<.991
    warm.intensity=(.996+open*1.53)*energy
    glow.material.opacity=energy*(.41+open*.25)
  }
}

function controlRoom(parent,m){
  const cabin=group(parent,'Control room',.12,0,2.415)
  cabin.userData.part='console'
  const walls=batch(),trim=batch(),phosphor=batch()
  walls.box(0,1.014,-.422,3.166,1.152,.11,0x253434)
  for(let i=0;i<9;i++)walls.box(-1.36+i*.343,1.004,-.358,.315,1.085,.031, i%2?0x33433e:0x2d3636)
  for(const x of [-1.478,1.478]){
    walls.box(x,.998,-.016,.09,1.161,.85,0x565c50)
    trim.box(x,1,.41,.06,1.088,.049,0x273835)
    phosphor.box(x*.958,1,.41,.014,1.00,.026,0x6ae9c5)
    for(const side of [-1,1]){
      walls.box(x*.966,.994+side*.485,.433,.206,.12,.126,0x594f4a,[0,0,-side*(x>0?1:-1)*.63])
      trim.cylinder(x*1.115,1.017+side*.584,.482,.033,.03,metal,7,[H,0,0])
    }
  }
  walls.box(0,.435,0,2.99,.152,.82,0x262d30)
  walls.box(0,1.524,0,3.02,.09,.82,0x242624)
  walls.beveled(-.38,1.404,.061,1.34,.119,.154,.024,0x372523)
  phosphor.box(-.38,1.376,.155,1.16,.062,.045,0xffb457)
  walls.box(0,.602,.074,2.773,.12,.686,0x606554)
  for(const x of [-.978,-.093,.932]){
    walls.beveled(x,.661,.286,.656,.074,.273,.019,0x283333)
    for(let j=0;j<3;j++)for(let k=0;k<9;k++){
      const cap=(j+k+x>.1&&k===8)?phosphor:trim
      cap.box(x-.26+k*.062,.701,.217+j*.062,.049,.018,.048,j===0&&k===8?0xee8724:k<8?0x68775d:0xacfce6)
    }
  }
  const heads=[]
  for(const [x,size,rotation] of [[-.941,.832,.32],[-.078,.9,0],[.919,.675,-.255]]){
    const head=group(cabin,'CRT',x,1.03,.041)
    head.rotation.y=rotation
    head.scale.setScalar(size)
    const cover=batch()
    cover.beveled(0,0,0,.864,.693,.391,.051,0x526463)
    cover.box(0,.013,.2,.798,.614,.004,0x1b282b)
    cover.box(0,.023,.21,.734,.541,.023,0x374342)
    cover.box(.01,.027,.223,.673,.485,.009,0x16343a)
    for(let n=0;n<3;n++)cover.cylinder(.27-n*.08,-.257,.21,.021,.018,n?0x899387:0xeb8435,8,[H,0,0])
    cover.mount(head,m.body,'CRT casing')
    const screen=group(head,'Trace surface',.01,.029,.231)
    heads.push(screen)
    walls.box(x,.751,-.024,.22,.26,.178,0x36403e)
  }
  trim.beveled(-.654,.652,.419,.359,.439,.078,.034,0x27282c)
  trim.cylinder(-.64,.486,.211,.189,.065,0x383336)
  for(let i=0;i<6;i++)trim.rod([.57+i*.083,1.46,-.222],[.57+i*.083,1.167,-.222],.012,i%3?brass:iron)
  walls.mount(cabin,m.body,'Interior')
  trim.mount(cabin,m.bronze,'Console trim and buttons')
  phosphor.mount(cabin,m.amber,'Cabin strip lights',false)
  const glass=new T.PlaneGeometry(.661,.473)
  const charts=heads.map((node,index)=>{
    const canvas=document.createElement('canvas')
    canvas.width=128;canvas.height=88
    const ctx=canvas.getContext('2d')
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshBasicMaterial({map})
    const mesh=new T.Mesh(glass,mat)
    node.add(mesh)
    const glow=aura(node,m.halo,0x70ffbc,0,0,.069,1.33,.29)
    return {ctx,map,glow,index}
  })
  const bounce=new T.PointLight(0xa8ffcb,1.34,1.7,1.5)
  bounce.position.set(-.36,1.105,.372)
  cabin.add(bounce)
  let previous=''
  return (mode,energy,t,bearing)=>{
    const current=[Math.round(t*9),mode,Math.round(energy*12),Math.floor(bearing)].join('|')
    if(previous===current)return
    previous=current
    bounce.intensity=energy*1.21
    for(const {ctx,map,glow,index} of charts){
      glow.material.opacity=energy*.29
      ctx.fillStyle='#0f2b2a'
      ctx.fillRect(0,0,128,88)
      ctx.globalAlpha=energy
      const light=ctx.createRadialGradient(58,33,6,64,37,79)
      light.addColorStop(0,'#5fe6aa');light.addColorStop(1,'#0d705c')
      ctx.fillStyle=light;ctx.fillRect(0,0,128,88)
      ctx.strokeStyle='#afffdf';ctx.lineWidth=2
      ctx.fillStyle='#bfffe1'
      if(mode===0){
        ctx.beginPath()
        for(let i=0;i<128;i++)ctx.lineTo(i,44+Math.sin(i*.23+t*3+index)*12*Math.cos(i*.07-t*2)-14*Math.sin(i*.033+index))
        ctx.stroke()
        for(let i=0;i<7;i++)ctx.fillRect(6+i*16,79,12,-4-index*3-Math.floor(Math.sin(i+t*2)*3))
      }else if(mode===1){
        for(let j=0;j<8;j++){
          ctx.fillRect(6,j*10+5,7,4)
          ctx.fillRect(20,j*10+5,22+((17*j+index*7+Math.floor(t*2))%79),4)
        }
      }else{
        for(const radius of [12,24,36]){
          ctx.beginPath();ctx.arc(64,44,radius,0,tau);ctx.stroke()
        }
        const a=t*1.5+index+Math.PI/4
        ctx.beginPath();ctx.moveTo(64,44);ctx.lineTo(64+36*Math.sin(a),44+36*Math.cos(a));ctx.stroke()
        ctx.fillRect(43+Math.sin(bearing)*12,28+index*13,7,7)
      }
      ctx.fillStyle='#04192544'
      for(let y=0;y<88;y+=4)ctx.fillRect(0,y,128,1)
      ctx.globalAlpha=1
      map.needsUpdate=true
    }
  }
}

function airConditioner(body,vents,x,y,z,w=1,d=1){
  body.beveled(x,y+.1,z,w,.18,d,.044,edge)
  const R=Math.min(w,d)*.383
  body.cylinder(x,y+.211,z,R,.038,iron,30)
  body.ring(x,y+.239,z,R,.019,0x7d756c)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    vents.box(x+R*.49*Math.sin(a),y+.241,z+R*.49*Math.cos(a),R*.26,.018,R*.71,metal,[0,a+.26,0])
    vents.rod([x,y+.266,z],[x+R*Math.sin(a),y+.266,z+R*Math.cos(a)],.011,edge,4)
  }
  body.cylinder(x,y+.266,z,.079,.038,0x494142,10)
}

export function buildCabin(parent,m){
  const shell=batch(),hardware=batch(),conduit=batch(),signs=batch(),grid=batch()
  const control=controlRoom(parent,m),hatch=entrance(parent,m)
  const steel=0x766b64,copper=0xcb5926
  // The glazed bay uses a genuinely open front. Light and screens are set
  // back between the lintel, sill and side posts.
  shell.beveled(.05,.962,.11,3.56,1.675,4.056,.109,edge)
  shell.beveled(.05,.956,-1.655,3.52,1.742,2.448,.103,beige)
  shell.beveled(.05,.276,2.38,3.597,.416,.878,.068,beige)
  shell.beveled(.05,1.681,2.38,3.605,.407,.944,.119,beige)
  for(const x of [-1.595,1.745]){
    shell.beveled(x,.955,2.414,.322,1.513,.926,.087,beige)
    hardware.box(x,.997,2.882,.26,1.097,.011,edge)
    for(let j=0;j<5;j++)hardware.cylinder(x,.481+j*.236,2.901,.023,.022,iron,6,[H,0,0])
    shell.box(x,.25,2.85,.116,.116,.035,metal,[0,0,.785])
    shell.box(x,1.674,2.85,.079,.079,.027,paint,[0,0,.785])
  }
  for(let i=0;i<6;i++){
    const x=-1.272+.53*i
    shell.box(x,.282,2.83,.518,.294,.06,i%2?0xd3bea7:beige)
    hardware.box(x,.293,2.864,.035,.033,.016,metal)
    if(i>3)for(let n=-1;n<=1;n++)hardware.box(x+n*.138,.266,2.874,.078,.17,.012,paint,[0,0,-.48])
  }
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const xy=[s*1.434+.12,.999+j*.461]
      hardware.box(...xy,2.853,.308,.143,.087,0x43393b,[0,0,-s*j*.76])
      hardware.box(xy[0]+s*.034,xy[1]+.044*j,2.906,.251,.079,.028,edge,[0,0,-s*j*.76])
      hardware.cylinder(xy[0]+s*.046,xy[1]+.06*j,2.941,.021,.038,iron,8,[H,0,0])
    }
  }
  hardware.box(.13,1.535,2.831,2.954,.096,.086,0x4c4445)
  hardware.box(.13,.404,2.835,2.938,.044,.11,0x685450)
  signs.box(-.579,1.467,2.846,.692,.042,.067,0xffb45c)
  for(let i=0;i<6;i++){
    const x=-1.337+.568*i
    hardware.box(x,1.728,2.857,.011,.303,.014,0x806858)
    hardware.cylinder(x+.042,1.818,2.874,.013,.013,iron,7,[H,0,0])
  }
  hardware.box(1.926,1.042,2.208,.021,.318,.617,0x2d333a)
  for(let m=0;m<6;m++)hardware.box(1.945,.905+m*.052,2.208,.022,.012,.541,0x766962)
  for(const y of [.178,.312]){
    const z=3.295
    conduit.pipe([[.243,y,z],[.305,y,z],[1.853,y,z],[2.079,y,z-.055],[2.18,y,z-.185],[2.17,y+.026,z-.604],[1.888,y+.069,z-.659]],.061,y>.2?copper:iron)
    for(const x of [.392,.93,1.68])hardware.cylinder(x,y,z,.084,.092,metal,12,[0,0,H])
  }
  shell.beveled(.27,.242,3.29,.177,.406,.269,.031,edge)
  for(const y of [.158,.312])hardware.box(.27,y,3.438,.044,.047,.042,iron)
  // Roof tiles with a chamfered service chase and accessible cable duct.
  for (let i=0;i<4;i++)for(let j=0;j<6;j++){
    const x=-1.282+i*.887,z=-2.366+j*.89
    shell.beveled(x,1.835,z,.879,.143,.879,.041,(i+j)%3?beige:0xd8bfa2)
    hardware.cylinder(x-.356,1.912,z-.32,.017,.014,metal,6)
  }
  shell.beveled(.19,1.986,-1.15,3.266,.278,3.36,.075,beige)
  for(let i=0;i<3;i++){
    hardware.box(-1.41+i*.883,2.128,.08,.015,.007,.85,steel)
    hardware.box(-1.152+i*.429,1.993,.538,.389,.15,.021,iron)
    for(let n=0;n<3;n++)hardware.box(-1.152+i*.429,1.942+n*.042,.553,.36,.014,.011,steel)
  }
  airConditioner(shell,hardware,.429,1.914,1.836,1.024,.872)
  airConditioner(shell,hardware,1.245,1.914,1.69,.591,.677)
  const annex=2.837
  shell.beveled(annex,.86,-1.894,1.242,1.62,1.706,.09,0xbca897)
  shell.beveled(annex,1.683,-1.894,1.305,.343,1.761,.056,beige)
  for(const z of [-2.289,-1.532])airConditioner(shell,hardware,annex,1.804,z,.886,.708)
  for(const z of [-2.25,-1.536]){
    shell.box(3.468,.714,z,.031,1.09,.664,0x504b50)
    shell.box(3.497,.659,z,.044,.893,.615,0x80746c)
    hardware.box(3.522,.718,z+.185,.022,.205,.04,iron)
    hardware.box(3.475,1.32,z,.044,.134,.627,iron)
    signs.box(3.514,1.324,z,.031,.073,.576,0x7cffe2)
  }
  for(let i=0;i<11;i++)hardware.box(2.846,.546+i*.073,-1.029,.86,.041,.053,iron)
  for(const z of [2.21,-2.294,-1.46]){
    const x=1.861
    shell.box(x,.893,z,.114,1.4,.706,0x635957)
    shell.box(x+.064,1.375,z,.052,.385,.683,beige)
    shell.box(x+.064,.58,z,.052,.713,.677,beige)
    for(let n=0;n<4;n++)hardware.box(x+.083,.98+n*.049,z,.04,.014,.604,0x889387)
  }
  shell.beveled(1.941,1.742,.32,.24,.492,1.437,.074,0xd3b795)
  for(let i=0;i<5;i++)hardware.box(2.071,1.728,-.147+i*.231,.021,.318,.112,paint,[.5,0,0])
  for(const z of [-.6,1.268]){
    const x=2.012
    shell.beveled(x,.408,z,.26,.735,.38,.031,beige)
    hardware.box(x+.14,.466,z,.045,.496,.273,0x504b50)
    signs.box(x+.168,.574,z,.009,.06,.176,lamp)
    for(let i=0;i<4;i++)hardware.box(x+.172,.293+i*.04,z,.012,.012,.207,0x9b8c77)
  }
  // Regulator bottle and paired return lines.
  const tank=[2.69,-.448]
  for(const [height,r,size,tint] of [[.135,.31,.21,iron],[.662,.334,.921,ivory],[1.179,.239,.135,edge],[1.289,.108,.146,0x504b50],[.506,.342,.048,0x615151],[.964,.34,.074,paint],[.252,.341,.043,metal]]){
    shell.cylinder(tank[0],height,tank[1],r,size,tint,24)
  }
  conduit.pipe([[2.69,1.306,-.448],[2.69,1.435,-.445],[2.65,1.488,-.627],[2.51,1.457,-1.195]],.048,iron)
  for(const [i,z] of [-1.8,-1.431,-1.162,-.856].entries()){
    const x=2.247+i*.065
    conduit.pipe([[1.616,1.011,z],[x-.051,1.024,z],[x,1.238,z],[x,1.916,z],[x-.035,2.208,z],[1.994,2.274,z]],.063,i%2?copper:0x504b50)
    hardware.cylinder(x,1.85,z,.085,.111,0x6d6258,12)
    hardware.cylinder(x,1.44,z,.084,.107,brass,12)
  }
  for(let j=0;j<2;j++){
    const z=3.075+j*.134
    conduit.pipe([[.137,-.202,z],[.25,-.214,z],[1.55,-.23,z],[1.865,-.19,z],[2.188,-.055,z-.093],[2.206,.115,z-.31],[1.869,.125,z-.602]],.063,j?iron:copper)
    for(const x of [.445,1.24,1.775])hardware.cylinder(x,-.205,z,.083,.104,edge,12,[0,0,H])
  }
  // Rear access doors, pressure seals, cooling grilles and spare cable trays.
  for(const x of [-1.04,.08,1.212]){
    shell.beveled(x,.922,-2.92,.992,1.469,.128,.05,edge)
    shell.box(x,.905,-2.99,.822,1.222,.051,metal)
    for(let l=0;l<10;l++)grid.box(x,.468+l*.087,-3.019,.78,.043,.034,iron)
    signs.box(x,1.408,-3.027,.41,.043,.029,0xffae48)
  }
  for(let i=0;i<5;i++){
    const z=2.219-i*1.087
    shell.box(-1.74,.915,z,.138,1.309,.969,beige)
    hardware.box(-1.818,1.01,z,.053,.689,.695,iron)
    for(let j=0;j<7;j++)grid.box(-1.856,.721+j*.09,z,.049,.044,.64,0x766b5a)
    conduit.box(-1.876,.377,z,.084,.127,1.093,i%2?0x504b50:metal)
  }
  for(const y of [1.53,1.676])conduit.pipe([[-1.95,.651,2.4],[-1.97,y,2.214],[-1.931,y+.04,1.9],[-1.94,y+.04,-2.4],[-1.804,y,-3.053],[-1.25,y,-3.09]],.043,y===1.53?copper:iron)
  for(const [x,z] of [[3.53,1.879],[3.483,2.628],[-2.76,-2.351],[-3.32,-.46]]){
    shell.beveled(x,.373,z,.672,.678,.633,.038,0xb29b83)
    for(const u of [-.208,.208])hardware.box(x+u,.373,z,.045,.694,.656,0x6a584f)
    hardware.box(x+.344,.383,z,.023,.224,.341,iron)
    for(let i=0;i<4;i++)grid.box(x+.362,.312+i*.044,z,.018,.016,.282,0x8d7c70)
  }
  for(const [x,z] of [[3.907,-3.24],[-3.872,3.185],[-3.944,-2.957]]){
    hardware.cylinder(x,.338,z,.068,.64,iron,8)
    hardware.cylinder(x,1.027,z,.017,1.29,edge,7)
    signs.cylinder(x,1.677,z,.044,.147,0xff914c,9)
    const glow=aura(parent,m.halo,0xff7a34,x,1.718,z,.76,.61)
    m.lamps.push(glow)
  }
  shell.mount(parent,m.body,'Insulated cabin walls')
  conduit.mount(parent,m.bronze,'Copper tubing and manifolds')
  hardware.mount(parent,m.body,'Fasteners, cooling and control panels')
  grid.mount(parent,m.body,'Intake slats',false)
  signs.mount(parent,m.amber,'Warning lights',false)
  return {hatch,control}
}
