// Assert fidelity of the full surface and its first streamed pass against
// independent browser samples from the reference checkout.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import console from 'node:console'
import { renderGradientMesh } from '../src/art/gradient.js'

const project=fileURLToPath(new URL('../',import.meta.url))
const sha=value=>createHash('sha256').update(value).digest('hex')

export async function verifySurfaces(output=join(project,'public')){
  const readJSON=path=>JSON.parse(readFileSync(join(project,path),'utf8'))
  const manifest=readJSON('src/art/surface-index.json')
  const reference=readJSON('tools/surface-sources.json')
  const folder=join(output,'material')
  assert.deepEqual(Object.keys(manifest).sort(),Object.keys(reference).sort())
  assert.deepEqual(readdirSync(folder).sort(),Object.values(manifest).map(row=>row[0]).sort())
  let count=0,vertices=0,controls=0
  for(const [name,[file,w,h]] of Object.entries(manifest)){
    const data=readFileSync(join(folder,file))
    const description=reference[name]
    assert.ok(file.endsWith('-'+sha(data).slice(0,12)+'.json'),file)
    const source=JSON.parse(data)
    assert.equal(source.width,w)
    assert.equal(source.height,h)
    assert.equal(source.knots,description.knots)
    const rgba=await renderGradientMesh(source)
    assert.equal(sha(rgba),description.rgba,name)
    const head=JSON.parse(data.toString().split('\n')[0]+'}')
    assert.ok(!head.detail)
    const preview=await renderGradientMesh(head,true)
    const v=new Uint32Array(rgba.buffer),p=new Uint32Array(preview.buffer)
    let j=0
    for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){
      if(v[x+w*y]!==p[j++])assert.fail('Incorrect preview refinement for '+name)
    }
    assert.equal(j,p.length)
    count++;vertices+=w*h;controls+=source.knots
  }
  console.log('Verified',count,'reference surfaces and first passes;',vertices,'vertices,',controls,'colour controls')
}
