import { surfaceImage } from '@/art/surfaces'

// The pin, link and free-spinning grip are separate rigid parts. This is the
// 189×210 corner of the 1680×840 plate, including clearance left of the link.
export async function makeCrank(canvas:HTMLCanvasElement) {
  try {
    const source=canvas.closest('.portrait')?.querySelector<HTMLCanvasElement>('.backdrop')?.dataset.surface
    const picture=await surfaceImage(source || 'portraits/cheng-siyuan-1680')
    const width=189, height=210, pad=14
    const crop=document.createElement('canvas')
    const g=canvas.getContext('2d')
    if(!g || !canvas.isConnected)return
    crop.width=width
    crop.height=height
    const local=crop.getContext('2d',{willReadFrequently:true})!
    local.drawImage(picture,-1491,-382,1680,840)
    const link=new Path2D('M39 41L52 37 70 49Q56 103 48 146L43 158H18Q19 150 41 54Z')
    const grip=new Path2D('M18 152Q21 143 34 143H53Q56 134 66 129H143Q161 130 161 162T143 196H66Q56 193 51 180H26Q15 179 18 152Z')
    const pin=new Path2D('M49 29Q51 6 64 6T76 18Q81 23 79 36Q77 56 62 53Q49 51 49 29Z')
    const mask=new Path2D()
    mask.addPath(link)
    mask.addPath(grip)
    const under=document.createElement('canvas')
    under.width=width
    under.height=height
    const back=under.getContext('2d')!
    // Continue the visible cabinet grain into the narrow strip hidden by
    // the shank. Match the colours across the grip's upper and lower edges.
    const pixels=local.getImageData(0,0,width,height).data
    const strip=back.createImageData(width,height)
    for(let y=38;y<204;y++){
      for(let x=0;x<width;x++){
        const u=x-pad
        // Extrapolate the satin side wall across the shaft. At the grip
        // continue the sloping silhouette and its fine grain from above.
        const edge=Math.round(71-.255*(y-50))
        const side=Math.max(48,Math.min(97,2*edge-u+3))
        const sx=y<125 ? side : Math.max(74,u-7)
        const sy=y<125 ? y : y-82
        const index=(sy*width+sx+pad)*4
        const out=(y*width+x)*4
        const t=Math.max(0,Math.min(1,(y-124)/77))
        const upper=4*(123*width+Math.max(74+pad,x-Math.round(t*7)))
        const lower=4*(202*width+Math.min(width-1,Math.max(74+pad,x+Math.round((1-t)*7))))
        for(let c=0;c<3;c++){
          const value=pixels[index+c]
          const grain=value-(pixels[index+c-4]+pixels[index+c+4]+pixels[index+c-width*4]+pixels[index+c+width*4])*.25
          strip.data[out+c]=y<125 ? value : (1-t)*pixels[upper+c]+t*pixels[lower+c]+grain
        }
        strip.data[out+3]=255
      }
    }
    local.putImageData(strip,0,0)
    back.save()
    back.translate(pad,0)
    back.lineJoin='round'
    back.fill(mask)
    for(const width of [12,9,7,4.5]){
      back.lineWidth=width
      back.globalAlpha=width>5 ? .23 : 1
      back.stroke(mask)
    }
    back.restore()
    back.globalCompositeOperation='source-in'
    back.drawImage(crop,0,0)
    local.drawImage(picture,-1491,-382,1680,840)
    // The hub occludes the link, and the grip stays horizontal on its own axle.
    g.setTransform(1,0,0,1,pad,0)
    const piece=(path:Path2D)=>{
      g.save()
      g.clip(path)
      g.drawImage(crop,-pad,0)
      g.restore()
    }
    let drawn=false
    return (angle:number)=>{
      if(!angle && !drawn)return
      g.clearRect(-pad,0,width,height)
      drawn=angle>.001
      if(!drawn)return
      const dx=26*(1-Math.cos(angle))-120*Math.sin(angle)
      const dy=-26*Math.sin(angle)+120*(Math.cos(angle)-1)
      g.drawImage(under,-pad,0)
      g.save()
      g.translate(58,39)
      g.rotate(angle)
      g.translate(-58,-39)
      piece(link)
      g.restore()
      g.save()
      g.translate(dx,dy)
      g.shadowBlur=5
      g.shadowColor='#0903128c'
      g.shadowOffsetY=3
      g.fillStyle='#33102e'
      g.fill(grip)
      g.shadowColor='transparent'
      piece(grip)
      g.restore()
      piece(pin)
    }
  } catch {
    // A missing material never disables the switch or stalls the two rails.
    return undefined
  }
}
