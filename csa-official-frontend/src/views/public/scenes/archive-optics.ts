type Context=CanvasRenderingContext2D
export function stamp(w:number,h:number){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return {canvas,g:canvas.getContext('2d')!}
}
export function glow(g:Context,x:number,y:number,r:number,rgb:string,alpha:number){
  if(alpha<.003||r<.01)return
  const halo=g.createRadialGradient(x,y,0,x,y,r)
  halo.addColorStop(0,'rgba('+rgb+','+alpha+')')
  halo.addColorStop(.32,'rgba('+rgb+','+alpha*.54+')')
  halo.addColorStop(.68,'rgba('+rgb+','+alpha*.12+')')
  halo.addColorStop(1,'rgba('+rgb+',0)')
  g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2)
}
