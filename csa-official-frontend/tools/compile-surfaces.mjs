// Compile the association's artwork into hierarchical, editable linear colour
// fields. Coordinates are implicit on a dyadic lattice. Each new vertex is the
// midpoint of two vertices in the previous mesh plus a local adjustment.
// WebP decoding happens only in this offline tool, never in the application.
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { resolve, join, relative, dirname, basename } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { Buffer } from 'node:buffer'
import process from 'node:process'
import console from 'node:console'
import assert from 'node:assert/strict'
const root = fileURLToPath(new URL('../',import.meta.url))
const sha = b => createHash('sha256').update(b).digest('hex')
const args=process.argv.slice(2)
if(!args[0])throw Error('Supply a reference frontend directory or --one <reference> <output>')
function compile(w,h,a) {
  const steps=[]
  const levels=[]
  let used=0
  for(let step=64;step;step>>=1) {
    const pitch=step*2, initial=step===64
    const length=Math.ceil(w/step)*Math.ceil(h/step)
    const parts=[0,1,2,3].map(()=>Buffer.alloc(length))
    const active=Buffer.alloc(Math.ceil(length/8))
    let n=0,count=0
    for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
      const midX=x%pitch!==0,midY=y%pitch!==0
      if(!initial&&!midX&&!midY)continue
      const d=(x+y*w)*4
      let r=a[d],g=a[d+1],b=a[d+2],alpha=a[d+3]-255
      if(!initial){
        const x0=midX?x-step:x,y0=midY?y-step:y
        const x1=midX&&x+step<w?x+step:x0,y1=midY&&y+step<h?y+step:y0
        const u=(x0+w*y0)*4,v=(x1+w*y1)*4
        r-=(a[u]+a[v]+1)>>1
        g-=(a[u+1]+a[v+1]+1)>>1
        b-=(a[u+2]+a[v+2]+1)>>1
        alpha= a[d+3]-((a[u+3]+a[v+3]+1)>>1)
      }
      if(r||g||b||alpha){
        active[n>>3]|=1<<(n&7)
        parts[0][count]=g
        parts[1][count]=r-g
        parts[2][count]=b-g
        parts[3][count]=alpha
        count++
      }
      n++
    }
    used+=count
    levels.push({ step,vertices:n,knots:count })
    steps.push([active.subarray(0,Math.ceil(n/8)), ...parts.map(p=>p.subarray(0,count))])
  }
  function band(start,end) {
    // The first block is valid on its own at 1/4 resolution. The second
    // only has the two finer split levels. No duplicate placeholder.
    const fields=steps.slice(start,end)
    const controls=Buffer.concat([
      ...fields.flatMap(p=>[p[0],p[1]]),
      ...fields.map(p=>p[2]),...fields.map(p=>p[3]),...fields.map(p=>p[4])
    ])
    return gzipSync(controls,{level:9}).toString('base64')
  }
  return {format:'csa-gradient-mesh-2',width:w,height:h,levels,knots:used,basis:band(0,5),detail:band(5,7)}
}
const browser=await chromium.launch()
const page=await browser.newPage()
async function extract(input){
  const bytes=readFileSync(input)
  const [w,h,values]=await page.evaluate(async data=>{
    const {createImageBitmap,OffscreenCanvas,atob,btoa,Blob}=globalThis
    const image=await createImageBitmap(new Blob([Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))]))
    const {width:w,height:h}=image
    const g=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true})
    g.drawImage(image,0,0)
    image.close()
    const a=g.getImageData(0,0,w,h).data
    let out=''
    for(let i=0;i<a.length;i+=16384)out+=String.fromCharCode(...a.subarray(i,i+16384))
    return [w,h,btoa(out)]
  },bytes.toString('base64'))
  const samples=Buffer.from(values,'base64')
  const mesh=compile(w,h,samples)
  return {json:JSON.stringify(mesh).replace(',"detail":','\n,"detail":'),w,h,source:sha(bytes),rgba:sha(samples),knots:mesh.knots}
}
try {
  if(args[0]==='--one'){
    const {json,w,h,knots,source,rgba}=await extract(args[1])
    mkdirSync(dirname(args[2]),{recursive:true})
    writeFileSync(args[2],json)
    console.log(w,h,knots,json.length,source,rgba)
  } else {
    const ref=resolve(args[0])
    const inputs=[join(ref,'src/assets'),join(ref,'public')].flatMap(d=>readdirSync(d,{recursive:true}).filter(n=>n.endsWith('.webp')&&!n.includes('node_modules')).map(n=>[n.replaceAll('\\','/').slice(0,-5),join(d,n)]))
    assert.equal(inputs.length,77)
    const priority=n=>n.includes('home')||n.startsWith('scenes/')||n.startsWith('brand/')||n.includes('overview-1584')||n.startsWith('portraits/shen')?0:1
    inputs.sort(([a],[b])=>priority(a)-priority(b)||a.localeCompare(b,'en'))
    const target=args[1]?resolve(args[1]):root
    const directory=join(target,'public/material')
    mkdirSync(join(target,'src/art'),{recursive:true})
    mkdirSync(join(target,'tools'),{recursive:true})
    mkdirSync(directory,{recursive:true})
    const index={},checks={}
    let cost=0
    for(const [name,input] of inputs){
      const {json,w,h,knots,source,rgba}=await extract(input)
      const file=basename(name)+'-'+sha(json).slice(0,12)+'.json'
      writeFileSync(join(directory,file),json)
      cost+=json.length
      index[name]=[file,w,h]
      checks[name]={input:relative(ref,input).replaceAll('\\','/'),source,rgba,knots}
      console.log(name,w,h,knots,json.length,(cost/1048576).toFixed(1)+' MiB')
    }
    writeFileSync(join(target,'src/art/surface-index.json'),JSON.stringify(index,null,2)+'\n')
    writeFileSync(join(target,'tools/surface-sources.json'),JSON.stringify(checks,null,2)+'\n')
  }
}finally{await browser.close()}
